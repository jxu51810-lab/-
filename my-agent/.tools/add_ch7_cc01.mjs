// 把第 7 章新增的 6 条 CC-01 实例写进 processing/contract-conflicts.json（幂等）。
// CC-01（创作者 / 委托人 / 收藏只进关系层）裁决于 2026-12-04，登记表此前是手改的；
// 第 7 章一次新增 6 条，改成脚本，避免漏登记后又被 check_contract_conflicts 拦下来才发现。
// 纪律：raw_value 必须与卡面逐字一致（校验器按归一化字符串比对），relation_id 必须真实存在于 relations.json。
import { readFileSync, writeFileSync } from "node:fs";

const PATH = "processing/contract-conflicts.json";
const DATE = "2026-12-05";

const INSTANCES = [
  {
    card: "units/works/historia-general-de-nueva-espana",
    card_type: "work",
    field: "creator",
    raw_value: "贝尔纳迪奥·德·萨哈贡。",
    value_state: "present",
    source_span: "L94",
    predicate_if_relational: "creation",
    target_card_hypothesis: "units/persons/bernardino-de-sahagun",
    disposition: "edge_built",
    relation_id: "rel-sahagun-historia-general",
  },
  {
    card: "units/works/nueva-coronica-y-buen-gobierno",
    card_type: "work",
    field: "creator",
    raw_value: "古阿曼·波马·德·阿亚拉。",
    value_state: "present",
    source_span: "L162",
    predicate_if_relational: "creation",
    target_card_hypothesis: "units/persons/felipe-guaman-poma",
    disposition: "edge_built",
    relation_id: "rel-guaman-poma-nueva-coronica",
  },
  {
    card: "units/works/join-or-die",
    card_type: "work",
    field: "creator",
    raw_value: "本杰明·富兰克林。",
    value_state: "present",
    source_span: "L371",
    predicate_if_relational: "creation",
    target_card_hypothesis: "units/persons/benjamin-franklin",
    disposition: "edge_built",
    relation_id: "rel-franklin-join-or-die",
  },
  {
    card: "units/works/taj-mahal",
    card_type: "work",
    field: "commissioner",
    raw_value: "沙贾汗，为第三任妻子修建。",
    value_state: "present",
    source_span: "L394",
    predicate_if_relational: "commission",
    target_card_hypothesis: "units/persons/shah-jahan",
    disposition: "edge_built",
    relation_id: "rel-shah-jahan-taj-mahal",
    note: "委托语义靠「他……为其第三任妻子修建的」外推，源文无委托动词；关系层该边已标 inferred_attributive、confidence medium。",
  },
  {
    card: "units/publications/vocabulario-lengua-castellana-mexicano",
    card_type: "publication",
    field: "author",
    raw_value: "阿隆索·德·莫利纳。",
    value_state: "present",
    source_span: "L168",
    predicate_if_relational: "creation",
    target_card_hypothesis: "units/persons/alonso-de-molina",
    disposition: "edge_built",
    relation_id: "rel-molina-vocabulario",
  },
  {
    card: "units/publications/xianqing-ouji",
    card_type: "publication",
    field: "author",
    raw_value: "李渔。",
    value_state: "present",
    source_span: "L460",
    predicate_if_relational: "creation",
    target_card_hypothesis: "units/persons/li-yu",
    disposition: "edge_built",
    relation_id: "rel-li-yu-xianqing-ouji",
  },
];

