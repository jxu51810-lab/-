// 第 8 章字段名归位：把规格里自造的字段名映射到 knowledge-types/knowledge-unit-schema.json 已注册的名字。
//
// 为什么要有这一步：第 4–7 章字段闸口（.tools/_check_fields.mjs）都是 bad=0，靠的就是「只用注册过的字段名」。
// 第 8 章一口气写了 127 处注册表里没有的名字（performance / reception / products / etymology …），
// 直接给 schema 加名会让闸口失去意义（它存在的目的正是拦住「把某类型的字段挂到另一类型上」）。
// 所以这里只做改名：取值、引文、span、claim、scope 全部原样搬，卡片正文的「有来源支持的内容」一栏不受影响，
// 证据表的 original_quote 仍是逐字源文。信息不丢，只是标签落到 schema 承认的格子。
//
// 另有三处属 CC-01（创作者只进关系层，2026-12-04 裁决）：work 上的 designer / author 不是「内容层字段改名」问题，
// 而是根本不该出现在内容层，这里直接删除，改由 .tools/add_ch8_cc01.mjs 登记实例与建边。
//
// 纪律：本脚本幂等——重跑 _author_ch8_*.mjs 后必须再跑本脚本，否则旧名会回来。
import { readFileSync, writeFileSync, readdirSync } from "node:fs";

const DIR = "knowledge/batch/specs-ch8";

// 每个旧名给一条候选链：取第一个「该卡尚未使用」的名字。全部被占用即报错，不静默丢弃。
const MAP = {
  term: {
    name_original: ["term_original"],
    active_period: ["historical_context", "proposed_period", "characteristics"],
    origin_place: ["historical_context", "scope_note"],
    causal_factors: ["characteristics", "historical_context"],
    key_events: ["historical_context", "examples"],
    technical_variant: ["narrower_terms"],
    image_reference: ["examples", "source_interpretation"],
    efficiency_claim: ["characteristics"],
    distinction: ["distinctions"],
    social_consequences: ["historical_context", "characteristics"],
    social_consequence: ["historical_context", "characteristics"],
    historical_role: ["historical_context", "characteristics"],
    contents: ["characteristics", "examples"],
    influence: ["historical_context", "theoretical_lineage"],
    example: ["examples"],
    first_use: ["historical_context", "examples"],
    first_appearance: ["historical_context", "examples"],
    naming_variants: ["term_zh_variants", "source_interpretation"],
    etymology: ["historical_context", "source_interpretation"],
    later_owner: ["historical_context"],
    advantages: ["characteristics", "historical_context", "critiques"],
    precedent: ["theoretical_lineage", "historical_context"],
    preconditions: ["characteristics", "historical_context", "critiques"],
    boundary: ["scope_note"],
    effect: ["historical_context", "characteristics"],
    power_source: ["characteristics", "historical_context", "critiques"],
    operating_mechanism: ["characteristics", "historical_context", "critiques"],
    labour_effect: ["historical_context"],
    performance: ["characteristics", "historical_context", "critiques"],
    representative_use: ["examples"],
    related_novelties: ["related_terms"],
    variants: ["narrower_terms"],
    materials_used: ["characteristics"],
    social_scope: ["historical_context"],
    period_developed: ["historical_context", "proposed_period"],
    early_forms: ["historical_context", "examples"],
    image_policy: ["characteristics"],
    early_practitioners: ["proposed_by", "examples"],
    adoption: ["historical_context", "applications"],
    reception: ["historical_context", "critiques"],
  },
  person: {
    authorship_dispute: ["research_boundary"],
    design_priority: ["research_boundary"],
    reception: ["influences", "contribution_scope", "critiques"],
    priority_boundary: ["research_boundary"],
    source_conflict: ["research_boundary"],
    distinctions: ["research_boundary"],
    adoption: ["influences"],
    naming: ["influences"],
    posthumous: ["influences"],
    reception: ["influences", "contribution_scope"],
    catalogue: ["representative_works"],
    competitive_advantage: ["major_contributions", "contribution_scope", "influences"],
    design_principle: ["major_contributions", "contribution_scope", "influences"],
    design_style: ["major_contributions", "contribution_scope", "influences"],
    marketing: ["major_contributions", "contribution_scope", "influences"],
    outcome: ["major_contributions", "contribution_scope", "influences"],
    output: ["major_contributions", "contribution_scope", "influences"],
    performance: ["major_contributions", "contribution_scope", "influences"],
    production_method: ["major_contributions", "contribution_scope", "influences"],
    production_principle: ["major_contributions", "contribution_scope", "influences"],
    reliance_on_foreigners: ["major_contributions", "contribution_scope", "influences"],
    statement: ["major_contributions", "contribution_scope"],
    name_zh: ["aliases"],
    partnership: ["education_and_associations"],
    role: ["contribution_scope", "occupation"],
    role_beyond_design: ["contribution_scope"],
  },
  work: {
    causal_role: ["cultural_context", "academic_significance"],
    contents: ["depicted_subject"],
    mechanism: ["design_analysis"],
    performance: ["design_analysis", "academic_significance"],
    propulsion: ["design_analysis"],
    significance: ["academic_significance"],
    proposal: ["cultural_context", "instance_boundary"],
    procurement: ["cultural_context", "instance_boundary"],
    naming: ["instance_boundary", "aliases"],
    source_of_design: ["design_analysis", "visual_features"],
    outcome: ["cultural_context", "academic_significance"],
    typographic_issue: ["visual_features"],
    visual_strategy: ["visual_features", "design_analysis"],
  },
  publication: {
    cited_elsewhere: ["impact"],
    significance: ["impact"],
    role_in_printing: ["impact"],
    equipment: ["impact", "core_arguments"],
    physical_feature: ["bibliographic_boundary"],
    relation_to_other: ["related_ku"],
    note: ["bibliographic_boundary"],
    format: ["bibliographic_boundary", "contents"],
  },
  institution: {
    outputs: ["functions", "collections", "representative_holdings"],
    products: ["functions", "representative_holdings"],
    design_policy: ["functions", "academic_significance"],
    order_fulfilment: ["functions", "collections", "representative_holdings"],
    governance: ["parent_institution"],
    model: ["historical_context", "parent_institution"],
    historical_context: ["academic_significance", "functions"],
  },
  place: {
    associated_institutions: ["historical_context", "associated_works"],
  },
  procedure: {
    scale: ["historical_context", "constraints"],
    variants: ["roles", "step_attribution", "historical_context"],
    historical_role: ["significance"],
    reception: ["historical_context"],
    applications: ["outputs"],
  },
};

// CC-01：创作者/委托人/收藏只进关系层，内容层不得留字段（改名也不行）。
const CC01_DROP = {
  work: ["designer", "author"],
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
      if ((CC01_DROP[card.type] ?? []).includes(field.name)) {
        log.push(`DROP  ${card.slug}.${field.name} -> CC-01，改由关系层承载（值：${String(field.value).slice(0, 40)}）`);
        dropped += 1;
        touched = true;
        continue;
      }
      if (allowed[card.type].has(field.name)) {
        nextFields.push(field);
        continue;
      }
      const chain = table[field.name];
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
