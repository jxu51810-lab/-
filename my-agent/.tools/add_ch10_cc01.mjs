// 第 10 章 CC-01 登记（幂等）：30 条被撤下的内容层字段（涉及 34 条关系实例）逐条交代去向。
//
// 为什么本章必须单独跑一遍：第 9 章是「建卡时即按裁决 B 处理」，内容层一条受监视字段都没有，故无需登记；
// 第 10 章的规格是先按常规写法把 creator / commissioner / collection / author 写进内容层的，
// 由 .tools/_remap_ch10_fields.mjs 统一撤下。撤下而不登记 = 信息掉在内容层与关系层之间，
// check_contract_conflicts 也会把「字段不见了」当成「这件事没发生」。
//
// 纪律（与第 8 章 add_ch8_cc01.mjs 一致）：
//   - raw_value 必须与撤下前卡面逐字一致；
//   - edge_built 必须带真实存在的 relation_id，端点卡必须在磁盘上；
//   - endpoint_missing 必须写 target_card_hypothesis，且该卡必须尚不存在；
//   - predicate_gap 必须指向 _candidates.json 里 contract_status=predicate_gap 的候选（校验器会反查）；
//   - 跑本脚本之前必须已跑 add_ch10_relations.mjs。
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const DATE = "2026-12-06";
const TYPE_DIR = {
  person: "persons", institution: "institutions", place: "places", work: "works",
  publication: "publications", term: "terms", procedure: "procedures", event: "events",
  culture: "cultures", polity: "polities",
};

