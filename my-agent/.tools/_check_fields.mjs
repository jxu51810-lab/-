// 规格阶段的第二道闸：字段名必须属于该类型在 schema 中注册的字段集合。
// 第 6 章踩过一次：把 procedure 的 process_steps 挂到 term 卡上，建卡前没发现，靠 validate_type_candidates 才暴露。
//
// scope 的闸口是「证据表 9 列的 claim_scope」，词表只有 5 个值（见 .tools/check_pilot.mjs 的 SCOPES）。
// 早先这里放的是卡片层的 9 个值，把 inferred_attributive 也放过，结果 elbow-chair 那条
// 一路走到 check_pilot 才报 bad claim_scope —— 闸口词表用错，等于没闸。
// 「可能是……的雏形」这类源文自带模糊的说法，属 source_claim；推断性判断写在卡片 relations_note 里。
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const chapter = process.argv[2] ?? "ch7";
const schema = JSON.parse(readFileSync("knowledge-types/knowledge-unit-schema.json", "utf8"));
const dir = `knowledge/batch/specs-${chapter}`;
const SCOPES = new Set(["entity_identity_only", "basic_fact", "bibliographic_fact", "source_claim", "interpretive_claim"]);

const allowed = {};
for (const [type, def] of Object.entries(schema.types)) {
  allowed[type] = new Set([...(def.fields ?? []), ...(def.conditional_or_legacy_fields ?? [])]);
}

let bad = 0;
let total = 0;
const typeCount = {};
const scopeCount = {};
for (const f of readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
  const spec = JSON.parse(readFileSync(join(dir, f), "utf8"));
  for (const card of spec.cards) {
    typeCount[card.type] = (typeCount[card.type] ?? 0) + 1;
    if (!allowed[card.type]) {
      console.log(`TYPE\t${card.slug}\tunknown type ${card.type}`);
      bad += 1;
      continue;
    }
    const seen = new Set();
    for (const field of card.fields ?? []) {
      total += 1;
      scopeCount[field.scope] = (scopeCount[field.scope] ?? 0) + 1;
      if (seen.has(field.name)) {
        console.log(`DUP\t${card.slug}\t${field.name}`);
        bad += 1;
      }
      seen.add(field.name);
      if (!allowed[card.type].has(field.name)) {
        console.log(`FIELD\t${card.slug} (${card.type})\t${field.name}`);
        bad += 1;
      }
      if (!SCOPES.has(field.scope)) {
        console.log(`SCOPE\t${card.slug}.${field.name}\t${field.scope}`);
        bad += 1;
      }
    }
  }
}
console.log(`--- ${chapter}: fields=${total} bad=${bad}`);
console.log("types=" + JSON.stringify(typeCount));
console.log("scopes=" + JSON.stringify(scopeCount));
process.exitCode = bad === 0 ? 0 : 1;
