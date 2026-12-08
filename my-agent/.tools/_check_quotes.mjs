// 规格阶段就把引文错误挡住：span 必须单行命中、quote 必须在该行内逐字出现、≤400 字符。
// 用法：node .tools/_check_quotes.mjs [章号，默认 ch6]，例如 node .tools/_check_quotes.mjs ch5
// 存在的理由：build_chN 也做同样的校验，但它要等到建卡那一刻才跑，且一处错就整批不落盘；
// 写规格时先跑这个，能立刻定位是哪张卡的哪个字段写错了行号。
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const chapter = process.argv[2] ?? "ch6";
const sourcePath = `sources/world-design-history-${chapter}/full.md`;
const dir = `knowledge/batch/specs-${chapter}`;
const lines = readFileSync(sourcePath, "utf8").split(/\r?\n/);

let bad = 0;
let total = 0;
let cards = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
  const spec = JSON.parse(readFileSync(join(dir, f), "utf8"));
  for (const card of spec.cards) {
    cards += 1;
    for (const field of card.fields ?? []) {
      total += 1;
      const m = [...String(field.span).matchAll(/L(\d+)/g)];
      if (m.length !== 1) {
        console.log(`SPAN\t${card.slug}.${field.name}\t${field.span}`);
        bad += 1;
        continue;
      }
      const n = Number(m[0][1]);
      const text = lines[n - 1] ?? "";
      if (!text.includes(field.quote)) {
        bad += 1;
        console.log(`MISS\t${card.slug}.${field.name}\tL${n}\tquote="${field.quote}"`);
        console.log(`\tline=${text.slice(0, 220)}`);
      }
      if (field.quote.length > 400) {
        bad += 1;
        console.log(`LONG\t${card.slug}.${field.name}\t${field.quote.length} chars`);
      }
    }
  }
}
console.log(`--- ${chapter}: cards=${cards} fields=${total} bad=${bad}`);
process.exitCode = bad === 0 ? 0 : 1;
