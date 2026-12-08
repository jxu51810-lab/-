// 第 13 章 P 批：史料层（参考文献 L1018—L1482）。
// 从源文逐条解析：著作（L1022 起）、论文、学位论文，生成 publication 卡。
// 条目为规整的 "Author. Title. Place: Publisher, Year." 英文书目行；跨行条目按句点续行合并。
// 纪律：quote 照录整行（≤400 字符校验由 verify 承担）；不解析出源文未给的字段值就不填。
import { readFileSync, writeFileSync } from "node:fs";
import { crossCheck } from "./_author_ch13_lib.mjs";

const lines = readFileSync("sources/world-design-history-ch13/full.md", "utf8").split(/\r?\n/);

// 1) 收集条目：行号 -> 文本；空白行跳过；条目以大写字母开头、以句点+年份或句点结束。
const entries = [];
let cur = null;
for (let i = 1018; i <= 1482; i++) {
  const t = (lines[i - 1] ?? "").trim();
  if (!t || t.startsWith("##")) {
    if (cur) { entries.push(cur); cur = null; }
    continue;
  }
  if (!cur) cur = { start: i, end: i, text: t };
  else { cur.text += " " + t; cur.end = i; }
  // 条目结束判定：以年份后的句点结束（粗判）
  if (/\b(1[89]\d\d)[).]?\s*$/.test(t) && cur.text.length > 40) { entries.push(cur); cur = null; }
}
if (cur) entries.push(cur);

console.log(`parsed entries=${entries.length}`);

