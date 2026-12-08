// 第 16 章关系层注入：正式边 / 谓词缺口，幂等（仿 add_ch14 模式）。
// 创办机构（person→institution）不立正式边，一律记谓词缺口候选（第 14 章先例）。
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const SOURCE = "sources/world-design-history-ch16/full.md";
const lines = readFileSync(SOURCE, "utf8").split(/\r?\n/);
function q(n, start, end) {
  const s = lines[n - 1] ?? "";
  const i = s.indexOf(start);
  if (i < 0) throw new Error(`q(L${n}) start not found: ${start}`);
  const j = s.indexOf(end, i + start.length);
  if (j < 0) throw new Error(`q(L${n}) end not found: ${end}`);
  return s.slice(i, j + end.length);
}
const SRC = "world-design-history-ch16";
const PRED_LABEL = { creation: "创办／创作", kinship: "亲缘", mentorship: "师承", commission: "委托", preceded_by: "先于" };

const E = [
  ["john-lockwood-kipling-journal-of-indian-art", "units/persons/john-lockwood-kipling", "units/publications/journal-of-indian-art", "creation", "L75", "direct",
    q(75, "吉卜林是《印度艺术与工业周刊》（Journal of Indian Art and Industry）的创刊人和编辑", ""), "「创刊人和编辑」直陈。"],
  ["raja-ravi-varma-birth-of-shakuntala", "units/persons/raja-ravi-varma", "units/works/birth-of-shakuntala", "creation", "L164", "inferred_attributive",
    q(164, "有一个关于他的绘画作品《沙坤塔拉的诞生》（Birth of Shakuntala）的例子", ""), "「他的绘画作品」归属格判 inferred。"],
  ["richard-jordan-gatling-gatling-gun", "units/persons/richard-jordan-gatling", "units/works/gatling-gun", "creation", "L191", "direct",
    q(191, "美国人理查德·乔丹·加特林（Richard Jordan Gatling, 1818—1903年）在1862年获得其专利权", ""), "「获得其专利权」直陈。"],
  ["hiram-maxim-maxim-gun", "units/persons/hiram-maxim", "units/works/maxim-gun", "creation", "L191", "direct",
    q(191, "然而在1885年美国发明家海勒姆·马克沁（Hiram Maxim, 1840—1916年）向英国军队示范了其发明的自动便携式机枪", ""), "「其发明的」直陈。"],
];

const GAPS = [
  ["frederick-corbyn-calcutta-mechanics-institution", "units/persons/frederick-corbyn", "units/institutions/calcutta-mechanics-institution", "creation", "L67",
    q(67, "1839年，佛德瑞克·柯本（Frederick Corbyn，生卒年不详）成立了加尔各答力学研究所和艺术学校", ""), "创办机构越 KDS domain/range。", "谓词缺口：创办机构。"],
  ["alexander-hunter-madras-hunter-schools", "units/persons/alexander-hunter", "units/institutions/madras-hunter-schools", "creation", "L67",
    q(67, "亚历山大·亨特博士（Alexander Hunter, 1816-卒年不详）于1850年创办了一所艺术学校，次年，他新创立了一所工业学校", ""), "创办机构越 KDS domain/range。", "谓词缺口：创办机构。"],
  ["jamshedji-jijibhai-sir-jj-school-of-art", "units/persons/jamshedji-jijibhai", "units/institutions/sir-jj-school-of-art", "creation", "L69",
    q(69, "它由印度实业家贾舍吉·吉吉拜（Jamshedji Jijibhai, 1798—1859年）资助创办于1857年", ""), "资助创办机构越 KDS domain/range。", "谓词缺口：资助创办机构。"],
  ["william-carey-serampore-mission-press", "units/persons/william-carey", "units/institutions/serampore-mission-press", "creation", "L129",
    q(129, "这家出版社由一位来自英国的浸礼会传教士威廉·克里（William Carey, 1761—1834年）创立", ""), "创立出版社＝person→institution，越 KDS domain/range。", "谓词缺口：创办机构。"],
  ["john-lockwood-kipling-mayo-school-of-arts", "units/persons/john-lockwood-kipling", "units/institutions/mayo-school-of-arts", "creation", "L71",
    q(71, "当他在1880年加入拉合尔梅奥艺术学院（Mayo School of Arts in Lahore）后", ""), "加入任教＝任职谓词缺口。", "谓词缺口：任职。"],
  ["bhai-ram-singh-mayo-school-of-arts", "units/persons/bhai-ram-singh", "units/institutions/mayo-school-of-arts", "creation", "L73",
    q(73, "并在1903到1913年间担任梅奥艺术学院的校长", ""), "担任校长＝任职谓词缺口。", "谓词缺口：任职。"],
  ["annada-prasad-bagchi-calcutta-art-studio", "units/persons/annada-prasad-bagchi", "units/institutions/calcutta-art-studio", "creation", "L162",
    q(162, "吉同他的几名学生一起成立了加尔各答艺术工作室", ""), "创办机构越 KDS domain/range。", "谓词缺口：创办机构。"],
  ["raja-ravi-varma-ravi-varma-press", "units/persons/raja-ravi-varma", "units/institutions/ravi-varma-press", "creation", "L164",
    q(164, "1894年，他在孟 买成立了打印工作室即 Ravi Varma 出版社", ""), "创办机构越 KDS domain/range（源文「孟 买」间有空格，照录）。", "谓词缺口：创办机构。"],
  ["cecil-rhodes-de-beers", "units/persons/cecil-rhodes", "units/institutions/de-beers", "creation", "L218",
    q(218, "他是戴比尔斯联合矿业有限公司（De Beers Consolidated Mines Ltd.）的联合创始人", ""), "联合创办机构越 KDS domain/range。", "谓词缺口：联合创办机构。"],
  ["madho-singh-ii-jaipur-school-of-art", "units/persons/madho-singh-ii", "units/institutions/jaipur-school-of-art", "creation", "L90",
    q(90, "1860年，孙成立了公共事业部，并且在六年后创办了斋浦尔艺术学校", ""), "创办机构越 KDS domain/range；且该句主语「孙」归属存疑（或指王公治下官员），照录不取舍。", "谓词缺口：创办机构；主语归属存疑。"],
  ["thomas-holbein-hendley-jaipur-exhibition-1883", "units/persons/thomas-holbein-hendley", "units/events/jaipur-exhibition-1883", "creation", "L94",
    q(94, "展览负责人是英国人托马斯·霍尔本·亨得利（Thomas Holbein Hendley, 1847—1917年）", ""), "负责展览＝任职/主持谓词缺口。", "谓词缺口：主持。"],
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

console.log(`ch16: added_edges=${addedEdges} added_candidates=${addedCand} added_reviews=${addedRev} edges=${rel.edges.length} candidates=${cand.candidates.length} cards_rewritten=${rewritten}`);
