import { readFileSync, writeFileSync, readdirSync } from "node:fs";
// 引文含半角 "|" 会被证据表 cell() 转义成 "｜"，导致逐字回查失配；
// 处理：把引文截到第一个 "|" 之前的逐字片段（仍是该行的子串）。
const chapters = Array.from({ length: 14 }, (_, i) => 17 + i);
let fixedCards = 0, fixedFields = 0;
for (const n of chapters) {
  const dir = `knowledge/batch/specs-ch${n}`;
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    const p = `${dir}/${f}`;
    const j = JSON.parse(readFileSync(p, "utf8"));
    let touched = false;
    for (const c of j.cards) {
      for (const fl of c.fields) {
        if (typeof fl.quote === "string" && fl.quote.includes("|")) {
          const cut = fl.quote.slice(0, fl.quote.indexOf("|")).trimEnd();
          if (!cut) throw new Error(`${c.slug}.${fl.name}: quote becomes empty`);
          fl.quote = cut;
          touched = true; fixedFields++;
        }
      }
      if (touched) fixedCards++;
    }
    if (touched) writeFileSync(p, `${JSON.stringify(j, null, 2)}\n`, "utf8");
  }
}
console.log(`fixed fields=${fixedFields} (cards touched=${fixedCards})`);
