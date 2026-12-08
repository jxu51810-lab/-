import { readFileSync, existsSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");
const candidates = JSON.parse(read("knowledge/relations/_candidates.json"));
const reviews = read("knowledge/relations/_reviews.jsonl").split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line));
const formal = JSON.parse(read("knowledge/relations/relations.json"));
const inverse = JSON.parse(read("knowledge/relations/relations_inverse.json"));

function parsePredicates(path) {
  const result = {};
  let current = null;
  let inPredicates = false;
  for (const line of read(path).split(/\r?\n/)) {
    if (/^predicates:\s*$/.test(line)) {
      inPredicates = true;
      current = null;
      continue;
    }
    if (inPredicates && /^[A-Za-z_]/.test(line)) {
      inPredicates = false;
      current = null;
      continue;
    }
    if (!inPredicates) continue;
    const key = line.match(/^  ([a-z_]+):\s*$/);
    if (key) {
      current = key[1];
      result[current] = { domain: [], range: [], inverse: null, instances: [] };
      continue;
    }
    if (!current) continue;
    const domain = line.match(/^    domain:\s*\[(.*)\]$/);
    if (domain) result[current].domain = domain[1].split(",").map((s) => s.trim());
    const range = line.match(/^    range:\s*\[(.*)\]$/);
    if (range) result[current].range = range[1].split(",").map((s) => s.trim());
    const inverseLine = line.match(/^    inverse:\s*(.+)$/);
    if (inverseLine) result[current].inverse = inverseLine[1].trim() === "null" ? null : inverseLine[1].trim();
    const instances = line.match(/^    instances:\s*\[(.*)\]$/);
    if (instances) result[current].instances = instances[1].split(",").map((s) => s.trim()).filter(Boolean);
  }
  return result;
}

const predicates = parsePredicates("knowledge/relations/predicates.yml");
const candidatePredicates = parsePredicates("knowledge/relations/predicates.candidates.yml");
const typeMap = {};
let inMappings = false;
for (const line of read("knowledge/relations/kds-type-map.yml").split(/\r?\n/)) {
  if (/^mappings:/.test(line)) { inMappings = true; continue; }
  if (!inMappings) continue;
  const match = line.match(/^  (units\/[^:]+):\s*([a-z-]+)$/);
  if (match) typeMap[match[1]] = match[2];
}

const errors = [];
if (Object.keys(predicates).length !== 16) errors.push(`expected 16 KDS predicates, found ${Object.keys(predicates).length}`);
if (Object.keys(candidatePredicates).length !== 6) errors.push(`expected 6 candidate predicates, found ${Object.keys(candidatePredicates).length}`);
for (const id of Object.keys(candidatePredicates)) {
  if (predicates[id]) errors.push(`candidate predicate ${id} overlaps the KDS 16; candidate IDs must not be counted as KDS predicates`);
}

const cardType = (ku) => {
  if (typeMap[ku]) return typeMap[ku];
  const path = `knowledge/${ku}.md`;
  if (!existsSync(path)) { errors.push(`missing card ${path}`); return null; }
  return read(path).match(/^type:\s*"([^"]+)"/m)?.[1];
};

const checkDomainRange = (relationId, predicate, subjectType, objectType, label) => {
  if (!predicate.domain.includes(subjectType)) errors.push(`${relationId}: subject type ${subjectType} not in ${label} domain ${predicate.domain.join("|")}`);
  if (!predicate.range.includes(objectType)) errors.push(`${relationId}: object type ${objectType} not in ${label} range ${predicate.range.join("|")}`);
};

