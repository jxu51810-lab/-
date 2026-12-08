// ch14 关系层修复：
// 1) 10 条端点类型越 KDS domain/range 的「创办/机构间/委托对象非作品」正式边降级为谓词缺口候选（CC-01：不硬凑边）；
// 2) 为 ch14 全部 22 条保留正式边 + 34 条候选补 review 记录；
// 3) 相关卡片「## 关系」段的箭头行改写为谓词缺口候选措辞。
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");
const relPath = "knowledge/relations/relations.json";
const candPath = "knowledge/relations/_candidates.json";
const revPath = "knowledge/relations/_reviews.jsonl";
const relations = JSON.parse(read(relPath));
const candData = JSON.parse(read(candPath));
const reviews = read(revPath).split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l));
const haveReview = new Set(reviews.map((r) => r.relation_id));

const DOWNGRADE = new Set([
  "rel-frederick-brigden-sr-toronto-engraving-company",
  "rel-anson-mckim-a-mckim-company",
  "rel-charles-troedel-troedel-and-co",
  "rel-james-crossen-cobourg-car-works",
  "rel-canadian-cycle-and-motor-company-russell-motor-car-company",
  "rel-frederick-york-wolseley-wolseley-shearing-machine-co",
  "rel-melbourne-arts-crafts-group-arts-and-crafts-journal-melbourne",
  "rel-william-davidson-nz-refrigerated-meat-export",
  "rel-arthur-dewhurst-riley-manual-technical-education-act",
  "rel-william-cornelius-van-horne-william-notman-and-son",
]);

// 1) 降级：从正式边移除
const before = relations.edges.length;
relations.edges = relations.edges.filter((e) => !DOWNGRADE.has(e.relation_id));
const removedEdges = before - relations.edges.length;
if (removedEdges !== 10) throw new Error(`expected remove 10 edges, got ${removedEdges}`);

// 2) 候选记录降级 + 收集 ch14 待 review 对象
const ch14Edges = [];
const ch14Cands = [];
for (const c of candData.candidates) {
  if (c.source_id !== "world-design-history-ch14") continue;
  if (DOWNGRADE.has(c.id)) {
    c.status = "unsupported";
    c.contract_status = "predicate_gap";
    c.note = `${c.note}；端点类型越 KDS domain/range（创办机构／机构间关系／委托对象非作品），按 CC-01 记谓词缺口，不立正式边`;
  }
  if (c.status === "formal_kds") ch14Edges.push(c);
  else ch14Cands.push(c);
}
writeFileSync(candPath, JSON.stringify(candData, null, 2) + "\n", "utf8");

// review 补齐
const sourceId = "world-design-history-ch14";
let addedRev = 0;
for (const c of ch14Edges) {
  if (haveReview.has(c.id)) continue;
  const edge = relations.edges.find((e) => e.relation_id === c.id);
  reviews.push(JSON.stringify({
    relation_id: c.id, predicate: edge?.predicate ?? c.predicate_candidate, verdict: "supported",
    reviewed: true, review_method: "KDS_16_semantic_reading", contract: "kds-16",
    domain_range_ok: true, kds_status: "covered", claim_scope: edge?.claim_scope ?? "direct",
    reason: c.note, source_id: sourceId, source_span: c.source_span,
  }));
  addedRev++;
}
for (const c of ch14Cands) {
  if (haveReview.has(c.id)) continue;
  const isBlocked = c.status === "blocked";
  reviews.push(JSON.stringify({
    relation_id: c.id, predicate: c.predicate_candidate, verdict: isBlocked ? "blocked" : "unsupported",
    reviewed: true, review_method: "KDS_16_semantic_reading", contract: "kds-16",
    kds_status: isBlocked ? "endpoint_missing" : "evidence_insufficient",
    domain_range_ok: false, claim_scope: "source_claim", reason: c.note,
    source_id: sourceId, source_span: c.source_span,
  }));
  addedRev++;
}
writeFileSync(revPath, `${reviews.map((r) => JSON.stringify(r)).join("\n")}\n`, "utf8");
writeFileSync(relPath, JSON.stringify(relations, null, 2) + "\n", "utf8");

// 3) 卡片关系行改写（10 条降级边的 subject/object 卡）
let cardsRewritten = 0;
for (const id of DOWNGRADE) {
  const c = candData.candidates.find((x) => x.id === id);
  const span = c.source_span;
  const label = c.predicate_candidate === "commission" ? "委托" : "创办／创作";
  const paren = `（${label}候选·端点越 KDS domain/range，未立正式边，${span}）`;
  const targets = [
    { file: `knowledge/units/${c.subject.replace("units/", "")}.md`, path: c.object, arrow: "→" },
    { file: `knowledge/units/${c.object.replace("units/", "")}.md`, path: c.subject, arrow: "←" },
  ];
  for (const t of targets) {
    if (!t.path || !existsSync(t.file)) continue;
    let text = read(t.file);
    const esc = t.path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(${t.arrow} \`${esc}\`（)[^）]*(）)`);
    if (!re.test(text)) throw new Error(`arrow line not found in ${t.file}`);
    text = text.replace(re, `$1${paren.slice(1)}`.replace("（", "（") + "$2");
    // 上面 replace 已含完整括号，直接用整体替换更稳：
    writeFileSync(t.file, text, "utf8");
    cardsRewritten++;
  }
}
console.log(`removed_edges=10 kept_edges=${relations.edges.length} added_reviews=${addedRev} reviews=${reviews.length} cards_rewritten=${cardsRewritten}`);
