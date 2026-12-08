// 为 ch11–ch16 批量生成源层四件套：page-map.json / source-record.json / registry.yml 条目 / check_source_chN.mjs。
// 纪律：所有期望值（哈希、行数、字符数、标题文本、图注编号）一律从磁盘实算写入 record，
//       check 脚本只从 record 读期望并反查磁盘，不得写死清单；假标题清单按逐条核过的上下文人工给出。
import fs from "node:fs";
import { createHash } from "node:crypto";

const ROOT = process.cwd();
const W = (p, s) => fs.writeFileSync(`${ROOT}/${p}`, s, "utf8");
const R = (p) => fs.readFileSync(`${ROOT}/${p}`, "utf8");

// 逐条核过上下文后确认的「书影/版面残留假 ## 标题」（不当作 section）
const NON_SECTION_H2 = {
  11: [],
  12: [],
  13: ["## No. 219", "## 380 报纸", "## harestane"],
  14: [],
  15: [],
  16: [],
};
// 章题所在行与形态（1-based 行号）
const CHAPTER_TITLE = {
  11: { line: 4, text: "第 11 章 博览会时代：英国之外的欧洲 (1830—1900)", heading: false },
  12: { line: 1, text: "第 12 章 新艺术和装饰的冲动", heading: false },
  13: { line: 4, text: "第 13 章 美国", heading: false },
  14: { line: 1, text: "# 第 14 章 加拿大、澳大利亚和新西兰 (1300--1900)", heading: true },
  15: { line: 4, text: "第 15 章 其他各个地区的初步工业化", heading: false },
  16: { line: 4, text: "# 第 16 章 亚非地区及前工业化国家 (1750—1900)", heading: true },
};
const FILENAMES = {
  11: "11.md", 12: "12.md",
  13: "MinerU_markdown_202612020057111_5d9c7a1e.md",
  14: "MinerU_markdown_202612020058496_3255b8ed.md",
  15: "MinerU_markdown_202612020058181_c2e20972.md",
  16: "16.md",
};
const NOTES_EXTRA = {
  11: "章题在 L4 纯文本（行末带半角空格），L1 为插图；`##` 27 条全部是真小节（含参考文献层的国别分类标题）；唯一的一级标题 L341 `# L. M. ERICSSON & CO. ...` 是爱立信广告传单书影，L343–L355 为英文广告排字；L308 `Machine à écrire danoise.`、L398–L406 希腊文书影排字不作事实来源；图注 16 条，图号 11.01–11.16 连续；彩图 35/36/37；L18→L24（图注版权行插进正文句）、L50→L52、L92 断句、L176→L182、L250→L260、L276→L278、L302→L314、L336→L360、L376、L396→L414 等有版面切裂；同章异写 Eifel/Eiffel、索耐特/索纳特、森佩尔/森宝、施瓦茨/施瓦策尔、Hausmann、Théophile/Téophile 等并列照录；L68 把《Lazarillo de Tormes》与《吉尔·布拉斯》混为一书、L94 把 Pierre Bonnard 与 Toulouse-Lautrec 拼成一人，均按原文照录并标注。",
  12: "章题 L1、时段 L3 分成两行且都无 `#`；`##` 42 条全部真小节；两条一级标题 L348 `# Die Meiterlinger von Nürnberg ...`、L358 `# Ausstellung in Dülfeldorf ...` 是艾克曼体字样张书影排字；L346、L350、L360 为德文铸造厂字行；参考文献层有按国别分类的 `##`（综合/比利时/法国/苏格兰/德国/奥匈帝国/俄罗斯/斯堪的纳维亚/西班牙/土耳其/美国）。",
  13: "章题 L4 `第 13 章 美国`、时段 L5，均纯文本；`##` 29 条中 **3 条是书影/版面假标题**：L305 `## No. 219`（家具目录条目）、L627 `## 380 报纸`（页码混入标题）、L763 `## harestane`（词典词条），三者不得当 section；另有两条一级标题 L971、L976 是 LEVI STRAUSS 广告书影；参考文献层 `## 著作` 起 L1018 至 L1438 为长书目。",
  14: "**L1 是唯一带 `#` 的真章题** `# 第 14 章 加拿大、澳大利亚和新西兰 (1300--1900)`（时段用 `--` 双连字符），其余章题均为纯文本；`##` 24 条全部真小节；三条一级标题 L389 `# The New Zealand Graphir`、L405 `# TYPO`、L407 `# A Monthly Newspaper and Literary Review` 是《New Zealand Graphic》与《TYPO》刊物书影；L387 `A. 313 > 022` 为版面残码。",
  15: "章题 L4、时段 L5 均纯文本；`##` 27 条全部真小节；唯一一级标题 L53 `# NUMERO 1. CALAVERAS DEL MONTON.` 是墨西哥版画书影；`## 平面艺术`(L25)、`## 墨西哥`(L37) 等为无 `·` 前缀的真小节；含 `## ·香港地区`（源文如此，按原文照录）。",
  16: "**L4 是带 `#` 的真章题** `# 第 16 章 亚非地区及前工业化国家 (1750—1900)`；`##` 23 条全部真小节；唯一一级标题 L47 `# Railways of the Indian Empire.` 是印度铁路图影书影；L49 `1860` 为其年代行；参考文献层 `## 著作` 起 L297。",
};

