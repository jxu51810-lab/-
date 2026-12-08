// 修复 _reviews.jsonl 中的双重编码行（push 字符串后再 stringify 所致）。
import { readFileSync, writeFileSync } from "node:fs";
const p = "knowledge/relations/_reviews.jsonl";
const lines = readFileSync(p, "utf8").split(/\r?\n/).filter(Boolean);
const out = [];
const seen = new Set();
let fixed = 0, dup = 0;
for (const line of lines) {
  let obj;
  try { obj = JSON.parse(line); } catch { console.error("UNPARSEABLE", line.slice(0, 80)); continue; }
  if (typeof obj === "string") { obj = JSON.parse(obj); fixed++; }
  if (seen.has(obj.relation_id)) { dup++; continue; }
  seen.add(obj.relation_id);
  out.push(JSON.stringify(obj));
}
writeFileSync(p, out.join("\n") + "\n", "utf8");
console.log(`fixed=${fixed} dedup=${dup} total=${out.length}`);
