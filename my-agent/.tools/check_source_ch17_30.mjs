// 第 17—30 章来源校验：哈希、行数、字符数、无 PDF 声明、标题层与图注，期望值一律从 source-record 读取再反查磁盘。
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
const chapters = [17,18,19,20,21,22,23,24,25,26,27,28,29,30];
let errors = 0;
for (const n of chapters) {
  const record = JSON.parse(readFileSync(`processing/chapter-${n}/source-record.json`, "utf8"));
  const text = readFileSync(record.path, "utf8");
  const pageMap = JSON.parse(readFileSync(record.page_map, "utf8"));
  const exp = record.expected;
  const e = [];
  if (!existsSync(record.path)) e.push(`missing ${record.path}`);
  const hash = createHash("sha256").update(text, "utf8").digest("hex").toUpperCase();
  const lines = text.split(/\r?\n/);
  if (hash !== record.sha256) e.push("sha256 mismatch");
  if (lines.length !== record.line_count) e.push(`line count ${lines.length} != ${record.line_count}`);
  if ([...text].length !== record.char_count) e.push("char count mismatch");
  if (Buffer.byteLength(text, "utf8") !== record.byte_count) e.push("byte count mismatch");
  if (pageMap.pages !== record.pages || pageMap.line_map_status !== "unavailable_in_mineru_markdown") e.push("page map mismatch");
  if (record.pages !== null) e.push("pages must be null");
  const h2 = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((h) => /^##\s/.test(h.text));
  if (h2.length !== exp.h2_total) e.push(`h2 ${h2.length} != ${exp.h2_total}`);
  for (const s of exp.h2_real) if (!h2.some((h) => h.text === s)) e.push(`declared h2 missing: ${s}`);
  const h1 = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((h) => /^#\s/.test(h.text));
  if (h1.length !== exp.h1_texts.length) e.push(`h1 ${h1.length} != ${exp.h1_texts.length}`);
  for (let i = 0; i < exp.h1_texts.length; i += 1) if (h1[i]?.text !== exp.h1_texts[i]) e.push(`h1 #${i + 1} mismatch`);
  if (exp.chapter_title_line > 0) {
    const tl = lines[exp.chapter_title_line - 1] ?? "";
    if (tl.trimEnd() !== exp.chapter_title_text) e.push("chapter title mismatch");
  }
  const captions = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((l) => /^图\s*\d+\./.test(l.text));
  if (captions.length !== exp.caption_count) e.push(`captions ${captions.length} != ${exp.caption_count}`);
  const nums = captions.map((c) => Number(c.text.match(/^图\s*\d+\.(\d+)/)[1]));
  if (JSON.stringify(nums) !== JSON.stringify(exp.caption_numbers)) e.push("caption numbers changed");
  if (e.length) { errors += e.length; console.error(`ch${n} SOURCE ERRORS (${e.length}):`); for (const x of e) console.error(`- ${x}`); }
  else console.log(`ch${n} sha256=${hash.slice(0, 8)}… lines=${lines.length} h2=${h2.length} h1=${h1.length} captions=${captions.length} OK`);
}
console.log(errors ? `source-check: ${errors} errors` : "source-check: OK (ch17—ch30)");
process.exitCode = errors ? 1 : 0;
