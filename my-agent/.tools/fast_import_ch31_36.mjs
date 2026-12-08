// 快速导入（第二批）：本书第 31—36 章（7 个 MinerU Markdown，F/27—F/33；F/33 与 F/32 内容重复，自动去重）。
// 与第一批同一口径：小节级机械建卡，引文逐字取自源文行，不做实体级语义拆分。
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const SRC_ROOT = "D:/xwechat_files/wxid_tdrt741h1ddy22_ea2b/msg/attach/c92e9f61a7b3d86c90497edb4f8fda30/2026-12/Rec/606efba54ea98636/F";
const INPUTS = [
  { dir: "27", file: "MinerU_markdown_202612020101795_61d41960.md", chapter: 31 },
  { dir: "28", file: "MinerU_markdown_202612020102283_31317bcc.md", chapter: 32 },
  { dir: "29", file: "MinerU_markdown_202612020102339_80b5f9db.md", chapter: 33 },
  { dir: "30", file: "MinerU_markdown_202612020102743_79073a17.md", chapter: 34 },
  { dir: "31", file: "MinerU_markdown_202612020102615_e0e99b6d.md", chapter: 35 },
  { dir: "32", file: "MinerU_markdown_202612020102892_1dfd59de.md", chapter: 36 },
  { dir: "33", file: "36.md", chapter: 36 },
];
const DATE = "2026-12-07";
const WORK = "world-design-history";

