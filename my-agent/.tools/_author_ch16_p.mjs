// 第 16 章 P 批：参考文献书目（显式条目配置）。
// 作者一律不立字段（CC-01：author 是受监视字段），作者信息只进 chicago_citation 引文。
// 引文策略：单条 quote = 条目首行逐字片段（≤380 字符），全部字段共用；条目全文进 chicago_citation 值。
import { readFileSync, writeFileSync } from "node:fs";
import { expand, verify, crossCheck } from "./_author_ch16_lib.mjs";

const SRC = readFileSync("sources/world-design-history-ch16/full.md", "utf8").split(/\r?\n/);
const join = (nums) => nums.map((n) => (SRC[n - 1] ?? "").trim()).filter(Boolean).join(" ");

// 题名提取：取条目文本中 start..end（含）之间的逐字子串；前后紧邻的引号字符一并纳入。
function grab(text, s, e) {
  const i = text.indexOf(s);
  if (i < 0) throw new Error(`title start not found: ${s}`);
  let st = i;
  if (st > 0 && /["“”']/.test(text[st - 1])) st -= 1;
  const j = text.indexOf(e, i);
  if (j < 0) throw new Error(`title end not found: ${e}`);
  let en = j + e.length;
  if (en < text.length && /["“”']/.test(text[en])) en += 1;
  return text.slice(st, en);
}

const ENTRIES = [
  { sec: "综合", lines: [303], slug: "auerbach-great-exhibition-1851", tS: "The Great Exhibition of 1851", tE: "A Nation on Display" },
  { sec: "综合", lines: [309], slug: "bachollet-negri-pub", tS: "Négri Pub", tE: "dans la Publicité" },
  { sec: "综合", lines: [315], slug: "greenhalgh-ephemeral-vistas", tS: "Ephemeral Vistas", tE: "1851—1939" },
  { sec: "综合", lines: [321], slug: "hobsbawm-industry-and-empire", tS: "Industry and Empire", tE: "Present Day" },
  { sec: "综合", lines: [327], slug: "hoffenberg-empire-on-display", tS: "An Empire on Display", tE: "the Great War" },
  { sec: "综合", lines: [333], slug: "obrien-railways-western-europe", tS: "Railways and the Economic Development", tE: "1830—1914" },
  { sec: "综合", lines: [339, 345], slug: "purbrick-great-exhibition-1851-essays", tS: "The Great Exhibition of", tE: "New Interdisciplinary Essays" },
  { sec: "综合", lines: [351], slug: "richards-commodity-culture", tS: "The Commodity Culture of Victorian England", tE: "1851—1914" },
  { sec: "印度", lines: [359], slug: "chandra-economic-nationalism-india", tS: "The Rise and Growth", tE: "1880—1905" },
  { sec: "印度", lines: [365], slug: "deschweinitz-rise-fall-british-india", tS: "The Rise & Fall of British India", tE: "Inequality" },
  { sec: "印度", lines: [371], slug: "ghosh-power-in-print", tS: "Power in Print", tE: "Colonial Society" },
  { sec: "印度", lines: [377], slug: "guha-thakurta-new-indian-art", tS: "The Making of a New", tE: "1850—1920" },
  { sec: "印度", lines: [383], slug: "mathur-india-by-design", tS: "India by Design", tE: "Cultural Display" },
  { sec: "印度", lines: [389], slug: "mitter-art-nationalism-colonial-india", tS: "Art and Nationalism", tE: "Occidental Orientations" },
  { sec: "印度", lines: [393, 397], slug: "mitter-much-maligned-monsters", tS: "Much Maligned Monsters", tE: "Indian Art", noAuthor: true },
  { sec: "印度", lines: [403], slug: "pinney-photos-of-the-gods", tS: "Photos of the Gods", tE: "Political Struggle in India" },
  { sec: "印度", lines: [409], slug: "sarkar-swadeshi-movement-bengal", tS: "The Swadeshi Movement in Bengal", tE: "1903—1908" },
  { sec: "印度", lines: [415], slug: "sen-economic-policy-development-india", tS: "Economic Policy and Development of India", tE: "1848—1939" },
  { sec: "非洲", lines: [423], slug: "austen-african-economic-history", tS: "African Economic History", tE: "External Dependency" },
  { sec: "非洲", lines: [427], slug: "munro-africa-international-economy", tS: "Africa and the International Economy", tE: "Africa South of the Sahara" },
  { sec: "非洲", lines: [431], slug: "sieber-african-furniture-household", tS: "African Furniture", tE: "Household Objects" },
  { sec: "荷属东印度群岛", lines: [437], slug: "bloembergen-colonial-spectacles", tS: "Colonial Spectacles", tE: "1990—1931" },
  { sec: "暹罗", lines: [441], slug: "nawigamune-century-thai-graphic-design", tS: "A Century of Thai Graphic Design", tE: "Thai Graphic Design" },
  { sec: "著作章节", lines: [445], slug: "levell-reproducing-india", tS: "Reproducing India", tE: "Victorian Tourism" },
  { sec: "著作章节", lines: [447], slug: "spear-south-kensington-gateway-gwalior", tS: "A South Kensington Gateway", tE: "to Nowhere", splitAt: ". Tillotson" },
  { sec: "著作章节", lines: [447], slug: "tillotson-jaipur-exhibition-1883", tS: "The Jaipur Exhibition", tE: "of 1883", splitFrom: ". Tillotson" },
  { sec: "网络资料", lines: [451], slug: "roy-typography-in-bengal", tS: "Typography in Bengal", tE: "Part I" },
];

const PUB_RE = /(Press|Books|Publications|Publishing|Publishers|University|Penguin|Somogy|Society|Ashgate|Clarendon|Heinemann|Rowman|Dent|River Books|St\. Martin's)/;

const cards = [];
const used = new Set();
for (const e of ENTRIES) {
  if (used.has(e.slug)) throw new Error(`dup slug ${e.slug}`);
  used.add(e.slug);
  let text = join(e.lines);
  if (e.splitAt) {
    const idx = text.indexOf(e.splitAt);
    if (idx < 0) throw new Error(`splitAt not found for ${e.slug}`);
    text = text.slice(0, idx + 1).trim(); // Spear 段以 "." 结尾
  }
  if (e.splitFrom) {
    const idx = text.indexOf(e.splitFrom);
    if (idx < 0) throw new Error(`splitFrom not found for ${e.slug}`);
    text = text.slice(idx + 2).trim(); // Tillotson 段
  }
  const firstLine = e.lines[0];
  const quote = (SRC[firstLine - 1] ?? "").trim().slice(0, 380);
  if (!quote) throw new Error(`empty quote L${firstLine}`);
  const span = `L${firstLine}`;
  const years = [...text.matchAll(/\b(1[6-9]\d\d|20[01]\d)\b/g)];
  const year = years.length ? years[years.length - 1][1] : null;
  let pub = null;
  const tail = text.slice(0, years.length ? years[years.length - 1].index : undefined);
  const ci = tail.lastIndexOf(": ");
  if (ci >= 0) {
    let seg = tail.slice(ci + 2).trim().replace(/[\s,]+$/, "");
    seg = seg.replace(/\s*\((?:c\.?\s*)?\d{4}\)$/, "").trim();
    if (PUB_RE.test(seg)) pub = seg;
  }
  const title = grab(text, e.tS, e.tE);
  const f = (name, value, claim, scope) => ({ name, value, span, claim, scope, quote });
  cards.push({
    slug: e.slug, candidate_id: `${e.slug}-publication`, type: "publication", title,
    name_en: title, doc_id: "world-design-history-ch16", chapter_id: "ch16",
    citation: `《世界设计史》第16章，${span}`, location: `第16章，参考文献·${e.sec}`,
    sentence_summary: `第 16 章参考文献「${e.sec}」条目：${title}。`,
    description_zh: `第 16 章参考文献「${e.sec}」条目（源文 ${span}）：${text.slice(0, 120)}……仅登记书目信息。`,
    source_context: "参考文献条目；仅作著录，不作内容概括。",
    gaps: "书目信息照录；作者一律不立字段（CC-01），作者信息只进 chicago_citation 引文。",
    confidence: "high", relations_note: "无正式关系候选（史料层条目）。",
    f: [
      f("title_original", title, "题名（逐字子串）。", "bibliographic_fact"),
      f("publication_type", e.sec, "著录类型。", "entity_identity_only"),
      f("chicago_citation", text, "条目全文照录。", "bibliographic_fact"),
      f("bibliographic_boundary", `${e.sec}条目（源文 ${span}）；仅登记书目信息，不作内容概括；${text === (SRC[firstLine - 1] ?? "").trim() ? "单行条目，引文照录整行" : "跨行条目，引文照录拼合文本"}。${e.noAuthor ? "该条目无作者行（承接上条作者），照录不补。" : ""}${e.sec === "荷属东印度群岛" ? "该条目为残条（被「暹罗」节标题截断），出版方与年份缺失照录不补。" : ""}${e.splitAt || e.splitFrom ? "该行同含两条目（Spear 与 Tillotson），本卡仅取其中一条，硬拆处照录。" : ""}`, "登记边界。", "entity_identity_only"),
      f("publisher", pub ?? "源文末段未见可提取的出版方", pub ? "出版方。" : "出版方缺失，照录不补。", "bibliographic_fact"),
      f("publication_year", year ?? "源文末段未见年份", year ? "出版年（照录）。" : "年份缺失，照录不补。", "bibliographic_fact"),
    ],
  });
}

if (cards.length !== ENTRIES.length) throw new Error(`entry count ${cards.length} != config ${ENTRIES.length}`);
if (!crossCheck(cards.map((c) => c.slug))) process.exit(1);
const expanded = expand(cards);
if (!verify(expanded, "ch16-batch-p")) process.exit(1);
writeFileSync("knowledge/batch/specs-ch16/ch16-batch-p.json", `${JSON.stringify({ batch: "ch16-batch-p", cards: expanded }, null, 2)}\n`, "utf8");
console.log(`ch16-batch-p: cards=${expanded.length} fields=${expanded.reduce((s, c) => s + c.fields.length, 0)}`);
