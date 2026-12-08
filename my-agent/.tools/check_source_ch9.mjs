// 第 9 章来源校验：哈希、行数、字符数、无 PDF 声明、未校对状态。
// 与 ch3–ch8 同一套硬断言；另加三条本章特有的守卫：
//   1) 假 `##` 标题数不得回退——本章 L214 `## OUR ADDRESS.` 与 L236
//      `## DESTRICTION OF THE CITY OF HAMBURCH BY FIRE.` 是《伦敦新闻画报》
//      第一期头版书影里的排字，不是章内小节；若被删，sha256 先炸，这里再独立数一遍。
//   2) 章题不在标题层：L1 是时段行 `(1830—1900)`、L3 是 `第9章 博览会时代：英国`，
//      两者都是纯文本行。build_ch9_candidates 的 section 回算依赖这一点。
//   3) 本章只有一个一级标题，且它也是书影排字（`# THE ILLUSTRATED`），
//      不得被当成章题。
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const record = JSON.parse(readFileSync("processing/chapter-9/source-record.json", "utf8"));
const text = readFileSync(record.path, "utf8");
const pageMap = JSON.parse(readFileSync(record.page_map, "utf8"));
const errors = [];

if (!existsSync(record.path)) errors.push(`missing ${record.path}`);
const hash = createHash("sha256").update(text, "utf8").digest("hex").toUpperCase();
const lines = text.split(/\r?\n/);
const chars = [...text].length;
if (hash !== record.sha256) errors.push(`sha256 mismatch: record ${record.sha256}, actual ${hash}`);
if (lines.length !== record.line_count) errors.push(`line count mismatch: record ${record.line_count}, actual ${lines.length}`);
if (chars !== record.char_count) errors.push(`char count mismatch: record ${record.char_count}, actual ${chars}`);
if (pageMap.pages !== record.pages) errors.push(`page count mismatch: record ${record.pages}, map ${pageMap.pages}`);
const allowedStatuses = new Set(["machine_transcribed_unreviewed", "provided_transcription_unreviewed"]);
if (!allowedStatuses.has(record.extraction?.status)) errors.push(`unexpected extraction status: ${record.extraction?.status}`);
// 本章未附 PDF：页数必须显式为 null，且页级映射必须为空，不得伪造
if (record.pages !== null) errors.push(`no PDF was supplied, pages must be null, found ${record.pages}`);
if (pageMap.line_map_status !== "unavailable_in_mineru_markdown") errors.push("no PDF supplied, line map must be unavailable");
if ((pageMap.page_map ?? []).length !== 0) errors.push("unavailable line map must have an empty page_map");
if (record.sha256 !== "51413B38C16BE56702A4221C58613632DA9B37A9AA2734977972BAA17B066CB2") errors.push("unexpected sha256 for ch9");

// 守卫 1：真假标题分解（16 真 + 2 假 = 18 条二级标题）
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
const h2 = lines.map((line, i) => ({ text: line.trim(), line: i + 1 })).filter((h) => /^##\s/.test(h.text));
const fake = h2.filter((h) => !REAL_SECTIONS.has(h.text));
if (h2.length !== 18) errors.push(`expected 18 level-2 headings (16 real + 2 specimen), found ${h2.length}`);
if (fake.length !== 2) errors.push(`expected 2 specimen-page headings, found ${fake.length}`);
// 反向守卫：声明的真小节必须逐字存在于磁盘，不得只改常量不改源文
for (const section of REAL_SECTIONS) {
  if (!h2.some((h) => h.text === section)) errors.push(`declared real section not found verbatim: ${section}`);
}

// 守卫 2：章题不在标题层
if (lines[0].trim() !== "(1830—1900)") errors.push(`line 1 should be the period line "(1830—1900)", found: ${lines[0].slice(0, 40)}`);
if (lines[2].trim() !== "第9章 博览会时代：英国") errors.push(`line 3 should be the plain chapter title, found: ${lines[2].slice(0, 40)}`);
if (/^#/.test(lines[0]) || /^#/.test(lines[2])) errors.push("period line and chapter title must not be headings (section fallback relies on them)");

// 守卫 3：唯一的一级标题是书影排字
const h1 = lines.map((line, i) => ({ text: line.trim(), line: i + 1 })).filter((h) => /^#\s/.test(h.text));
if (h1.length !== 1 || h1[0].text !== "# THE ILLUSTRATED") errors.push(`expected exactly one level-1 heading "# THE ILLUSTRATED", found ${JSON.stringify(h1)}`);

console.log(
  `ch9 sha256=${hash.slice(0, 8)}… lines=${lines.length} chars=${chars} pages=${pageMap.pages} line_map=${pageMap.line_map_status} status=${record.extraction?.status} h2=${h2.length}(real ${h2.length - fake.length}/specimen ${fake.length}) h1=${h1.length}`,
);
if (errors.length) {
  console.error(`CH9 SOURCE ERRORS (${errors.length}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("ch9-source-check: OK (hash, line/char count, no-page-map declaration, unreviewed status, heading split)");
}
