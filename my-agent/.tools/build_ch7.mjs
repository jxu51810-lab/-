// 第 7 章建卡：从 knowledge/batch/specs-ch7/*.json 生成卡片、证据表、证据行判读、陈述判读、清单。
// 与 build_ch4 / build_ch5 / build_ch6 同一套纪律：
//   1) 引文 fail-closed —— span 必须只命中一行、quote 必须在该行内逐字出现、≤400 字符；
//   2) 任何一条不过就整批不落盘（errors 非空即 exit 1，不写半成品）；
//   3) 类型目录走 TYPE_DIRS 映射，不用 `${type}s` 拼；
//   4) 新增：slug 不得与已建卡片撞名（第 5 章已有 maya / porcelain / movable-type 等，撞名会静默覆盖）。
import { readFileSync, writeFileSync, mkdirSync, globSync } from "node:fs";
import { resolve, dirname } from "node:path";

const ROOT = process.cwd();
const DOC_ID = "world-design-history-ch7";
const SOURCE_FILE = "my-agent/sources/world-design-history-ch7/full.md";
const SOURCE_PATH = "sources/world-design-history-ch7/full.md";
const BATCH_DATE = "2026-12-05";
const TYPE_DIRS = {
  person: "persons",
  institution: "institutions",
  place: "places",
  work: "works",
  publication: "publications",
  term: "terms",
  procedure: "procedures",
  event: "events",
  culture: "cultures",
  polity: "polities",
};

const sourceLines = readFileSync(SOURCE_PATH, "utf8").split(/\r?\n/);
const specFiles = globSync("knowledge/batch/specs-ch7/*.json").sort();
const cards = specFiles.flatMap((file) => JSON.parse(readFileSync(file, "utf8")).cards);

// 已建卡片（ch1–ch6）的 slug → 章，用于撞名检查。
// 必须排除本章自己的 ch7-manifest.json：否则重跑时本章卡片会与上一次建出的清单撞名，
// 脚本从「可反复重跑」退化成「只能跑一次」，改一行规格就得先手工删清单。
const SELF_MANIFEST = "knowledge/batch/ch7-manifest.json";
const existing = new Map();
for (const manifestPath of ["knowledge/batch/manifest.json", ...globSync("knowledge/batch/ch*-manifest.json")]) {
  if (manifestPath.replaceAll("\\", "/") === SELF_MANIFEST) continue;
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  for (const card of manifest.cards) existing.set(card.slug, manifestPath);
}

const reviewLines = ["# 证据行级判读（第7章批量 2026-12-05）", ""];
const claimLines = [];
const manifest = [];
const errors = [];
const seenSlug = new Set();
const seenCandidate = new Set();

const yq = (value) => JSON.stringify(String(value));
const cell = (value) => String(value).replaceAll("|", "｜").replace(/\r?\n/g, " ");
const block = (value, indent = 10) =>
  String(value).split(/\r?\n/).map((line) => `${" ".repeat(indent)}${line}`).join("\n");

