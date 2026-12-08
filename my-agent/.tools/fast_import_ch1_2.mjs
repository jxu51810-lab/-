// 快速导入：第 1、2 章（与前两批同口径：小节级机械建卡，不做实体级拆分）
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";

const INPUTS = [
  { file: "E:/本地知识库/MinerU_markdown_5第1章史前时代_2127739786100846592.md", chapter: 1 },
  { file: "E:/本地知识库/MinerU_markdown_6第2章早期文明_2127740409940889600.md", chapter: 2 },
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
const isSubstantive = (s) => {
  s = s.trim();
  if (!s) return false;
  if (s.startsWith("!") || s.startsWith("[") || s.startsWith("|") || s.startsWith(">")) return false;
  if (/^[-=*_]{3,}$/.test(s)) return false;
  return s.length >= 12;
};
const buildTemplate = readFileSync(".tools/build_ch15.mjs", "utf8");
const candTemplate = readFileSync(".tools/build_ch15_candidates.mjs", "utf8");
const summary = [];

for (const input of INPUTS) {
  const ch = input.chapter;
  const docId = `${WORK}-ch${ch}`;
  const srcDir = `sources/${docId}`;
  mkdirSync(srcDir, { recursive: true });
  const text = readFileSync(input.file, "utf8").replace(/\r\n/g, "\n").replace(/^\uFEFF/, "");
  writeFileSync(`${srcDir}/full.md`, text, "utf8");
  const lines = text.split(/\r?\n/);
  const sha = createHash("sha256").update(text, "utf8").digest("hex").toUpperCase();
  const charCount = [...text].length;
  const byteCount = Buffer.byteLength(text, "utf8");
  const h1 = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((h) => /^#\s/.test(h.text));
  const h2 = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((h) => /^##\s/.test(h.text));
  const captions = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((l) => /^图\s*\d+\./.test(l.text));
  const capNums = captions.map((c) => Number(c.text.match(/^图\s*\d+\.(\d+)/)[1]));
  const titleHit = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).find((l) => new RegExp(`^第\\s*${ch}\\s*章`).test(l.text));

  const record = {
    source_id: docId, kind: "text", path: `${srcDir}/full.md`, original_pdf: null,
    original_filename: input.file.split("/").pop(), work_id: WORK,
    independence_group: `book_${WORK}`, sha256: sha, line_count: lines.length,
    char_count: charCount, byte_count: byteCount, pages: null, empty_text_pages: null,
    extraction: { tool: "MinerU", version: "user-provided 2026-12-07", status: "provided_transcription_unreviewed" },
    page_map: `${srcDir}/page-map.json`, previous_transcription: null, previous_page_map: null,
    expected: {
      chapter_title_line: titleHit ? titleHit.line : 0,
      chapter_title_text: titleHit ? titleHit.text : "",
      chapter_title_is_heading: titleHit ? /^#/.test(titleHit.text) : false,
      h2_total: h2.length, h2_real: h2.map((h) => h.text), h2_non_section: [],
      h1_texts: h1.map((h) => h.text), caption_count: captions.length, caption_numbers: capNums,
    },
    notes: [
      `用户提供的 Markdown（${input.file.split("/").pop()}）；按字节原样入库（CRLF 归一为 LF）。`,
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
    const fields = [{
      name: "term_original", value: title, span: `L${h.line}`,
      claim: "小节标题（逐字照录，OCR 前缀已剥离）。", scope: "entity_identity_only", quote: h.text.slice(0, 380),
    }];
    let content = null;
    for (let i = h.line; i < lines.length; i += 1) {
      const t = lines[i].trim();
      if (/^#{1,3}\s/.test(t)) break;
      if (isSubstantive(t)) { content = { text: t, line: i + 1 }; break; }
    }
    if (content) fields.push({
      name: "definition", value: content.text.slice(0, 160), span: `L${content.line}`,
      claim: "该小节首个实质内容行（逐字照录）。", scope: "source_claim", quote: content.text.slice(0, 380),
    });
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
  const front = [
    "---", `id: "${topicId}"`, `title: "第 ${ch} 章导入层（小节级机械登记）"`,
    'type: "topic"', 'status: "active"', `created: "${DATE}"`, `updated: "${DATE}"`,
    `research_question: "第 ${ch} 章（${titleHit ? titleHit.text.replace(/^#\s*/, "") : "源文未检出章题行"}）各小节的事实骨架是什么？本 Topic 只做小节级登记，实体级拆分待后续精读。"`,
    "members:",
    cards.map((c) => `  - ku: "units/terms/${c.slug}"\n    role: "source_publication"\n    note: "小节「${c.title.replaceAll('"', "”")}」的机械导入条目。"`).join("\n"),
    "---", "",
  ].join("\n");
  const body = [
    "## 研究问题", "", `第 ${ch} 章（${titleHit ? titleHit.text.replace(/^#\s*/, "") : "源文未检出章题行"}）的小节事实骨架。`, "",
    "## 成员与角色", "", "| KU | 角色 | 贡献 |", "|---|---|---|",
    cards.map((c) => `| ${c.title} | source_publication | 小节「${c.title}」的机械导入条目。 |`).join("\n"),
    "", "## 边界", "",
    `本 Topic 只做**小节级机械导入**（${cards.length} 张卡：每张一张小节标题 + 首句事实），**不收**任何实体级细分、关系与语义判读。`,
    "", "## 证据基础", "",
    `源文：${srcDir}/full.md（${lines.length} 行 / ${charCount} 字符，sha256 ${sha.slice(0, 8)}…）；引文逐字取自该 Markdown 行，未附 PDF 故无页级映射。`,
    "",
  ].join("\n");
  writeFileSync(`knowledge/structure/topics/ch${ch}-import.md`, front + body, "utf8");
  summary.push({ ch, cards: cards.length, lines: lines.length, chars: charCount, h2: h2.length, h1: h1.length, captions: captions.length, sha, title: titleHit ? titleHit.text : "(未检出)", file: input.file.split("/").pop() });
}

// registry 追加
const regPath = "sources/registry.yml";
let reg = readFileSync(regPath, "utf8");
for (const s of summary) {
  const key = `${WORK}-ch${s.ch}`;
  if (reg.includes(`\n  ${key}:`)) continue;
  reg += `\n  ${key}:\n    kind: text\n    path: sources/${key}/full.md\n    original_path: null\n    original_filename: ${s.file}\n    work_id: ${WORK}\n    independence_group: book_${WORK}\n    extraction:\n      tool: MinerU\n      version: "user-provided 2026-12-07"\n      status: provided_transcription_unreviewed\n      pages: null\n      empty_text_pages: null\n      line_count: ${s.lines}\n      char_count: ${s.chars}\n      sha256: "${s.sha}"\n    notes: "用户提供的 Markdown（${s.file}）；按字节原样入库；未附 PDF 故无页数与页级映射；本轮为一步插入机械导入（仅小节级建卡）。"\n`;
}
writeFileSync(regPath, reg, "utf8");
console.log(JSON.stringify(summary, null, 1));
