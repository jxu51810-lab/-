// ch13 书目卡 author 字段清理 + CC-01 登记 + creation 边注入（幂等）。
// 背景：A–O 批误把 author 写成受监视字段（CC-01 watched）。77 张元层书目卡按 ch12
// 先例删行（作者信息本就在逐字引文里）；10 张内容层卡按裁决 B 搬关系层：
// 9 张建 creation 边（端点卡全部在库），1 张（popular-industrial-art-education）
// 源文 L157 只说「他的绘画教学方法……在许多出版物中都有记载，其中一本」，作者归属
// 不明确，判 absent_recorded 不建边。
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";

const SOURCE_ID = "world-design-history-ch13";
const DATE = "2026-12-07";
const SOURCE_PATH = "sources/world-design-history-ch13/full.md";
const lines = readFileSync(SOURCE_PATH, "utf8").split(/\r?\n/);
function q(n, start, end = start) {
  const s = lines[n - 1] ?? "";
  const i = s.indexOf(start);
  if (i < 0) throw new Error(`q(L${n}) start not found: ${start}`);
  const j = s.indexOf(end, i);
  if (j < 0) throw new Error(`q(L${n}) end not found: ${end}`);
  return s.slice(i, Math.max(j + end.length, i + start.length));
}

// ── 第 1 步：删除全部 ch13 publication 卡的 author 表行 ──────────────────
let removed = 0;
const removedRows = new Map(); // slug -> raw author 值（供登记用）
for (const f of readdirSync("knowledge/units/publications")) {
  const path = `knowledge/units/publications/${f}`;
  const text = readFileSync(path, "utf8");
  if (!text.includes("world-design-history-ch13")) continue;
  const m = text.match(/^\| `author` \| (.+?) \| S1，L\d+ \|\r?\n/m);
  if (!m) continue;
  removedRows.set(f.replace(".md", ""), m[1].trim());
  writeFileSync(path, text.replace(m[0], ""), "utf8");
  removed++;
}
console.log(`author rows removed=${removed}`);

// ── 第 2 步：11 条 creation 边 ──────────────────────────────────────────
const EDGES = [
  { id: "rel-catharine-beecher-american-womans-home", subject: "units/persons/catharine-beecher", predicate: "creation", object: "units/publications/american-womans-home", span: "L450", evidence: q(450, "她和妹妹哈丽叶特·比切·斯托（Harriet Beecher Stowe）在1869年合写了《美国妇女的家》", "合写了《美国妇女的家》"), confidence: "high", claim_scope: "direct", note: "「合写了」是有限动词陈述，判 direct；CC-01 裁决 B 由 author 字段搬入关系层。" },
  { id: "rel-harriet-beecher-stowe-american-womans-home", subject: "units/persons/harriet-beecher-stowe", predicate: "creation", object: "units/publications/american-womans-home", span: "L450", evidence: q(450, "她和妹妹哈丽叶特·比切·斯托（Harriet Beecher Stowe）在1869年合写了《美国妇女的家》", "合写了《美国妇女的家》"), confidence: "high", claim_scope: "direct", note: "合写两人并列各记一边；CC-01 裁决 B 由 author 字段搬入关系层。" },
  { id: "rel-john-ruskin-the-two-paths", subject: "units/persons/john-ruskin", predicate: "creation", object: "units/publications/the-two-paths", span: "L246", evidence: q(246, "拉斯金的《两条道路》（The Two Paths）一书", "一书"), confidence: "high", claim_scope: "inferred_attributive", note: "「拉斯金的《两条道路》」是所属格句式，判 inferred_attributive；CC-01 裁决 B 由 author 字段搬入关系层。" },
  { id: "rel-joseph-meacham-way-marks", subject: "units/persons/joseph-meacham", predicate: "creation", object: "units/publications/way-marks", span: "L33", evidence: q(33, "教徒约瑟夫·米查姆（Joseph Meacham）在他的著作《路标》（Way-Marks）（1790年左右）中写道", "著作《路标》"), confidence: "high", claim_scope: "inferred_attributive", note: "「他的著作《路标》」是所属格句式，判 inferred_attributive；CC-01 裁决 B 由 author 字段搬入关系层。" },
  { id: "rel-charles-eastlake-household-taste", subject: "units/persons/charles-eastlake", predicate: "creation", object: "units/publications/household-taste", span: "L200", evidence: q(200, "查尔斯·伊斯特莱克（Charles Eastlake）的《家居品位点津》(Household Taste)一书", "(Household Taste)一书"), confidence: "high", claim_scope: "inferred_attributive", note: "「伊斯特莱克的《家居品位点津》」是所属格句式，判 inferred_attributive；CC-01 裁决 B 由 author 字段搬入关系层。" },
  { id: "rel-horatio-greenough-yankee-stonecutter-travels", subject: "units/persons/horatio-greenough", predicate: "creation", object: "units/publications/yankee-stonecutter-travels", span: "L23", evidence: q(23, "在出版于 1852 年，一部名为《一个美国佬石匠的旅行、观察与经历》（The Travels, Observations, and Experience of a Yankee Stonecutter）的文集中，格里诺充分地表达了他的观点", "格里诺充分地表达了他的观点"), confidence: "medium", claim_scope: "inferred_attributive", note: "文集收集格里诺的观点陈述，属间接归属，判 inferred_attributive；CC-01 裁决 B 由 author 字段搬入关系层。" },
  { id: "rel-oscar-lovell-triggs-chapters-history-arts-crafts", subject: "units/persons/oscar-lovell-triggs", predicate: "creation", object: "units/publications/chapters-history-arts-crafts", span: "L252", evidence: q(252, "1902年，特里格斯出版了一本著作，名为《工艺美术运动的篇章》（Chapters in the History of the Arts and Crafts Movement）", "《工艺美术运动的篇章》"), confidence: "high", claim_scope: "direct", note: "「出版了一本著作，名为……」是有限动词陈述，判 direct；CC-01 裁决 B 由 author 字段搬入关系层。" },
  { id: "rel-elbert-hubbard-the-philistine", subject: "units/persons/elbert-hubbard", predicate: "creation", object: "units/publications/the-philistine", span: "L346", evidence: q(346, "在1895年，他创办了《非利士人》（The Philistine）", "创办了《非利士人》"), confidence: "high", claim_scope: "direct", note: "「创办了刊物」按 ch12 斯蒂克利—《工匠》先例归 creation，判 direct；CC-01 裁决 B 由 author 字段搬入关系层。" },
  { id: "rel-w-e-b-dubois-negro-artisan", subject: "units/persons/w-e-b-dubois", predicate: "creation", object: "units/publications/negro-artisan", span: "L159", evidence: q(159, "由黑人知识分子W.E.B.杜波依斯（W.E.B.DuBois）于1902年编写", "于1902年编写"), confidence: "high", claim_scope: "direct", note: "「由……编写」是明确的创作者归属，判 direct；CC-01 裁决 B 由 author 字段搬入关系层。" },
  { id: "rel-walter-smith-teachers-manual-free-hand-drawing", subject: "units/persons/walter-smith", predicate: "creation", object: "units/publications/teachers-manual-free-hand-drawing", span: "L155", evidence: q(155, "他的《手绘素描与设计教师手册》（Teacher's Manual of Free Hand Drawing and Designing）包含几百幅刻花模板", "包含几百幅刻花模板"), confidence: "high", claim_scope: "inferred_attributive", note: "「他的《手册》」是所属格句式，判 inferred_attributive；CC-01 裁决 B 由 author 字段搬入关系层。" },
];

