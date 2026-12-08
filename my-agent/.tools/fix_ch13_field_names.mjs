// ch13 字段名越界修复：在 specs 层 remap（取值/引文/span/scope 原样搬），并去重
// craftsman-workshops 的重复 products。remap 表按语义对齐既有注册字段：
//   person  key_ideas→critiques（ch9 先例：人物观点主张入 critiques）
//           key_contributions→major_contributions（注册字段）
//           technical_specification→business_practice（ch8 扩展字段，工作方式语义）
//   publication core_argument→core_arguments（注册字段，单复数）
//               core_content→contents（注册字段）
//               academic_significance→impact（注册字段）
//               date→bibliographic_boundary（ altar-book 生产时长+图注年份，书目边界语义）
//               technical_specification→（不 remap，登记扩展：印制工艺无家可归）
//               funding→historical_context（ch12 扩展字段）
//   event   significance→academic_significance（event 注册字段）
//   term    coined_by→proposed_by（注册字段）
//           date→historical_context（开发节点年表语义）
//           audience_groups→scope_note（注册字段，受众属范围注记）
// 仅 technical_specification(publication) 无家可归 → schema 登记按类型扩展。
import { readFileSync, writeFileSync, readdirSync } from "node:fs";

const REMAP = {
  person: { key_ideas: "critiques", key_contributions: "major_contributions", technical_specification: "business_practice" },
  publication: { core_argument: "core_arguments", core_content: "contents", academic_significance: "impact", date: "bibliographic_boundary", funding: "historical_context" },
  event: { significance: "academic_significance" },
  term: { coined_by: "proposed_by", date: "historical_context", audience_groups: "scope_note" },
};
const KEEP_PUB_TECH = new Set(["golden-hills-news", "kawkab-amrika", "harpers-illuminated-bible"]);

let remapped = 0, deduped = 0;
for (const f of readdirSync("knowledge/batch/specs-ch13").filter((x) => x.endsWith(".json")).sort()) {
  const path = `knowledge/batch/specs-ch13/${f}`;
  const j = JSON.parse(readFileSync(path, "utf8"));
  let dirty = false;
  for (const card of j.cards) {
    const seen = new Set();
    const keep = [];
    for (const fl of card.fields ?? []) {
      if (seen.has(fl.name)) { deduped++; dirty = true; continue; } // DUP：同名后到者丢弃（products 重复行）
      seen.add(fl.name);
      const map = REMAP[card.type];
      if (map?.[fl.name] && !(card.type === "publication" && fl.name === "technical_specification" && KEEP_PUB_TECH.has(card.slug))) {
        if (!REMAP[card.type][fl.name]) { keep.push(fl); seen.delete(fl.name); continue; }
        fl.name = map[fl.name];
        remapped++; dirty = true;
      }
      keep.push(fl);
    }
    if (dirty) card.fields = keep;
  }
  if (dirty) writeFileSync(path, `${JSON.stringify(j, null, 2)}\n`, "utf8");
}
console.log(`remapped=${remapped} deduped=${deduped}`);