// PLAN：[slug, type, field, raw_value, span, 去向, target]
//   去向 = relation_id 字符串 / 字符串数组（多条边）/ {gap: 候选 id} / null（端点缺失）
const PLAN = [
  // ── work.creator → creation 边 ────────────────────────────────────
  ["red-house", "work", "creator", "菲利普·韦伯", "L43", "rel-webb-red-house", "units/persons/philip-webb"],
  ["trellis-wallpaper", "work", "creator", "威廉·莫里斯", "L88", "rel-morris-trellis-wallpaper", "units/persons/william-morris"],
  ["acanthus-wallpaper", "work", "creator", "威廉·莫里斯", "L88", "rel-morris-acanthus-wallpaper", "units/persons/william-morris"],
  ["evenlode-chintz", "work", "creator", "威廉·莫里斯", "L94", "rel-morris-evenlode-chintz", "units/persons/william-morris"],
  [
    "holy-grail-tapestry",
    "work",
    "creator",
    "威廉·莫里斯（设计）；爱德华·伯恩-琼斯（纹章）；约翰·亨利·戴勒（花卉与背景）",
    "L96",
    ["rel-morris-holy-grail-tapestry", "rel-burne-jones-holy-grail-tapestry", "rel-dearle-holy-grail-tapestry"],
    "units/persons/john-henry-dearle",
  ],
  ["morris-chair", "work", "creator", "菲利普·韦伯", "L102", "rel-webb-morris-chair", "units/persons/philip-webb"],
  ["godwin-sideboard-1867", "work", "creator", "爱德华·威廉·戈德温", "L162", "rel-godwin-godwin-sideboard", "units/persons/edward-william-godwin"],
  ["the-peacock-room", "work", "creator", "詹姆斯·麦克尼尔·惠斯勒", "L174", "rel-whistler-the-peacock-room", "units/persons/james-mcneill-whistler"],
  ["perrycroft-house", "work", "creator", "查尔斯·安尼斯莱·沃塞", "L219", "rel-voysey-perrycroft-house", "units/persons/charles-voysey"],
  // 一值两实体：建边一条、缺口一条（后半是机构，谓词表 domain 装不下）
  [
    "ducal-palace-darmstadt",
    "work",
    "creator",
    "巴里·司各特（1897 年重装休息室与餐厅）；手工艺协会（家具、灯具与金工）",
    "L227",
    "rel-baillie-scott-ducal-palace",
    "units/persons/baillie-scott",
  ],
  [
    "liberty-cymbric-tudric",
    "work",
    "creator",
    "利伯提公司（发行）；阿奇博·克诺斯（背后推动力）",
    "L276",
    "rel-knox-liberty-cymbric-tudric",
    "units/persons/archibald-knox",
  ],

  // ── work.creator → 谓词缺口（机构作主语）────────────────────────────
  ["green-dining-room", "work", "creator", "莫里斯－马歇尔－福克纳公司（商行）", "L63", { gap: "rel-mmf-green-dining-room" }, "units/institutions/morris-marshall-faulkner"],
  ["sussex-chair", "work", "creator", "莫里斯－马歇尔－福克纳公司（商行）", "L102", { gap: "rel-mmf-sussex-chair" }, "units/institutions/morris-marshall-faulkner"],

  // ── work.commissioner ────────────────────────────────────────────
  ["the-peacock-room", "work", "commissioner", "弗里德里克·利兰", "L174", "rel-leyland-the-peacock-room", "units/persons/frederick-leyland"],
  ["holy-grail-tapestry", "work", "commissioner", "威廉·达西", "L96", null, "units/persons/william-darcy"],
  ["ducal-palace-darmstadt", "work", "commissioner", "黑塞大公爵", "L227", null, "units/persons/grand-duke-of-hesse"],

  // ── work.collection → 谓词缺口（机构委托，不是收藏）──────────────────
  ["green-dining-room", "work", "collection", "南肯辛顿博物馆（今维多利亚与阿尔伯特博物馆）", "L63", { gap: "rel-skm-green-dining-room" }, "units/institutions/south-kensington-museum"],

  // ── publication.author → creation 边 ─────────────────────────────
  ["signs-of-the-times", "publication", "author", "托马斯·卡莱尔", "L9", "rel-carlyle-signs-of-the-times", "units/persons/thomas-carlyle"],
  ["seven-lamps-of-architecture", "publication", "author", "约翰·拉斯金", "L11", "rel-ruskin-seven-lamps-of-architecture", "units/persons/john-ruskin"],
  ["stones-of-venice", "publication", "author", "约翰·拉斯金", "L11", "rel-ruskin-stones-of-venice", "units/persons/john-ruskin"],
  ["unto-this-last", "publication", "author", "约翰·拉斯金", "L27", "rel-ruskin-unto-this-last", "units/persons/john-ruskin"],
  ["the-lesser-arts", "publication", "author", "威廉·莫里斯", "L116", "rel-morris-the-lesser-arts", "units/persons/william-morris"],
  ["news-from-nowhere", "publication", "author", "威廉·莫里斯", "L124", "rel-morris-news-from-nowhere", "units/persons/william-morris"],
  ["gothic-forms-applied-to-furniture", "publication", "author", "布鲁斯·塔伯特", "L176", "rel-talbert-gothic-forms", "units/persons/bruce-talbert"],
  ["the-anatomy-of-pattern", "publication", "author", "路易斯·戴依", "L178", "rel-day-anatomy-of-pattern", "units/persons/lewis-f-day"],
  ["hints-on-household-taste", "publication", "author", "查尔斯·伊斯特列克", "L180", "rel-eastlake-hints-on-household-taste", "units/persons/charles-eastlake"],
  ["the-fairy-ship", "publication", "author", "瓦尔特·克兰", "L186", "rel-crane-the-fairy-ship", "units/persons/walter-crane"],
  ["salome-wilde", "publication", "author", "奥斯卡·王尔德", "L194", "rel-wilde-salome", "units/persons/oscar-wilde"],
  ["the-story-of-the-glittering-plain", "publication", "author", "威廉·莫里斯", "L320", "rel-morris-the-story-of-the-glittering-plain", "units/persons/william-morris"],
  ["line-and-form", "publication", "author", "瓦尔特·克兰", "L373", "rel-crane-line-and-form", "units/persons/walter-crane"],

  // ── person 上被撤下的三个关系字段 ────────────────────────────────
  // 这三个字段在规格里写作 associated_works / collections，撤下时按语义改用 CC-01 的受监视字段名登记
  // （登记表的键是 card|field，字段名必须落在 watched_fields 内，否则校验器无从判断「这条像不像新实例」）：
  //   孔雀屋（委托）＝委托人口径 → commissioner；利兰餐厅原设计＝设计者口径 → designer；青花瓷收藏 → collections。
  ["frederick-leyland", "person", "commissioner", "孔雀屋（委托）", "L174", "rel-leyland-the-peacock-room", "units/persons/frederick-leyland"],
  ["frederick-leyland", "person", "collections", "中国青花瓷器", "L174", null, "units/works/chinese-blue-and-white-porcelain"],
  ["thomas-jekyll", "person", "designer", "利兰餐厅（原设计，后被惠斯勒覆盖）", "L174", null, "units/works/leyland-dining-room"],
  ["rutherford-alcock", "person", "collections", "1862 年伦敦国际博览会日本庭院的展品（其收藏）", "L156", null, "units/works/japanese-court-exhibits-1862"],
];

