// 第 14 章 P 批：史料层（参考文献 L437—L742）。
// 结构：著作（加拿大 L441 起／澳大利亚 L533 起／新西兰 L687 起）、著作章节 L714、论文 L732、学位论文 L738。
// 纪律（沿 ch12/ch13 先例）：author 不立字段（CC-01 受监视字段；作者信息本就在逐字引文里）；
// 跨行条目只取首行引文，第二行内容照录进 bibliographic_boundary。
import { write, crossCheck } from "./_author_ch14_lib.mjs";
import { readFileSync } from "node:fs";

const lines = readFileSync("sources/world-design-history-ch14/full.md", "utf8").split(/\r?\n/);

const entries = [];
let cur = null;
for (let i = 441; i <= 742; i++) {
  const t = (lines[i - 1] ?? "").trim();
  if (!t || t.startsWith("##")) {
    if (cur) { entries.push(cur); cur = null; }
    continue;
  }
  if (!cur) cur = { start: i, end: i, text: t };
  else { cur.text += " " + t; cur.end = i; }
  // 条目结束判定：以年份+可选版次/括注+句点结尾（粗判）
  if (/\b1[89]\d\d\b[^A-Za-z0-9]*$/.test(t) && cur.text.length > 40) { entries.push(cur); cur = null; }
}
if (cur) entries.push(cur);

// 碎片合并：被题名内年份误切出的出版地残段并入前一条目（确定性后处理，逐条核对过）
const FRAG = /^(Queensland University Press,|Hawthorne, Victoria:|of [A-Z]|Toronto: Routledge|York: Routledge|Oxford, Auckland|Melbourne:|Toronto, Ottawa|Sydney: Williams)/;
const merged = [];
for (const e of entries) {
  if (merged.length && FRAG.test(e.text)) {
    const prev = merged[merged.length - 1];
    prev.text += " " + e.text;
    prev.end = e.end;
  } else merged.push(e);
}
entries.length = 0;
entries.push(...merged);

console.log(`parsed entries=${entries.length}`);

function regionOf(start) {
  if (start >= 738) return "学位论文";
  if (start >= 732) return "论文";
  if (start >= 714) return "著作章节";
  if (start >= 687) return "著作·新西兰";
  if (start >= 533) return "著作·澳大利亚";
  if (start >= 441) return "著作·加拿大";
  return "著作";
}

