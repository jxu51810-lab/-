import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const record = JSON.parse(readFileSync("processing/chapter-3/source-record.json", "utf8"));
const text = readFileSync(record.path, "utf8");
const pageMap = JSON.parse(readFileSync(record.page_map, "utf8"));
const errors = [];

if (!existsSync(record.path)) errors.push(`missing ${record.path}`);
const hash = createHash("sha256").update(text, "utf8").digest("hex").toUpperCase();
const lines = text.split(/\r?\n/).length;
if (hash !== record.sha256) errors.push(`sha256 mismatch: record ${record.sha256}, actual ${hash}`);
if (lines !== record.line_count) errors.push(`line count mismatch: record ${record.line_count}, actual ${lines}`);
if (pageMap.pages !== record.pages) errors.push(`page count mismatch: record ${record.pages}, map ${pageMap.pages}`);
if (pageMap.empty_text_pages !== record.empty_text_pages) errors.push("empty page count mismatch");
const allowedStatuses = new Set(["machine_transcribed_unreviewed", "provided_transcription_unreviewed"]);
if (!allowedStatuses.has(record.extraction?.status)) errors.push(`unexpected extraction status: ${record.extraction?.status}`);
if (pageMap.line_map_status === "unavailable_in_mineru_markdown") {
  if ((pageMap.page_map ?? []).length !== 0) errors.push("unavailable line map must have an empty page_map");
} else if (!Array.isArray(pageMap.page_map) || pageMap.page_map.length === 0) {
  errors.push("missing page-level line map");
}
if (record.pages !== 14) errors.push(`expected 14 PDF pages, found ${record.pages}`);
if (record.empty_text_pages !== 0) errors.push(`expected 0 empty text pages, found ${record.empty_text_pages}`);

console.log(`ch3 sha256=${hash.slice(0, 8)}… lines=${lines} pages=${pageMap.pages} empty=${pageMap.empty_text_pages} line_map=${pageMap.line_map_status ?? "available"} status=${record.extraction?.status}`);
if (errors.length) {
  console.error(`CH3 SOURCE ERRORS (${errors.length}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("ch3-source-check: OK (hash, line count, page map, unreviewed status)");
}