const byId = new Map(candidates.candidates.map((rel) => [rel.id, rel]));
const reviewById = new Map();
for (const review of reviews) {
  if (reviewById.has(review.relation_id)) errors.push(`duplicate review ${review.relation_id}`);
  reviewById.set(review.relation_id, review);
  if (!byId.has(review.relation_id)) errors.push(`review references unknown candidate ${review.relation_id}`);
  if (!["supported", "pending", "unsupported", "blocked"].includes(review.verdict)) errors.push(`${review.relation_id}: bad verdict ${review.verdict}`);
}
for (const rel of candidates.candidates) {
  const review = reviewById.get(rel.id);
  if (!review) {
    errors.push(`${rel.id}: missing review`);
    continue;
  }
  // blocked = 原文确实陈述了关系，但端点卡不存在，只登记不建边（同 KDS 候选关系池语义）
  const blocked = review.verdict === "blocked";
  if (blocked) {
    if (!Array.isArray(rel.blocked_by) || rel.blocked_by.length === 0) {
      errors.push(`${rel.id}: blocked 实例必须写明 blocked_by`);
    }
    if (!rel.unblock_action) errors.push(`${rel.id}: blocked 实例必须写 unblock_action`);
    if (!rel.evidence) errors.push(`${rel.id}: blocked 实例必须附原文引文`);
    if (!rel.source_span) errors.push(`${rel.id}: blocked 实例必须写 source_span`);
  }
  for (const key of ["subject", "object"]) {
    const ku = rel[key];
    if (!ku) {
      if (!blocked) errors.push(`${rel.id}: missing ${key}`);
      continue;
    }
    cardType(ku);
  }
  if (blocked) {
    const both = ["subject", "object"].every((key) => rel[key] && existsSync(`knowledge/${rel[key]}.md`));
    if (both) errors.push(`${rel.id}: 两端端点卡都已存在，不得再挂 blocked（应改建边）`);
  }
}

const edgeById = new Map(formal.edges.map((edge) => [edge.relation_id, edge]));
for (const review of reviews) {
  const rel = byId.get(review.relation_id);
  const edge = edgeById.get(review.relation_id);
  if (review.verdict === "supported") {
    if (review.contract !== "kds-16") errors.push(`${review.relation_id}: supported review must cite kds-16`);
    if (review.kds_status !== "covered") errors.push(`${review.relation_id}: supported review must be kds covered`);
    if (review.domain_range_ok !== true) errors.push(`${review.relation_id}: supported review must pass domain/range`);
    if (!edge) errors.push(`${review.relation_id}: supported review has no formal edge`);
  } else if (review.verdict === "pending") {
    if (review.contract !== "candidate_predicate") errors.push(`${review.relation_id}: pending review must cite candidate_predicate`);
    if (review.kds_status !== "candidate_predicate") errors.push(`${review.relation_id}: pending review must be kds_status candidate_predicate`);
    if (review.domain_range_ok !== true) errors.push(`${review.relation_id}: pending review must pass candidate domain/range`);
    if (review.candidate_predicate !== review.predicate) errors.push(`${review.relation_id}: candidate_predicate must equal predicate`);
    const predicate = candidatePredicates[review.predicate];
    if (!predicate) {
      errors.push(`${review.relation_id}: pending predicate ${review.predicate} is not registered in predicates.candidates.yml`);
    } else if (rel) {
      checkDomainRange(review.relation_id, predicate, cardType(rel.subject), cardType(rel.object), "candidate");
    }
    if (edge) errors.push(`${review.relation_id}: pending candidate review must not have a formal edge`);
  } else if (review.verdict === "blocked") {
    // 谓词是 KDS-16 已登记谓词，只是端点卡缺失；不是谓词缺口（那是 pending）
    if (review.contract !== "kds-16") errors.push(`${review.relation_id}: blocked review must cite kds-16`);
    if (review.kds_status !== "endpoint_missing") errors.push(`${review.relation_id}: blocked review must be kds_status endpoint_missing`);
    if (!predicates[review.predicate]) errors.push(`${review.relation_id}: blocked 谓词 ${review.predicate} 不是 KDS-16 登记谓词`);
    if (edge) errors.push(`${review.relation_id}: blocked review must not have a formal edge`);
    if (rel && rel.status !== "blocked_endpoint") errors.push(`${review.relation_id}: blocked review 的候选 status 应为 blocked_endpoint，实际 ${rel.status}`);
  } else if (review.verdict === "unsupported") {
    if (review.kds_status !== "evidence_insufficient") errors.push(`${review.relation_id}: unsupported review must be evidence_insufficient`);
    if (edge) errors.push(`${review.relation_id}: unsupported review must not have a formal edge`);
    if (review.candidate_predicate && !candidatePredicates[review.candidate_predicate]) {
      errors.push(`${review.relation_id}: candidate_predicate ${review.candidate_predicate} is not registered`);
    }
  }
}