// 2) 解析字段（英文书目惯例）
function slugify(authorKey, title) {
  const stop = /^(a|an|the|on|in|of|and|to|for|from|with|at|by|its|the)\s+/i;
  const words = title.replace(/[,:;.!?()"']/g, " ").split(/\s+/).filter(Boolean);
  const core = words.filter((w) => !stop.test(w + " ") || words.indexOf(w) === 0).slice(0, 4);
  const t = core.join("-").toLowerCase().replace(/[^a-z0-9-]/g, "");
  const a = authorKey.toLowerCase().replace(/[^a-z]/g, "").slice(0, 12);
  return `${a}-${t}`;
}

function parseEntry(e, idx) {
  const text = e.text.replace(/\s+/g, " ").trim();
  // author = 第一个句点前的部分（编辑者含 ed./eds.）
  const dot1 = text.indexOf(". ");
  const authorPart = dot1 > 0 ? text.slice(0, dot1) : text;
  const rest = dot1 > 0 ? text.slice(dot1 + 2) : "";
  // title = 到下一个 ". "（其后为出版地：出版社，年）——注意标题内可能有句点（如 "A History of Technology, Vol. 5 (...)."），
  // 稳妥做法：找 "Place: Publisher, Year" 尾段，其余为 title。
  const tailM = rest.match(/,\s*((?:1[89])\d\d)\s*(\([^)]*\))?\s*\.?\s*$/);
  let titlePart = rest, place = "", publisher = "", year = tailM ? tailM[1] : "";
  const colonM = rest.match(/:\s*([^,]+),\s/);
  if (colonM) {
    const ci = rest.indexOf(": ");
    const yearIdx = tailM ? rest.lastIndexOf("," + tailM[1]) : -1;
    titlePart = rest.slice(0, ci);
    const pubSeg = rest.slice(ci + 2, yearIdx > ci ? yearIdx : undefined);
    const pc = pubSeg.split(", ");
    publisher = pc.pop() ?? "";
    place = pc.join(", ");
  } else {
    // 无 ": Publisher" 结构（如 The Great Industries of the United States. Hartford, Chicago, and Cincinnati: J. B. Burr, Hyde & Co., 1872. 会被 colonM 抓到）
    const cm = rest.match(/,\s*([A-Z][^.]*?)\s*\.\s*$/);
    if (tailM) titlePart = rest.slice(0, rest.lastIndexOf(", " + tailM[1]));
  }
  titlePart = titlePart.trim().replace(/\.$/, "");
  // edition
  const edM = titlePart.match(/,\s*(\d+(?:st|nd|rd|th)\s+ed\.?)$/i);
  let edition = "";
  if (edM) { edition = edM[1]; titlePart = titlePart.slice(0, edM.index).trim().replace(/,$/, ""); }
  const authorKey = (authorPart.split(",")[0] || "anon").replace(/[^A-Za-z]/g, "");
  const type = e.start >= 1477 ? "学位论文" : e.start >= 1439 ? "论文" : "著作";
  return { text, e, authorPart, titlePart, place, publisher, year, edition, authorKey, type, idx };
}

const cards = [];
const seen = new Map();
for (let k = 0; k < entries.length; k++) {
  const p = parseEntry(entries[k], k);
  // slug：作者-题名前4词；重名加序号
  let slug = slugify(p.authorKey, p.titlePart);
  if (slug === "pulos-american-design-ethic") { console.log("skip reused (ch8): pulos-american-design-ethic"); continue; }
  if (seen.has(slug)) slug = `${slug}-${p.e.start}`;
  seen.set(slug, true);
  const spans = `L${p.e.start}`; // 外部闸口要求 span 单行：跨行条目只标首行
  const cross = p.e.start !== p.e.end;
  const quote = lines[p.e.start - 1].trim();
  const f = [];
  f.push(["title_original", p.titlePart, spans, "条目题名（照录）。", "bibliographic_fact", quote]);
  f.push(["author", p.authorPart, spans, "条目著者（照录）。", "bibliographic_fact", quote]);
  if (!cross) {
    if (p.year) f.push(["publication_year", p.year, spans, "条目年份。", "bibliographic_fact", quote]);
    if (p.publisher) f.push(["publisher", p.publisher, spans, "条目出版方。", "bibliographic_fact", quote]);
    if (p.place) f.push(["publication_place", p.place, spans, "条目出版地。", "bibliographic_fact", quote]);
    if (p.edition) f.push(["edition", p.edition, spans, "条目版次。", "bibliographic_fact", quote]);
  }
  f.push(["publication_type", p.type, spans, "源文节名。", "entity_identity_only", quote]);
  f.push(["chicago_citation", p.text, spans, "条目全文照录（跨行条目以空格拼合）。", "bibliographic_fact", quote]);
  f.push(["bibliographic_boundary", cross ? `${p.type}条目跨行（L${p.e.start}/L${p.e.end}，版面空行切裂）：引文只取首行，第二行内容「${lines[p.e.end - 1].trim()}」照录于此不代补；仅登记书目信息，不作内容概括。` : `${p.type}条目（源文 ${spans}）；仅登记书目信息，不作内容概括；单行条目，引文照录整行。`, spans, "登记边界。", "entity_identity_only", quote]);
  cards.push({
    slug, type: "publication", title: p.titlePart, en: p.titlePart,
    cit: `《世界设计史》第13章，${spans}`, loc: `第13章，参考文献·${p.type}`,
    sum: `${p.authorPart}：${p.titlePart}${p.year ? `（${p.year}）` : ""}。`,
    zh: `第 13 章参考文献${p.type}条目照录：${p.text}`,
    ctx: "史料层（元层）publication 卡：记录本章叙述赖以成立的现代文献装置。",
    gaps: p.e.start !== p.e.end ? `条目跨行（L${p.e.start}/L${p.e.end}，版面空行切裂），照录不代补。` : "无。",
    conf: "high",
    rel: "不建边。",
    f,
  });
}

// 类型统计
const byType = {};
for (const c of cards) byType[c.cit] = (byType[c.cit] || 0) + 1;
console.log(`cards=${cards.length} publications=${cards.filter((c) => c.type === "publication").length}`);

const slugs = cards.map((c) => c.slug);
if (crossCheck(slugs)) {
  const expanded = cards.map((c) => ({
    slug: c.slug, candidate_id: `${c.slug}-${c.type}`, type: c.type, title: c.title, name_en: c.en,
    doc_id: "world-design-history-ch13", chapter_id: "ch13", citation: c.cit, location: c.loc,
    sentence_summary: c.sum, description_zh: c.zh, description_en: null, source_context: c.ctx,
    gaps: c.gaps, confidence: c.conf, relations_note: c.rel,
    fields: c.f.map(([name, value, span, claim, scope, quote]) => ({ name, value, span, claim, scope, quote })),
  }));
  // verify（与 lib.verify 同一逻辑，就地复刻以保持单文件）
  const errors = [];
  const sl = new Set();
  for (const card of expanded) {
    if (sl.has(card.slug)) errors.push(`${card.slug}: duplicate slug`);
    sl.add(card.slug);
    if (!card.fields.length) errors.push(`${card.slug}: no fields`);
    for (const fd of card.fields) {
      const nums = [...String(fd.span).matchAll(/L(\d+)/g)].map((x) => Number(x[1]));
      const quotes = fd.quote.split(" / ");
      for (let qi = 0; qi < quotes.length; qi++) {
        const ln = nums[Math.min(qi, nums.length - 1)];
        const src = lines[ln - 1] ?? "";
        if (!src.includes(quotes[qi])) errors.push(`${card.slug}.${fd.name}: quote not verbatim at L${ln}\n    quote: ${quotes[qi]}`);
      }
      if (fd.quote.length > 400) errors.push(`${card.slug}.${fd.name}: quote ${fd.quote.length} chars > 400`);
    }
  }
  if (errors.length) {
    console.error(`CH13 SPEC ERRORS [ch13-p] (${errors.length}):`);
    for (const e of errors.slice(0, 12)) console.error(`- ${e}`);
    process.exitCode = 1;
  } else {
    writeFileSync("knowledge/batch/specs-ch13/ch13-batch-p.json", `${JSON.stringify({ batch: "ch13-p", cards: expanded }, null, 2)}\n`, "utf8");
    console.log(`ch13-p: cards=${expanded.length} fields=${expanded.reduce((s, c) => s + c.fields.length, 0)} -> knowledge/batch/specs-ch13/ch13-batch-p.json`);
  }
}
