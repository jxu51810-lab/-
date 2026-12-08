// 第 10 章来源校验：哈希、行数、字符数、无 PDF 声明、未校对状态。
// 与 ch3–ch9 同一套硬断言；另加五条本章特有的守卫：
//   1) 章题与时段同在一行且不在标题层——L1 是纯文本 `第 10 章 手工艺理想与艺术运动：英国及其他地区 (1861–1915)`，
//      文件里没有任何 `# 第 10 章…`。L3 是 `## ·简介`（「简介」前无空格，与第 9 章 `## · 简介` 不同形）。
//   2) 16 条 `##` 全部是真小节（本章假标题落在 `#` 层，不在 `##` 层），且逐字存在。
//   3) 两条一级标题都是书影排字（L330《闪亮平原》章首、L361《丹弗圣经》创世记开篇），不得被当成章题。
//   4) 图注 14 条、图号不连续：图 10.13 全章无引用无图注，图 10.15 有引用无图注。缺的不补齐、不推测。
//   5) 版面切裂处的行首行尾必须保持原样——L223 以 `（图` 断行、L225 以 `10.08）` 接续；L328/L359→L365
//      被两页书影切断。这些是 fail-closed 引文规则的事实前提，若被「顺手修好」，夸行取引文就会拼出不存在的句子。
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const record = JSON.parse(readFileSync("processing/chapter-10/source-record.json", "utf8"));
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
if (record.sha256 !== "95AEF8D6FB4D53EEDA872EF9D6DD466B19DA3B2E684CD13096FE3B7167507D76") errors.push("unexpected sha256 for ch10");

// 守卫 2：二级标题全部为真小节（本章 16 条，无假 `##`）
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
const h2 = lines.map((line, i) => ({ text: line.trim(), line: i + 1 })).filter((h) => /^##\s/.test(h.text));
const fake = h2.filter((h) => !REAL_SECTIONS.has(h.text));
if (h2.length !== 16) errors.push(`expected 16 level-2 headings (all real), found ${h2.length}`);
if (fake.length !== 0) errors.push(`expected 0 specimen-page level-2 headings, found ${fake.length}: ${JSON.stringify(fake)}`);
// 反向守卫：声明的真小节必须逐字存在于磁盘，不得只改常量不改源文
for (const section of REAL_SECTIONS) {
  if (!h2.some((h) => h.text === section)) errors.push(`declared real section not found verbatim: ${section}`);
}

// 守卫 1：章题与时段同一行、且不在标题层
const title = "第 10 章 手工艺理想与艺术运动：英国及其他地区 (1861–1915)";
if (lines[0].trimEnd() !== title) errors.push(`line 1 should be the plain chapter title "${title}", found: ${JSON.stringify(lines[0].slice(0, 60))}`);
if (/^#/.test(lines[0])) errors.push("chapter title must not be a heading (section fallback relies on it)");
if (lines[2].trim() !== "## ·简介") errors.push(`line 3 should be "## ·简介", found: ${JSON.stringify(lines[2])}`);

// 守卫 3：两条一级标题都是书影排字
const h1 = lines.map((line, i) => ({ text: line.trim(), line: i + 1 })).filter((h) => /^#\s/.test(h.text));
const SPECIMEN_H1 = [
  "# THE STORY OF THE GLITTER ING PLAIN OR THE LAND OF LIVING MEN CHAPTER I. OF THOSE THREE WHO CAME TO THE HOUSE OF THE RAVEN",
  "# IN THE BEGINNING",
];
if (h1.length !== SPECIMEN_H1.length) errors.push(`expected ${SPECIMEN_H1.length} level-1 headings, found ${h1.length}: ${JSON.stringify(h1.map((h) => h.line))}`);
for (let i = 0; i < SPECIMEN_H1.length; i += 1) {
  if (h1[i]?.text !== SPECIMEN_H1[i]) errors.push(`level-1 heading #${i + 1} mismatch at L${h1[i]?.line}: expected ${JSON.stringify(SPECIMEN_H1[i])}`);
}

// 守卫 4：图注 14 条，10.13 / 10.15 缺失
const captions = lines.map((line, i) => ({ text: line.trim(), line: i + 1 })).filter((l) => /^图\s*10\.\d+/.test(l.text));
if (captions.length !== 14) errors.push(`expected 14 figure captions, found ${captions.length}: ${JSON.stringify(captions.map((c) => c.line))}`);
const captionNums = new Set(captions.map((c) => c.text.match(/^图\s*10\.(\d+)/)[1]).map(Number));
for (const missing of [13, 15]) {
  if (captionNums.has(missing)) errors.push(`figure 10.${missing} has no caption in the source; a caption appearing means the source changed`);
}

// 守卫 5：版面切裂行的首尾原样（引文 fail-closed 的事实前提）
const SPLITS = [
  [223, "（图", "tail"],
  [225, "10.08）", "head"],
  [266, "Furniture and Decoration", "tail"],
  [268, "Studio）", "head"],
  [328, "——修", "tail"],
  [353, "《丹弗圣经》（Doves", "tail"],
  [355, "Bible）", "head"],
  [359, "它包括罗马数", "tail"],
  [365, "字、独创的木刻首字母", "head"],
];
for (const [lineNo, needle, where] of SPLITS) {
  const line = lines[lineNo - 1] ?? "";
  const ok = where === "tail" ? line.trimEnd().endsWith(needle) : line.trimStart().startsWith(needle);
  if (!ok) errors.push(`L${lineNo} should ${where === "tail" ? "end with" : "start with"} ${JSON.stringify(needle)}, found: ${JSON.stringify(line.slice(where === "tail" ? -30 : 0, where === "tail" ? undefined : 30))}`);
}

console.log(
  `ch10 sha256=${hash.slice(0, 8)}… lines=${lines.length} chars=${chars} pages=${pageMap.pages} line_map=${pageMap.line_map_status} status=${record.extraction?.status} h2=${h2.length}(real ${h2.length - fake.length}/specimen ${fake.length}) h1=${h1.length} captions=${captions.length}`,
);
if (errors.length) {
  console.error(`CH10 SOURCE ERRORS (${errors.length}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("ch10-source-check: OK (hash, line/char count, no-page-map declaration, unreviewed status, heading split, missing figures, line splits)");
}
