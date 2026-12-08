// 第 15 章关系层注入：正式边 / 谓词缺口，幂等（仿 add_ch14 模式）。
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const SOURCE = "sources/world-design-history-ch15/full.md";
const lines = readFileSync(SOURCE, "utf8").split(/\r?\n/);
function q(n, start, end) {
  const s = lines[n - 1] ?? "";
  const i = s.indexOf(start);
  if (i < 0) throw new Error(`q(L${n}) start not found: ${start}`);
  const j = s.indexOf(end, i + start.length);
  if (j < 0) throw new Error(`q(L${n}) end not found: ${end}`);
  return s.slice(i, j + end.length);
}
const SRC = "world-design-history-ch15";
const PRED_LABEL = { creation: "创办／创作", kinship: "亲缘", mentorship: "师承", commission: "委托", preceded_by: "先于" };

const E = [
  ["angelo-agostini-revista-ilustrada", "units/persons/angelo-agostini", "units/publications/revista-ilustrada", "creation", "L244", "direct",
    q(244, "安吉洛·阿格斯蒂尼（Ángelo Agostini, 1843—1910年）创办于1876年的《图画评论》", "（Revista Ilustrada）"), "「创办于1876年」直陈。"],
  ["jose-guadalupe-posada-calavera-broadsides", "units/persons/jose-guadalupe-posada", "units/works/posada-calavera-broadsides", "creation", "L49", "direct",
    q(49, "波萨达最先使用了骷髅的形象", "这是一年一度的亡灵节庆典所使用的传统形象"), "「波萨达最先使用」直陈。"],
  ["manuel-manilla-jose-guadalupe-posada", "units/persons/manuel-manilla", "units/persons/jose-guadalupe-posada", "mentorship", "L49", "direct",
    q(49, "波萨达从阿罗约手下的著名刻工曼努埃尔·马尼拉（Manuel Manilla，约1830—1895年）那里学到了锌版雕刻技术", ""), "「从…那里学到」直陈。"],
  ["fukuzawa-yukichi-seiyo-jijo", "units/persons/fukuzawa-yukichi", "units/publications/seiyo-jijo", "creation", "L330", "direct",
    q(330, "福泽的第一本书《西洋事情》（Seiyojijo）", "在1866年销售量巨大"), "「福泽的第一本书」直陈。"],
];

const GAPS = [
  ["julio-ruelas-revista-moderna", "units/persons/julio-ruelas", "units/publications/revista-moderna", "creation", "L51",
    q(51, "他是自1898年至1911年在墨西哥城发行的《现代评论》（Revista Moderna）的首席插画家", ""), "首席插画家＝任职谓词缺口。", "谓词缺口：任职。"],
  ["jose-guadalupe-posada-arroyo-press", "units/persons/jose-guadalupe-posada", null, "creation", "L49",
    q(49, "波萨达的创作生涯主要是在安东尼奥·贝内加斯·阿罗约（Antonio Vanegas Arroyo, 1850—1917年）的印刷企业中度过的", ""), "受雇于印刷企业＝任职谓词缺口；企业无机构卡（阿罗约立的是 person 卡）。", "谓词缺口：任职；institution（object）无卡。"],
  ["henrique-fleuiss-semana-ilustrada", "units/persons/henrique-fleuiss", "units/publications/semana-ilustrada", "creation", "L242",
    q(242, "他的画常常出现在《图画周刊》（Semana Ilustrada）上", ""), "「画常出现在刊物上」＝供稿关系，无对应谓词。", "谓词缺口：投稿/供稿。"],
];

for (const [id, s, o] of E.map((r) => [r[0], r[1], r[2]])) {
  if (!existsSync("knowledge/" + s + ".md")) throw new Error(`subject 缺卡: ${s} (${id})`);
  if (!existsSync("knowledge/" + o + ".md")) throw new Error(`object 缺卡: ${o} (${id})`);
}

const relPath = "knowledge/relations/relations.json";
const rel = JSON.parse(readFileSync(relPath, "utf8"));
const candPath = "knowledge/relations/_candidates.json";
const cand = JSON.parse(readFileSync(candPath, "utf8"));
const revPath = "knowledge/relations/_reviews.jsonl";
const reviews = readFileSync(revPath, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l));
const haveReview = new Set(reviews.map((r) => r.relation_id));

