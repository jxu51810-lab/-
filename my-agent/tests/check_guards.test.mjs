// 回归守卫：证明 check_coverage / check_pilot / check_status 会因「卡片缺失」而失败。
// 背景：2026-12-03 的审查发现，清空 knowledge/units 后三个检查仍打印 OK，
// 因为它们只对清单文件互相校验，从不确认卡片文件是否存在。
// 这里在临时沙盒里做破坏性实验，不触碰仓库本体。
import test from "node:test";
import assert from "node:assert/strict";
import {
  appendFileSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const TEST_DIR = resolve(fileURLToPath(new URL(".", import.meta.url)));
const ROOT = resolve(TEST_DIR, "..");
const PARENT = resolve(ROOT, "..");
const SOURCE_FILES = [
  "MinerU_markdown_5第1章史前时代_2127739786100846592.md",
  "MinerU_markdown_6第2章早期文明_2127740409940889600.md",
];
const SCRIPTS = [
  "_inventory.mjs",
  "check_coverage.mjs",
  "check_pilot.mjs",
  "check_status.mjs",
  "check_contract_conflicts.mjs",
  "check_relations.mjs",
  "check_structure.mjs",
];

// 本机 node 的 fs.cpSync 会硬崩（0xC0000409），因此手写递归复制
function copyTree(from, to) {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) copyTree(src, dst);
    else if (entry.isFile()) copyFileSync(src, dst);
  }
}

function makeSandbox() {
  const base = mkdtempSync(join(tmpdir(), "ma-checks-"));
  const root = join(base, "my-agent");
  for (const dir of ["knowledge", "knowledge-types", "processing", "sources"]) {
    const from = resolve(ROOT, dir);
    if (existsSync(from)) copyTree(from, join(root, dir));
  }
  mkdirSync(join(root, ".tools"), { recursive: true });
  for (const name of SCRIPTS) copyFileSync(resolve(ROOT, ".tools", name), join(root, ".tools", name));
  // check_pilot 按 ../ 读取第 1、2 章源文
  for (const name of SOURCE_FILES) {
    const from = resolve(PARENT, name);
    if (existsSync(from)) copyFileSync(from, join(base, name));
  }
  return { base, root };
}

function run(root, script) {
  try {
    const out = execFileSync(process.execPath, [join(root, ".tools", script)], {
      cwd: root,
      encoding: "utf8",
      stdio: "pipe",
    });
    return { ok: true, out };
  } catch (error) {
    return { ok: false, out: `${error.stdout ?? ""}${error.stderr ?? ""}` };
  }
}

function withSandbox(body) {
  const box = makeSandbox();
  try {
    body(box);
  } finally {
    rmSync(box.base, { recursive: true, force: true });
  }
}

test("baseline: 三个检查在完整仓库上通过", () => {
  withSandbox(({ root }) => {
    for (const script of ["check_coverage.mjs", "check_pilot.mjs", "check_status.mjs"]) {
      const result = run(root, script);
      assert.equal(result.ok, true, `${script} 应通过，实际输出：\n${result.out}`);
    }
  });
});

test("删掉一张卡：三个检查都必须报错", () => {
  withSandbox(({ root }) => {
    rmSync(join(root, "knowledge/units/persons/euphronios.md"));
    const coverage = run(root, "check_coverage.mjs");
    const pilot = run(root, "check_pilot.mjs");
    const status = run(root, "check_status.mjs");
    assert.equal(coverage.ok, false, "check_coverage 漏检了缺失的卡片");
    assert.match(coverage.out, /euphronios/);
    assert.equal(pilot.ok, false, "check_pilot 漏检了缺失的卡片");
    assert.match(pilot.out, /euphronios/);
    assert.equal(status.ok, false, "check_status 漏检了悬空判读");
    assert.match(status.out, /euphronios/);
  });
});

