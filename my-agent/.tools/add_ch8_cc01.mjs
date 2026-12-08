// 第 8 章 CC-01 搬运（幂等）：把内容层的 creator / author / designer 撤下，登记进 processing/contract-conflicts.json。
//
// CC-01（创作者 / 委托人 / 收藏只进关系层）于 2026-12-04 裁决为 B 案：内容层不得保留该字段，
// 关系只能存在于关系层。第 7 章一次新增 6 条就把登记表改成脚本，本章 33 条更不能再手改——
// 手改的代价是 check_contract_conflicts 报「未登记的实例」时，分不清是漏登记还是新内容真的多了一条。
//
// 纪律：
//   - raw_value 必须与卡面逐字一致（校验器按归一化字符串比对）；
//   - edge_built 必须带真实存在的 relation_id，且端点卡必须已在磁盘上；
//   - endpoint_missing 必须写 target_card_hypothesis，且该校验器会反查端点卡「尚未」存在；
//   - 跑本脚本之前必须已跑 add_ch8_relations.mjs，否则 edge_built 会指向不存在的边。
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";

const DIR = "knowledge/batch/specs-ch8";
const DATE = "2026-12-05";

// 卡片 → 关系层去向。relation 为 null 表示端点卡缺失（现代学者的作者卡本批未建）。
const PLAN = [
  // ── work.creator ────────────────────────────────────────────────
  ["catch-me-who-can", "creator", "rel-trevithick-catch-me-who-can", "units/persons/richard-trevithick"],
  ["rocket", "creator", "rel-stephenson-rocket", "units/persons/george-stephenson"],
  ["dancing-hours", "creator", "rel-flaxman-dancing-hours", "units/persons/john-flaxman"],
  ["warren-shoe-polish-advertisement", "creator", "rel-cruikshank-warren-ad", "units/persons/george-cruikshank"],
  ["rakes-progress", "creator", "rel-hogarth-rakes-progress", "units/persons/william-hogarth"],
  ["cugnot-steam-tricycle", "creator", "rel-cugnot-steam-tricycle", "units/persons/nicolas-joseph-cugnot"],
  ["guriev-service", "creator", "rel-pimenov-guriev-service", "units/persons/nikolai-pimenov"],
  ["colt-revolver", "creator", "rel-colt-colt-revolver", "units/persons/samuel-colt"],
  ["clermont", "creator", "rel-fulton-clermont", "units/persons/robert-fulton"],
  ["ho-for-kansas", "creator", null, "units/persons/benjamin-singleton"],
  // ── work.designer ───────────────────────────────────────────────
  ["syon-house", "designer", "rel-adam-syon-house", "units/persons/robert-adam"],
  ["osterley-park", "designer", "rel-adam-osterley-park", "units/persons/robert-adam"],
  // ── work.author（《威弗利》的作者是司各特，本库无其卡）───────────
  ["waverly", "author", null, "units/persons/walter-scott"],
  // ── publication.author ──────────────────────────────────────────
  ["wealth-of-nations", "author", "rel-smith-wealth-of-nations", "units/persons/adam-smith"],
  ["gentleman-and-cabinet-makers-director", "author", "rel-chippendale-gentlemans-director", "units/persons/thomas-chippendale"],
  ["general-history-of-quadrupeds", "author", "rel-bewick-quadrupeds", "units/persons/thomas-bewick"],
  ["history-of-british-birds", "author", "rel-bewick-british-birds", "units/persons/thomas-bewick"],
  ["commercial-and-political-atlas", "author", "rel-playfair-commercial-atlas", "units/persons/william-playfair"],
  ["statistical-breviary", "author", "rel-playfair-statistical-breviary", "units/persons/william-playfair"],
  ["manuel-typographique-fournier", "author", "rel-fournier-manuel-typographique", "units/persons/pierre-simon-fournier"],
  ["bodoni-manuale-tipografico", "author", "rel-bodoni-manuale", "units/persons/giambattista-bodoni"],
  ["vedomosti", "author", "rel-peter-vedomosti", "units/persons/peter-the-great"],
  ["armytage-social-history-of-engineering", "author", "rel-armytage-social-history", "units/persons/armytage"],
  ["forty-objects-of-desire", "author", null, "units/persons/adrian-forty"],
  ["birth-of-a-consumer-society", "author", null, "units/persons/mckendrick-brewer-plumb"],
  ["edwards-eighteenth-century-furniture", "author", null, "units/persons/clive-edwards"],
  ["kirichenko-russian-design", "author", null, "units/persons/evgenia-kirichenko"],
  ["pulos-american-design-ethic", "author", null, "units/persons/arthur-pulos"],
  ["chappell-short-history-of-the-printed-word", "author", null, "units/persons/warren-chappell"],
  ["meggs-history-of-graphic-design", "author", null, "units/persons/philip-meggs"],
  ["kelly-american-wood-types", "author", null, "units/persons/rob-roy-kelly"],
  ["barrow-cosmic-imagery", "author", null, "units/persons/john-d-barrow"],
  ["beniger-robyn-quantitative-graphics", "author", null, "units/persons/beniger-robyn"],
];

// 这三个字段在 _remap_ch8_fields.mjs 里已被撤下（当时判为 CC-01 直接删除），
// 规格里已不存在，故在此用已建卡上的原文值/行号补登记，避免「字段不见了=没发生」。
const FALLBACK = {
  "syon-house|designer": ["罗伯特·亚当", "L74"],
  "osterley-park|designer": ["罗伯特·亚当", "L74"],
  "waverly|author": ["沃特·斯科特爵士（Sir Walter Scott）", "L76"],
};

