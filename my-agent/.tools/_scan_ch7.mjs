import { readFileSync } from "node:fs";

const raw = readFileSync("sources/world-design-history-ch7/full.md", "utf8");
const lines = raw.split(/\r?\n/);
console.log(`split lines=${lines.length} chars=${raw.length} endsWithNewline=${raw.endsWith("\n")}`);

const cjk = (t) => (t.match(/[\u4e00-\u9fff]/g) || []).length;

function kindOf(t) {
  if (/^!\[.*\]\(.*\)\s*$/.test(t)) return "img";
  if (/^#{1,3}\s/.test(t.trim())) return "head";
  if (t.trim() === "") return "blank";
  if (cjk(t) >= 12) return "text";
  return "noise";
}

let start = 1;
let cur = kindOf(lines[0]);
const out = [];
for (let i = 2; i <= lines.length; i++) {
  const k = kindOf(lines[i - 1]);
  if (k !== cur) {
    out.push([start, i - 1, cur]);
    start = i;
    cur = k;
  }
}
out.push([start, lines.length, cur]);

for (const [a, b, k] of out) {
  if (k === "blank") continue;
  if (k === "text" || k === "head") {
    // 正文与标题只报行号范围与首行摘要
    console.log(`${String(a).padStart(4)}-${String(b).padStart(4)} ${k.padEnd(5)} n=${b - a + 1}  ${(lines[a - 1] || "").slice(0, 50)}`);
  } else {
    const total = b - a + 1;
    console.log(`${String(a).padStart(4)}-${String(b).padStart(4)} ${k.padEnd(5)} n=${total}  ${(lines[a - 1] || "").slice(0, 50)}`);
  }
}
