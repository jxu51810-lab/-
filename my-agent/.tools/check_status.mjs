import { readFileSync, globSync } from "node:fs";
import { resolve } from "node:path";
import { listCards, kuIdOf } from "./_inventory.mjs";

const ROOT = process.cwd();
const claims = readFileSync(resolve(ROOT, "knowledge/evidence/_claim_reviews.jsonl"), "utf8")
  .split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line));

const evidenceGroups = new Map();
for (const table of globSync("knowledge/evidence/**/*.md")) {
  for (const line of readFileSync(table, "utf8").split(/\r?\n/)) {
    if (!line.startsWith("| evd-")) continue;
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    const [, ku_id, , , , , , group] = cells;
    if (!evidenceGroups.has(ku_id)) evidenceGroups.set(ku_id, new Set());
    evidenceGroups.get(ku_id).add(group);
  }
}

const cards = listCards();
const errors = [];

// 关键改动一：底数为 0 时原脚本一行循环都不进，直接判 OK
if (cards.length === 0) errors.push("knowledge/units 下 0 张卡片：底数为 0 不得判 OK");
if (claims.length === 0) errors.push("陈述判读 0 条：底数为 0 不得判 OK");

// 关键改动二：卡片删了但判读还在 —— 原脚本完全不看这类悬空记录
const cardKu = new Set(cards.map(kuIdOf));
for (const c of claims) {
  if (!cardKu.has(c.ku_id)) errors.push(`${c.ku_id}: 判读记录仍在，但卡片不在磁盘上（${c.claim_id}）`);
}

let checked = 0;
for (const card of cards) {
  const text = readFileSync(card, "utf8");
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) { errors.push(`${card}: missing frontmatter`); continue; }
  const declared = fm[1].match(/^evidence_status:\s*"?([a-z_]+)"?/m)?.[1];
  const ku_id = kuIdOf(card);
  const kuClaims = claims.filter((c) => c.ku_id === ku_id);
  if (kuClaims.length === 0) { errors.push(`${ku_id}: no claims`); continue; }
  const groups = evidenceGroups.get(ku_id) ?? new Set();
  // 有判读却一条证据行都没有 → 派生输入缺失，不得给出 source_backed
  if (groups.size === 0) {
    errors.push(`${ku_id}: 有 ${kuClaims.length} 条判读但证据表 0 行，状态不可派生`);
    continue;
  }
  let expected;
  if (kuClaims.some((c) => ["partial", "unsupported", "unverifiable"].includes(c.outcome))) {
    expected = "unverified";
  } else if (groups.size >= 2) {
    expected = "partially_verified";
  } else {
    expected = "source_backed";
  }
  checked += 1;
  if (declared !== expected) errors.push(`${ku_id}: declared ${declared}, expected ${expected} (groups=${groups.size}, claims=${kuClaims.length})`);
}

console.log(`cards=${cards.length} status_checked=${checked} claims=${claims.length}`);
if (errors.length) {
  console.error(`STATUS DIFFERENCES (${errors.length}):`);
  for (const e of errors) console.error(`- ${e}`);
  process.exitCode = 1;
} else {
  console.log("status-check: OK (single-source cards capped at source_backed)");
}