// 引文自检
const quoteErrors = [];
for (const item of EDGES) {
  const lineNums = [...String(item.span).matchAll(/L(\d+)/g)].map((m) => Number(m[1]));
  if (lineNums.length !== 1) { quoteErrors.push(`${item.id}: span 必须只命中一行`); continue; }
  const cited = lines[lineNums[0] - 1] ?? "";
  for (const segment of String(item.evidence).split("……")) {
    const text = segment.trim();
    if (text && !cited.includes(text)) quoteErrors.push(`${item.id}: 引文不在 ${item.span} -> ${text.slice(0, 60)}`);
  }
}
if (quoteErrors.length) { console.error(`QUOTE ERRORS (${quoteErrors.length}):`); for (const e of quoteErrors) console.error(`- ${e}`); process.exit(1); }
for (const item of EDGES) for (const key of ["subject", "object"]) {
  if (!existsSync(`knowledge/${item[key]}.md`)) { console.error(`ENDPOINT ERROR: ${item.id} ${key} 卡不存在 -> ${item[key]}`); process.exit(1); }
}

const candidates = JSON.parse(readFileSync("knowledge/relations/_candidates.json", "utf8"));
const relations = JSON.parse(readFileSync("knowledge/relations/relations.json", "utf8"));
const reviewPath = "knowledge/relations/_reviews.jsonl";
const reviews = readFileSync(reviewPath, "utf8").split(/\r?\n/).filter(Boolean);
const haveCand = new Set(candidates.candidates.map((c) => c.id));
const haveEdge = new Set(relations.edges.map((e) => e.relation_id));
const haveReview = new Set(reviews.map((l) => JSON.parse(l).relation_id));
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