const cleanHeading = (raw) => {
  let t = raw.replace(/^##\s+/, "").trim();
  t = t.replace(/^·\s*/, "").trim();
  t = t.replace(/^\d{1,4}\s*·\s*/, "").trim();
  t = t.replace(/^\d{1,4}\s+/, "").trim();
  return t || raw.replace(/^##\s+/, "").trim();
};
const isSubstantive = (t) => {
  const s = t.trim();
  if (!s) return false;
  if (s.startsWith("!") || s.startsWith("[") || s.startsWith("|") || s.startsWith(">")) return false;
  if (/^[-=*_]{3,}$/.test(s)) return false;
  return s.length >= 12;
};

const buildTemplate = readFileSync(".tools/build_ch15.mjs", "utf8");
const candTemplate = readFileSync(".tools/build_ch15_candidates.mjs", "utf8");
const summary = [];
const skipped = [];

for (const input of INPUTS) {
  const raw = readFileSync(`${SRC_ROOT}/${input.dir}/${input.file}`, "utf8");
  const text = raw.replace(/\r\n/g, "\n").replace(/^\uFEFF/, "");
  const sha = createHash("sha256").update(text, "utf8").digest("hex").toUpperCase();
  // 同章重复文件：内容哈希相同即跳过
  const dup = summary.find((s) => s.ch === input.chapter && s.sha === sha);
  if (dup) {
    skipped.push({ file: input.file, chapter: input.chapter, reason: `与 ${dup.file} 内容完全相同（sha256 ${sha.slice(0, 8)}…），跳过重复入库` });
    continue;
  }

  const ch = input.chapter;
  const docId = `${WORK}-ch${ch}`;
  const srcDir = `sources/${docId}`;
  const srcPath = `${srcDir}/full.md`;
  mkdirSync(srcDir, { recursive: true });
  writeFileSync(srcPath, text, "utf8");

  const lines = text.split(/\r?\n/);
  const charCount = [...text].length;
  const byteCount = Buffer.byteLength(text, "utf8");
  const h1 = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((h) => /^#\s/.test(h.text));
  const h2 = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((h) => /^##\s/.test(h.text));
  const captions = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((l) => /^图\s*\d+\./.test(l.text));
  const capNums = captions.map((c) => Number(c.text.match(/^图\s*\d+\.(\d+)/)[1]));
  const titleHit = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).find((l) => new RegExp(`^第\\s*${ch}\\s*章`).test(l.text));

  const record = {
    source_id: docId,
    kind: "text",
    path: srcPath,
    original_pdf: null,
    original_filename: input.file,
    work_id: WORK,
    independence_group: `book_${WORK}`,
    sha256: sha,
    line_count: lines.length,
    char_count: charCount,
    byte_count: byteCount,
    pages: null,
    empty_text_pages: null,
    extraction: { tool: "MinerU", version: "user-provided 2026-12-07", status: "provided_transcription_unreviewed" },
    page_map: `${srcDir}/page-map.json`,
    previous_transcription: null,
    previous_page_map: null,
    expected: {
      chapter_title_line: titleHit ? titleHit.line : 0,
      chapter_title_text: titleHit ? titleHit.text : "",
      chapter_title_is_heading: titleHit ? /^#/.test(titleHit.text) : false,
      h2_total: h2.length,
      h2_real: h2.map((h) => h.text),
      h2_non_section: [],
      h1_texts: h1.map((h) => h.text),
      caption_count: captions.length,
      caption_numbers: capNums,
    },
    notes: [
      `用户提供的 Markdown（微信接收 ${input.file}）；按字节原样入库（CRLF 已归一为 LF），未做任何字符替换。`,
      "未提供对应 PDF，故 pages / empty_text_pages 为 null、无页级映射；行号仅对应本 Markdown。",
      titleHit ? `章题位于 L${titleHit.line}（${titleHit.text}）。` : `源文未检出「第 ${ch} 章」章题行。`,
      `标题层：\`##\` ${h2.length} 条（全部按真小节登记）；\`#\` ${h1.length} 条。`,
      `图注 ${captions.length} 条，编号 ${JSON.stringify(capNums)}；缺号不补齐、不推测。`,
      "本轮为「一步插入」机械导入：只做小节级建卡，未做实体级语义拆分；引用前仍须对照纸本原页。",
    ],
  };
  mkdirSync(`processing/chapter-${ch}`, { recursive: true });
  writeFileSync(`processing/chapter-${ch}/source-record.json`, `${JSON.stringify(record, null, 2)}\n`, "utf8");
  writeFileSync(`${srcDir}/page-map.json`, `${JSON.stringify({ pages: null, line_map_status: "unavailable_in_mineru_markdown", page_map: [] }, null, 2)}\n`, "utf8");

  const cards = [];
  let idx = 0;
  for (const h of h2) {
    idx += 1;
    const slug = `ch${ch}-section-${String(idx).padStart(2, "0")}`;
    const title = cleanHeading(h.text);
    const fields = [
      {
        name: "term_original", value: title, span: `L${h.line}`, claim: "小节标题（逐字照录，OCR 前缀已剥离）。",
        scope: "entity_identity_only", quote: h.text.slice(0, 380),
      },
    ];
    let content = null;
    for (let i = h.line; i < lines.length; i += 1) {
      const t = lines[i].trim();
      if (/^#{1,3}\s/.test(t)) break;
      if (isSubstantive(t)) { content = { text: t, line: i + 1 }; break; }
    }
    if (content) {
      fields.push({
        name: "definition", value: content.text.slice(0, 160), span: `L${content.line}`,
        claim: "该小节首个实质内容行（逐字照录）。", scope: "source_claim", quote: content.text.slice(0, 380),
      });
    }
    cards.push({
      slug, candidate_id: `${slug}-term`, type: "term", title, name_en: null,
      doc_id: docId, chapter_id: `ch${ch}`,
      citation: `《世界设计史》第${ch}章，L${h.line}`,
      location: `第${ch}章，\`${h.text}\``,
      sentence_summary: `第 ${ch} 章「${title}」小节（源文 L${h.line}）。`,
      description_zh: `第 ${ch} 章「${title}」小节，机械导入条目：${content ? content.text.slice(0, 120) : "（小节未检出实质内容行）"}`,
      description_en: null,
      source_context: `第 ${ch} 章小节级导入条目（源文 L${h.line}）。`,
      gaps: "机械导入：未做实体级语义拆分、未逐页校对（源文为 MinerU 转写，无 PDF 与页级映射）；本卡只登记小节标题与首句事实。",
      confidence: "low",
      relations_note: "无正式关系候选（机械导入，未做语义判读）。",
      fields,
    });
  }
  mkdirSync(`knowledge/batch/specs-ch${ch}`, { recursive: true });
  writeFileSync(`knowledge/batch/specs-ch${ch}/fast-import.json`, `${JSON.stringify({ batch: `ch${ch}-fast-import`, cards }, null, 2)}\n`, "utf8");

  writeFileSync(`.tools/build_ch${ch}.mjs`, buildTemplate.replaceAll("ch15", `ch${ch}`), "utf8");
  writeFileSync(`.tools/build_ch${ch}_candidates.mjs`, candTemplate.replaceAll("chapter-15", `chapter-${ch}`).replaceAll("ch15", `ch${ch}`), "utf8");

  const topicId = `topic-ch${ch}-import`;
  const noteText = (t) => `小节「${t}」的机械导入条目（源文行）。`.replaceAll('"', "”");
  const front = [
    "---",
    `id: "${topicId}"`,
    `title: "第 ${ch} 章导入层（小节级机械登记）"`,
    'type: "topic"', 'status: "active"',
    `created: "${DATE}"`, `updated: "${DATE}"`,
    `research_question: "第 ${ch} 章（${titleHit ? titleHit.text.replace(/^#\s*/, "") : "源文未检出章题行"}）各小节的事实骨架是什么？本 Topic 只做小节级登记，实体级拆分待后续精读。"`,
    "members:",
    cards.map((c) => `  - ku: "units/terms/${c.slug}"\n    role: "source_publication"\n    note: "${noteText(c.title)}"`).join("\n"),
    "---", "",
  ].join("\n");
  const body = [
    "## 研究问题", "",
    `第 ${ch} 章（${titleHit ? titleHit.text.replace(/^#\s*/, "") : "源文未检出章题行"}）的小节事实骨架。`, "",
    "## 成员与角色", "",
    "| KU | 角色 | 贡献 |", "|---|---|---|",
    cards.map((c) => `| ${c.title} | source_publication | 小节「${c.title}」的机械导入条目。 |`).join("\n"),
    "", "## 边界", "",
    `本 Topic 只做**小节级机械导入**（${cards.length} 张卡：每张一张小节标题 + 首句事实），**不收**任何实体级细分、关系与语义判读；实体级建卡需在后续精读轮次按 A—P 批次规范补齐。`,
    "", "## 证据基础", "",
    `源文：${srcPath}（${lines.length} 行 / ${charCount} 字符，sha256 ${sha.slice(0, 8)}…）；本 Topic 的引文全部逐字取自该 Markdown 行，未附 PDF 故无页级映射。`,
    "",
  ].join("\n");
  writeFileSync(`knowledge/structure/topics/ch${ch}-import.md`, front + body, "utf8");

  summary.push({ ch, cards: cards.length, lines: lines.length, chars: charCount, h2: h2.length, h1: h1.length, captions: captions.length, sha, file: input.file, title: titleHit ? titleHit.text : "(未检出)" });
}

// —— registry.yml 追加 ——
const regPath = "sources/registry.yml";
let reg = readFileSync(regPath, "utf8");
for (const s of summary) {
  const key = `${WORK}-ch${s.ch}`;
  if (reg.includes(`\n  ${key}:`)) continue;
  reg += `\n  ${key}:\n    kind: text\n    path: sources/${key}/full.md\n    original_path: null\n    original_filename: ${s.file}\n    work_id: ${WORK}\n    independence_group: book_${WORK}\n    extraction:\n      tool: MinerU\n      version: "user-provided 2026-12-07"\n      status: provided_transcription_unreviewed\n      pages: null\n      empty_text_pages: null\n      line_count: ${s.lines}\n      char_count: ${s.chars}\n      sha256: "${s.sha}"\n    notes: "用户提供的 Markdown（微信接收 ${s.file}）；按字节原样入库；未附 PDF 故无页数与页级映射；本轮为一步插入机械导入（仅小节级建卡，未做实体级语义拆分）。"\n`;
}
writeFileSync(regPath, reg, "utf8");

// —— 通用源检查器 ——
const checker = `// 第 ${summary.map((s) => s.ch).join("—")} 章来源校验：哈希、行数、字符数、无 PDF 声明、标题层与图注，期望值一律从 source-record 读取再反查磁盘。
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
const chapters = ${JSON.stringify(summary.map((s) => s.ch))};
let errors = 0;
for (const n of chapters) {
  const record = JSON.parse(readFileSync(\`processing/chapter-\${n}/source-record.json\`, "utf8"));
  const text = readFileSync(record.path, "utf8");
  const pageMap = JSON.parse(readFileSync(record.page_map, "utf8"));
  const exp = record.expected;
  const e = [];
  if (!existsSync(record.path)) e.push(\`missing \${record.path}\`);
  const hash = createHash("sha256").update(text, "utf8").digest("hex").toUpperCase();
  const lines = text.split(/\\r?\\n/);
  if (hash !== record.sha256) e.push("sha256 mismatch");
  if (lines.length !== record.line_count) e.push(\`line count \${lines.length} != \${record.line_count}\`);
  if ([...text].length !== record.char_count) e.push("char count mismatch");
  if (Buffer.byteLength(text, "utf8") !== record.byte_count) e.push("byte count mismatch");
  if (pageMap.pages !== record.pages || pageMap.line_map_status !== "unavailable_in_mineru_markdown") e.push("page map mismatch");
  if (record.pages !== null) e.push("pages must be null");
  const h2 = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((h) => /^##\\s/.test(h.text));
  if (h2.length !== exp.h2_total) e.push(\`h2 \${h2.length} != \${exp.h2_total}\`);
  for (const s of exp.h2_real) if (!h2.some((h) => h.text === s)) e.push(\`declared h2 missing: \${s}\`);
  const h1 = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((h) => /^#\\s/.test(h.text));
  if (h1.length !== exp.h1_texts.length) e.push(\`h1 \${h1.length} != \${exp.h1_texts.length}\`);
  for (let i = 0; i < exp.h1_texts.length; i += 1) if (h1[i]?.text !== exp.h1_texts[i]) e.push(\`h1 #\${i + 1} mismatch\`);
  if (exp.chapter_title_line > 0) {
    const tl = lines[exp.chapter_title_line - 1] ?? "";
    if (tl.trimEnd() !== exp.chapter_title_text) e.push("chapter title mismatch");
  }
  const captions = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((l) => /^图\\s*\\d+\\./.test(l.text));
  if (captions.length !== exp.caption_count) e.push(\`captions \${captions.length} != \${exp.caption_count}\`);
  const nums = captions.map((c) => Number(c.text.match(/^图\\s*\\d+\\.(\\d+)/)[1]));
  if (JSON.stringify(nums) !== JSON.stringify(exp.caption_numbers)) e.push("caption numbers changed");
  if (e.length) { errors += e.length; console.error(\`ch\${n} SOURCE ERRORS (\${e.length}):\`); for (const x of e) console.error(\`- \${x}\`); }
  else console.log(\`ch\${n} sha256=\${hash.slice(0, 8)}… lines=\${lines.length} h2=\${h2.length} h1=\${h1.length} captions=\${captions.length} OK\`);
}
console.log(errors ? \`source-check: \${errors} errors\` : "source-check: OK");
process.exitCode = errors ? 1 : 0;
`;
writeFileSync(".tools/check_source_ch31_36.mjs", checker, "utf8");

console.log(JSON.stringify({ imported: summary.map((s) => ({ ch: s.ch, cards: s.cards, lines: s.lines, h2: s.h2, h1: s.h1, captions: s.captions, title: s.title })), skipped }, null, 1));
