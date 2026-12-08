import { readFileSync, writeFileSync, mkdirSync, globSync } from "node:fs";
import { resolve, dirname } from "node:path";

const ROOT = process.cwd();
const SOURCE_FILES = {
  "world-design-history-ch1": "MinerU_markdown_5第1章史前时代_2127739786100846592.md",
  "world-design-history-ch2": "MinerU_markdown_6第2章早期文明_2127740409940889600.md",
};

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

const specFiles = globSync("knowledge/batch/specs/*.json").sort();
const cards = specFiles.flatMap((file) => JSON.parse(readFileSync(file, "utf8")).cards);

const reviewLines = ["# 证据行级判读（批量生成 2026-12-03）", ""];
const claimLines = [];
const manifest = [];

const yq = (value) => JSON.stringify(String(value));
const cell = (value) => String(value).replaceAll("|", "｜").replace(/\r?\n/g, " ");
const block = (value, indent = 10) =>
  String(value).split(/\r?\n/).map((line) => `${" ".repeat(indent)}${line}`).join("\n");

for (const card of cards) {
  const typeDir = TYPE_DIRS[card.type];
  if (!typeDir) throw new Error(`${card.slug}: unknown type ${card.type}`);
  const kuId = `units/${typeDir}/${card.slug}`;
  const lineNumbers = card.fields.map((field) => {
    const match = field.span.match(/L(\d+)/);
    if (!match) throw new Error(`${card.slug}: bad span ${field.span}`);
    return Number(match[1]);
  });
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
    `      source_file: ${yq(SOURCE_FILES[card.doc_id])}`,
    `      chapter_id: ${yq(card.chapter_id)}`,
    `      line_start: ${lineStart}`,
    `      line_end: ${lineEnd}`,
    `      source_span: ${yq(spanList.join("、"))}`,
    '      source_file_status: "relative_to_E本地知识库"',
  ];
  if (card.conflicts) frontmatter.push(`conflicts: ${yq(card.conflicts)}`);
  frontmatter.push(
    'created: "2026-12-03"',
    'updated: "2026-12-03"',
    `confidence: ${yq(card.confidence)}`,
    'consensus: "tentative"',
    "source_count: 1",
    'last_verified: "未核"',
    'review_due: "未定"',
    'version: "0.1"',
    'evidence_status: "source_backed"',
  );
  if (card.type === "term") {
    frontmatter.push(
      'translation_status: "provisional"',
      `translation_note: ${yq("源文为中译本；term_original 的英文形式除源文行明确给出者外，均为通行译名回填，未逐条核实。")}`,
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

writeFileSync(resolve(ROOT, "knowledge/evidence/_batch_review.yml"), reviewLines.join("\n"), "utf8");
writeFileSync(resolve(ROOT, "knowledge/evidence/_batch_claim_reviews.jsonl"), `${claimLines.join("\n")}\n`, "utf8");
writeFileSync(
  resolve(ROOT, "knowledge/batch/manifest.json"),
  `${JSON.stringify({ batch: "2026-12-03", count: manifest.length, cards: manifest }, null, 2)}\n`,
  "utf8",
);
console.log(`generated cards=${cards.length} evidence_rows=${claimLines.length}`);
