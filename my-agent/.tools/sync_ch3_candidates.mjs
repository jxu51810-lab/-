import { readFileSync, writeFileSync, globSync } from "node:fs";

const manifestPath = "processing/chapter-3/type-candidates.json";
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const existing = new Set(manifest.candidates.map((candidate) => candidate.id));
const specs = globSync("knowledge/batch/specs-ch3/*.json").sort();
const cards = specs.flatMap((file) => JSON.parse(readFileSync(file, "utf8")).cards);
const lines = readFileSync("sources/world-design-history-ch3/full.md", "utf8").split(/\r?\n/);
const TYPE_DIRS = {
  person: "persons", institution: "institutions", place: "places", work: "works",
  publication: "publications", term: "terms", procedure: "procedures",
  event: "events", culture: "cultures", polity: "polities",
};

const sectionFor = (lineNumber) => {
  for (let index = lineNumber - 1; index >= 0; index -= 1) {
    const value = lines[index].trim();
    if (/^##\s/.test(value)) return value;
  }
  return null;
};

const added = [];
for (const card of cards) {
  if (existing.has(card.candidate_id)) continue;
  const field = card.fields[0];
  const match = field.span.match(/L(\d+)/);
  if (!match) throw new Error(`${card.slug}: bad span ${field.span}`);
  const line = Number(match[1]);
  const section = sectionFor(line);
  if (!section) throw new Error(`${card.slug}: no section before L${line}`);
  const anchor = field.quote.length > 120 ? field.quote.slice(0, 120) : field.quote;
  added.push({
    id: card.candidate_id,
    label: card.title,
    type_candidate: card.type,
    status: "approved_for_drafting",
    field_candidates: [...new Set(card.fields.map((item) => item.name))],
    evidence: [{ section, line_start: line, line_end: line, anchor }],
    decision_note: "按用户要求续建；源文为未校对 MinerU 版；只记录原文直陈。",
    drafted_card: `knowledge/units/${TYPE_DIRS[card.type]}/${card.slug}.md`,
  });
}
manifest.candidates.push(...added);
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`added=${added.length} total=${manifest.candidates.length}`);
