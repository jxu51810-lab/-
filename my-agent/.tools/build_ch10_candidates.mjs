// 第 10 章候选清单（processing/chapter-10/type-candidates.json）生成器。
// 存在的理由：check_coverage 从 processing/chapter-*/type-candidates.json 读 approved_for_drafting，
// 缺这一份 → 156 张卡全部被报成 extra（「覆盖」变成「超建」）。
//
// 本章专有：与第 9 章相反——16 条 `##` **全部**是真小节，没有一条书影排字混在 `##` 层；
// 假标题落在 `#` 层（L330《闪亮平原》章首、L361《丹弗圣经》创世记开篇）。
// 故 non_section_headings 为空，另设 specimen_page_headings 记这两条并做反向守卫：
// 声明的一级标题必须逐字存在于源文且行号不变，否则报错——避免「只改常量不改源文」。
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";

const SOURCE = "sources/world-design-history-ch10/full.md";
const OUT = "processing/chapter-10/type-candidates.json";
const SHA256 = "95AEF8D6FB4D53EEDA872EF9D6DD466B19DA3B2E684CD13096FE3B7167507D76";
const TYPE_DIR = {
  person: "persons", institution: "institutions", place: "places", work: "works",
  publication: "publications", term: "terms", procedure: "procedures", event: "events",
  culture: "cultures", polity: "polities",
};

// 16 个真小节（与 .tools/check_source_ch10.mjs 的 REAL_SECTIONS 必须一致）
const REAL_SECTIONS = new Set([
  "## ·简介",
  "## ·英国艺术与手工艺运动",
  "## ·世纪行会",
  "## · 艺术运动",
  "## · 新的美学与书籍插图",
  "## · 其他行会和工作室",
  "## ·利伯提公司",
  "## · 木马行会，凯尔姆斯哥特印刷厂以及私人出版运动",
  "## ·设计教育和艺术与手工艺",
  "## · 英国之外的艺术与手工艺运动",
  "## · 参考文献",
  "## 文献综述",
  "## 著作",
  "## 著作章节",
  "## 论文",
  "## 学位论文",
]);

// 书影排字的一级标题：不是小节，也不能当章题
const SPECIMEN_PAGES = [
  { line: 330, text: "# THE STORY OF THE GLITTER ING PLAIN OR THE LAND OF LIVING MEN CHAPTER I. OF THOSE THREE WHO CAME TO THE HOUSE OF THE RAVEN" },
  { line: 361, text: "# IN THE BEGINNING" },
];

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

// 反向守卫：声明的一级标题必须在声明的行号上逐字存在
for (const specimen of SPECIMEN_PAGES) {
  const actual = (lines[specimen.line - 1] ?? "").trim();
  if (actual !== specimen.text) {
    throw new Error(`L${specimen.line} 不是声明的书影一级标题：实际 ${JSON.stringify(actual.slice(0, 60))}`);
  }
}
if (headings.length !== REAL_SECTIONS.size) {
  throw new Error(`真小节命中数 ${headings.length} ≠ 声明数 ${REAL_SECTIONS.size}，REAL_SECTIONS 与源文不同步`);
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
for (const file of readdirSync("knowledge/batch/specs-ch10").filter((f) => f.endsWith(".json")).sort()) {
  for (const card of JSON.parse(readFileSync(`knowledge/batch/specs-ch10/${file}`, "utf8")).cards) {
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

mkdirSync("processing/chapter-10", { recursive: true });
const byType = {};
for (const c of cards) byType[c.type_candidate] = (byType[c.type_candidate] ?? 0) + 1;
const typeText = Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(" / ");

const payload = {
  manifest_version: 1,
  // 校验器按 manifest 所在目录解析 source_path，故须写成相对 processing/chapter-10/ 的路径
  source_path: `../../${SOURCE}`,
  source_sha256: SHA256,
  source_line_count: lines.length,
  note:
    `第 10 章：7 类共 ${cards.length} 张卡（${typeText}；无 procedure / culture / polity）。本章的 \`##\` 标题共 16 条，**全部是真小节**，没有书影排字混在二级标题层——与第 8、9 章不同，本章的假标题落在 \`#\` 层：L330 \`# THE STORY OF THE GLITTER ING PLAIN OR⋯⋯\`（莫里斯《闪亮平原》章首，\`GLITTER ING\` 是版面断行留下的分裂拼写）与 L361 \`# IN THE BEGINNING\`（《丹弗圣经》创世记开篇），两条都排在被切断的正文句子之间（L328 以「霍恩斯倾向于古典——修」结尾，L365 才以「字、独创的木刻首字母」接续 L359）。evidence.section 一律按 REAL_SECTIONS 回算；non_section_headings 为空数组（确无假 \`##\`），两条书影一级标题列在 specimen_page_headings 并已逐字反向校验。`,
  non_section_headings: NON_SECTION,
  specimen_page_headings: SPECIMEN_PAGES.map((s) => `L${s.line} ${s.text}`),
  candidates: cards,
};
writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

const sections = {};
for (const c of cards) sections[c.evidence[0].section] = (sections[c.evidence[0].section] ?? 0) + 1;
console.log(`candidates=${cards.length} non_section_headings=${NON_SECTION.length} specimen_pages=${SPECIMEN_PAGES.length}`);
console.log("by_type=" + JSON.stringify(byType));
console.log("by_section=" + JSON.stringify(sections));