// 第 7 章文献综述段（L551）列了 13 部现代学者的著作，卡片按 schema 带 author 字段。
// 这些作者都是本库未立卡的现代研究者（元层 source_author，不参与分期），
// 按 CC-01 裁决 B 同样不能留在内容层，登记为 endpoint_missing：信息不丢，只是暂时无处安放。
// 一旦为其中某位立卡，check_contract_conflicts 会因「端点卡已存在」报错，逼着改建 creation 边。
const SOURCE_AUTHOR_PENDING = [
  ["african-furniture-household-objects", "罗伊·西贝尔（Roy Sieber）。", ["units/persons/roy-sieber"]],
  ["american-design-ethic", "亚瑟·普罗斯（Arthur Pulos）。", ["units/persons/arthur-pulos"]],
  ["art-history-stokstad", "玛丽琳·斯托克斯塔德（Marilyn Stokstad）。", ["units/persons/marilyn-stokstad"]],
  ["art-of-the-andes", "丽贝卡·斯通·米勒（Rebecca Stone Miller）。", ["units/persons/rebecca-stone-miller"]],
  ["first-hundred-years-printing-british-north-america", "威廉·S. 瑞瑟（William S. Reeser）。", ["units/persons/william-s-reeser"]],
  ["friends-of-the-house", "南希·波林纳（Nancy Berliner）与萨拉·汉德勒（Sarah Handler）。", ["units/persons/nancy-berliner", "units/persons/sarah-handler"]],
  ["grafica-e-identidad-nacional", "约格·贝穆德斯（Jorge Bermúdez）。", ["units/persons/jorge-bermudez"]],
  ["history-of-printing-publishing-india", "B.S. 柯沙文（B.S.Kesavan）。", ["units/persons/bs-kesavan"]],
  ["jesuit-press-in-japan", "约翰内斯·罗兰（Johannes Laures）。", ["units/persons/johannes-laures"]],
  ["modern-negro-art", "詹姆斯·A. 波特（James A. Porter）。", ["units/persons/james-a-porter"]],
  ["printing-in-the-americas", "约翰·克莱德·奥斯瓦尔德（John Clyde Oswald）。", ["units/persons/john-clyde-oswald"]],
  ["the-book-in-japan", "彼得·弗兰西斯·科尼克基（Peter Francis Kornicki）。", ["units/persons/peter-francis-kornicki"]],
  ["the-printing-press-in-india", "阿南特·卡克巴·普里奥尔卡（Anant Kakba Priolkar）。", ["units/persons/anant-kakba-priolkar"]],
].map(([slug, raw, endpoints]) => ({
  card: `units/publications/${slug}`,
  card_type: "publication",
  field: "author",
  raw_value: raw,
  value_state: "present",
  source_span: "L551",
  predicate_if_relational: "creation",
  target_card_hypothesis: endpoints[0],
  ...(endpoints.length > 1 ? { deferred_endpoints: endpoints } : {}),
  disposition: "endpoint_missing",
  note: "文献综述段的现代作者，本库未立卡（元层 source_author）。补卡后必须改建 creation 边。",
}));

const registry = JSON.parse(readFileSync(PATH, "utf8"));
const conflict = registry.conflicts.find((c) => c.id === "CC-01");
if (!conflict) throw new Error("CC-01 不存在：登记表结构变了，先确认再改");

const edgeIds = new Set(
  JSON.parse(readFileSync("knowledge/relations/relations.json", "utf8")).edges.map((e) => e.relation_id),
);

const have = new Set(conflict.instances.map((i) => `${i.card}|${i.field}`));
let added = 0;
for (const inst of [...INSTANCES, ...SOURCE_AUTHOR_PENDING]) {
  if (inst.relation_id && !edgeIds.has(inst.relation_id)) {
    throw new Error(`${inst.card}: ${inst.relation_id} 不在 relations.json，先跑 add_ch7_relations`);
  }
  const key = `${inst.card}|${inst.field}`;
  if (have.has(key)) continue;
  conflict.instances.push(inst);
  have.add(key);
  added += 1;
}

const tally = conflict.instances.reduce((acc, inst) => {
  acc[inst.disposition] = (acc[inst.disposition] ?? 0) + 1;
  return acc;
}, {});

// decision 只追加、不改写历史：2026-12-04 那 13 条的处置记录仍然有效
const ch7Paragraph =
  `${DATE} 第 7 章增补 ${INSTANCES.length} 条实例，全部 edge_built：` +
  "萨哈贡→《新西班牙风物通志》、古阿曼·波马→《新历史与好政府》、富兰克林→《加入或灭亡》、" +
  "莫利纳→《西墨双语词典》、李渔→《闲情偶寄》（creation 5 条）、沙贾汗→泰姬陵（commission 1 条）；" +
  `另增补 ${SOURCE_AUTHOR_PENDING.length} 条 endpoint_missing：文献综述段（L551）所列现代学者的著作，` +
  "作者均未立卡，内容层 author 字段按裁决 B 移除，作者信息转存本表 raw_value 与卡片描述。";
// 旧段落以“第 7 章增补”起头，重跑时整段替换，避免计数漂移后留下两份互相矛盾的数字
const MARKER = `${DATE} 第 7 章增补`;
const head = conflict.decision.includes(MARKER)
  ? conflict.decision.slice(0, conflict.decision.indexOf(MARKER))
  : conflict.decision;
conflict.decision =
  `${head}${ch7Paragraph}累计 ${conflict.instances.length} 条实例：` +
  `edge_built ${tally.edge_built ?? 0}、absent_recorded ${tally.absent_recorded ?? 0}、endpoint_missing ${tally.endpoint_missing ?? 0}。`;

registry.updated = DATE;
writeFileSync(PATH, `${JSON.stringify(registry, null, 2)}\n`, "utf8");
console.log(
  `cc01_added=${added} instances=${conflict.instances.length} ` +
    `edge_built=${tally.edge_built ?? 0} absent_recorded=${tally.absent_recorded ?? 0} endpoint_missing=${tally.endpoint_missing ?? 0}`,
);
