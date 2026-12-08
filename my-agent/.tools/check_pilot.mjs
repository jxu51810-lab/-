import { readFileSync } from "node:fs";
import { globSync } from "node:fs";
import { resolve, basename, dirname } from "node:path";
import { listCards, kuIdOf } from "./_inventory.mjs";

const ROOT = process.cwd();
const KB = resolve(ROOT, "..");
// 第 1、2 章的源文是知识库根下的 MinerU 原始文件，没有 sources/<doc-id>/ 目录；其余各章都有。
// 先按 sources/*/full.md 派生，再用这两条兜底 —— 不再逐个章号登记。
const LEGACY_SOURCES = {
  "world-design-history-ch1": resolve(KB, "MinerU_markdown_5第1章史前时代_2127739786100846592.md"),
  "world-design-history-ch2": resolve(KB, "MinerU_markdown_6第2章早期文明_2127740409940889600.md"),
};
const SOURCES = {};
for (const path of globSync("sources/*/full.md").sort()) {
  SOURCES[basename(dirname(path))] = resolve(ROOT, path);
}
for (const [docId, path] of Object.entries(LEGACY_SOURCES)) {
  if (!SOURCES[docId]) SOURCES[docId] = path;
}
const SCHEMA = JSON.parse(readFileSync("knowledge-types/knowledge-unit-schema.json", "utf8"));
const TYPES = new Set(Object.keys(SCHEMA.types));
const SCOPES = new Set(["entity_identity_only", "basic_fact", "bibliographic_fact", "source_claim", "interpretive_claim"]);
const REQUIRED = ["title", "name_en", "type", "sources", "created", "updated", "confidence", "consensus", "source_count", "last_verified", "review_due", "version"];

const errors = [];
const cards = globSync("knowledge/units/**/*.md").filter((p) => basename(p) !== "README.md");
const evidenceTables = globSync("knowledge/evidence/**/*.md");
const evidenceRows = [];
const sourceLines = {};
for (const [id, path] of Object.entries(SOURCES)) sourceLines[id] = readFileSync(path, "utf8").split(/\r?\n/);

for (const card of cards) {
  const text = readFileSync(card, "utf8");
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) { errors.push(`${card}: missing frontmatter`); continue; }
  const block = fm[1];
  for (const key of REQUIRED) {
    if (!new RegExp(`^${key}:`, "m").test(block)) errors.push(`${card}: missing ${key}`);
  }
  const type = block.match(/^type:\s*"?([^"\r\n]+)"?/m)?.[1]?.trim();
  if (!TYPES.has(type)) errors.push(`${card}: invalid type ${type}`);
  if (!/^evidence_status:\s*"?(source_backed|unverified|partially_verified|externally_verified|model_supported)"?/m.test(block)) {
    errors.push(`${card}: missing/invalid evidence_status`);
  }
  if (TYPES.has(type)) {
    const allowed = new Set([
      ...(SCHEMA.types[type]?.fields ?? []),
      ...(SCHEMA.types[type]?.conditional_or_legacy_fields ?? []),
    ]);
    const fieldRows = [...text.matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]);
    const seen = new Set();
    for (const field of fieldRows) {
      if (seen.has(field)) errors.push(`${card}: duplicate field ${field}`);
      seen.add(field);
      if (!allowed.has(field)) errors.push(`${card}: field ${field} not registered for ${type}`);
    }
  }
}

for (const table of evidenceTables) {
  const lines = readFileSync(table, "utf8").split(/\r?\n/);
  for (const line of lines) {
    if (!line.startsWith("| evd-")) continue;
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    if (cells.length !== 9) {
      errors.push(`${table}: row has ${cells.length} columns, expected 9 -> ${line.slice(0, 80)}`);
      continue;
    }
    const [evidence_id, ku_id, field, source_id, source_span, quote, claim_scope, group, accessed] = cells;
    if (!evidence_id.startsWith("evd-")) errors.push(`${table}: bad evidence_id ${evidence_id}`);
    if (!ku_id.startsWith("units/")) errors.push(`${table}: bad ku_id ${ku_id}`);
    if (!field) errors.push(`${table}: empty field`);
    if (!SOURCES[source_id]) errors.push(`${table}: unknown source_id ${source_id}`);
    if (!SCOPES.has(claim_scope)) errors.push(`${table}: bad claim_scope ${claim_scope}`);
    if (!group) errors.push(`${table}: empty independence_group`);
    if (!accessed) errors.push(`${table}: empty accessed_date`);
    const m = source_span.match(/L(\d+)/);
    if (!m) { errors.push(`${table}: bad source_span ${source_span}`); continue; }
    const lineText = sourceLines[source_id]?.[Number(m[1]) - 1] ?? "";
    if (!lineText.includes(quote)) errors.push(`${table}: quote not found at ${source_id} ${source_span}`);
    evidenceRows.push({ evidence_id, ku_id, field, source_id, source_span });
  }
}

