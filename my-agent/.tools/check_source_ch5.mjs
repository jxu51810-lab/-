import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const record = JSON.parse(readFileSync("processing/chapter-5/source-record.json", "utf8"));
const text = readFileSync(record.path, "utf8");
const pageMap = JSON.parse(readFileSync(record.page_map, "utf8"));
const errors = [];

if (!existsSync(record.path)) errors.push(`missing ${record.path}`);
const hash = createHash("sha256").update(text, "utf8").digest("hex").toUpperCase();
const lines = text.split(/\r?\n/).length;
const chars = [...text].length;
if (hash !== record.sha256) errors.push(`sha256 mismatch: record ${record.sha256}, actual ${hash}`);
if (lines !== record.line_count) errors.push(`line count mismatch: record ${record.line_count}, actual ${lines}`);
if (chars !== record.char_count) errors.push(`char count mismatch: record ${record.char_count}, actual ${chars}`);
if (pageMap.pages !== record.pages) errors.push(`page count mismatch: record ${record.pages}, map ${pageMap.pages}`);
const allowedStatuses = new Set(["machine_transcribed_unreviewed", "provided_transcription_unreviewed"]);
if (!allowedStatuses.has(record.extraction?.status)) errors.push(`unexpected extraction status: ${record.extraction?.status}`);
// 本章未附 PDF：页数必须显式为 null，且页级映射必须为空，不得伪造
if (record.pages !== null) errors.push(`no PDF was supplied, pages must be null, found ${record.pages}`);
if (pageMap.line_map_status !== "unavailable_in_mineru_markdown") errors.push("no PDF supplied, line map must be unavailable");
if ((pageMap.page_map ?? []).length !== 0) errors.push("unavailable line map must have an empty page_map");
if (record.sha256 !== "8E7E9F8BF6707259DB121696D2273B1A32623A89E726A1FF241EB41D2E0BD151") errors.push("unexpected sha256 for ch5");

console.log(`ch5 sha256=${hash.slice(0, 8)}… lines=${lines} chars=${chars} pages=${pageMap.pages} line_map=${pageMap.line_map_status} status=${record.extraction?.status}`);
if (errors.length) {
  console.error(`CH5 SOURCE ERRORS (${errors.length}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("ch5-source-check: OK (hash, line/char count, no-page-map declaration, unreviewed status)");
}