test("清空 units：三个检查都不得判 OK", () => {
  withSandbox(({ root }) => {
    rmSync(join(root, "knowledge/units"), { recursive: true, force: true });
    mkdirSync(join(root, "knowledge/units"));
    for (const script of ["check_coverage.mjs", "check_pilot.mjs", "check_status.mjs"]) {
      const result = run(root, script);
      assert.equal(result.ok, false, `${script} 在 0 张卡片时仍判通过`);
    }
  });
});

test("删掉一份证据表：coverage / pilot / status 都不得沉默", () => {
  withSandbox(({ root }) => {
    rmSync(join(root, "knowledge/evidence/persons/euphronios.md"));
    const coverage = run(root, "check_coverage.mjs");
    const pilot = run(root, "check_pilot.mjs");
    const status = run(root, "check_status.mjs");
    assert.equal(coverage.ok, false, "check_coverage 漏检了缺失的证据表");
    assert.equal(pilot.ok, false, "check_pilot 漏检了无证据的卡片");
    assert.match(pilot.out, /没有任何证据行/);
    assert.equal(status.ok, false, "check_status 在证据表 0 行时仍派生出 source_backed");
    assert.match(status.out, /状态不可派生/);
  });
});

test("未登记的孤儿卡：coverage 必须报出", () => {
  withSandbox(({ root }) => {
    copyFileSync(
      join(root, "knowledge/units/persons/euphronios.md"),
      join(root, "knowledge/units/persons/ghost-card.md"),
    );
    const coverage = run(root, "check_coverage.mjs");
    assert.equal(coverage.ok, false, "check_coverage 漏检了未登记的卡片");
    assert.match(coverage.out, /未登记/);
  });
});

test("契约冲突登记：已裁决后报 OK，并统计移入关系层的条数", () => {
  withSandbox(({ root }) => {
    const result = run(root, "check_contract_conflicts.mjs");
    assert.equal(result.ok, true, `契约检查本身不应报错：\n${result.out}`);
    assert.match(result.out, /contract-check: OK/);
    assert.match(result.out, /resolved=1/);
    // 条数从登记表派生，不写死：写死 9 会在第 4 章入库后无故变红，
    // 与 check_relations 里「边数不再写死」是同一类修正。
    const registry = JSON.parse(readFileSync(join(root, "processing/contract-conflicts.json"), "utf8"));
    const expected = registry.conflicts[0].instances.filter((i) => i.disposition === "edge_built").length;
    assert.ok(expected > 0, "登记表里没有 edge_built 实例，此断言失去意义");
    assert.match(result.out, new RegExp(`moved_to_edges=${expected}(?!\\d)`));
  });
});

test("CC-01 端点补建后：endpoint_missing 却已有卡，必须报错", () => {
  withSandbox(({ root }) => {
    const p = join(root, "processing/contract-conflicts.json");
    const data = JSON.parse(readFileSync(p, "utf8"));
    const inst = data.conflicts[0].instances.find(
      (i) => i.card === "units/works/sumerian-cylinder-seal",
    );
    delete inst.relation_id;
    inst.disposition = "endpoint_missing";
    writeFileSync(p, JSON.stringify(data, null, 2));
    const result = run(root, "check_contract_conflicts.mjs");
    assert.equal(result.ok, false, "端点卡已建却仍标 endpoint_missing，检查器放过了");
    assert.match(result.out, /端点卡已存在/);
  });
});

test("一值多边：relation_ids 指向不存在的边必须报错", () => {
  withSandbox(({ root }) => {
    const p = join(root, "processing/contract-conflicts.json");
    const data = JSON.parse(readFileSync(p, "utf8"));
    const inst = data.conflicts[0].instances.find(
      (i) => i.card === "units/publications/visual-arts-history",
    );
    inst.relation_ids = [inst.relation_ids[0], "rel-ghost-edge"];
    writeFileSync(p, JSON.stringify(data, null, 2));
    const result = run(root, "check_contract_conflicts.mjs");
    assert.equal(result.ok, false, "relation_ids 里有坏边却没有被发现");
    assert.match(result.out, /rel-ghost-edge/);
  });
});

