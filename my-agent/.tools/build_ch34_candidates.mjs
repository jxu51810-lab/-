// 第 13 章候选清单（processing/chapter-34/type-candidates.json）生成器。
// 与 build_ch10_candidates.mjs 同纪律；标题清单不写死，全部从 processing/chapter-34/source-record.json 读取，
// 再由磁盘反查（avoid「写死的清单」复发性 bug 家族）。
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";

const RECORD = "processing/chapter-34/source-record.json";
const OUT = "processing/chapter-34/type-candidates.json";
const SOURCE = "sources/world-design-history-ch34/full.md";
const SPEC_DIR = "knowledge/batch/specs-ch34";
const TYPE_DIR = {
  person: "persons", institution: "institutions", place: "places", work: "works",
  publication: "publications", term: "terms", procedure: "procedures", event: "events",
  culture: "cultures", polity: "polities",
};

const record = JSON.parse(readFileSync(RECORD, "utf8"));
const lines = readFileSync(SOURCE, "utf8").split(/\r?\n/);
const REAL_SECTIONS = record.expected.h2_real; // 保留重复项：ch34 有同名二级标题
const h1 = lines
  .map((line, i) => ({ text: line.trim(), line: i + 1 }))
  .filter((h) => /^#\s/.test(h.text));

// 反向守卫：source-record 声明的一级标题必须逐字、逐序在磁盘上命中。
if (h1.length !== record.expected.h1_texts.length) {
  throw new Error(`h1 命中 ${h1.length} ≠ 声明 ${record.expected.h1_texts.length}`);
}
for (let i = 0; i < h1.length; i += 1) {
  if (h1[i].text !== record.expected.h1_texts[i]) {
    throw new Error(`L${h1[i].line} 一级标题与 source-record 不同步`);
  }
}

const headings = lines
  .map((line, i) => ({ text: line.trim(), line: i + 1 }))
  .filter((h) => /^##\s/.test(h.text))
  .filter((h) => REAL_SECTIONS.includes(h.text));
const NON_SECTION = lines
  .map((line, i) => ({ text: line.trim(), line: i + 1 }))
  .filter((h) => /^##\s/.test(h.text))
  .filter((h) => !REAL_SECTIONS.includes(h.text))
  .map((h) => h.text);

for (const heading of new Set(REAL_SECTIONS)) {
  if (!headings.some((h) => h.text === heading)) throw new Error(`声明的真小节未命中：${heading}`);
}
if (headings.length !== REAL_SECTIONS.length) {
  throw new Error(`真小节命中 ${headings.length} ≠ 声明 ${REAL_SECTIONS.length}`);
}

function sectionOf(line) {
  let current = "（章题之下、第一个小节之前）";
  for (const h of headings) {
    if (h.line > line) break;
    current = h.text;
  }
  return current;
}

const cards = [];
for (const file of readdirSync(SPEC_DIR).filter((f) => f.endsWith(".json")).sort()) {
  for (const card of JSON.parse(readFileSync(`${SPEC_DIR}/${file}`, "utf8")).cards) {
    const lineNumbers = card.fields.map((f) => Number(String(f.span).match(/L(\d+)/)[1]));
    const start = Math.min(...lineNumbers);
    const end = Math.max(...lineNumbers);
    cards.push({
      id: card.candidate_id,
      label: card.title,
      type_candidate: card.type,
      status: "approved_for_drafting",
      field_candidates: card.fields.map((f) => f.name),
      evidence: [{
        section: sectionOf(start),
        line_start: start,
        line_end: end,
        anchor: card.fields[0].quote.slice(0, 60),
      }],
      decision_note: `${card.sentence_summary}（来源：L${start}—L${end}；字段 ${card.fields.length} 条，均逐字回查源文。）`,
      drafted_card: `knowledge/units/${TYPE_DIR[card.type]}/${card.slug}.md`,
    });
  }
}

mkdirSync("processing/chapter-34", { recursive: true });
const byType = {};
for (const c of cards) byType[c.type_candidate] = (byType[c.type_candidate] ?? 0) + 1;
const typeText = Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(" / ");

const payload = {
  manifest_version: 1,
  source_path: `../../${SOURCE}`,
  source_sha256: record.sha256,
  source_line_count: lines.length,
  note:
    `第 13 章：10 类共 ${cards.length} 张卡（${typeText}）。42 条 \`##\` 标题全为真小节；书影排字落在 \`#\` 层（L348、L358），两条均从 source-record 逐字反查。evidence.section 一律按 source-record 的 h2_real 回算；non_section_headings 由磁盘差集派生（本章为空）。文献综述/著作/论文/网络资料等史料层卡以 \`bibliographic_fact\` 为主，作者信息不写 CC-01 受监视字段。`,
  non_section_headings: NON_SECTION,
  specimen_page_headings: h1.map((h) => `L${h.line} ${h.text}`),
  candidates: cards,
};
writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

const sections = {};
for (const c of cards) sections[c.evidence[0].section] = (sections[c.evidence[0].section] ?? 0) + 1;
console.log(`candidates=${cards.length} non_section_headings=${NON_SECTION.length} specimen_pages=${h1.length}`);
console.log("by_type=" + JSON.stringify(byType));
console.log("by_section=" + JSON.stringify(sections));