// 源字段名与登记字段名不同的三处，写清来历，避免日后对着卡面找不到出处
const ORIGIN_FIELD = {
  "frederick-leyland|commissioner": "associated_works",
  "thomas-jekyll|designer": "associated_works",
  "rutherford-alcock|collections": "associated_works",
};

// 端点缺失的三种成因不同，note 逐个写清，不用一句模板盖住
const MISSING_NOTE = {
  "holy-grail-tapestry|commissioner": "源文写「受……威廉·达西所委托」，委托关系本身读得通，缺的是委托人卡（全书仅此一见）。",
  "ducal-palace-darmstadt|commissioner": "源文写「大公爵委托」，缺的是黑塞大公爵的人物卡；该人只以委托人身份出现一次。",
  "frederick-leyland|collections": "藏品「中国青花瓷器」未立 work 卡：源文只说利兰收藏青花瓷并想用它布置餐厅，未给具体器物。",
  "thomas-jekyll|associated_works": "吉基尔设计的「利兰餐厅」在改造后即孔雀屋那间房，但改造前并不叫此名，不为它立 work 卡；若日后立卡，可改建 creation 边。",
  "rutherford-alcock|associated_works": "1862 年博览会日本庭院展出的具体器物未立 work 卡，源文只以「收藏的手工艺品」统称。",
};

const relations = JSON.parse(readFileSync("knowledge/relations/relations.json", "utf8"));
const edgeIds = new Set(relations.edges.map((e) => e.relation_id));
const candidates = JSON.parse(readFileSync("knowledge/relations/_candidates.json", "utf8")).candidates;
const candidateById = new Map(candidates.map((c) => [c.id, c]));
const registryPath = "processing/contract-conflicts.json";
const registry = JSON.parse(readFileSync(registryPath, "utf8"));
const cc01 = registry.conflicts.find((c) => c.id === "CC-01");
if (!cc01) throw new Error("找不到 CC-01 登记项");

// 清理旧键：上一版曾按源字段名 associated_works 登记这三条，改用受监视字段名后必须撤掉旧键，
// 否则同一事实在登记表里留两个键，校验器会报「实例字段 associated_works 不在 watched_fields 内」。
const STALE_KEYS = new Set([
  "units/persons/frederick-leyland|associated_works",
  "units/persons/thomas-jekyll|associated_works",
  "units/persons/rutherford-alcock|associated_works",
]);
cc01.instances = cc01.instances.filter((i) => !STALE_KEYS.has(`${i.card}|${i.field}`));

const errors = [];
const built = [];
let added = 0;
let updated = 0;