const relations = JSON.parse(readFileSync("knowledge/relations/relations.json", "utf8"));
const edgeIds = new Set(relations.edges.map((e) => e.relation_id));
const registryPath = "processing/contract-conflicts.json";
const registry = JSON.parse(readFileSync(registryPath, "utf8"));
const cc01 = registry.conflicts.find((c) => c.id === "CC-01");
if (!cc01) throw new Error("找不到 CC-01 登记项");

const errors = [];
const specs = new Map();
for (const file of readdirSync(DIR).filter((x) => x.endsWith(".json")).sort()) {
  const path = `${DIR}/${file}`;
  specs.set(path, JSON.parse(readFileSync(path, "utf8")));
}

let moved = 0;
let missing = 0;
const removedKeys = new Set();

for (const [slug, field, relation, target] of PLAN) {
  let owner = null;
  let card = null;
  for (const [path, spec] of specs) {
    const hit = spec.cards.find((c) => c.slug === slug);
    if (hit) {
      owner = path;
      card = hit;
      break;
    }
  }
  if (!card) {
    errors.push(`${slug}: 规格里找不到这张卡`);
    continue;
  }
  const idx = card.fields.findIndex((f) => f.name === field);
  let rawValue;
  let span;
  if (idx >= 0) {
    const [picked] = card.fields.splice(idx, 1);
    rawValue = String(picked.value).replaceAll("|", "｜").replace(/\r?\n/g, " ");
    span = picked.span;
  } else if (FALLBACK[`${slug}|${field}`]) {
    [rawValue, span] = FALLBACK[`${slug}|${field}`];
  } else {
    // 幂等：第一遍已把字段从规格撤下，重跑时字段自然不在——只要登记表里已有同一 card|field，
    // 就说明这一步做过了，不算错。真正要拦的是「字段没了、登记表也没有」。
    const cardPathEarly = `units/${card.type === "work" ? "works" : `${card.type}s`}/${slug}`;
    const recorded = cc01.instances.some((i) => `${i.card}|${i.field}` === `${cardPathEarly}|${field}`);
    if (recorded) continue;
    errors.push(`${slug}.${field}: 字段已不存在，登记表里也没有记录（信息既不在内容层也不在关系层）`);
    continue;
  }

  const inst = {
    card: `units/${card.type === "work" ? "works" : `${card.type}s`}/${slug}`,
    card_type: card.type,
    field,
    raw_value: rawValue,
    value_state: "present",
    source_span: span,
    predicate_if_relational: "creation",
    target_card_hypothesis: target,
  };

  if (relation) {
    if (!edgeIds.has(relation)) {
      errors.push(`${slug}.${field}: 关系 ${relation} 不在 relations.json 中（先跑 add_ch8_relations.mjs）`);
      continue;
    }
    if (!existsSync(`knowledge/${target}.md`)) {
      errors.push(`${slug}.${field}: 标 edge_built 但端点卡不存在 ${target}`);
      continue;
    }
    inst.disposition = "edge_built";
    inst.relation_id = relation;
    moved += 1;
  } else {
    if (existsSync(`knowledge/${target}.md`)) {
      errors.push(`${slug}.${field}: 标 endpoint_missing 但端点卡已存在 ${target}（应改建边）`);
      continue;
    }
    const names = String(rawValue).match(/[（(][^）)]*[）)]/g);
    inst.disposition = "endpoint_missing";
    inst.note = names
      ? "作者为多人，本批未为其立人物卡；端点以合并名占位，实际缺卡数见 raw_value。"
      : "本批未为该现代学者立人物卡；史料层作者属元层，建卡须另立一批，故只登记不建边。";
    missing += 1;
  }

  removedKeys.add(`${inst.card}|${field}`);
  const already = cc01.instances.findIndex((i) => `${i.card}|${i.field}` === `${inst.card}|${field}`);
  if (already >= 0) cc01.instances[already] = inst;
  else cc01.instances.push(inst);
}

if (errors.length) {
  console.error(`CC01 ERRORS (${errors.length}):`);
  for (const e of errors) console.error(`- ${e}`);
  process.exit(1);
}

for (const [path, spec] of specs) writeFileSync(path, `${JSON.stringify(spec, null, 2)}\n`, "utf8");

// designer 也是「创作者」的写法之一，必须纳入监视；否则撤下字段后无所指，校验器会把「不见了」当成「没发生」。
cc01.watched_fields = { ...cc01.watched_fields, designer: "creation" };
cc01.note = `${cc01.note ?? ""}`.trim();
registry.generated = registry.generated ?? DATE;
writeFileSync(registryPath, `${JSON.stringify(registry, null, 2)}\n`, "utf8");

const byDisp = {};
for (const i of cc01.instances) byDisp[i.disposition] = (byDisp[i.disposition] ?? 0) + 1;
console.log(`cc01 instances=${cc01.instances.length} edge_built=${byDisp.edge_built ?? 0} endpoint_missing=${byDisp.endpoint_missing ?? 0} absent_recorded=${byDisp.absent_recorded ?? 0}`);
console.log(`this_run removed=${removedKeys.size} moved_to_edges=${moved} endpoint_missing=${missing}`);
