// 从 ch6 批量规格派生 processing/chapter-6/type-candidates.json。
// 与 build_ch5_candidates 的分工相同：候选清单是定稿卡片的另一种视图，手工维护两份必然漂移。
// 与 ch5 版的差别（都是第 6 章才会踩到的）：
//   1) drafted_card 走 TYPE_DIRS 映射，不用 `${type}s` —— ch6 有 1 张 polity，
//      拼出来是 units/politys/，磁盘上是 units/polities/；
//   2) anchor 取「首条 ≤120 字符的引文」，超长时按 120 字符截断（截断后仍是逐字子串，
//      validator 的 span.includes(anchor) 因此仍然成立），不因单条长引文整批失败；
//   3) section 按最近的上位 `##` 标题回算 —— ch6 里 `# Secunda eras mundi` 等四个书影
//      排字是 1 级标题，不参与 `##` 判定，正好延续 source-record 里登记的口径。
import { readFileSync, writeFileSync, globSync } from "node:fs";
import { createHash } from "node:crypto";

const DOC_ID = "world-design-history-ch6";
const SOURCE = `sources/${DOC_ID}/full.md`;
const OUT = "processing/chapter-6/type-candidates.json";
const TYPE_DIRS = {
  person: "persons",
  institution: "institutions",
  place: "places",
  work: "works",
  publication: "publications",
  term: "terms",
  procedure: "procedures",
  event: "events",
  culture: "cultures",
  polity: "polities",
};

const text = readFileSync(SOURCE, "utf8");
const lines = text.split(/\r?\n/);
const headings = lines
  .map((line, index) => ({ text: line.trim(), line: index + 1 }))
  .filter(({ text }) => /^##\s/.test(text));

const sectionOf = (lineNo) => {
  const found = [...headings].reverse().find((h) => h.line <= lineNo);
  return found ? found.text : "";
};

const cards = globSync("knowledge/batch/specs-ch6/*.json")
  .sort()
  .flatMap((file) => JSON.parse(readFileSync(file, "utf8")).cards);

const seen = new Set();
const missingSections = [];
const candidates = cards.map((card) => {
  if (seen.has(card.candidate_id)) throw new Error(`duplicate candidate_id ${card.candidate_id}`);
  seen.add(card.candidate_id);
  const lineNums = card.fields.map((f) => Number(f.span.match(/L(\d+)/)[1]));
  const lineStart = Math.min(...lineNums);
  const lineEnd = Math.max(...lineNums);
  const section = sectionOf(lineStart);
  if (!section) missingSections.push(`${card.slug} L${lineStart}`);
  const first = card.fields.map((f) => f.quote).find((q) => q.length <= 120) ?? card.fields[0].quote.slice(0, 120);
  const typeDir = TYPE_DIRS[card.type];
  if (!typeDir) throw new Error(`${card.slug}: unknown type ${card.type}`);
  return {
    id: card.candidate_id,
    label: card.title,
    type_candidate: card.type,
    status: "approved_for_drafting",
    field_candidates: card.fields.map((f) => f.name),
    evidence: [
      {
        section,
        line_start: lineStart,
        line_end: lineEnd,
        anchor: first,
      },
    ],
    decision_note: card.sentence_summary,
    drafted_card: `knowledge/units/${typeDir}/${card.slug}.md`,
  };
});

const manifest = {
  manifest_version: 1,
  source_path: `../../${SOURCE}`,
  source_sha256: createHash("sha256").update(text, "utf8").digest("hex").toUpperCase(),
  source_line_count: lines.length,
  note: "本清单由 .tools/build_ch6_candidates.mjs 从 knowledge/batch/specs-ch6/*.json 派生；section 按最近的上位 ## 标题回算（1 级标题的书影排字不参与），anchor 取该卡首条 ≤120 字符引文（build_ch6 已逐字校验）。",
  candidates,
};
writeFileSync(OUT, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`candidates=${candidates.length} sha=${manifest.source_sha256.slice(0, 8)} lines=${lines.length}`);
if (missingSections.length) {
  console.error(`WARN: ${missingSections.length} 张卡在首个 ## 标题之前，section 为空：${missingSections.join(", ")}`);
}
