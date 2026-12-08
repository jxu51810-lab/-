// 契约冲突登记表的一致性校验。
// 只管一件事：登记表里写的东西，和磁盘上的卡片、以及被引用的契约原文，是否仍然对得上。
// 它不裁决冲突 —— status=unresolved 时只报告 OPEN，不改卡、不建边。
import { readFileSync, existsSync, globSync } from "node:fs";
import { resolve, isAbsolute } from "node:path";
import { listCards } from "./_inventory.mjs";

const ROOT = process.cwd();
const REGISTRY = "processing/contract-conflicts.json";
const errors = [];
const norm = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

if (!existsSync(resolve(ROOT, REGISTRY))) {
  console.error(`${REGISTRY} 不存在：契约冲突没有登记，不得当作已处理`);
  process.exit(1);
}
const registry = JSON.parse(readFileSync(resolve(ROOT, REGISTRY), "utf8"));

const RELATIONS = "knowledge/relations/relations.json";
const edgeById = new Map(
  (existsSync(resolve(ROOT, RELATIONS))
    ? JSON.parse(readFileSync(resolve(ROOT, RELATIONS), "utf8")).edges ?? []
    : []
  ).map((edge) => [edge.relation_id, edge]),
);

// 裁决后，实例的归属只有四种；disposition 必须自述，否则「删了字段」与「丢了信息」无法区分。
// 第四种 predicate_gap 是第 10 章补的：内容层字段撤下后，端点卡在磁盘上、句子也读得通，
// 但谓词表的 domain/range 装不下（机构作创作者、机构作委托人），既不能建边、也不是端点缺失。
// 这类必须指向 _candidates.json 里一条 contract_status=predicate_gap 的候选，否则「缺口」二字就成了万能挡箭牌。
const DISPOSITIONS = new Set(["edge_built", "endpoint_missing", "absent_recorded", "predicate_gap"]);
const candidateById = new Map(
  (existsSync(resolve(ROOT, "knowledge/relations/_candidates.json"))
    ? JSON.parse(readFileSync(resolve(ROOT, "knowledge/relations/_candidates.json"), "utf8")).candidates ?? []
    : []
  ).map((c) => [c.id, c]),
);
const expectPresent = new Set();
const expectAbsent = new Set();

function checkEvidence(conflictId, side, ev) {
  const tag = `${conflictId}/${side}/${ev.locator}`;
  if (!ev.path) return errors.push(`${tag}: 缺 path`);
  const abs = isAbsolute(ev.path) ? ev.path : resolve(ROOT, ev.path);
  if (!existsSync(abs)) return errors.push(`${tag}: 引用的文件不存在 -> ${ev.path}`);
  if (!ev.quote) return errors.push(`${tag}: 缺 quote，无法确认引用指向原文`);

  if (/^L\d+$/.test(ev.locator ?? "")) {
    const lineNo = Number(ev.locator.slice(1));
    const lines = readFileSync(abs, "utf8").split(/\r?\n/);
    if (lineNo < 1 || lineNo > lines.length) {
      return errors.push(`${tag}: 行号越界（文件仅 ${lines.length} 行）`);
    }
    if (!lines[lineNo - 1].includes(ev.quote)) {
      return errors.push(`${tag}: 该行不含 quote。实际：${lines[lineNo - 1].slice(0, 80)}`);
    }
    return;
  }

  if (/^json:/.test(ev.locator ?? "")) {
    const pointer = ev.locator.slice(5).split(".").filter(Boolean);
    let node;
    try {
      node = JSON.parse(readFileSync(abs, "utf8"));
    } catch {
      return errors.push(`${tag}: 目标不是合法 JSON`);
    }
    for (const key of pointer) {
      if (node == null || typeof node !== "object" || !(key in node)) {
        return errors.push(`${tag}: JSON 路径 ${pointer.join(".")} 解析失败于 ${key}`);
      }
      node = node[key];
    }
    if (!JSON.stringify(node).includes(ev.quote)) {
      return errors.push(`${tag}: 该路径下不含 quote`);
    }
    return;
  }

  errors.push(`${tag}: 不支持的 locator（只认 L<行号> 与 json:<路径>）`);
}

let unresolved = 0;
let resolved = 0;
const allRegistryInstances = new Map();

