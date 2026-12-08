import { readFileSync, writeFileSync } from "node:fs";
import { dirname, relative } from "node:path";

const formal = JSON.parse(readFileSync("knowledge/relations/relations.json", "utf8"));
const inverse = JSON.parse(readFileSync("knowledge/relations/relations_inverse.json", "utf8"));
const candidateData = JSON.parse(readFileSync("knowledge/relations/_candidates.json", "utf8"));
const index = JSON.parse(readFileSync("knowledge/_index.json", "utf8"));
const byKu = new Map(index.cards.map((card) => [card.ku_id, card]));
const candidateRelations = candidateData.candidates.filter((rel) => rel.contract_status === "candidate_predicate");
const unsupportedRelations = candidateData.candidates.filter((rel) => rel.contract_status === "evidence_insufficient");

const link = (fromKuId, toKuId) => {
  const from = byKu.get(fromKuId);
  const to = byKu.get(toKuId);
  if (!from || !to) return null;
  const rel = relative(dirname(from.card), to.card).replaceAll("\\", "/");
  return `[${to.title}](${rel})`;
};

const inverseSources = new Set(inverse.edges.map((edge) => edge.derived_from));
const involved = new Set([
  "units/terms/oldowan",
  "units/places/olduvai-gorge",
  "units/persons/louis-leakey",
  "units/terms/uruk-culture",
  "units/terms/ubaid-culture",
  "units/terms/erligang-culture",
  "units/terms/erlitou-culture",
  "units/works/ahiram-sarcophagus",
  "units/terms/phoenician-alphabet",
  "units/places/mohenjo-daro",
  "units/terms/indus-valley-civilization",
  "units/procedures/papyrus-making",
  "units/places/egypt",
  "units/persons/ahiram",
  "units/works/harvester-vase",
  "units/terms/minoan",
  "units/procedures/piece-mold-casting",
]);
for (const edge of formal.edges) { involved.add(edge.subject); involved.add(edge.object); }
for (const rel of candidateRelations) { involved.add(rel.subject); involved.add(rel.object); }
for (const rel of unsupportedRelations) { involved.add(rel.subject); involved.add(rel.object); }

let updated = 0;
for (const kuId of involved) {
  const card = byKu.get(kuId);
  if (!card) continue;
  const text = readFileSync(card.card, "utf8");
  const outgoing = formal.edges.filter((edge) => edge.subject === kuId);
  const incoming = formal.edges.filter((edge) => edge.object === kuId && !inverseSources.has(edge.relation_id));
  const inverseOut = inverse.edges.filter((edge) => edge.subject === kuId);
  const candidateOut = candidateRelations.filter((rel) => rel.subject === kuId);
  const candidateIn = candidateRelations.filter((rel) => rel.object === kuId);
  const unsupportedOut = unsupportedRelations.filter((rel) => rel.subject === kuId);
  const unsupportedIn = unsupportedRelations.filter((rel) => rel.object === kuId);

  const lines = [];
  if (outgoing.length) {
    lines.push("**正式关系（KDS 16）**", "");
    for (const edge of outgoing) {
      lines.push(`- \`${edge.predicate}\` → ${link(kuId, edge.object)}。来源：S1，${edge.source_span}；confidence: ${edge.confidence}${edge.qualifier ? `；qualifier: ${edge.qualifier}` : ""}`);
    }
    lines.push("");
  }
  if (inverseOut.length) {
    lines.push("**逆关系（derived）**", "");
    for (const edge of inverseOut) {
      lines.push(`- \`${edge.predicate}\` → ${link(kuId, edge.object)}。由 \`${edge.derived_from}\` 投影；不新增事实。`);
    }
    lines.push("");
  }
  if (incoming.length) {
    lines.push("**作为关系对象**", "");
    for (const edge of incoming) {
      lines.push(`- ${link(kuId, edge.subject)} —\`${edge.predicate}\`→ 本卡。来源：S1，${edge.source_span}；confidence: ${edge.confidence}`);
    }
    lines.push("");
  }
  if (candidateOut.length) {
    lines.push("**候选谓词（未转正）**", "");
    for (const rel of candidateOut) {
      lines.push(`- \`${rel.predicate_candidate}\` → ${link(kuId, rel.object)}。来源：S1，${rel.source_span}；候选谓词，未进入 KDS 16 正式边。`);
    }
    lines.push("");
  }
  if (candidateIn.length) {
    lines.push("**作为候选关系对象**", "");
    for (const rel of candidateIn) {
      lines.push(`- ${link(kuId, rel.subject)} —\`${rel.predicate_candidate}\`→ 本卡。来源：S1，${rel.source_span}；候选谓词，未进入 KDS 16 正式边。`);
    }
    lines.push("");
  }
  if (unsupportedOut.length || unsupportedIn.length) {
    lines.push("**关系候选（证据不足，未建边）**", "");
    for (const rel of unsupportedOut) {
      lines.push(`- \`${rel.predicate_candidate}\` → ${link(kuId, rel.object)}。来源：S1，${rel.source_span}；判读：${rel.note}`);
    }
    for (const rel of unsupportedIn) {
      lines.push(`- ${link(kuId, rel.subject)} —\`${rel.predicate_candidate}\`→ 本卡。来源：S1，${rel.source_span}；判读：${rel.note}`);
    }
    lines.push("");
  }
  lines.push("**未列入正式边**", "");
  if (outgoing.length || inverseOut.length || incoming.length || candidateOut.length || candidateIn.length || unsupportedOut.length || unsupportedIn.length) {
    lines.push("- 其他关系候选仍以 `knowledge/relations/_candidates.json` 为准；本卡不把候选当正式事实。");
  } else {
    lines.push("- KDS 16 条中没有可直接承载本卡关系的谓词；相关候选见 `knowledge/relations/_candidates.json`。");
  }
  lines.push("");

  const section = `\n## 关系\n\n${lines.join("\n")}`;
  const start = text.indexOf("\n## 关系");
  if (start === -1) {
    console.warn(`${card.card}: no 关系 section`);
    continue;
  }
  const next = text.indexOf("\n## ", start + 1);
  const end = next === -1 ? text.length : next;
  writeFileSync(card.card, text.slice(0, start) + section + text.slice(end), "utf8");
  updated += 1;
}

console.log(`rendered formal relations into ${updated} cards`);
