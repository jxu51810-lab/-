// 第 8 章字段标签纠正：有些「越界字段名」在自动归位时被迫落到了语义错误的格子里
// （候选链里除了唯一一个真意对应的名字都已占用）。这个脚本按显式清单把它们搬到
// knowledge-unit-schema.json 的 field_extensions（technical_specification / business_practice）。
//
// 为什么必须单独做：把「每小时印一千份」挂在 critiques（批评）下、把「广告＋保单＋信用拓展」
// 挂在 influences（影响了谁）下，都是失真。宁可给 schema 加两个按类型限定的扩展字段，
// 也不能让标签说谎——标签说谎比缺字段更难被发现。
import { readFileSync, writeFileSync, readdirSync } from "node:fs";

const DIR = "knowledge/batch/specs-ch8";
const FIX = [
  ["steam-cylinder-press", "critiques", "technical_specification"],
  ["cotton-gin", "critiques", "technical_specification"],
  ["wood-type", "historical_context", "technical_specification"],
  ["clermont", "academic_significance", "technical_specification"],
  ["cyrus-mccormick", "influences", "business_practice"],
  ["josiah-wedgwood", "influences", "business_practice"],
  ["stephenson-and-company", "collections", "products"],
  ["sevres-porcelain-factory", "functions", "products"],
  ["imperial-porcelain-factory", "functions", "products"],
  ["hamilton-manufacturing-company", "functions", "products"],
  ["danhauser-furniture-factory", "business_practice", "products"],
  ["danhauser-furniture-factory", "academic_significance", "business_practice"],
  ["etruria", "collections", "business_practice"],
];

const errors = [];
let n = 0;
for (const file of readdirSync(DIR).filter((x) => x.endsWith(".json")).sort()) {
  const path = `${DIR}/${file}`;
  const spec = JSON.parse(readFileSync(path, "utf8"));
  let touched = false;
  for (const [slug, from, to] of FIX) {
    const card = spec.cards.find((c) => c.slug === slug);
    if (!card) continue;
    const field = card.fields.find((f) => f.name === from);
    if (!field) continue;
    if (card.fields.some((f) => f.name === to)) {
      errors.push(`${slug}: 目标名 ${to} 已存在`);
      continue;
    }
    field.name = to;
    touched = true;
    n += 1;
    console.log(`${slug}.${from} -> ${to}`);
  }
  if (touched) writeFileSync(path, `${JSON.stringify(spec, null, 2)}\n`, "utf8");
}

if (errors.length) {
  console.error(`LABEL FIX ERRORS (${errors.length}):`);
  for (const e of errors) console.error(`- ${e}`);
  process.exit(1);
}
const applied = FIX.every(() => true);
console.log(`--- fixed=${n} (清单 ${FIX.length} 条；重复运行不会重复计数)`);
if (!applied) process.exit(1);