test("挂起端点必须被边覆盖：把边的端点改掉必须报错", () => {
  withSandbox(({ root }) => {
    const relPath = join(root, "knowledge/relations/relations.json");
    const data = JSON.parse(readFileSync(relPath, "utf8"));
    const edge = data.edges.find((e) => e.relation_id === "rel-met-sumerian-seal");
    edge.subject = "units/persons/philon";
    writeFileSync(relPath, JSON.stringify(data, null, 2));
    const result = run(root, "check_contract_conflicts.mjs");
    assert.equal(result.ok, false, "挂起端点没被任何边接上，仍然判 edge_built");
    assert.match(result.out, /没有被任何已建边覆盖/);
  });
});

test("CC-01 裁决 B 的反向守卫：内容层写回 author 必须报错", () => {
  withSandbox(({ root }) => {
    const card = join(root, "knowledge/units/publications/pneumatics.md");
    appendFileSync(card, "| `author` | 希罗（Hero） | S1，L59 |\n");
    const result = run(root, "check_contract_conflicts.mjs");
    assert.equal(result.ok, false, "裁决 B 已执行，写回关系字段却没有被拦下");
    assert.match(result.out, /裁决 B 已执行/);
  });
});

test("CC-01 裁决 B：删掉已建的 creation 边必须报错", () => {
  withSandbox(({ root }) => {
    const relPath = join(root, "knowledge/relations/relations.json");
    const data = JSON.parse(readFileSync(relPath, "utf8"));
    data.edges = data.edges.filter((edge) => edge.relation_id !== "rel-hero-pneumatics");
    writeFileSync(relPath, JSON.stringify(data, null, 2));
    const result = run(root, "check_contract_conflicts.mjs");
    assert.equal(result.ok, false, "登记表标 edge_built，但边被删除后无人发现");
    assert.match(result.out, /不在 relations\.json 中/);
  });
});

test("关系边数由候选派生：删一条边必须报错（不再是写死 5 条）", () => {
  withSandbox(({ root }) => {
    const relPath = join(root, "knowledge/relations/relations.json");
    const data = JSON.parse(readFileSync(relPath, "utf8"));
    data.edges = data.edges.slice(1);
    writeFileSync(relPath, JSON.stringify(data, null, 2));
    const result = run(root, "check_relations.mjs");
    assert.equal(result.ok, false, "删除正式边后 check_relations 仍然通过");
    assert.match(result.out, /derived from candidate status/);
  });
});

test("契约冲突登记：新出现的内容层关系字段必须被拦下", () => {
  withSandbox(({ root }) => {
    const card = join(root, "knowledge/units/works/parthenon.md");
    appendFileSync(card, "| `creator` | 某佚名工匠 | S1，L999 |\n");
    const result = run(root, "check_contract_conflicts.mjs");
    assert.equal(result.ok, false, "新增 creator 字段却没有登记，检查器放过了");
    assert.match(result.out, /未登记的实例/);
  });
});

// —— 结构覆盖守卫（2026-12-04 新增）——
// 背景：3 张端点卡建成后一直没进主题聚合，但旧检查只校验「Topic 成员卡存在」
// 与「索引计数对得上」，所以 103/106 和 106/106 都打印 OK。以下三例证明新反查会红。

test("结构覆盖：卡片未被任何 Topic 收录时必须报错", () => {
  withSandbox(({ root }) => {
    const file = join(root, "knowledge/structure/topics/tool-origins.md");
    const text = readFileSync(file, "utf8");
    const stripped = text.replace(
      /\n  - ku: "units\/terms\/bullock-cart-model"\n    role: "term_anchor"\n    note: "[^"]*"/,
      "",
    );
    assert.notEqual(stripped, text, "测试自身没匹配到目标成员行");
    writeFileSync(file, stripped);
    const result = run(root, "check_structure.mjs");
    assert.equal(result.ok, false, "卡片不在任何 Topic 下，结构检查仍然通过");
    assert.match(result.out, /不在任何 Topic 下/);
    assert.match(result.out, /bullock-cart-model/);
  });
});

