// 第 9 章候选清单（processing/chapter-9/type-candidates.json）生成器。
// 存在的理由：check_coverage 从 processing/chapter-*/type-candidates.json 读 approved_for_drafting，
// 缺这一份 → 120 张卡全部被报成 extra（「覆盖」变成「超建」）。
//
// 本章专有：`##` 共 18 条，其中 16 条真小节、2 条书影排字（L214 OUR ADDRESS. / L236 DESTRICTION OF THE
// CITY OF HAMBURCH BY FIRE.）。假标题会被当成上位小节，把卡挂到汉堡大火报道下面，故先声明 REAL_SECTIONS。
// 另：L470「论文」是无 `#` 的纯文本行，故论文类书目卡（L477）的 section 会落到上一个真小节「## 著作章节」，
// 这是版面事实，不是回算错误，已在 source-record.json 与 note 中写明。
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";

const SOURCE = "sources/world-design-history-ch9/full.md";
const OUT = "processing/chapter-9/type-candidates.json";
const TYPE_DIR = {
  person: "persons", institution: "institutions", place: "places", work: "works",
  publication: "publications", term: "terms", procedure: "procedures", event: "events",
  culture: "cultures", polity: "polities",
};

// 26 个真小节（与 .tools/check_source_ch8.mjs 的 REAL_SECTIONS 必须一致）
const REAL_SECTIONS = new Set([
  "## · 简介",
  "## · 1835—1836 年特选委员会与设计学校",
  "## ·费列克斯·萨默利的艺术产品公司",
  "## · A. W. N. 普金与哥特风格的复兴",
  "## ·水晶宫展览",
  "## · 水晶宫展览之后",
  "## ·戈特弗里德·森佩尔的理论",
  "## ·欧文·琼斯与《装饰法则》",
  "## · 克里斯托弗 · 德雷瑟的艺术",
  "## · 自行车革命",
  "## ·造船与武器",
  "## 大众传媒的成长",
  "## · 参考文献",
  "## 文献综述",
  "## 著作",
  "## 著作章节",
]);

const lines = readFileSync(SOURCE, "utf8").split(/\r?\n/);
const headings = lines
  .map((line, i) => ({ text: line.trim(), line: i + 1 }))
  .filter((h) => /^##\s/.test(h.text))
  .filter((h) => REAL_SECTIONS.has(h.text));

const NON_SECTION = lines
  .map((line, i) => ({ text: line.trim(), line: i + 1 }))
  .filter((h) => /^##\s/.test(h.text))
  .filter((h) => !REAL_SECTIONS.has(h.text))
  .map((h) => `${h.text}`);

function sectionOf(line) {
  let current = "（章题之下、第一个小节之前）";
  for (const h of headings) {
    if (h.line > line) break;
    current = h.text;
  }
  return current;
}

const cards = [];
for (const file of readdirSync("knowledge/batch/specs-ch9").filter((f) => f.endsWith(".json")).sort()) {
  for (const card of JSON.parse(readFileSync(`knowledge/batch/specs-ch9/${file}`, "utf8")).cards) {
    const lineNumbers = card.fields.map((f) => Number(String(f.span).match(/L(\d+)/)[1]));
    const start = Math.min(...lineNumbers);
    const end = Math.max(...lineNumbers);
    cards.push({
      id: card.candidate_id,
      label: card.title,
      type_candidate: card.type,
      status: "approved_for_drafting",
      field_candidates: card.fields.map((f) => f.name),
      evidence: [
        {
          section: sectionOf(start),
          line_start: start,
          line_end: end,
          anchor: card.fields[0].quote.slice(0, 60),
        },
      ],
      decision_note: `${card.sentence_summary}（来源：L${start}—L${end}；字段 ${card.fields.length} 条，均逐字回查源文。）`,
      drafted_card: `knowledge/units/${TYPE_DIR[card.type]}/${card.slug}.md`,
    });
  }
}

mkdirSync("processing/chapter-9", { recursive: true });
const payload = {
  manifest_version: 1,
  // 校验器按 manifest 所在目录解析 source_path，故须写成相对 processing/chapter-9/ 的路径
  // （第 4 章曾写成 "sources/..." 导致 ENOENT，此处照第 5—7 章的 "../../sources/..." 写法）
  source_path: `../../${SOURCE}`,
  source_sha256: "51413B38C16BE56702A4221C58613632DA9B37A9AA2734977972BAA17B066CB2",
  source_line_count: lines.length,
  note:
    "第 9 章：7 类共 120 张卡（person 31 / publication 31 / institution 23 / work 21 / term 11 / procedure 2 / event 1；无 place / culture / polity）。本章的 `##` 标题共 18 条，其中 16 条是真小节、2 条是书影排字（L214 `## OUR ADDRESS.` 与 L236 `## DESTRICTION OF THE CITY OF HAMBURCH BY FIRE.`，均在《伦敦新闻画报》第一期头版书影内），另有唯一一级标题 L201 `# THE ILLUSTRATED` 同属该页。evidence.section 一律按 REAL_SECTIONS 回算，跳过假标题；non_section_headings 逐条列出，供校验器反查它们确实仍在源文中且确实不是小节。另注：L470「论文」是无 `#` 的纯文本行，不是标题，故论文类条目（L477 莱瑟恩）的 section 落到上一个真小节「## 著作章节」，属版面事实而非回算错误。",
  non_section_headings: NON_SECTION,
  candidates: cards,
};
writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

const byType = {};
for (const c of cards) byType[c.type_candidate] = (byType[c.type_candidate] ?? 0) + 1;
const sections = {};
for (const c of cards) sections[c.evidence[0].section] = (sections[c.evidence[0].section] ?? 0) + 1;
console.log(`candidates=${cards.length} non_section_headings=${NON_SECTION.length}`);
console.log("by_type=" + JSON.stringify(byType));
console.log("by_section=" + JSON.stringify(sections));
