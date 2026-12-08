// 从 ch7 批量规格派生 processing/chapter-7/type-candidates.json。
// 与 ch5/ch6 版的分工相同：候选清单是定稿卡片的另一种视图，手工维护两份必然漂移。
// 与 ch6 版的差别（都是第 7 章才会踩到的）：
//   1) 本章有一个假 `##` 标题：L103 的 `## 11070` 是书影页码被 MinerU 误识成二级标题，
//      它后面到 L163 之间是纳瓦特尔语书页 OCR 与拉丁文题献诗（见 processing/chapter-7/
//      source-record.json）。若照「最近上位 ##」直取，L162 的 felipe-guaman-poma 会被判进
//      `## 11070` 这个不存在的节。故设 NON_SECTION 表把该行排除，回落到上一个真小节；
//      命中情况逐条打印，不静默跳过。
//   2) 参考文献段的小节名（`## 非洲` `## 拉丁美洲` …）与正文同名，靠 L547 `## · 参考文献`
//      的行号切分，本脚本不做特殊处理，按行号自然落到 L549 `## 文献综述`。
import { readFileSync, writeFileSync, globSync } from "node:fs";
import { createHash } from "node:crypto";

const DOC_ID = "world-design-history-ch7";
const SOURCE = `sources/${DOC_ID}/full.md`;
const OUT = "processing/chapter-7/type-candidates.json";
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

// 书影页码被误识成的二级标题；不构成小节边界。
const NON_SECTION = new Set(["## 11070"]);

const text = readFileSync(SOURCE, "utf8");
const lines = text.split(/\r?\n/);
const headings = lines
  .map((line, index) => ({ text: line.trim(), line: index + 1 }))
  .filter(({ text }) => /^##\s/.test(text));

const skipped = [];
const sectionOf = (lineNo) => {
  const found = [...headings].reverse().find((h) => h.line <= lineNo && !NON_SECTION.has(h.text));
  return found ? found.text : "";
};
const naiveSectionOf = (lineNo) => {
  const found = [...headings].reverse().find((h) => h.line <= lineNo);
  return found ? found.text : "";
};

const cards = globSync("knowledge/batch/specs-ch7/*.json")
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
  const naive = naiveSectionOf(lineStart);
  if (NON_SECTION.has(naive)) skipped.push(`${card.slug} L${lineStart}: ${naive} -> ${section}`);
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
  note: "本清单由 .tools/build_ch7_candidates.mjs 从 knowledge/batch/specs-ch7/*.json 派生；section 按最近的上位 ## 标题回算（1 级标题的书影排字与 L103 `## 11070` 页码假标题不构成小节边界），anchor 取该卡首条 ≤120 字符引文（build_ch7 已逐字校验）。",
  non_section_headings: [...NON_SECTION],
  candidates,
};
writeFileSync(OUT, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`candidates=${candidates.length} sha=${manifest.source_sha256.slice(0, 8)} lines=${lines.length}`);
if (skipped.length) console.log(`skipped_page_number_heading: ${skipped.length}\n  ${skipped.join("\n  ")}`);
if (missingSections.length) {
  console.error(`WARN: ${missingSections.length} 张卡在首个 ## 标题之前，section 为空：${missingSections.join(", ")}`);
}