// 关键改动：证据指向的卡片必须真的在磁盘上；底数为 0 时本检查不成立
const cardKu = new Set(listCards().map(kuIdOf));
const kuWithEvidence = new Set(evidenceRows.map((r) => r.ku_id));
if (cards.length === 0) errors.push("knowledge/units 下 0 张卡片：底数为 0 不得判 OK");
if (evidenceRows.length === 0) errors.push("证据表 0 行：底数为 0 不得判 OK");
for (const row of evidenceRows) {
  if (!cardKu.has(row.ku_id)) errors.push(`${row.evidence_id}: 证据指向不存在的卡片 knowledge/${row.ku_id}.md`);
}
for (const ku of cardKu) {
  if (!kuWithEvidence.has(ku)) errors.push(`${ku}: 卡片没有任何证据行`);
}

const reviewText = readFileSync("knowledge/evidence/_review.yml", "utf8");
// evidence_id 由 `evd-${slug}-${序号}` 派生，slug 允许源文里的带音符号字母
// （第 12 章 `a-magyar-nep-muvészete` 含 é、`lavenç` 含 ç）。旧版写 `[a-z0-9-]+`
// 会静默漏读这两张卡的 12 条判读，check_pilot 报「has no review entry」而数据其实在。
// 闸口必须按真实字符集放行，不得反过来逼着改 slug —— 那会打断磁盘文件名与跨章引用。
const reviewIds = [...reviewText.matchAll(/^(evd-[^\s:]+):/gm)].map((m) => m[1]);
const reviewClaims = [...reviewText.matchAll(/claim_ids:\s*\[([^\]]*)\]/g)].flatMap((m) => m[1].split(",").map((s) => s.trim()).filter(Boolean));

const claimReviews = readFileSync("knowledge/evidence/_claim_reviews.jsonl", "utf8")
  .split(/\r?\n/).filter(Boolean).map((line, i) => {
    try { return JSON.parse(line); } catch (e) { errors.push(`claim review line ${i + 1}: invalid JSON`); return null; }
  }).filter(Boolean);
const claimIds = claimReviews.map((r) => r.claim_id);
if (new Set(claimIds).size !== claimIds.length) errors.push("duplicate claim_id in _claim_reviews.jsonl");
if (claimIds.length === 0) errors.push("陈述判读 0 条：底数为 0 不得判 OK");
for (const r of claimReviews) {
  if (!r.ku_id) errors.push(`${r.claim_id}: 缺 ku_id`);
  else if (!cardKu.has(r.ku_id)) errors.push(`${r.claim_id}: 判读指向不存在的卡片 knowledge/${r.ku_id}.md`);
}
if (new Set(reviewIds).size !== reviewIds.length) errors.push("duplicate evidence_id in _review.yml");

const evidenceIdSet = new Set(evidenceRows.map((r) => r.evidence_id));
for (const id of reviewIds) if (!evidenceIdSet.has(id)) errors.push(`_review.yml references missing evidence ${id}`);
for (const id of evidenceIdSet) if (!reviewIds.includes(id)) errors.push(`evidence ${id} has no review entry`);
for (const id of reviewClaims) if (!claimIds.includes(id)) errors.push(`_review.yml references missing claim ${id}`);
for (const id of claimIds) if (!reviewClaims.includes(id)) errors.push(`claim ${id} not referenced by any evidence review`);

for (const r of claimReviews) {
  if (!["supported", "partial", "unsupported", "unverifiable", "not_a_factual_claim"].includes(r.outcome)) {
    errors.push(`${r.claim_id}: bad outcome ${r.outcome}`);
  }
  if (!Array.isArray(r.source_reviews) || r.source_reviews.length === 0) errors.push(`${r.claim_id}: no source_reviews`);
}

console.log(`cards=${cards.length} evidence_rows=${evidenceRows.length} evidence_reviews=${reviewIds.length} claims=${claimIds.length}`);
if (errors.length) {
  console.error(`ERRORS (${errors.length}):`);
  for (const e of errors) console.error(`- ${e}`);
  process.exitCode = 1;
} else {
  console.log("pilot-check: OK");
}
