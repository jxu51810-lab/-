// ch14 正文覆盖率（一次性计算）：
// 口径 = 正文行 L5–L424、≥15 汉字、非标题/图注/书影假标题/版权行；
// 引文 = 全库第 14 章卡片的 original_quotes 文本（空白归一化后逐字包含，含 2–3 行并窗）。
import { readFileSync, readdirSync } from "node:fs";

const src = readFileSync("sources/world-design-history-ch14/full.md", "utf8").split("\n");

const quotes = [];
const walk = (dir) => {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const p = `${dir}/${f.name}`;
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith(".md")) {
      const t = readFileSync(p, "utf8");
      if (!t.includes("world-design-history-ch14") && !t.includes("第14章")) continue;
      const head = t.split("    evidence_ref:")[0];
      const oq = head.split("original_quotes:")[1];
      if (!oq) continue;
      let cur = null;
      for (const line of oq.split("\n")) {
        if (line.trim() === "text: |-") { cur = []; continue; }
        if (cur !== null) {
          if (line.startsWith("          ") || line.trim() === "") cur.push(line.trim());
          else if (line.trim() === "") continue;
          else { if (cur.length) quotes.push(cur.join("")); cur = null; }
        }
      }
      if (cur && cur.length) quotes.push(cur.join(""));
    }
  }
};
walk("knowledge/units");
const uniq = [...new Set(quotes.filter((q) => q.length >= 10))];
console.log("quotes:", uniq.length);

const norm = (s) => s.replace(/\s+/g, "");
const han = (s) => (s.match(/[\u4e00-\u9fff]/g) ?? []).length;
const isBody = (i) => {
  const t = (src[i] ?? "").trim();
  if (!t || /^#{1,3} /.test(t) || /^!\[/.test(t) || /^>/.test(t) || han(t) < 15) return false;
  if (/^图 14\./.test(t)) return false;
  if (/版权|Copyright|©|All rights|Translation|未经许可/.test(t)) return false;
  return true;
};
const rows = [];
for (let i = 4; i < 424; i++) if (isBody(i)) rows.push(i);
// 精确法：把正文行按序拼接（保留行号区间），每条引文在拼接文本中定位，重叠到的行全部记为被引
const pieces = rows.map((i) => ({ i, text: norm(src[i]) }));
const full = pieces.map((p) => p.text).join("");
const bounds = [];
let pos = 0;
for (const p of pieces) { bounds.push({ start: pos, end: pos + p.text.length, i: p.i }); pos += p.text.length; }
const covered = new Set();
for (const q of uniq) {
  const at = full.indexOf(norm(q));
  if (at < 0) continue;
  const qEnd = at + norm(q).length;
  for (const b of bounds) if (b.start < qEnd && at < b.end) covered.add(b.i);
}
let totalHan = 0, citedHan = 0;
for (const i of rows) { totalHan += han(src[i]); if (covered.has(i)) citedHan += han(src[i]); }
console.log("正文行:", rows.length, "被引:", covered.size, "总汉字:", totalHan, "被引汉字:", citedHan, "覆盖率:", ((citedHan / totalHan) * 100).toFixed(1) + "%");
const uncov = rows.filter((i) => !covered.has(i));
console.log("未覆盖行:", uncov.map((i) => "L" + (i + 1)).join("/"));
for (const i of uncov) console.log("L" + (i + 1), (src[i] ?? "").slice(0, 50));
