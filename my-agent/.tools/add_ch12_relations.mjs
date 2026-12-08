// 第 12 章关系层注入器（幂等，从 ch10 同纪律改写）。
// 只写 KDS 16 谓词能覆盖的边；机构创作者/创办、艺术指导、协调展览等登记谓词缺口；
// 未立卡的委托人/作者登记 blocked_endpoint，不硬凑边。
// 所有 evidence 用 q() 从源文行内取，落盘前逐段回查；凭印象写错会当场拦下。
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const SOURCE_ID = "world-design-history-ch12";
const DATE = "2026-12-06";
const SOURCE_PATH = "sources/world-design-history-ch12/full.md";
const lines = readFileSync(SOURCE_PATH, "utf8").split(/\r?\n/);
function q(n, start, end = start) {
  const s = lines[n - 1] ?? "";
  const i = s.indexOf(start);
  if (i < 0) throw new Error(`q(L${n}) start not found: ${start}`);
  const j = s.indexOf(end, i);
  if (j < 0) throw new Error(`q(L${n}) end not found: ${end}`);
  return s.slice(i, Math.max(j + end.length, i + start.length));
}

const manifest = JSON.parse(readFileSync("knowledge/batch/ch12-manifest.json", "utf8"));
const kuName = new Map();
for (const card of manifest.cards) {
  const title = readFileSync(card.card, "utf8").match(/^title:\s*"([^"]+)"/m)?.[1] ?? card.slug;
  kuName.set(card.ku_id, title);
}
const titleCache = new Map();
const nameOf = (ku) => {
  if (kuName.has(ku)) return kuName.get(ku);
  if (!titleCache.has(ku)) {
    const path = `knowledge/${ku}.md`;
    titleCache.set(ku, existsSync(path) ? (readFileSync(path, "utf8").match(/^title:\s*"([^"]+)"/m)?.[1] ?? ku) : ku);
  }
  return titleCache.get(ku);
};

const EDGES = [
  {
    id: "rel-enrico-tovez-larte-decorativa-moderna",
    subject: "units/persons/enrico-tovez", predicate: "creation",
    object: "units/publications/larte-decorativa-moderna", span: "L617",
    evidence: q(617, "他与一群志同道合的批评家成立了《新装饰艺术》", "）"),
    confidence: "high", claim_scope: "direct",
    note: "「成立了《新装饰艺术》」是有限动词陈述，判 direct。",
  },
  {
    id: "rel-carlo-bugatti-snail-room",
    subject: "units/persons/carlo-bugatti", predicate: "creation",
    object: "units/works/snail-room", span: "L621",
    evidence: q(621, "布加迪因为他的被称作蜗牛屋（Snail Room）的室内设计", "金牌"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「他的……室内设计」是所属格句式，判 inferred_attributive。",
  },
  {
    id: "rel-eusebi-guell-parc-guell-commission",
    subject: "units/persons/eusebi-guell", predicate: "commission",
    object: "units/works/parc-guell", span: "L639",
    evidence: q(639, "他委托高迪为他设计一处大型住宅以及一个公共公园", "Parc Güell）"),
    confidence: "high", claim_scope: "direct",
    note: "「他委托高迪为他设计……公共公园——戈埃尔公园」是明确委托动词，判 direct。",
  },
  {
    id: "rel-antoni-gaudi-parc-guell",
    subject: "units/persons/antoni-gaudi", predicate: "creation",
    object: "units/works/parc-guell", span: "L639",
    evidence: q(639, "高迪把公园设计成一个奇幻庄园", "环绕"),
    confidence: "high", claim_scope: "direct",
    note: "「高迪把公园设计成……」是有限动词陈述，判 direct。",
  },
  {
    id: "rel-antoni-gaudi-casa-vicens",
    subject: "units/persons/antoni-gaudi", predicate: "creation",
    object: "units/works/casa-vicens", span: "L639",
    evidence: q(639, "包括卡萨·文森（Casa Vicens, 1883—1885 年）", "卡萨·文森") + "……" + q(639, "在他为他们所设计的住宅中结合了所有的工艺", "家具设计"),
    confidence: "high", claim_scope: "direct",
    note: "同段先列住宅名、后以「他所设计的住宅」总括，判 direct；委托方为未立卡的富有中产阶级，另记 blocked。",
  },
  {
    id: "rel-antoni-gaudi-casa-calvet",
    subject: "units/persons/antoni-gaudi", predicate: "creation",
    object: "units/works/casa-calvet", span: "L639",
    evidence: q(639, "卡萨·卡尔文特（Casa Calvet（1898—1900 年）", "卡萨·卡尔文特") + "……" + q(639, "在他为他们所设计的住宅中结合了所有的工艺", "家具设计"),
    confidence: "high", claim_scope: "direct",
    note: "同上；源文双左括号照录，不代改。",
  },
  {
    id: "rel-antoni-gaudi-casa-batllo",
    subject: "units/persons/antoni-gaudi", predicate: "creation",
    object: "units/works/casa-batllo", span: "L639",
    evidence: q(639, "卡萨·巴特罗（Casa Batlló, 1904—1906 年）", "卡萨·巴特罗") + "……" + q(639, "在他为他们所设计的住宅中结合了所有的工艺", "家具设计"),
    confidence: "high", claim_scope: "direct",
    note: "同上；委托方未立卡，另记 blocked。",
  },
  {
    id: "rel-antoni-gaudi-sagrada-familia",
    subject: "units/persons/antoni-gaudi", predicate: "creation",
    object: "units/works/sagrada-familia", span: "L641",
    evidence: q(641, "高迪的典范之作是至今仍未完工的圣家族大教堂", "教堂"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「高迪的典范之作是……」是所属格判断，判 inferred_attributive。",
  },
  {
    id: "rel-pietro-zen-carlo-zen-kinship",
    subject: "units/persons/pietro-zen", predicate: "kinship",
    object: "units/persons/carlo-zen", span: "L621",
    evidence: q(621, "皮耶托的父亲，米兰家具木匠卡罗·赞", "）"),
    confidence: "high", claim_scope: "direct",
    note: "「皮耶托的父亲……卡罗·赞」是明确的父子关系。",
  },
  {
    id: "rel-clara-driscoll-dragonfly-lamp",
    subject: "units/persons/clara-driscoll", predicate: "creation",
    object: "units/works/dragonfly-lamp", span: "L671",
    evidence: q(671, "克拉拉·德里斯科尔，蜻蜓桌灯，蒂芙尼工作室", "1900 年"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "图注以「人名，作品名，工作室，年份」署名的属性句式，判 inferred_attributive。",
  },
  {
    id: "rel-gustave-stickley-the-craftsman",
    subject: "units/persons/gustave-stickley", predicate: "creation",
    object: "units/publications/the-craftsman", span: "L663",
    evidence: q(663, "在他的杂志《工匠》（The Craftsman）", "）"),
    confidence: "medium", claim_scope: "inferred_attributive",
    note: "「在他的杂志」为所属格，判 inferred_attributive；「主持/编辑」谓词表无对应项。",
  },
  {
    id: "rel-martin-eidelberg-masterworks-of-louis-comfort-tiffany",
    subject: "units/persons/martin-eidelberg", predicate: "creation",
    object: "units/publications/masterworks-of-louis-comfort-tiffany", span: "L934",
    evidence: q(934, "Duncan, Alastair, Martin Eidelberg, and Neil Harris.", "1989."),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "书目作者列记为所属/署名结构，判 inferred_attributive。",
  },
  {
    id: "rel-henry-van-de-velde-geschichte-meines-lebens",
    subject: "units/persons/henry-van-de-velde", predicate: "creation",
    object: "units/publications/geschichte-meines-lebens", span: "L684",
    evidence: q(684, "亨利·凡·德·维尔德很有价值的自传《我的生活史》", "Geschichte Meines Lebens"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「X 的自传《…》」为所属格署名，判 inferred_attributive。",
  },
  {
    id: "rel-adolf-loos-spoken-into-the-void",
    subject: "units/persons/adolf-loos", predicate: "creation",
    object: "units/publications/spoken-into-the-void", span: "L855",
    evidence: q(855, "Loos, Adolf. Spoken into the Void", "1900"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "书目作者署名，判 inferred_attributive。",
  },
  {
    id: "rel-rudolf-von-larisch-unterricht-in-ornamentaler-schrift",
    subject: "units/persons/rudolf-von-larisch", predicate: "creation",
    object: "units/publications/unterricht-in-ornamentaler-schrift", span: "L898",
    evidence: q(898, "Von Larisch, Rudolf. Unterricht in Ornamentaler Schrift", "Schrift"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "书目作者署名，判 inferred_attributive。",
  },
  {
    id: "rel-siegfried-bing-artistic-america",
    subject: "units/persons/siegfried-bing", predicate: "creation",
    object: "units/publications/artistic-america-tiffany-glass-and-art-nouveau", span: "L932",
    evidence: q(932, "Bing, Samuel. Artistic America", "1980."),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "书目作者署名；与 C 批 `siegfried-bing` 复用，不重建卡。",
  },
];

const PREDICATE_GAP = [
  { id: "gap-gustave-stickley-mission-style", subject: "units/persons/gustave-stickley", predicate: "creation", object: "units/terms/mission-style", span: "L663", evidence: q(663, "创造了传教士风格（Mission style）的家具", "家具"), note: "creation 的 range 只有 work/publication，风格是 term，谓词缺口；不建边。" },
  { id: "gap-alexandre-de-riquer-youth-magazine", subject: "units/persons/alexandre-de-riquer-i-inglada", predicate: "art_direction", object: "units/publications/barcelona-youth-magazine", span: "L651", evidence: q(651, "德·瑞克是两份最有影响力的艺术杂志《青年》（Youth）", "艺术指导"), note: "「艺术指导」谓词表无对应项，不建边。" },
  { id: "gap-alexandre-de-riquer-light-magazine", subject: "units/persons/alexandre-de-riquer-i-inglada", predicate: "art_direction", object: "units/publications/barcelona-light-magazine", span: "L651", evidence: q(651, "德·瑞克是两份最有影响力的艺术杂志《青年》（Youth）", "艺术指导"), note: "同上；两刊并列，只登记不建边。" },
  { id: "gap-domenech-association-founder", subject: "units/persons/lluis-domenech-i-montaner", predicate: "founded", object: "units/institutions/association-applied-arts-industry", span: "L637", evidence: q(637, "该中心由建筑师路易斯·多梅内克·艾·蒙塔内尔", "创建"), note: "「创建」的宾语是 institution，谓词表无机构类创建边，不建边。" },
  { id: "gap-gallissa-association-founder", subject: "units/persons/antoni-maria-gallissa", predicate: "founded", object: "units/institutions/association-applied-arts-industry", span: "L637", evidence: q(637, "和他的合作者安东尼·马里亚·格力撒（Antoní María Gallissà, 1861—1903年）创建", "创建"), note: "同上；合作创建语义不硬凑边。" },
  { id: "gap-mamontov-abramtsevo-founder", subject: "units/persons/savva-mamontov", predicate: "founded", object: "units/institutions/abramtsevo", span: "L588", evidence: q(588, "萨瓦·马蒙托夫在他莫斯科附近的庄园中成立了一个木工工作室", "阿布拉姆采沃"), note: "成立对象是 institution，谓词缺口；不建边。" },
  { id: "gap-daronco-imperial-school-founder", subject: "units/persons/raimondo-daronco", predicate: "founded", object: "units/institutions/imperial-school-of-arts-and-crafts", span: "L657", evidence: q(657, "被要求创建一所新的皇家艺术与手工艺学院", "学院"), note: "创建对象是 institution，谓词缺口；不建边。" },
  { id: "gap-casas-quatre-gats-founder", subject: "units/persons/ramon-casas-i-carbo", predicate: "co_founded", object: "units/institutions/quatre-gats", span: "L653", evidence: q(653, "卡萨斯自己就是巴塞罗那酒吧“四只猫”（El Quatre Gats）的一名联合创办人", "联合创办人"), note: "「联合创办人」谓词表无对应项，不建边。" },
  { id: "gap-de-riquer-poster-exhibition-organizer", subject: "units/persons/alexandre-de-riquer-i-inglada", predicate: "organized", object: "units/events/barcelona-poster-exhibition-1896", span: "L651", evidence: q(651, "正是德·瑞克协调了1896年的巴塞罗那现代欧洲海报展", "海报展"), note: "「协调展览」谓词表无对应项，不建边。" },
];

const BLOCKED = [
  { id: "blocked-barcelona-patrons-casa-vicens", subject_text: "巴塞罗那富有的中产阶级", predicate: "commission", object: "units/works/casa-vicens", span: "L639", evidence: q(639, "巴塞罗那其他那些富有的中产阶级也将他们的房屋设计委托给高迪，包括卡萨·文森", "卡萨·文森"), note: "委托方是群体而非已立卡 person，端点缺失，只登记不建边。", blocked_by: ["missing_subject_card"], unblock_action: "待补具体委托方 person 卡后再建 commission 边。" },
  { id: "blocked-barcelona-patrons-casa-calvet", subject_text: "巴塞罗那富有的中产阶级", predicate: "commission", object: "units/works/casa-calvet", span: "L639", evidence: q(639, "巴塞罗那其他那些富有的中产阶级也将他们的房屋设计委托给高迪，包括卡萨·文森", "卡萨·卡尔文特"), note: "同上；委托方未立卡，只登记不建边。", blocked_by: ["missing_subject_card"], unblock_action: "待补具体委托方 person 卡。" },
  { id: "blocked-barcelona-patrons-casa-batllo", subject_text: "巴塞罗那富有的中产阶级", predicate: "commission", object: "units/works/casa-batllo", span: "L639", evidence: q(639, "巴塞罗那其他那些富有的中产阶级也将他们的房屋设计委托给高迪，包括卡萨·文森", "卡萨·巴特罗"), note: "同上；委托方未立卡，只登记不建边。", blocked_by: ["missing_subject_card"], unblock_action: "待补具体委托方 person 卡。" },
  { id: "blocked-goldwater-symbolism", subject_text: "Robert Goldwater", predicate: "creation", object: "units/publications/symbolism-goldwater", span: "L716", evidence: q(716, "Goldwater, Robert. Symbolism", "1979."), note: "作者未立 person 卡，端点缺失，只登记不建边。", blocked_by: ["missing_subject_card"], unblock_action: "待补作者卡后再建 creation 边。" },
  { id: "blocked-tschudi-madsen-sources", subject_text: "Stephen Tschudi Madsen", predicate: "creation", object: "units/publications/sources-of-art-nouveau", span: "L762", evidence: q(762, "Tschudi-Madsen, Stephen. Sources of Art Nouveau", "1976."), note: "作者未立 person 卡，端点缺失，只登记不建边。", blocked_by: ["missing_subject_card"], unblock_action: "待补作者卡后再建 creation 边。" },
];

// 引文自检：evidence 按「……」切片，逐片必须逐字出现在所引行内。
const quoteErrors = [];
for (const item of [...EDGES, ...PREDICATE_GAP, ...BLOCKED]) {
  const lineNums = [...String(item.span).matchAll(/L(\d+)/g)].map((m) => Number(m[1]));
  if (lineNums.length !== 1) { quoteErrors.push(`${item.id}: span 必须只命中一行`); continue; }
  const cited = lines[lineNums[0] - 1] ?? "";
  for (const segment of String(item.evidence).split("……")) {
    const text = segment.trim();
    if (text && !cited.includes(text)) quoteErrors.push(`${item.id}: 引文不在 ${item.span} -> ${text.slice(0, 60)}`);
  }
}
if (quoteErrors.length) {
  console.error(`QUOTE ERRORS (${quoteErrors.length}):`);
  for (const e of quoteErrors) console.error(`- ${e}`);
  process.exit(1);
}

// 端点自检：正式边与谓词缺口两端必须存在；blocked 的 object 必须存在、subject 必须未立卡。
const endpointErrors = [];
for (const item of [...EDGES, ...PREDICATE_GAP]) {
  for (const key of ["subject", "object"]) {
    if (!existsSync(`knowledge/${item[key]}.md`)) endpointErrors.push(`${item.id}: ${key} 卡不存在 -> ${item[key]}`);
  }
}
for (const item of BLOCKED) {
  if (!existsSync(`knowledge/${item.object}.md`)) endpointErrors.push(`${item.id}: object 卡不存在`);
  if (!item.subject_text) endpointErrors.push(`${item.id}: 缺 subject_text`);
  if (!Array.isArray(item.blocked_by) || !item.blocked_by.length) endpointErrors.push(`${item.id}: 缺 blocked_by`);
}
if (endpointErrors.length) {
  console.error(`ENDPOINT ERRORS (${endpointErrors.length}):`);
  for (const e of endpointErrors) console.error(`- ${e}`);
  process.exit(1);
}

const candidates = JSON.parse(readFileSync("knowledge/relations/_candidates.json", "utf8"));
const relations = JSON.parse(readFileSync("knowledge/relations/relations.json", "utf8"));
const reviewPath = "knowledge/relations/_reviews.jsonl";
const reviews = readFileSync(reviewPath, "utf8").split(/\r?\n/).filter(Boolean);
const haveCand = new Set(candidates.candidates.map((c) => c.id));
const haveEdge = new Set(relations.edges.map((e) => e.relation_id));
const haveReview = new Set(reviews.map((line) => JSON.parse(line).relation_id));
let addedEdges = 0, addedCands = 0;

for (const edge of EDGES) {
  if (!haveCand.has(edge.id)) {
    candidates.candidates.push({ id: edge.id, subject: edge.subject, predicate_candidate: edge.predicate, object: edge.object, source_id: SOURCE_ID, source_span: edge.span, evidence: edge.evidence, status: "formal_kds", contract_status: "kds_16", note: edge.note });
    addedCands++;
  }
  if (!haveEdge.has(edge.id)) {
    relations.edges.push({ relation_id: edge.id, subject: edge.subject, predicate: edge.predicate, object: edge.object, source_id: SOURCE_ID, source_span: edge.span, evidence: edge.evidence, confidence: edge.confidence, claim_scope: edge.claim_scope });
    addedEdges++;
  }
  if (!haveReview.has(edge.id)) {
    reviews.push(JSON.stringify({ relation_id: edge.id, predicate: edge.predicate, verdict: "supported", reviewed: true, review_method: "KDS_16_semantic_reading", contract: "kds-16", domain_range_ok: true, kds_status: "covered", claim_scope: edge.claim_scope, reason: `${edge.note}KDS ${edge.predicate} 的 domain/range 与本边两端卡类型相符。`, source_id: SOURCE_ID, source_span: edge.span }));
  }
}
for (const gap of PREDICATE_GAP) {
  if (!haveCand.has(gap.id)) { candidates.candidates.push({ id: gap.id, subject: gap.subject, predicate_candidate: gap.predicate, object: gap.object, source_id: SOURCE_ID, source_span: gap.span, evidence: gap.evidence, status: "unsupported", contract_status: "predicate_gap", note: gap.note }); addedCands++; }
  if (!haveReview.has(gap.id)) reviews.push(JSON.stringify({ relation_id: gap.id, predicate: gap.predicate, verdict: "unsupported", reviewed: true, review_method: "KDS_16_semantic_reading", contract: "kds-16", kds_status: "evidence_insufficient", domain_range_ok: false, claim_scope: "source_claim", reason: gap.note, source_id: SOURCE_ID, source_span: gap.span }));
}
for (const rel of BLOCKED) {
  if (!haveCand.has(rel.id)) { candidates.candidates.push({ id: rel.id, subject_text: rel.subject_text, predicate_candidate: rel.predicate, object: rel.object, object_text: nameOf(rel.object), source_id: SOURCE_ID, source_span: rel.span, evidence: rel.evidence, status: "blocked_endpoint", contract_status: "kds_16", blocked_by: rel.blocked_by, note: rel.note, unblock_action: rel.unblock_action }); addedCands++; }
  if (!haveReview.has(rel.id)) reviews.push(JSON.stringify({ relation_id: rel.id, predicate: rel.predicate, verdict: "blocked", reviewed: true, review_method: "KDS_16_semantic_reading", contract: "kds-16", kds_status: "endpoint_missing", domain_range_ok: false, claim_scope: "source_claim", reason: rel.note, source_id: SOURCE_ID, source_span: rel.span }));
}

// 卡片关系段回写：只改本章受边/缺口影响的卡，口径由关系层派生。
const ch12Ku = new Set(manifest.cards.map((c) => c.ku_id));
const noteById = new Map(candidates.candidates.map((c) => [c.id, c.note]));
const byEndpoint = new Map();
for (const edge of relations.edges) {
  if (edge.source_id !== SOURCE_ID) continue;
  for (const [self, other, dir] of [[edge.subject, edge.object, "out"], [edge.object, edge.subject, "in"]]) {
    if (!ch12Ku.has(self)) continue;
    if (!byEndpoint.has(self)) byEndpoint.set(self, []);
    byEndpoint.get(self).push({ edge, other, dir });
  }
}
for (const gap of PREDICATE_GAP) for (const self of [gap.subject, gap.object]) if (ch12Ku.has(self)) { if (!byEndpoint.has(self)) byEndpoint.set(self, []); byEndpoint.get(self).push({ gap }); }
for (const rel of BLOCKED) if (ch12Ku.has(rel.object)) { if (!byEndpoint.has(rel.object)) byEndpoint.set(rel.object, []); byEndpoint.get(rel.object).push({ blocked: rel }); }
const PRED_LABEL = { creation: "创作者", commission: "委托人", kinship: "亲缘" };
let rewritten = 0;
for (const card of manifest.cards) {
  const items = byEndpoint.get(card.ku_id) ?? [];
  if (!items.length) continue;
  const text = readFileSync(card.card, "utf8");
  const start = text.indexOf("## 关系");
  const end = text.indexOf("## 验证状态");
  if (start < 0 || end < 0 || end < start) throw new Error(`${card.slug}: 找不到关系段`);
  const out = [];
  for (const item of items) {
    if (item.edge) {
      const e = item.edge;
      const label = PRED_LABEL[e.predicate] ?? e.predicate;
      out.push(item.dir === "out"
        ? `- \`${e.predicate}\`（${label}）→ ${nameOf(item.other)}：${e.claim_scope}，${e.source_span}。${noteById.get(e.relation_id) ?? ""}`
        : `- ${nameOf(item.other)} → 本卡，\`${e.predicate}\`（${label}）：${e.claim_scope}，${e.source_span}。${noteById.get(e.relation_id) ?? ""}`);
    } else if (item.gap) {
      out.push(`- 未建边（谓词缺口 \`${item.gap.id}\`）：${item.gap.note}`);
    } else if (item.blocked) {
      out.push(`- 未建边（端点缺失 \`${item.blocked.id}\`）：${item.blocked.note}${item.blocked.unblock_action}`);
    }
  }
  const next = `${text.slice(0, start)}## 关系\n\n${out.join("\n")}\n\n${text.slice(end)}`;
  if (next !== text) { writeFileSync(card.card, next, "utf8"); rewritten++; }
}

const pending = candidates.candidates.filter((c) => c.status === "candidate_predicate_pending").length;
const unsupported = candidates.candidates.filter((c) => c.status === "unsupported").length;
const blockedCount = candidates.candidates.filter((c) => c.status === "blocked_endpoint").length;
const gapCount = candidates.candidates.filter((c) => c.status === "unsupported" && c.contract_status === "predicate_gap").length;
candidates.generated = DATE;
candidates.note = `${relations.edges.length} 条 formal_kds；${pending} 条 candidate_predicate_pending；${unsupported} 条 unsupported（其中 ${gapCount} 条 predicate_gap）；${blockedCount} 条 blocked_endpoint。`;
relations.generated = DATE;
relations.candidate_relations_pending = pending;
relations.evidence_insufficient_relations = unsupported;
relations.insufficient_by_reason = { evidence_insufficient: unsupported - gapCount, predicate_gap: gapCount };
writeFileSync("knowledge/relations/_candidates.json", `${JSON.stringify(candidates, null, 2)}\n`, "utf8");
writeFileSync("knowledge/relations/relations.json", `${JSON.stringify(relations, null, 2)}\n`, "utf8");
writeFileSync(reviewPath, `${reviews.join("\n")}\n`, "utf8");
console.log(`added_edges=${addedEdges} added_candidates=${addedCands} edges=${relations.edges.length} candidates=${candidates.candidates.length} reviews=${reviews.length} pending=${pending} unsupported=${unsupported} blocked=${blockedCount} predicate_gap=${gapCount} cards_rewritten=${rewritten}`);