// ── 第 3 步：CC-01 登记表补 10 条实例 ────────────────────────────────────
const registryPath = "processing/contract-conflicts.json";
const registry = JSON.parse(readFileSync(registryPath, "utf8"));
const conflict = registry.conflicts[0];
const haveInst = new Set(conflict.instances.map((i) => `${i.card}|${i.field}`));
const relByCard = (card, ids) => ({ card: `units/publications/${card}`, card_type: "publication", field: "author", raw_value: removedRows.get(card), value_state: "present", source_span: ids.span, predicate_if_relational: "creation", original_field: "author", disposition: "edge_built", relation_ids: ids.ids, note: ids.note });
let addedInst = 0;
const instDefs = [
  relByCard("american-womans-home", { span: "L450", ids: ["rel-catharine-beecher-american-womans-home", "rel-harriet-beecher-stowe-american-womans-home"], note: "合写两人各记一边（两条 creation direct）。" }),
  relByCard("chapters-history-arts-crafts", { span: "L252", ids: ["rel-oscar-lovell-triggs-chapters-history-arts-crafts"], note: "「出版了一本著作」判 direct。" }),
  relByCard("household-taste", { span: "L200", ids: ["rel-charles-eastlake-household-taste"], note: "所属格句式判 inferred_attributive。" }),
  relByCard("negro-artisan", { span: "L159", ids: ["rel-w-e-b-dubois-negro-artisan"], note: "「由杜波依斯于1902年编写」判 direct。" }),
  relByCard("teachers-manual-free-hand-drawing", { span: "L155", ids: ["rel-walter-smith-teachers-manual-free-hand-drawing"], note: "「他的《手册》」所属格判 inferred_attributive。" }),
  relByCard("the-philistine", { span: "L346", ids: ["rel-elbert-hubbard-the-philistine"], note: "「创办了《非利士人》」按 ch12 先例归 creation direct。" }),
  relByCard("the-two-paths", { span: "L246", ids: ["rel-john-ruskin-the-two-paths"], note: "所属格句式判 inferred_attributive。" }),
  relByCard("way-marks", { span: "L33", ids: ["rel-joseph-meacham-way-marks"], note: "「他的著作」所属格判 inferred_attributive。" }),
  relByCard("yankee-stonecutter-travels", { span: "L23", ids: ["rel-horatio-greenough-yankee-stonecutter-travels"], note: "文集收集观点陈述，间接归属判 inferred_attributive。" }),
];
for (const inst of instDefs) {
  if (!haveInst.has(`${inst.card}|${inst.field}`)) { conflict.instances.push(inst); addedInst++; }
}
{
  const card = "popular-industrial-art-education";
  const key = `units/publications/${card}|author`;
  if (!haveInst.has(key) && removedRows.has(card)) {
    conflict.instances.push({ card: `units/publications/${card}`, card_type: "publication", field: "author", raw_value: removedRows.get(card), value_state: "absent_recorded", source_span: "L157", original_field: "author", disposition: "absent_recorded", note: "源文 L157 只说「他的绘画教学方法……在许多出版物中都有记载，其中一本名为《通俗工业艺术教育》」，未明确该书为史密斯所著；作者归属证据不足，删字段只登记，不建边。" });
    addedInst++;
  }
}
registry.updated = DATE;
registry.generated = DATE;

// ── 第 4 步：受影响卡的关系段追加（幂等，按 relation_id 标记） ────────────
const nameOf = (ku) => readFileSync(`knowledge/${ku}.md`, "utf8").match(/^title:\s*"([^"]+)"/m)?.[1] ?? ku;
const PRED_LABEL = { creation: "创作者" };
let rewritten = 0;
const byEndpoint = new Map();
for (const edge of EDGES) {
  for (const [self, other, dir] of [[edge.subject, edge.object, "out"], [edge.object, edge.subject, "in"]]) {
    if (!byEndpoint.has(self)) byEndpoint.set(self, []);
    byEndpoint.get(self).push({ edge, other, dir });
  }
}
for (const [ku, items] of byEndpoint) {
  const path = `knowledge/${ku}.md`;
  const text = readFileSync(path, "utf8");
  const start = text.indexOf("## 关系");
  const end = text.indexOf("## 验证状态");
  if (start < 0 || end < 0 || end < start) throw new Error(`${ku}: 找不到关系段`);
  // 幂等：add_ch13_relations 的整段重写会写入同内容的无标记行，命中即跳过
  const edge = EDGES.find((e) => e.subject === ku || e.object === ku);
  const other = edge.subject === ku ? edge.object : edge.subject;
  const base = edge.subject === ku
    ? `→ ${nameOf(other)}：${edge.claim_scope}，${edge.span}`
    : `${nameOf(other)} → 本卡，\`${edge.predicate}\`（${PRED_LABEL[edge.predicate]}）：${edge.claim_scope}，${edge.span}`;
  if (text.includes(base) || text.includes(edge.id)) continue;
  const add = items.map(({ edge, other, dir }) => dir === "out"
    ? `- \`${edge.predicate}\`（${PRED_LABEL[edge.predicate]}）→ ${nameOf(other)}：${edge.claim_scope}，${edge.span}。${edge.note}〔${edge.id}〕`
    : `- ${nameOf(other)} → 本卡，\`${edge.predicate}\`（${PRED_LABEL[edge.predicate]}）：${edge.claim_scope}，${edge.span}。${edge.note}〔${edge.id}〕`);
  writeFileSync(path, `${text.slice(0, end)}${add.join("\n")}\n\n${text.slice(end)}`, "utf8");
  rewritten++;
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
writeFileSync(registryPath, `${JSON.stringify(registry, null, 2)}\n`, "utf8");
console.log(`added_edges=${addedEdges} added_candidates=${addedCands} added_cc01_instances=${addedInst} cards_rewritten=${rewritten} edges=${relations.edges.length} candidates=${candidates.candidates.length}`);
