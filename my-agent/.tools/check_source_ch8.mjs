// 第 8 章来源校验：哈希、行数、字符数、无 PDF 声明、未校对状态。
// 与 ch3–ch7 同一套硬断言；另加两条本章特有的守卫：
//   1) 假 `##` 标题数不得回退——本章有 46 个书影排字被 MinerU 识成二级标题，
//      若哪天有人「清理」源文件把它们删了，字节数就会变，sha256 先炸；
//      这里再独立数一遍，确认「真小节 26 + 假标题 46 = 72」这个分解仍然成立。
//   2) 章题不在标题层（L1 是无 `#` 的纯文本行），若被改成 `# 第8章…` 也要报出来，
//      因为 build_ch8_candidates 的 section 回算依赖这一点。
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const record = JSON.parse(readFileSync("processing/chapter-8/source-record.json", "utf8"));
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
if (record.sha256 !== "20E6F1CEC9374D8075C66B2B1846A47CB206AE5836857C962B0C4E464212034B") errors.push("unexpected sha256 for ch8");

// 守卫 1：真假标题分解
const REAL_SECTIONS = new Set([
  "## · 起源于英国",
  "## 排版、印刷与广告",
  "## 威廉·普莱费尔的统计图表",
  "## 印刷技术",
  "## ·欧洲大陆",
  "## 法国",
  "## 排版与书籍设计",
  "## 德国与奥地利",
  "## 家具",
  "## 排版",
  "## ·意大利",
  "## ·俄罗斯",
  "## 排版、印刷与出版",
  "## ·北美殖民地和美国",
  "## 传单、海报与木制活字",
  "## · 参考文献",
  "## 文献综述",
  "## 著作",
  "## 综合",
  "## 英国",
  "## 德国和奥地利",
  "## 俄国",
  "## 美国",
  "## 论文",
  "## 网络资料",
]);
const h2 = lines.map((line, i) => ({ text: line.trim(), line: i + 1 })).filter((h) => /^##\s/.test(h.text));
const fake = h2.filter((h) => !REAL_SECTIONS.has(h.text));
if (h2.length !== 72) errors.push(`expected 72 level-2 headings (26 real + 46 specimen), found ${h2.length}`);
if (fake.length !== 46) errors.push(`expected 46 specimen-page headings, found ${fake.length}`);

// 守卫 2：章题不在标题层
if (!/^第8章\s/.test(lines[0])) errors.push(`line 1 should be the plain chapter title, found: ${lines[0].slice(0, 40)}`);
if (/^#\s/.test(lines[0])) errors.push("chapter title must not be a level-1 heading (section fallback relies on it)");

console.log(
  `ch8 sha256=${hash.slice(0, 8)}… lines=${lines.length} chars=${chars} pages=${pageMap.pages} line_map=${pageMap.line_map_status} status=${record.extraction?.status} h2=${h2.length}(real ${h2.length - fake.length}/specimen ${fake.length})`,
);
if (errors.length) {
  console.error(`CH8 SOURCE ERRORS (${errors.length}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("ch8-source-check: OK (hash, line/char count, no-page-map declaration, unreviewed status, heading split)");
}