for (const conflict of registry.conflicts ?? []) {
  const id = conflict.id ?? "(无 id)";
  if (!conflict.title) errors.push(`${id}: 缺 title`);
  if (!["unresolved", "resolved"].includes(conflict.status)) {
    errors.push(`${id}: status 必须是 unresolved 或 resolved，实际 ${conflict.status}`);
  }
  if (!Array.isArray(conflict.sides) || conflict.sides.length < 2) {
    errors.push(`${id}: 冲突必须至少两方，实际 ${conflict.sides?.length ?? 0} 方`);
  }
  for (const [i, side] of (conflict.sides ?? []).entries()) {
    if (!side.party) errors.push(`${id}: sides[${i}] 缺 party`);
    if (!side.claim) errors.push(`${id}: sides[${i}] 缺 claim`);
    if (!Array.isArray(side.evidence) || side.evidence.length === 0) {
      errors.push(`${id}: sides[${i}] 没有 evidence，冲突不得只有说法没有出处`);
      continue;
    }
    for (const ev of side.evidence) checkEvidence(id, side.party ?? `sides[${i}]`, ev);
  }

  if (conflict.status === "resolved") {
    if (!conflict.decided_by) errors.push(`${id}: 已裁决但缺 decided_by`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(conflict.decided_on ?? "")) errors.push(`${id}: 已裁决但 decided_on 非 YYYY-MM-DD`);
    if (!conflict.decision) errors.push(`${id}: 已裁决但缺 decision 说明`);
    if (!["A", "B", "C"].includes(conflict.resolution)) {
      errors.push(`${id}: resolved 但 resolution 必须是 A/B/C，实际 ${conflict.resolution}`);
    }
    resolved += 1;
  } else {
    unresolved += 1;
  }

  // 登记表必须自述它监视哪些字段，否则「有没有新实例」无从判断
  const watched = conflict.watched_fields ?? {};
  if (Object.keys(watched).length === 0) {
    errors.push(`${id}: 缺 watched_fields，无法反查磁盘`);
  } else {
    for (const inst of conflict.instances ?? []) {
      const key = `${inst.card}|${inst.field}`;
      if (allRegistryInstances.has(key)) errors.push(`${id}: 实例重复登记 ${key}`);
      allRegistryInstances.set(key, { ...inst, conflict: id, resolution: conflict.resolution });
      const cardPath = `knowledge/${inst.card}.md`;
      if (!existsSync(resolve(ROOT, cardPath))) {
        errors.push(`${id}: 登记的实例指向不存在的卡片 ${cardPath}`);
      }
      if (!(inst.field in watched)) {
        errors.push(`${id}: 实例字段 ${inst.field} 不在 watched_fields 内`);
      }

      // 裁决 B：内容层不得保留该字段，且必须交代去向
      const removedByB = conflict.status === "resolved" && conflict.resolution === "B";
      if (removedByB) {
        expectAbsent.add(key);
        if (!DISPOSITIONS.has(inst.disposition)) {
          errors.push(`${id}: ${key} 已按 B 裁决，但 disposition 缺失或非法（应为 edge_built / endpoint_missing / absent_recorded）`);
          continue;
        }
        if (inst.disposition === "edge_built") {
          // 一个字段值可拆成多条边（多作者 / 机构+受赠号，见 CC-01 第 4 问）。
          // 单条用 relation_id，多条用 relation_ids；两者同时出现说明归属不明。
          const edgeIds = Array.isArray(inst.relation_ids) && inst.relation_ids.length
            ? inst.relation_ids
            : inst.relation_id
              ? [inst.relation_id]
              : [];
          if (inst.relation_id && Array.isArray(inst.relation_ids) && inst.relation_ids.length) {
            errors.push(`${id}: ${key} 同时写了 relation_id 与 relation_ids，无法判定以哪个为准`);
          }
          if (edgeIds.length === 0) errors.push(`${id}: ${key} 标 edge_built 但缺 relation_id / relation_ids`);
          for (const rid of edgeIds) {
            if (!edgeById.has(rid)) errors.push(`${id}: ${key} 标 edge_built，但 ${rid} 不在 relations.json 中`);
          }
          // 挂起过的端点必须真的被某条边接上；否则是「部分建成」却整条判 edge_built。
          for (const endpoint of inst.deferred_endpoints ?? []) {
            const covered = edgeIds.some((rid) => {
              const edge = edgeById.get(rid);
              return edge && (edge.subject === endpoint || edge.object === endpoint);
            });
            if (!covered) {
              errors.push(`${id}: ${key} 的挂起端点 ${endpoint} 没有被任何已建边覆盖（部分建成不得整条判 edge_built）`);
            }
          }
          if (inst.target_card_hypothesis && !existsSync(resolve(ROOT, `knowledge/${inst.target_card_hypothesis}.md`))) {
            errors.push(`${id}: ${key} 标 edge_built，端点卡却不存在 ${inst.target_card_hypothesis}`);
          }
        } else if (inst.disposition === "endpoint_missing") {
          if (!inst.target_card_hypothesis) errors.push(`${id}: ${key} 标 endpoint_missing 但未写推测端点`);
          // 只要任一挂起端点已有卡，就不该继续挂起——逐个端点查，而不只查 target_card_hypothesis。
          for (const endpoint of inst.deferred_endpoints ?? (inst.target_card_hypothesis ? [inst.target_card_hypothesis] : [])) {
            if (existsSync(resolve(ROOT, `knowledge/${endpoint}.md`))) {
              errors.push(`${id}: ${key} 标 endpoint_missing，但端点卡已存在 ${endpoint}（应改建边）`);
            }
          }
          if (inst.relation_id || inst.relation_ids) errors.push(`${id}: ${key} 标 endpoint_missing 却带 relation_id(s)`);
        } else if (inst.disposition === "absent_recorded") {
          if (inst.value_state !== "absent_recorded") {
            errors.push(`${id}: ${key} 标 absent_recorded，但 value_state 是 ${inst.value_state}`);
          }
          if (inst.relation_id || inst.relation_ids) errors.push(`${id}: ${key} 标 absent_recorded 却带 relation_id(s)`);
        } else if (inst.disposition === "predicate_gap") {
          if (inst.relation_id || inst.relation_ids) errors.push(`${id}: ${key} 标 predicate_gap 却带 relation_id(s)（缺口不是边）`);
          if (!inst.candidate_relation_id) errors.push(`${id}: ${key} 标 predicate_gap 但未写 candidate_relation_id`);
          const cand = candidateById.get(inst.candidate_relation_id);
          if (!cand) {
            errors.push(`${id}: ${key} 的候选 ${inst.candidate_relation_id} 不在 _candidates.json 中`);
          } else if (cand.contract_status !== "predicate_gap" || cand.status !== "unsupported") {
            errors.push(
              `${id}: ${key} 的候选 ${inst.candidate_relation_id} 不是谓词缺口（status=${cand.status}, contract_status=${cand.contract_status}）`,
            );
          }
        }
      } else {
        expectPresent.add(key);
        if (inst.target_card_hypothesis && !existsSync(resolve(ROOT, `knowledge/${inst.target_card_hypothesis}.md`))) {
          errors.push(`${id}: 推测端点不存在 ${inst.target_card_hypothesis}`);
        }
      }
    }
  }
}