for (const [slug, type, field, raw, span, dest, target] of PLAN) {
  const card = `units/${TYPE_DIR[type]}/${slug}`;
  if (!existsSync(`knowledge/${card}.md`)) {
    errors.push(`${card}: 卡片不存在`);
    continue;
  }
  const inst = {
    card,
    card_type: type,
    field,
    raw_value: String(raw).replaceAll("|", "｜"),
    value_state: "present",
    source_span: span,
    predicate_if_relational: field === "commissioner" ? "commission" : field === "collection" || field === "collections" ? "collection" : "creation",
    target_card_hypothesis: target,
  };
  if (ORIGIN_FIELD[`${slug}|${field}`]) inst.original_field = ORIGIN_FIELD[`${slug}|${field}`];

  if (dest === null) {
    inst.disposition = "endpoint_missing";
    if (existsSync(`knowledge/${target}.md`)) {
      errors.push(`${card}.${field}: 标 endpoint_missing 但端点卡已存在 ${target}（应改建边）`);
      continue;
    }
    inst.note = MISSING_NOTE[`${slug}|${field}`] ?? "端点为本章未立卡的器物或人物，只登记不建边。";
  } else if (typeof dest === "object" && dest.gap) {
    inst.disposition = "predicate_gap";
    const cand = candidateById.get(dest.gap);
    if (!cand || cand.contract_status !== "predicate_gap") {
      errors.push(`${card}.${field}: 候选 ${dest.gap} 不是 predicate_gap 候选`);
      continue;
    }
    inst.candidate_relation_id = dest.gap;
    inst.note = `谓词表装不下，只登记缺口：${cand.note}`;
  } else {
    const ids = Array.isArray(dest) ? dest : [dest];
    const missingEdges = ids.filter((id) => !edgeIds.has(id));
    if (missingEdges.length) {
      errors.push(`${card}.${field}: 关系 ${missingEdges.join(", ")} 不在 relations.json 中（先跑 add_ch10_relations.mjs）`);
      continue;
    }
    inst.disposition = "edge_built";
    if (ids.length === 1) inst.relation_id = ids[0];
    else inst.relation_ids = ids;
    if (!existsSync(`knowledge/${target}.md`)) {
      errors.push(`${card}.${field}: 标 edge_built 但端点卡不存在 ${target}`);
      continue;
    }
    // 部分建成：一值多实体时，没被任何已建边接住的实体必须显式写清去向（谓词缺口），
    // 否则「整条 edge_built」是虚报。这里不用 deferred_endpoints——那是「端点卡还没建」的挂起，
    // 而这两处卡已建、缺的是谓词，故记 predicate_gap_relation_ids，校验器不把它当边。
    if (slug === "ducal-palace-darmstadt" && field === "creator") {
      inst.predicate_gap_relation_ids = ["rel-guild-school-ducal-palace"];
      inst.note = "前半（巴里·司各特）已建 creation 边；后半「手工艺协会」为机构作主语，谓词表 domain 装不下，另登记谓词缺口 rel-guild-school-ducal-palace。";
    } else if (slug === "liberty-cymbric-tudric" && field === "creator") {
      inst.predicate_gap_relation_ids = ["rel-liberty-cymbric-tudric"];
      inst.note = "前半（克诺斯）已建 creation 边；后半「利伯提公司（发行）」为机构作主语且源文只有宣传语，另登记谓词缺口 rel-liberty-cymbric-tudric。";
    } else if (slug === "holy-grail-tapestry" && field === "creator") {
      inst.note = "三人分工，各建一条 creation 边（莫里斯 direct，伯恩-琼斯与戴勒 direct_with_generalization），不用一条边代表全体。";
    }
    built.push(...ids);
  }

  const idx = cc01.instances.findIndex((i) => `${i.card}|${i.field}` === `${card}|${field}`);
  if (idx >= 0) {
    cc01.instances[idx] = inst;
    updated += 1;
  } else {
    cc01.instances.push(inst);
    added += 1;
  }
}

if (errors.length) {
  console.error(`CC01 ERRORS (${errors.length}):`);
  for (const e of errors) console.error(`- ${e}`);
  process.exit(1);
}

// watched_fields 覆盖本章用到的全部受监视字段名（designer 已在第 8 章纳入，此处补齐 commissioner）
cc01.watched_fields = { ...cc01.watched_fields, commissioner: "commission" };
writeFileSync(registryPath, `${JSON.stringify(registry, null, 2)}\n`, "utf8");

const byDisp = {};
for (const i of cc01.instances) byDisp[i.disposition] = (byDisp[i.disposition] ?? 0) + 1;
console.log(`cc01 instances total=${cc01.instances.length} added=${added} updated=${updated}`);
console.log(`dispositions=${JSON.stringify(byDisp)} ch10_edges_used=${[...new Set(built)].length}`);
