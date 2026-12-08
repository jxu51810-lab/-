import { readFileSync, writeFileSync, existsSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");
const candidates = JSON.parse(read("knowledge/relations/_candidates.json"));
const byId = new Map(candidates.candidates.map((rel) => [rel.id, rel]));
const reviews = read("knowledge/relations/_reviews.jsonl").split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line));

function parsePredicates(path) {
  const result = {};
  let current = null;
  for (const line of read(path).split(/\r?\n/)) {
    const key = line.match(/^  ([a-z_]+):$/);
    if (key) { current = key[1]; result[current] = { domain: [], range: [] }; continue; }
    const domain = line.match(/^    domain:\s*\[(.*)\]$/);
    if (domain && current) result[current].domain = domain[1].split(",").map((s) => s.trim());
    const range = line.match(/^    range:\s*\[(.*)\]$/);
    if (range && current) result[current].range = range[1].split(",").map((s) => s.trim());
  }
  return result;
}

const kds = parsePredicates("knowledge/relations/predicates.kds.yml");
const cardType = (ku) => {
  const path = `knowledge/${ku}.md`;
  if (!existsSync(path)) return null;
  return read(path).match(/^type:\s*"([^"]+)"/m)?.[1];
};

const counts = {};
for (const review of reviews) {
  // 候选谓词与证据不足是语义结论，不由 KDS 16 覆盖；保留已有结论。
  if (review.kds_status === "candidate_predicate" || review.kds_status === "evidence_insufficient") {
    counts[review.kds_status] = (counts[review.kds_status] ?? 0) + 1;
    continue;
  }
  const rel = byId.get(review.relation_id);
  const predicate = kds[review.predicate];
  if (!predicate) {
    review.kds_status = "blocked_g01";
  } else {
    const subjectType = cardType(rel.subject);
    const objectType = cardType(rel.object);
    review.kds_status = predicate.domain.includes(subjectType) && predicate.range.includes(objectType)
      ? "covered"
      : "type_mismatch";
  }
  counts[review.kds_status] = (counts[review.kds_status] ?? 0) + 1;
}

writeFileSync(
  "knowledge/relations/_reviews.jsonl",
  `${reviews.map((review) => JSON.stringify(review)).join("\n")}\n`,
  "utf8",
);
console.log(`kds_status=${JSON.stringify(counts)}`);