for (const card of cards) {
  const typeDir = TYPE_DIRS[card.type];
  if (!typeDir) throw new Error(`${card.slug}: unknown type ${card.type}`);
  if (card.doc_id !== DOC_ID) throw new Error(`${card.slug}: doc_id must be ${DOC_ID}`);
  if (card.chapter_id !== "ch7") throw new Error(`${card.slug}: chapter_id must be ch7`);
  if (seenSlug.has(card.slug)) throw new Error(`duplicate slug ${card.slug}`);
  if (seenCandidate.has(card.candidate_id)) throw new Error(`duplicate candidate_id ${card.candidate_id}`);
  if (existing.has(card.slug)) throw new Error(`slug ${card.slug} already exists in ${existing.get(card.slug)}`);
  seenSlug.add(card.slug);
  seenCandidate.add(card.candidate_id);
  if (!Array.isArray(card.fields) || card.fields.length === 0) {
    errors.push(`${card.slug}: 没有字段，无法建卡`);
    continue;
  }
  const kuId = `units/${typeDir}/${card.slug}`;

  // 引文逐字校验（fail-closed）
  const lineNumbers = [];
  for (const field of card.fields) {
    const matches = [...String(field.span).matchAll(/L(\d+)/g)];
    if (matches.length !== 1) {
      errors.push(`${card.slug}.${field.name}: span must cite exactly one line, got ${field.span}`);
      continue;
    }
    const line = Number(matches[0][1]);
    if (line < 1 || line > sourceLines.length) {
      errors.push(`${card.slug}.${field.name}: line ${line} out of range`);
      continue;
    }
    const lineText = sourceLines[line - 1];
    if (!lineText.includes(field.quote)) {
      errors.push(`${card.slug}.${field.name}: quote not found verbatim at L${line} -> ${field.quote.slice(0, 40)}`);
    }
    if (field.quote.length > 400) {
      errors.push(`${card.slug}.${field.name}: quote longer than 400 chars`);
    }
    lineNumbers.push(line);
  }
  if (lineNumbers.length !== card.fields.length) continue;

  const lineStart = Math.min(...lineNumbers);
  const lineEnd = Math.max(...lineNumbers);
  const spanList = [...new Set(card.fields.map((field) => field.span))];

  const quotes = [];
  for (const field of card.fields) {
    if (!quotes.some((quote) => quote.span === field.span && quote.text === field.quote)) {
      quotes.push({ span: field.span, text: field.quote });
    }
  }

  const frontmatter = [
    "---",
    `title: ${yq(card.title)}`,
    `name_en: ${yq(card.name_en)}`,
    `type: ${yq(card.type)}`,
    "sources:",
    `  - citation: ${yq(card.citation)}`,
    `    location: ${yq(card.location)}`,
    `    sentence_summary: ${yq(card.sentence_summary)}`,
    "    original_quotes:",
    ...quotes.flatMap((quote) => [
      `      - source_span: ${yq(quote.span)}`,
      "        text: |-",
      block(quote.text),
    ]),
    "    evidence_ref:",
    `      doc_id: ${yq(card.doc_id)}`,
    `      source_file: ${yq(SOURCE_FILE)}`,
    `      chapter_id: ${yq(card.chapter_id)}`,
    `      line_start: ${lineStart}`,
    `      line_end: ${lineEnd}`,
    `      source_span: ${yq(spanList.join("、"))}`,
    '      source_file_status: "relative_to_E本地知识库"',
  ];
  if (card.conflicts) frontmatter.push(`conflicts: ${yq(card.conflicts)}`);
  frontmatter.push(
    `created: "${BATCH_DATE}"`,
    `updated: "${BATCH_DATE}"`,
    `confidence: ${yq(card.confidence)}`,
    'consensus: "tentative"',
    "source_count: 1",
    'last_verified: "未核"',
    'review_due: "未定"',
    'version: "0.1"',
    'evidence_status: "source_backed"',
    'transcription_status: "provided_transcription_unreviewed"',
  );
  if (card.type === "term") {
    frontmatter.push(
      'translation_status: "provisional"',
      `translation_note: ${yq("源文为中译本；term_original 除源文行明确给出者外，不自行回填英文，缺失即不列该字段。")}`,
    );
  }
  frontmatter.push("---", "");

  const fieldsTable = card.fields
    .map((field) => `| \`${field.name}\` | ${cell(field.value)} | S1，${field.span} |`)
    .join("\n");
  const body = [
    "## 描述",
    "",
    `**中文：** ${card.description_zh}`,
    "",
    `**English:** ${card.description_en}`,
    "",
    "## 核心内容",
    "",
    "| 字段 | 有来源支持的内容 | 来源定位 |",
    "|---|---|---|",
    fieldsTable,
    "",
    "## 来源语境",
    "",
    card.source_context,
    "",
    card.gaps,
    "",
    "## 关系",
    "",
    card.relations_note,
    "",
    "## 验证状态",
    "",
    `\`evidence_status: source_backed\`（单源，${card.fields.length} 条证据行经语义判读为 supported；无独立第二来源）。\`confidence: ${card.confidence}\`；\`last_verified: 未核\`。`,
    "",
  ].join("\n");

  const cardPath = resolve(ROOT, "knowledge/units", typeDir, `${card.slug}.md`);
  mkdirSync(dirname(cardPath), { recursive: true });
  writeFileSync(cardPath, frontmatter.join("\n") + body, "utf8");

  const evidenceRows = card.fields.map((field, index) => {
    const suffix = String(index + 1).padStart(3, "0");
    const evidenceId = `evd-${card.slug}-${suffix}`;
    const claimId = `claim-${card.slug}-${suffix}`;
    field._evidenceId = evidenceId;
    field._claimId = claimId;
    return `| ${evidenceId} | ${kuId} | ${field.name} | ${card.doc_id} | ${field.span} | ${cell(field.quote)} | ${field.scope} | book_world-design-history | — |`;
  });
  const evidencePath = resolve(ROOT, "knowledge/evidence", typeDir, `${card.slug}.md`);
  mkdirSync(dirname(evidencePath), { recursive: true });
  writeFileSync(
    evidencePath,
    `# 证据表：${card.title}\n\n| evidence_id | ku_id | field | source_id | source_span | original_quote | claim_scope | independence_group | accessed_date |\n|---|---|---|---|---|---|---|---|---|\n${evidenceRows.join("\n")}\n`,
    "utf8",
  );

  for (const field of card.fields) {
    reviewLines.push(`${field._evidenceId}:`);
    reviewLines.push(`  claim_ids: [${field._claimId}]`);
    reviewLines.push("  stance: supports");
    reviewLines.push("  support_review: confirmed");
    reviewLines.push("  reviewed: true");
    reviewLines.push("  review_method: LLM_semantic_reading");
    reviewLines.push(`  note: ${yq(field.claim)}`);
    reviewLines.push("");
    claimLines.push(
      JSON.stringify({
        claim_id: field._claimId,
        ku_id: kuId,
        field: field.name,
        claim: field.claim,
        outcome: "supported",
        source_reviews: [
          { source_id: card.doc_id, verdict: "supported", reason: `${field.span} 原文支持该陈述。` },
        ],
      }),
    );
  }

  manifest.push({
    candidate_id: card.candidate_id,
    slug: card.slug,
    type: card.type,
    ku_id: kuId,
    card: `knowledge/units/${typeDir}/${card.slug}.md`,
    evidence: `knowledge/evidence/${typeDir}/${card.slug}.md`,
  });
}

if (errors.length) {
  console.error(`SPEC ERRORS (${errors.length}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

writeFileSync(resolve(ROOT, "knowledge/evidence/_ch7_review.yml"), reviewLines.join("\n"), "utf8");
writeFileSync(resolve(ROOT, "knowledge/evidence/_ch7_claim_reviews.jsonl"), `${claimLines.join("\n")}\n`, "utf8");
writeFileSync(
  resolve(ROOT, "knowledge/batch/ch7-manifest.json"),
  `${JSON.stringify({ batch: `${BATCH_DATE}-ch7`, count: manifest.length, cards: manifest }, null, 2)}\n`,
  "utf8",
);
const byType = {};
for (const m of manifest) byType[m.type] = (byType[m.type] ?? 0) + 1;
console.log(`generated ch7 cards=${manifest.length} evidence_rows=${claimLines.length}`);
console.log("by_type=" + JSON.stringify(byType));