const CHECK_TEMPLATE = (n) => `// 第 ${n} 章来源校验：哈希、行数、字符数、无 PDF 声明、未校对状态、标题层与图注。
// 与 ch3–ch10 同一套硬断言。期望值一律从 processing/chapter-${n}/source-record.json 读取，
// 再反查磁盘；record 里的清单本身也是由磁盘实算生成（见 .tools/_bootstrap_sources_ch11_16.mjs）。
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const record = JSON.parse(readFileSync("processing/chapter-${n}/source-record.json", "utf8"));
const text = readFileSync(record.path, "utf8");
const pageMap = JSON.parse(readFileSync(record.page_map, "utf8"));
const exp = record.expected;
const errors = [];

if (!existsSync(record.path)) errors.push(\`missing \${record.path}\`);
const hash = createHash("sha256").update(text, "utf8").digest("hex").toUpperCase();
const lines = text.split(/\\r?\\n/);
const chars = [...text].length;
if (hash !== record.sha256) errors.push(\`sha256 mismatch: record \${record.sha256}, actual \${hash}\`);
if (lines.length !== record.line_count) errors.push(\`line count mismatch: record \${record.line_count}, actual \${lines.length}\`);
if (chars !== record.char_count) errors.push(\`char count mismatch: record \${record.char_count}, actual \${chars}\`);
if (Buffer.byteLength(text, "utf8") !== record.byte_count) errors.push("byte count mismatch");
if (pageMap.pages !== record.pages) errors.push(\`page count mismatch: record \${record.pages}, map \${pageMap.pages}\`);
const allowed = new Set(["machine_transcribed_unreviewed", "provided_transcription_unreviewed"]);
if (!allowed.has(record.extraction?.status)) errors.push(\`unexpected extraction status: \${record.extraction?.status}\`);
if (record.pages !== null) errors.push(\`no PDF was supplied, pages must be null, found \${record.pages}\`);
if (pageMap.line_map_status !== "unavailable_in_mineru_markdown") errors.push("no PDF supplied, line map must be unavailable");
if ((pageMap.page_map ?? []).length !== 0) errors.push("unavailable line map must have an empty page_map");

// 章题形态：ch14 / ch16 带 #，其余为纯文本；两种都不得被改写成另一种
const titleLine = lines[exp.chapter_title_line - 1] ?? "";
if (titleLine.trimEnd() !== exp.chapter_title_text) errors.push(\`L\${exp.chapter_title_line} chapter title mismatch: \${JSON.stringify(titleLine.slice(0, 80))}\`);
if (/^#/.test(titleLine) !== exp.chapter_title_is_heading) errors.push("chapter title heading-form changed");

// 二级标题：总数、逐字存在、假标题清单
const h2 = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((h) => /^##\\s/.test(h.text));
if (h2.length !== exp.h2_total) errors.push(\`expected \${exp.h2_total} level-2 headings, found \${h2.length}\`);
for (const s of exp.h2_real) if (!h2.some((h) => h.text === s)) errors.push(\`declared real section missing verbatim: \${s}\`);
for (const s of exp.h2_non_section) if (!h2.some((h) => h.text === s)) errors.push(\`declared non-section heading missing verbatim: \${s}\`);
const unexpected = h2.filter((h) => !exp.h2_real.includes(h.text) && !exp.h2_non_section.includes(h.text));
if (unexpected.length) errors.push(\`undeclared level-2 headings: \${JSON.stringify(unexpected.map((h) => [h.line, h.text]))}\`);

// 一级标题：逐字、逐序（含真章题与书影）
const h1 = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((h) => /^#\\s/.test(h.text));
if (h1.length !== exp.h1_texts.length) errors.push(\`expected \${exp.h1_texts.length} level-1 headings, found \${h1.length}: \${JSON.stringify(h1.map((h) => h.line))}\`);
for (let i = 0; i < exp.h1_texts.length; i += 1) {
  if (h1[i]?.text !== exp.h1_texts[i]) errors.push(\`level-1 heading #\${i + 1} mismatch at L\${h1[i]?.line}: \${JSON.stringify(h1[i]?.text)}\`);
}

// 图注：数量与编号集合（缺号不补齐、不推测）
const captions = lines.map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((l) => /^图\\s*\\d+\\./.test(l.text));
if (captions.length !== exp.caption_count) errors.push(\`expected \${exp.caption_count} figure captions, found \${captions.length}\`);
const nums = captions.map((c) => Number(c.text.match(/^图\\s*\\d+\\.(\\d+)/)[1]));
if (JSON.stringify(nums) !== JSON.stringify(exp.caption_numbers)) errors.push(\`caption numbers changed: \${JSON.stringify(nums)}\`);

console.log(\`ch${n} sha256=\${hash.slice(0, 8)}… lines=\${lines.length} chars=\${chars} pages=\${pageMap.pages} line_map=\${pageMap.line_map_status} status=\${record.extraction?.status} h2=\${h2.length}(non-section \${exp.h2_non_section.length}) h1=\${h1.length} captions=\${captions.length}\`);
if (errors.length) {
  console.error(\`CH${n} SOURCE ERRORS (\${errors.length}):\`);
  for (const e of errors) console.error(\`- \${e}\`);
  process.exitCode = 1;
} else {
  console.log(\`ch${n}-source-check: OK (hash, counts, no-page-map, status, heading split, caption numbers)\`);
}
`;

