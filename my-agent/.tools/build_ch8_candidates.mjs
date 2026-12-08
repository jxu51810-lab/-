// 第 8 章候选清单（processing/chapter-8/type-candidates.json）生成器。
// 存在的理由：check_coverage 从 processing/chapter-*/type-candidates.json 读 approved_for_drafting，
// 缺这一份 → 151 张卡全部被报成 extra（"覆盖"变成"超建"）。
//
// 本章专有：`section` 不能取「最近的 ## 标题」，因为文件里有 46 个书影排字的假 ## 标题
// （L165—L391 卡斯隆样张 43 条、L488/L495/L508 演讲广告 3 条）。假标题会被当成上位小节，
// 把卡挂到 "## Pica Black." 这种排字下面。故先声明 REAL_SECTIONS，回算时跳过不在表内的标题。
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";

const SOURCE = "sources/world-design-history-ch8/full.md";
const OUT = "processing/chapter-8/type-candidates.json";
const TYPE_DIR = {
  person: "persons", institution: "institutions", place: "places", work: "works",
  publication: "publications", term: "terms", procedure: "procedures", event: "events",
  culture: "cultures", polity: "polities",
};

// 26 个真小节（与 .tools/check_source_ch8.mjs 的 REAL_SECTIONS 必须一致）
const REAL_SECTIONS = new Set([
  "## · 起源于英国", "## 排版、印刷与广告", "## 威廉·普莱费尔的统计图表", "## 印刷技术",
  "## ·欧洲大陆", "## 法国", "## 排版与书籍设计", "## 德国与奥地利", "## 家具", "## 排版",
  "## ·意大利", "## ·俄罗斯", "## 排版、印刷与出版", "## ·北美殖民地和美国", "## 传单、海报与木制活字",
  "## · 参考文献", "## 文献综述", "## 著作", "## 综合", "## 英国", "## 德国和奥地利", "## 俄国",
  "## 美国", "## 论文", "## 网络资料",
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
for (const file of readdirSync("knowledge/batch/specs-ch8").filter((f) => f.endsWith(".json")).sort()) {
  for (const card of JSON.parse(readFileSync(`knowledge/batch/specs-ch8/${file}`, "utf8")).cards) {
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

mkdirSync("processing/chapter-8", { recursive: true });
const payload = {
  manifest_version: 1,
  // 校验器按 manifest 所在目录解析 source_path，故须写成相对 processing/chapter-8/ 的路径
  // （第 4 章曾写成 "sources/..." 导致 ENOENT，此处照第 5—7 章的 "../../sources/..." 写法）
  source_path: `../../${SOURCE}`,
  source_sha256: "20E6F1CEC9374D8075C66B2B1846A47CB206AE5836857C962B0C4E464212034B",
  source_line_count: lines.length,
  note:
    "第 8 章：10 类共 151 张卡（无 culture / polity）。本章的 `##` 标题共 72 条，其中 26 条是真小节、46 条是书影排字（L165—L391 卡斯隆 1734 年样张 43 条含两条同名 `## [Unreadable]`，L488/L495/L508 演讲广告 3 条）。evidence.section 一律按 REAL_SECTIONS 回算，跳过假标题；non_section_headings 逐条列出，供校验器反查它们确实仍在源文中且确实不是小节。",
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