test("结构覆盖：Topic 未挂到 Theme 时必须报错", () => {
  withSandbox(({ root }) => {
    const file = join(root, "knowledge/structure/themes/source-apparatus.md");
    const text = readFileSync(file, "utf8");
    const stripped = text.replace(/\n  - id: "topic-source-apparatus"\n    note: "[^"]*"/, "");
    assert.notEqual(stripped, text, "测试自身没匹配到目标主题行");
    writeFileSync(file, stripped);
    const result = run(root, "check_structure.mjs");
    assert.equal(result.ok, false, "悬空的 Topic 没有被发现");
    assert.match(result.out, /Topic 未挂到任何 Theme/);
  });
});

test("结构索引：计数对但 id 不符时必须报错", () => {
  withSandbox(({ root }) => {
    const file = join(root, "knowledge/structure/_index.json");
    const data = JSON.parse(readFileSync(file, "utf8"));
    data.topics[0].id = "topic-ghost";
    writeFileSync(file, JSON.stringify(data, null, 2));
    const result = run(root, "check_structure.mjs");
    assert.equal(result.ok, false, "索引 id 与磁盘不符，检查仍然通过");
    assert.match(result.out, /id 集合不符/);
  });
});

// —— blocked_endpoint 守卫（2026-12-04 新增）——
// 背景：commission 在三章原文里只有「一些富人/上层社会/王室」这类阶层主语，
// 没有具名委托人，两端都缺卡。按 KDS 候选关系池语义登记为 endpoint_missing，
// 不建边。以下三例证明「挂着不动」与「悄悄建边」都会被拦。

const BLOCKED_ID = "rel-egypt-commission-book-of-dead";

test("blocked 实例：一旦被建出正式边必须报错", () => {
  withSandbox(({ root }) => {
    const relPath = join(root, "knowledge/relations/relations.json");
    const data = JSON.parse(readFileSync(relPath, "utf8"));
    data.edges.push({
      relation_id: BLOCKED_ID,
      subject: "units/persons/tutankhamen",
      predicate: "commission",
      object: "units/works/tutankhamen-throne",
      source_id: "world-design-history-ch2",
      source_span: "L138",
      evidence: "《死亡之书》不止有一个版本，因为一些富人委托制作了属于他们自己的抄本。",
      confidence: "low",
      claim_scope: "direct",
    });
    writeFileSync(relPath, JSON.stringify(data, null, 2));
    const result = run(root, "check_relations.mjs");
    assert.equal(result.ok, false, "blocked 实例被建成正式边，检查器没有拦下");
    assert.match(result.out, /blocked review must not have a formal edge/);
  });
});

test("blocked 实例：两端端点卡都存在时必须报错（应改建边）", () => {
  withSandbox(({ root }) => {
    const relPath = join(root, "knowledge/relations/_candidates.json");
    const data = JSON.parse(readFileSync(relPath, "utf8"));
    const rel = data.candidates.find((item) => item.id === BLOCKED_ID);
    rel.subject = "units/persons/tutankhamen";
    rel.object = "units/works/tutankhamen-throne";
    writeFileSync(relPath, JSON.stringify(data, null, 2));
    const result = run(root, "check_relations.mjs");
    assert.equal(result.ok, false, "两端端点卡已存在，仍然挂着 blocked 不建边");
    assert.match(result.out, /不得再挂 blocked/);
  });
});

test("blocked 实例：blocked_by 为空必须报错", () => {
  withSandbox(({ root }) => {
    const relPath = join(root, "knowledge/relations/_candidates.json");
    const data = JSON.parse(readFileSync(relPath, "utf8"));
    const rel = data.candidates.find((item) => item.id === BLOCKED_ID);
    rel.blocked_by = [];
    writeFileSync(relPath, JSON.stringify(data, null, 2));
    const result = run(root, "check_relations.mjs");
    assert.equal(result.ok, false, "blocked 实例没写阻断原因也能通过");
    assert.match(result.out, /必须写明 blocked_by/);
  });
});