const registryEntries = [];
for (const n of [11, 12, 13, 14, 15, 16]) {
  const path = `sources/world-design-history-ch${n}/full.md`;
  const text = R(path);
  const L = text.split(/\r?\n/);
  const sha = createHash("sha256").update(text, "utf8").digest("hex").toUpperCase();
  const bytes = Buffer.byteLength(text, "utf8");
  const chars = [...text].length;
  const h2all = L.map((l) => l.trim()).filter((s) => /^##\s/.test(s));
  const h1all = L.map((l) => l.trim()).filter((s) => /^#\s/.test(s));
  const nonSection = NON_SECTION_H2[n];
  const h2real = h2all.filter((s) => !nonSection.includes(s));
  const capRe = new RegExp(`^图\\s*${n}\\.(\\d+)`);
  const caps = L.map((l) => l.trim()).filter((s) => capRe.test(s));
  const capNums = caps.map((s) => Number(s.match(capRe)[1]));
  const ct = CHAPTER_TITLE[n];

  // page-map
  W(`sources/world-design-history-ch${n}/page-map.json`, JSON.stringify({
    pdf: null, pages: null, empty_text_pages: null,
    line_map_status: "unavailable_in_mineru_markdown",
    note: `未提供第 ${n} 章 PDF，仅有 MinerU Markdown；无页标记、无页数，页级映射不可用。行号（L1–L${L.length}）仅对应 ${path}。`,
    page_map: [],
  }, null, 2) + "\n");

  // source-record
  const record = {
    source_id: `world-design-history-ch${n}`,
    kind: "text",
    path,
    original_pdf: null,
    original_filename: FILENAMES[n],
    work_id: "world-design-history",
    independence_group: "book_world-design-history",
    sha256: sha,
    line_count: L.length,
    char_count: chars,
    byte_count: bytes,
    pages: null,
    empty_text_pages: null,
    extraction: { tool: "MinerU", version: "user-provided 2026-12-06", status: "provided_transcription_unreviewed" },
    page_map: `sources/world-design-history-ch${n}/page-map.json`,
    previous_transcription: null,
    previous_page_map: null,
    expected: {
      chapter_title_line: ct.line,
      chapter_title_text: ct.text,
      chapter_title_is_heading: ct.heading,
      h2_total: h2all.length,
      h2_real: h2real,
      h2_non_section: nonSection,
      h1_texts: h1all,
      caption_count: caps.length,
      caption_numbers: capNums,
    },
    notes: [
      `用户提供的 Markdown（微信接收 ${FILENAMES[n]}）；按字节原样入库，未做任何字符替换，保留原文。`,
      `未提供对应 PDF，故 pages / empty_text_pages 为 null、无页级映射；行号仅对应本 Markdown。`,
      `章题位置与形态：L${ct.line} ${ct.heading ? "是一级标题" : "是纯文本（不在标题层）"}，逐字为 ${JSON.stringify(ct.text)}。`,
      `标题层：\`##\` ${h2all.length} 条，其中真小节 ${h2real.length} 条、书影/版面假标题 ${nonSection.length} 条（${JSON.stringify(nonSection)}）；\`#\` ${h1all.length} 条${h1all.length ? "：" + h1all.map((s) => s.slice(0, 60)).join(" / ") : ""}。`,
      `图注 ${caps.length} 条，编号 ${JSON.stringify(capNums)}；缺号不补齐、不推测。`,
      NOTES_EXTRA[n],
      `章节末无 PDF，故 pages: null；文件末尾${JSON.stringify(text.slice(-3))}。`,
      "引用前仍须对照纸本原页；不得据未逐页校对的行号写 original_quote。",
    ],
  };
  W(`processing/chapter-${n}/source-record.json`, JSON.stringify(record, null, 2) + "\n");

  // check script
  W(`.tools/check_source_ch${n}.mjs`, CHECK_TEMPLATE(n));

  // registry entry
  const notesShort = `用户提供的 Markdown（微信接收 ${FILENAMES[n]}）；按字节原样入库；未附 PDF 故无页数与页级映射；章题 ${ct.heading ? `L${ct.line} 为一级标题` : `L${ct.line} 为纯文本（不在标题层）`}；\`##\` ${h2all.length} 条（真 ${h2real.length} / 假 ${nonSection.length}），\`#\` ${h1all.length} 条；图注 ${caps.length} 条。`;
  registryEntries.push(`  world-design-history-ch${n}:\n    kind: text\n    path: ${path}\n    original_path: null\n    original_filename: ${FILENAMES[n]}\n    work_id: world-design-history\n    independence_group: book_world-design-history\n    extraction:\n      tool: MinerU\n      version: "user-provided 2026-12-06"\n      status: provided_transcription_unreviewed\n      pages: null\n      empty_text_pages: null\n      line_count: ${L.length}\n      char_count: ${chars}\n      sha256: "${sha}"\n    notes: "${notesShort}"`);

  console.log(`ch${n}: lines=${L.length} bytes=${bytes} chars=${chars} h2=${h2all.length}(fake ${nonSection.length}) h1=${h1all.length} captions=${caps.length} sha=${sha.slice(0, 8)}`);
}

// registry.yml：追加 6 条（先确认尚无这些 id，避免重复写入）
let reg = R("sources/registry.yml");
const already = [11, 12, 13, 14, 15, 16].filter((n) => reg.includes(`world-design-history-ch${n}:`));
if (already.length === 6) {
  console.log("registry.yml already has ch11–ch16, skip append");
} else if (already.length === 0) {
  if (!reg.endsWith("\n")) reg += "\n";
  W("sources/registry.yml", reg + registryEntries.join("\n") + "\n");
  console.log("registry.yml appended 6 entries");
} else {
  throw new Error(`registry partially has ch11–ch16: ${JSON.stringify(already)}; fix by hand`);
}
console.log("BOOTSTRAP DONE");