for (const [predicateId, predicate] of Object.entries(candidatePredicates)) {
  for (const relationId of predicate.instances) {
    const review = reviewById.get(relationId);
    if (!review) {
      errors.push(`candidate predicate ${predicateId} lists unknown relation ${relationId}`);
      continue;
    }
    if (review.predicate !== predicateId) errors.push(`${relationId}: registry predicate ${predicateId} != review predicate ${review.predicate}`);
    if (review.verdict !== "pending" || review.kds_status !== "candidate_predicate") {
      errors.push(`${relationId}: registry instance must be a pending candidate_predicate review`);
    }
  }
}
for (const review of reviews) {
  if (review.verdict !== "pending") continue;
  const predicate = candidatePredicates[review.predicate];
  if (predicate && !predicate.instances.includes(review.relation_id)) {
    errors.push(`${review.relation_id}: pending relation is missing from ${review.predicate}.instances`);
  }
}

for (const edge of formal.edges) {
  const predicate = predicates[edge.predicate];
  if (!predicate) { errors.push(`${edge.relation_id}: unknown KDS predicate ${edge.predicate}`); continue; }
  checkDomainRange(edge.relation_id, predicate, cardType(edge.subject), cardType(edge.object), "KDS");
  if (formal.status !== "formal_kds") errors.push(`${edge.relation_id}: formal status is not formal_kds`);
  if (!edge.evidence) errors.push(`${edge.relation_id}: missing evidence`);
  if (candidatePredicates[edge.predicate]) errors.push(`${edge.relation_id}: candidate predicate used in formal edge`);
}
// 边数不再写死：由候选池中 status=formal_kds 的记录派生，并与 formal.edges 双向核对。
// 写死数字会掩盖漂移（删边/加边都不报），与 2026-12-04 修掉的三处空转检查同源。
const expectedEdges = candidates.candidates.filter((rel) => rel.status === "formal_kds");
if (formal.edges.length !== expectedEdges.length) {
  errors.push(`expected ${expectedEdges.length} formal KDS edges (derived from candidate status), found ${formal.edges.length}`);
}
const edgeIds = new Set(formal.edges.map((edge) => edge.relation_id));
for (const rel of expectedEdges) {
  if (!edgeIds.has(rel.id)) errors.push(`${rel.id}: candidate marked formal_kds but has no formal edge`);
}
const candidateById = new Map(candidates.candidates.map((rel) => [rel.id, rel]));
for (const edge of formal.edges) {
  const rel = candidateById.get(edge.relation_id);
  if (!rel) errors.push(`${edge.relation_id}: formal edge has no candidate record`);
  else if (rel.status !== "formal_kds") errors.push(`${edge.relation_id}: formal edge but candidate status is ${rel.status}`);
}
if (inverse.edges.length !== 0) {
  errors.push("KDS inverse labels are not registered predicates; inverse edges must be empty");
}
// 反向：候选自报 blocked_endpoint，判读就不能是 supported / pending / unsupported
for (const rel of candidates.candidates) {
  const review = reviewById.get(rel.id);
  if (rel.status === "blocked_endpoint" && review && review.verdict !== "blocked") {
    errors.push(`${rel.id}: status 是 blocked_endpoint，判读 verdict 却是 ${review.verdict}`);
  }
}

const counts = { supported: 0, pending: 0, unsupported: 0, blocked: 0 };
const statuses = { covered: 0, candidate_predicate: 0, evidence_insufficient: 0, endpoint_missing: 0 };
for (const review of reviews) {
  counts[review.verdict] += 1;
  if (statuses[review.kds_status] !== undefined) statuses[review.kds_status] += 1;
}
console.log(`kds_predicates=${Object.keys(predicates).length} candidate_predicates=${Object.keys(candidatePredicates).length} relation_candidates=${candidates.candidates.length} reviews=${reviews.length} supported=${counts.supported} pending=${counts.pending} unsupported=${counts.unsupported} blocked=${counts.blocked} formal_edges=${formal.edges.length} inverse_edges=${inverse.edges.length}`);
console.log(`kds_status covered=${statuses.covered} candidate_predicate=${statuses.candidate_predicate} evidence_insufficient=${statuses.evidence_insufficient} endpoint_missing=${statuses.endpoint_missing}`);
if (errors.length) {
  console.error(`RELATION ERRORS (${errors.length}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("relation-check: OK (KDS 16 formal + 6 candidate predicates; no candidate promoted to formal)");
}
