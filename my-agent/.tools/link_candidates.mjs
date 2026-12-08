import { readFileSync, writeFileSync } from "node:fs";

const pilot = {
  "three-age-classification": "knowledge/units/terms/three-age-classification.md",
  "cuneiform-term": "knowledge/units/terms/cuneiform.md",
  "louis-leakey-person": "knowledge/units/persons/louis-leakey.md",
  "cylinder-seal-work": "knowledge/units/works/sumerian-cylinder-seal.md",
  "piece-mold-casting-procedure": "knowledge/units/procedures/piece-mold-casting.md",
  "mesopotamia-place": "knowledge/units/places/mesopotamia.md",
  "kaogongji-publication": "knowledge/units/publications/kaogongji.md",
  "kadesh-battle-event": "knowledge/units/events/kadesh-battle.md",
};
const batch = JSON.parse(readFileSync("knowledge/batch/manifest.json", "utf8")).cards;
const map = { ...pilot, ...Object.fromEntries(batch.map((card) => [card.candidate_id, card.card])) };

for (const path of ["processing/chapter-1/type-candidates.json", "processing/chapter-2/type-candidates.json"]) {
  const manifest = JSON.parse(readFileSync(path, "utf8"));
  for (const candidate of manifest.candidates) {
    if (candidate.status === "approved_for_drafting") {
      if (!map[candidate.id]) throw new Error(`${candidate.id}: no card mapping`);
      candidate.drafted_card = map[candidate.id];
    } else {
      delete candidate.drafted_card;
    }
  }
  writeFileSync(path, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
}

console.log(`linked ${Object.keys(map).length} cards to candidates`);