let addedEdges = 0, addedCand = 0, addedRev = 0;
const touched = new Set();

for (const [key, s, o, p, span, scope, ev, note] of E) {
  const id = `rel-${key}`;
  if (!rel.edges.find((e) => e.relation_id === id)) {
    const n = Number(span.slice(1));
    if (!lines[n - 1].includes(ev)) throw new Error(`引文回查失败 ${id}`);
    rel.edges.push({
      relation_id: id, subject: s, predicate: p, object: o,
      source_id: SRC, source_span: span, evidence: ev,
      confidence: scope === "direct" ? "high" : "medium", claim_scope: scope,
    });
    addedEdges++;
  }
  touched.add(s); touched.add(o);
  if (!cand.candidates.find((c) => c.id === id)) {
    cand.candidates.push({
      id, subject: s, predicate_candidate: p, object: o,
      source_id: SRC, source_span: span, evidence: ev,
      status: "formal_kds", contract_status: "kds_16", note: note || "",
    });
    addedCand++;
  }
  if (!haveReview.has(id)) {
    reviews.push(JSON.stringify({
      relation_id: id, predicate: p, verdict: "supported",
      reviewed: true, review_method: "KDS_16_semantic_reading", contract: "kds-16",
      domain_range_ok: true, kds_status: "covered", claim_scope: scope,
      reason: note, source_id: SRC, source_span: span,
    }));
    addedRev++;
  }
}

for (const [key, s, o, p, span, ev, note, gapReason] of GAPS) {
  const id = `rel-${key}`;
  if (!cand.candidates.find((c) => c.id === id)) {
    const n = Number(span.slice(1));
    if (!lines[n - 1].includes(ev)) throw new Error(`缺口引文回查失败 ${id}`);
    cand.candidates.push({
      id, subject: s, predicate_candidate: p, object: o || undefined,
      source_id: SRC, source_span: span, evidence: ev,
      status: "unsupported", contract_status: "predicate_gap",
      note: `${note}；${gapReason}`,
    });
    addedCand++;
  }
  if (!haveReview.has(id)) {
    reviews.push(JSON.stringify({
      relation_id: id, predicate: p, verdict: "unsupported",
      reviewed: true, review_method: "KDS_16_semantic_reading", contract: "kds-16",
      kds_status: "evidence_insufficient", domain_range_ok: false, claim_scope: "source_claim",
      reason: `${note}；${gapReason}`, source_id: SRC, source_span: span,
    }));
    addedRev++;
  }
  if (o) touched.add(o);
}

writeFileSync(relPath, JSON.stringify(rel, null, 2) + "\n", "utf8");
writeFileSync(candPath, JSON.stringify(cand, null, 2) + "\n", "utf8");
writeFileSync(revPath, `${reviews.map((r) => JSON.stringify(r)).join("\n")}\n`, "utf8");

// 卡片「## 关系」段回写（幂等）
let rewritten = 0;
for (const slugPath of touched) {
  const p = "knowledge/" + slugPath + ".md";
  if (!existsSync(p)) continue;
  let text = readFileSync(p, "utf8");
  const start = text.indexOf("## 关系");
  const end = text.indexOf("## 验证状态");
  if (start < 0 || end < 0 || end < start) continue;
  const mine = E.filter((r) => r[1] === slugPath || r[2] === slugPath).map(([key, s, o, pre, span, scope]) => {
    const dir = s === slugPath ? "→" : "←";
    const other = s === slugPath ? o : s;
    return `${dir} \`${other}\`（${PRED_LABEL[pre]}，${scope}，${span}）`;
  });
  if (!mine.length) continue;
  const lines2 = text.slice(start, end).split("\n");
  if (mine.every((m) => lines2.some((l) => l.trim() === m.trim()))) continue;
  const kept = lines2.filter((l) => l.trim() && !l.startsWith("## ") && !mine.includes(l.trim()) && !l.includes("无正式关系候选"));
  text = text.slice(0, start) + ["## 关系", "", ...kept, ...mine, ""].join("\n") + text.slice(end);
  writeFileSync(p, text, "utf8");
  rewritten++;
}

console.log(`ch15: added_edges=${addedEdges} added_candidates=${addedCand} added_reviews=${addedRev} edges=${rel.edges.length} candidates=${cand.candidates.length} cards_rewritten=${rewritten}`);
