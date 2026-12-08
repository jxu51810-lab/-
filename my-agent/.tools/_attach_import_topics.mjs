import { readFileSync, writeFileSync } from "node:fs";
const COUNTS = { 17: 40, 18: 29, 19: 10, 20: 14, 21: 21, 22: 18, 23: 18, 24: 43, 25: 50, 26: 22, 27: 35, 28: 37, 29: 40, 30: 39 };
const p = "knowledge/structure/themes/source-apparatus.md";
let t = readFileSync(p, "utf8");
let added = 0;
for (const [n, count] of Object.entries(COUNTS)) {
  const id = `topic-ch${n}-import`;
  if (t.includes(`id: "${id}"`)) continue;
  const anchor = `  - id: "topic-ch16-source-apparatus"`;
  const at = t.indexOf(anchor);
  if (at < 0) throw new Error("anchor missing");
  const lineEnd = t.indexOf("\n", at);
  const note = `  - id: "${id}"\n    note: "第 ${n} 章小节级机械导入条目 ${count} 张（元层；一步插入，未做实体级语义拆分，引文逐字取自源文行）。"`;
  t = t.slice(0, lineEnd + 1) + note + "\n" + t.slice(lineEnd + 1);
  added++;
}
writeFileSync(p, t, "utf8");
console.log("source-apparatus members added:", added);
