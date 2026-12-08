// 第 14 章来源校验：哈希、行数、字符数、无 PDF 声明、未校对状态、标题层与图注。
// 与 ch3–ch10 同一套硬断言。期望值一律从 processing/chapter-14/source-record.json 读取，
// 再反查磁盘；record 里的清单本身也是由磁盘实算生成（见 .tools/_bootstrap_sources_ch11_16.mjs）。
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const record = JSON.parse(readFileSync("processing/chapter-14/source-record.json", "utf8"));
const text = readFileSync(record.path, "utf8");
const pageMap = JSON.parse(readFileSync(record.page_map, "utf8"));
const exp = record.expected;
const errors = [];

if (!existsSync(record.path)) errors.push(`missing ${record.path}`);
const hash = createHash("sha256").update(text, "utf8").digest("hex").toUpperCase();
const lines = text.split(/\r?\n/);
const chars = [...text].length;
if (hash !== record.sha256) errors.push(`sha256 mismatch: record ${record.sha256}, actual ${hash}`);
if (lines.length !== record.line_count) errors.push(`line count mismatch: record ${record.line_count}, actual ${lines.length}`);
if (chars !== record.char_count) errors.push(`char count mismatch: record ${record.char_count}, actual ${chars}`);
if (Buffer.byteLength(text, "utf8") !== record.byte_count) errors.push("byte count mismatch");
if (pageMap.pages !== record.pages) errors.push(`page count mismatch: record ${record.pages}, map ${pageMap.pages}`);
const allowed = new Set(["machine_transcribed_unreviewed", "provided_transcription_unreviewed"]);
if (!allowed.has(record.extraction?.status)) errors.push(`unexpected extraction status: ${record.extraction?.status}`);
if (record.pages !== null) errors.push(`no PDF was supplied, pages must be null, found ${record.pages}`);
if (pageMap.line_map_status !== "unavailable_in_mineru_markdown") errors.push("no PDF supplied, line map must be unavailable");
if ((pageMap.page_map ?? []).length !== 0) errors.push("unavailable line map must have an empty page_map");

// 章题形态：ch14 / ch16 带 #，其余为纯文本；两种都不得被改写成另一种
const titleLine = lines[exp.chapter_title_line - 1] ?? "";
if (titleLine.trimEnd() !== exp.chapter_title_text) errors.push(`L${exp.chapter_title_line} chapter title mismatch: ${JSON.stringify(titleLine.slice(0, 80))}`);
if (/^#/.test(titleLine) !== exp.chapter_title_is_heading) errors.push("chapter title heading-form changed");

// 二级标题：总数、逐字存在、假标题清单
const h2 = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((h) => /^##\s/.test(h.text));
if (h2.length !== exp.h2_total) errors.push(`expected ${exp.h2_total} level-2 headings, found ${h2.length}`);
for (const s of exp.h2_real) if (!h2.some((h) => h.text === s)) errors.push(`declared real section missing verbatim: ${s}`);
for (const s of exp.h2_non_section) if (!h2.some((h) => h.text === s)) errors.push(`declared non-section heading missing verbatim: ${s}`);
const unexpected = h2.filter((h) => !exp.h2_real.includes(h.text) && !exp.h2_non_section.includes(h.text));
if (unexpected.length) errors.push(`undeclared level-2 headings: ${JSON.stringify(unexpected.map((h) => [h.line, h.text]))}`);

// 一级标题：逐字、逐序（含真章题与书影）
const h1 = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((h) => /^#\s/.test(h.text));
if (h1.length !== exp.h1_texts.length) errors.push(`expected ${exp.h1_texts.length} level-1 headings, found ${h1.length}: ${JSON.stringify(h1.map((h) => h.line))}`);
for (let i = 0; i < exp.h1_texts.length; i += 1) {
  if (h1[i]?.text !== exp.h1_texts[i]) errors.push(`level-1 heading #${i + 1} mismatch at L${h1[i]?.line}: ${JSON.stringify(h1[i]?.text)}`);
}

// 图注：数量与编号集合（缺号不补齐、不推测）
const captions = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((l) => /^图\s*\d+\./.test(l.text));
if (captions.length !== exp.caption_count) errors.push(`expected ${exp.caption_count} figure captions, found ${captions.length}`);
const nums = captions.map((c) => Number(c.text.match(/^图\s*\d+\.(\d+)/)[1]));
if (JSON.stringify(nums) !== JSON.stringify(exp.caption_numbers)) errors.push(`caption numbers changed: ${JSON.stringify(nums)}`);

console.log(`ch14 sha256=${hash.slice(0, 8)}… lines=${lines.length} chars=${chars} pages=${pageMap.pages} line_map=${pageMap.line_map_status} status=${record.extraction?.status} h2=${h2.length}(non-section ${exp.h2_non_section.length}) h1=${h1.length} captions=${captions.length}`);
if (errors.length) {
  console.error(`CH14 SOURCE ERRORS (${errors.length}):`);
  for (const e of errors) console.error(`- ${e}`);
  process.exitCode = 1;
} else {
  console.log(`ch14-source-check: OK (hash, counts, no-page-map, status, heading split, caption numbers)`);
}