// 磁盘实况：按 watched_fields 扫描全部卡片
const watchedAll = new Set();
for (const conflict of registry.conflicts ?? []) {
  for (const field of Object.keys(conflict.watched_fields ?? {})) watchedAll.add(field);
}

const onDisk = new Map();
for (const cardPath of listCards()) {
  const text = readFileSync(resolve(ROOT, cardPath), "utf8");
  const body = text.startsWith("---") ? text.split("---").slice(2).join("---") : text;
  const ku = cardPath.replace(/^knowledge\//, "").replace(/\.md$/, "");
  for (const line of body.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("| `") || !trimmed.endsWith("|")) continue;
    const cells = trimmed.slice(1, -1).split("|").map((c) => c.trim());
    const field = cells[0].replaceAll("`", "");
    if (!watchedAll.has(field)) continue;
    const key = `${ku}|${field}`;
    if (onDisk.has(key)) errors.push(`${ku}: 字段 ${field} 在同一张卡上出现两次`);
    onDisk.set(key, norm(cells[1]));
  }
}

for (const [key, value] of onDisk) {
  const registered = allRegistryInstances.get(key);
  if (!registered) {
    errors.push(`未登记的实例：${key} = "${value}"（新增内容层关系字段必须登记后才能继续）`);
    continue;
  }
  if (registered.resolution === "B") {
    errors.push(`裁决 B 已执行，内容层不得再出现 ${key} = "${value}"（该关系只能存在于关系层）`);
    continue;
  }
  if (norm(registered.raw_value) !== value) {
    errors.push(`登记值与磁盘不符：${key} 登记 "${norm(registered.raw_value)}"，磁盘 "${value}"`);
  }
}
for (const key of expectPresent) {
  if (!onDisk.has(key)) errors.push(`登记已失效：${key} 在磁盘上已不存在，请更新登记表`);
}
for (const key of expectAbsent) {
  if (!allRegistryInstances.has(key)) errors.push(`内部不一致：expectAbsent 含未登记键 ${key}`);
}

const withValue = [...onDisk.values()].filter((v) => v && !v.startsWith("未载")).length;
console.log(
  `conflicts=${(registry.conflicts ?? []).length} unresolved=${unresolved} resolved=${resolved} ` +
    `instances_registered=${allRegistryInstances.size} instances_on_disk=${onDisk.size} with_value=${withValue} ` +
    `moved_to_edges=${[...allRegistryInstances.values()].filter((i) => i.disposition === "edge_built").length}`,
);

if (errors.length) {
  console.error(`CONTRACT ERRORS (${errors.length}):`);
  for (const e of errors) console.error(`- ${e}`);
  process.exitCode = 1;
} else if (unresolved > 0) {
  console.log(`contract-check: OPEN (${unresolved} 个冲突待裁决，已登记 ${onDisk.size} 条实例)`);
} else {
  console.log("contract-check: OK (登记表与磁盘一致，冲突均已裁决)");
}
