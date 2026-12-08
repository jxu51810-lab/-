// 第 10 章字段名归位：把规格里 schema 未注册的名字映射到 knowledge-types/knowledge-unit-schema.json 已有的名字。
//
// 与第 8 章同一套纪律（见 .tools/_remap_ch8_fields.mjs 头注）：
//   ① 能改名的改名——取值、引文、span、claim、scope 原样搬，证据表的 original_quote 仍是逐字源文；
//   ② CC-01（2026-12-04 裁决 B：创作者/委托人/收藏只进关系层）受监视的语义，不改名，直接删字段，改由关系层与
//      processing/contract-conflicts.json 的实例表承载；
//   ③ 确实没有注册字段能装下的语义，才走 field_extensions（本批仅 institution.historical_context 一例，
//      已登记在 schema 的 field_extensions，闸口仍按类型放行）。
//
// 纪律：本脚本幂等——重跑 _author_ch10_*.mjs 后必须再跑本脚本，否则旧名会回来。
import { readFileSync, writeFileSync, readdirSync } from "node:fs";

const DIR = "knowledge/batch/specs-ch10";

// 每个旧名给一条候选链：取第一个「该卡尚未使用」的名字。全部被占用即报错，不静默丢弃。
const MAP = {
  person: {
    // 设计取向（对空间与比例的抽象运用）。第 8 章把 design_style / design_principle 归入
    // major_contributions / contribution_scope / influences，此处沿用同一条链。
    design_analysis: ["contribution_scope", "major_contributions"],
    // 代表作 / 插图作品清单。
    associated_works: ["representative_works"],
    // 与谁共事、受谁的技术条件影响（非同代评价，故不用 critiques；非师承，故不用 influences）。
    associated_persons: ["education_and_associations"],
  },
  work: {
    // 源文自身两处表述不一致（正文「自助餐桌」/图注「红木（乌木）餐柜」）。work 的边界字段是 instance_boundary。
    bibliographic_boundary: ["instance_boundary"],
  },
};

// CC-01：创作者/委托人/收藏只进关系层，内容层不得留字段（改名也不行）。
// 第 8 章只 drop 了 work.designer/author；本章规格把 creator/commissioner/collection/author 都写了进来
// （共 30 条），全部按裁决 B 处理：删字段，改由 .tools/add_ch10_relations.mjs 建边或登记 endpoint_missing。
const CC01_DROP = {
  work: ["creator", "commissioner", "collection", "designer"],
  publication: ["author"],
  institution: ["collections"],
  person: ["collections"],
};

// 语义确属 relations 层但字段名不在 CC01_DROP 里的（commission / design 关系），按卡 + 字段点名删除。
const CC01_DROP_NAMED = {
  "frederick-leyland.associated_works": "委托孔雀屋（commission，裁决 B：委托人只进关系层）",
  "thomas-jekyll.associated_works": "原设计利兰餐厅（designer/creation，裁决 B：创作者只进关系层）",
  "rutherford-alcock.associated_works": "1862 年博览会日本庭院展品（collection，裁决 B：收藏只进关系层）",
};

// 按卡指定改名目标：同样的旧名在不同卡上语义不同，落在不同格子。
const FIELD_TARGET = {
  // 瓦特不是设计者而是量产方（源文：「后来由英国家具制造商威廉·瓦特投入批量化生产」），
  // 归 representative_works 会把「谁生产的」记成「谁的代表作」；业务实践才是第 8 章为此开的格子。
  "william-watt.associated_works": "business_practice",
};

const schema = JSON.parse(readFileSync("knowledge-types/knowledge-unit-schema.json", "utf8"));
const allowed = {};
for (const [type, def] of Object.entries(schema.types)) {
  allowed[type] = new Set([...(def.fields ?? []), ...(def.conditional_or_legacy_fields ?? [])]);
}

const errors = [];
const log = [];
const pending = [];
let renamed = 0;
let dropped = 0;

for (const file of readdirSync(DIR).filter((x) => x.endsWith(".json")).sort()) {
  const path = `${DIR}/${file}`;
  const spec = JSON.parse(readFileSync(path, "utf8"));
  let touched = false;
  for (const card of spec.cards) {
    const table = MAP[card.type] ?? {};
    const used = new Set(card.fields.map((f) => f.name));
    const nextFields = [];
    for (const field of card.fields) {
      const named = CC01_DROP_NAMED[`${card.slug}.${field.name}`];
      if (named || (CC01_DROP[card.type] ?? []).includes(field.name)) {
        log.push(`DROP  ${card.slug}.${field.name} -> ${named ?? "CC-01"}（值：${String(field.value).slice(0, 44)}）`);
        dropped += 1;
        touched = true;
        continue;
      }
      if (allowed[card.type].has(field.name)) {
        nextFields.push(field);
        continue;
      }
      const chain = FIELD_TARGET[`${card.slug}.${field.name}`] ? [FIELD_TARGET[`${card.slug}.${field.name}`]] : table[field.name];
      if (!chain) {
        errors.push(`${card.slug}.${field.name}: 无映射（type=${card.type}）`);
        nextFields.push(field);
        continue;
      }
      const target = chain.find((name) => !used.has(name));
      if (!target) {
        errors.push(`${card.slug}.${field.name}: 候选 ${chain.join("/")} 均已被本卡占用`);
        nextFields.push(field);
        continue;
      }
      used.delete(field.name);
      used.add(target);
      log.push(`${card.slug}.${field.name} -> ${target}`);
      renamed += 1;
      touched = true;
      nextFields.push({ ...field, name: target });
    }
    card.fields = nextFields;
    if (!card.fields.length) errors.push(`${card.slug}: 改名后字段清空`);
  }
  if (touched) pending.push([path, spec]);
}

for (const line of log) console.log(line);
if (errors.length) {
  // 有错就一个文件也不写：避免「改了一半落盘」的半成品状态
  console.error(`REMAP ERRORS (${errors.length}):`);
  for (const e of errors) console.error(`- ${e}`);
  process.exit(1);
}
for (const [path, spec] of pending) writeFileSync(path, `${JSON.stringify(spec, null, 2)}\n`, "utf8");
console.log(`--- renamed=${renamed} cc01_dropped=${dropped} files=${readdirSync(DIR).filter((x) => x.endsWith(".json")).length}`);