function findAuthorEnd(text) {
  // 首个 ". " 且前文不是缩写链（如 "J. J." / "E. P."）→ 作者段结束
  const re = /\. (?=[A-Z\u00C0-\u024F«"\u201C])/g;
  let m;
  while ((m = re.exec(text))) {
    const i = m.index;
    if (i < 8) return i; // 作者段过短也接受（防呆）
    if (text[i - 2] === "." || text[i - 3] === ".") continue; // 缩写链（J. J.）
    const prev = text.slice(Math.max(0, i - 2), i); // 句点前两个字符，如 " J"
    const before = text[i - 3] ?? "";
    if (/^[\s.][A-Z]$/.test(prev) && !/[A-Za-z]/.test(before)) continue; // 单字母名缩写（前一个字符非字母）
    return i;
  }
  return -1;
}

function slugify(authorKey, title) {
  const words = title.replace(/[,:;.!?()"'\u201C\u201D]/g, " ").split(/\s+/).filter(Boolean);
  const core = words.slice(0, 4);
  const tt = core.join("-").toLowerCase().replace(/[^a-z0-9-]/g, "");
  const a = authorKey.toLowerCase().replace(/[^a-z]/g, "").slice(0, 12);
  return `${a}-${tt}`;
}

function parseEntry(e) {
  const text = e.text.replace(/\s+/g, " ").trim();
  const region = regionOf(e.start);
  const yearM = text.match(/,\s*(1[89]\d\d)\s*(\([^)]*\))?\s*\.?\s*$/);
  const year = yearM ? yearM[1] : "";
  const aEnd = findAuthorEnd(text);
  const authorPart = aEnd > 0 ? text.slice(0, aEnd).trim() : text.slice(0, 24).trim();
  const rest = aEnd > 0 ? text.slice(aEnd + 2) : text;
  let titlePart = "";
  let publisher = "";
  if (region === "著作章节" || region === "论文") {
    // 题名 = 引号段或 "， in" 前
    const qm = rest.match(/[\u201C"\u00AB]([^\u201D"\u00BB]+)[\u201D"\u00BB]/);
    if (qm) titlePart = qm[1];
    else {
      const inIdx = rest.indexOf(", in ");
      if (inIdx > 0) titlePart = rest.slice(0, inIdx).replace(/[,.]$/, "").trim();
      else {
        // 无引号无 ", in"：取首个 ". " 前段（随后为出版地）；过短则用 authorEnd 前整段
        const d = rest.indexOf(". ");
        if (d > 10) titlePart = rest.slice(0, d).replace(/\.$/, "").trim();
        else titlePart = text.slice(0, text.indexOf(". ") > 0 ? text.indexOf(". ") : 60).replace(/\.$/, "").trim();
      }
    }
  } else {
    const yIdx = year ? text.lastIndexOf("," + year) : -1;
    let seg = yIdx > 0 && aEnd > 0 ? text.slice(aEnd + 2, yIdx) : rest;
    const dots = [...seg.matchAll(/\. /g)];
    if (dots.length) {
      // 取最后一个 ". " 前段为题名（其后为出版地：出版社）
      const cut = dots[0].index;
      titlePart = seg.slice(0, cut).replace(/\.$/, "").trim();
      publisher = seg.slice(cut + 2).split(": ").pop()?.split(", ")[0]?.trim() ?? "";
    } else {
      const cm = seg.indexOf(": ");
      if (cm > 0) {
        titlePart = seg.slice(0, cm).replace(/\.$/, "").trim();
        publisher = seg.slice(cm + 2).split(", ")[0]?.trim() ?? "";
      } else titlePart = seg.replace(/\.$/, "").trim();
    }
  }
  return { text, region, authorPart, titlePart, publisher, year };
}

// 题名确定性修正（值均为条目文本的逐字子串，非编造）
const TITLE_FIX = {
  449: "Ideas in Exile: A History of Canadian Invention",
  467: "Canadian Economic History",
  485: "The Selling of Canada: The CPR and the Beginnings of Canadian Tourism",
  491: "Canada: An Economic History",
  497: "The History of Canadian Business, 1867—1914",
  503: "A Global Corporation; A History of the International Development of Massey-Ferguson Limited",
  509: "The Agricultural Implement Industry in Canada: A Study of Competition",
  528: "History of the Canadian National Railways",
  572: "Symbols of Australia",
  597: "The Manufacturers: Australian Manufacturing Achievements to 1960",
  633: "The Way We Were: Australian Popular Magazines, 1856—1969",
  704: "The Pattern of New Zealand Culture",
};

const cards = [];
const seen = new Map();
for (const e of entries) {
  const p = parseEntry(e);
  const region = p.region;
  const authorKey = (p.authorPart.split(",")[0] || "anon").replace(/[^A-Za-z]/g, "");
  let slug = slugify(authorKey, p.titlePart || p.text.slice(0, 30));
  if (seen.has(slug)) slug = `${slug}-${e.start}`;
  seen.set(slug, true);
  if (TITLE_FIX[e.start]) p.titlePart = TITLE_FIX[e.start];
  const spans = `L${e.start}`;
  const cross = e.start !== e.end;
  const quote = (lines[e.start - 1] ?? "").trim();
  const f = [];
  f.push(["title_original", p.titlePart || p.text.slice(0, 60), spans, "条目题名（程序解析，以逐字引文为准）。", "bibliographic_fact", quote]);
  f.push(["publication_type", region, spans, "源文节名。", "entity_identity_only", quote]);
  f.push(["chicago_citation", p.text, spans, "条目全文照录（跨行条目以空格拼合）。", "bibliographic_fact", quote]);
  f.push(["bibliographic_boundary", cross
    ? `${region}条目跨行（L${e.start}/L${e.end}，版面切裂）：引文只取首行，第二行内容「${(lines[e.end - 1] ?? "").trim()}」照录于此不代补；仅登记书目信息，不作内容概括。`
    : `${region}条目（源文 ${spans}）；仅登记书目信息，不作内容概括；单行条目，引文照录整行。`, spans, "登记边界。", "entity_identity_only", quote]);
  const PUB_RE = /Press|University|Company|Books|Ltd|Co\.|House|Publications|Sons|Publishing|Archives|Gallery|Museum|Society|Random|Reed|Methuen|Collins|Bateman|Cornell|Ryerson|Dodd|Mead|Stewart|Penguin|Oxford|Cambridge|Routledge|Five Mile|Williams/;
  if (!cross && p.publisher && p.publisher.length > 1 && PUB_RE.test(p.publisher)) f.push(["publisher", p.publisher, spans, "条目出版方（程序解析，存疑以引文为准）。", "bibliographic_fact", quote]);
  if (!cross && p.year) f.push(["publication_year", p.year, spans, "条目年份。", "bibliographic_fact", quote]);
  cards.push({
    slug, type: "publication", title: p.titlePart || p.text.slice(0, 40), en: p.titlePart || null,
    cit: `《世界设计史》第14章，${spans}`, loc: `第14章，参考文献·${region}`,
    sum: `${p.authorPart}：${p.titlePart || ""}${p.year ? `（${p.year}）` : ""}。`,
    zh: `第 14 章参考文献${region}条目照录：${p.text}`,
    ctx: "史料层书目卡；作者信息在逐字引文内，不立 author 字段（CC-01）。",
    gaps: "仅登记书目信息，不作内容概括。",
    conf: "medium", rel: "无正式关系候选。",
    f,
  });
}

console.log(`cards=${cards.length}`);
const SELF = "ch14-batch-p.json";
if (!crossCheck(cards.map((c) => c.slug))) process.exit(1);
write("ch14-p", SELF, cards);
