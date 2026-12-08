// 第 16 章规格作者器（共用库）：把紧凑定义展开成 knowledge/batch/specs-ch16/*.json。
// 与第 8 章同一层纪律，落盘前逐条回查源文：
//   - span 必须只命中一行
//   - quote 必须在该行内逐字出现
//   - quote ≤ 400 字符
// 任何一条不过就整体不落盘，并打印行号与该行前 160 字，便于直接改。
import { readFileSync, writeFileSync, globSync } from "node:fs";

export const DOC_ID = "world-design-history-ch16";
export const SOURCE = "sources/world-design-history-ch16/full.md";
const lines = readFileSync(SOURCE, "utf8").split(/\r?\n/);

export function line(n) {
  return lines[n - 1] ?? "";
}

export function expand(cards) {
  return cards.map((c) => ({
    slug: c.slug,
    candidate_id: c.cid ?? `${c.slug}-${c.type}`,
    type: c.type,
    title: c.title,
    name_en: c.en,
    doc_id: DOC_ID,
    chapter_id: "ch16",
    citation: c.cit,
    location: c.loc,
    sentence_summary: c.sum,
    description_zh: c.zh,
    description_en: c.enDesc,
    source_context: c.ctx,
    gaps: c.gaps,
    confidence: c.conf ?? "medium",
    relations_note: c.rel,
    fields: c.f.map((x) => Array.isArray(x) ? { name: x[0], value: x[1], span: x[2], claim: x[3], scope: x[4], quote: x[5] } : { name: x.name, value: x.value, span: x.span, claim: x.claim, scope: x.scope, quote: x.quote }),
  }));
}

export function verify(cards, label) {
  const errors = [];
  const slugs = new Set();
  const cids = new Set();
  for (const card of cards) {
    if (slugs.has(card.slug)) errors.push(`${card.slug}: duplicate slug`);
    slugs.add(card.slug);
    if (cids.has(card.candidate_id)) errors.push(`${card.candidate_id}: duplicate candidate_id`);
    cids.add(card.candidate_id);
    if (!card.fields.length) errors.push(`${card.slug}: no fields`);
    if (!["low", "medium", "high"].includes(card.confidence)) errors.push(`${card.slug}: bad confidence ${card.confidence}`);
    for (const f of card.fields) {
      const m = [...String(f.span).matchAll(/L(\d+)/g)];
      if (m.length !== 1) {
        errors.push(`${card.slug}.${f.name}: span must cite exactly one line -> ${f.span}`);
        continue;
      }
      const n = Number(m[0][1]);
      if (n < 1 || n > lines.length) {
        errors.push(`${card.slug}.${f.name}: L${n} out of range`);
        continue;
      }
      if (!lines[n - 1].includes(f.quote)) {
        errors.push(`${card.slug}.${f.name}: quote not verbatim at L${n}\n    quote: ${f.quote}\n    line : ${lines[n - 1].slice(0, 160)}`);
      }
      if (f.quote.length > 400) errors.push(`${card.slug}.${f.name}: quote ${f.quote.length} chars > 400`);
      if (!["entity_identity_only", "basic_fact", "bibliographic_fact", "source_claim", "interpretive_claim"].includes(f.scope)) {
        errors.push(`${card.slug}.${f.name}: bad scope ${f.scope}`);
      }
    }
  }
  if (errors.length) {
    console.error(`CH11 SPEC ERRORS [${label}] (${errors.length}):`);
    for (const e of errors) console.error(`- ${e}`);
    process.exitCode = 1;
    return false;
  }
  return true;
}

export function write(label, fileName, cards) {
  const expanded = expand(cards);
  if (!verify(expanded, label)) return;
  writeFileSync(`knowledge/batch/specs-ch16/${fileName}`, `${JSON.stringify({ batch: label, cards: expanded }, null, 2)}\n`, "utf8");
  console.log(`${label}: cards=${expanded.length} fields=${expanded.reduce((s, c) => s + c.fields.length, 0)} -> knowledge/batch/specs-ch16/${fileName}`);
}

export function crossCheck(slugs) {
  // 与已建各章撞名检查：撞名会静默覆盖旧卡，必须在落盘前拦住。
  // 排除本章自己的 ch16-manifest.json（幂等重跑：本章批次间撞名由 verify()/build 的 seenSlug 拦）。
  const existing = new Map();
  for (const p of ["knowledge/batch/manifest.json", ...globSync("knowledge/batch/ch*-manifest.json")]) {
    if (p.replaceAll("\\", "/") === "knowledge/batch/ch16-manifest.json") continue;
    for (const card of JSON.parse(readFileSync(p, "utf8")).cards) existing.set(card.slug, p);
  }
  const hits = slugs.filter((s) => existing.has(s)).map((s) => `${s} -> ${existing.get(s)}`);
  if (hits.length) {
    console.error(`SLUG COLLISIONS (${hits.length}):\n  ${hits.join("\n  ")}`);
    process.exitCode = 1;
    return false;
  }
  return true;
}

// 作者侧便利：按「起始锚点 + 结束锚点」从源文行取逐字片段。产物仍是明文 quote，
// verify() 仍会做逐字回查；锚点不唯一时取首个，故锚点须写得足够长。
export function q(n, start, end) {
  const s = line(n);
  const i = s.indexOf(start);
  if (i < 0) throw new Error(`q(L${n}) start not found: ${start}`);
  const j = s.indexOf(end, i + start.length);
  if (j < 0) throw new Error(`q(L${n}) end not found after start: ${end}`);
  return s.slice(i, j + end.length);
}
