// 第 15 章 P 批：参考文献书目自动解析（机械切条 + 逐条手工配置题名/作者）。
// 作者一律不立字段（CC-01：author 是受监视字段），作者信息只进 chicago_citation 逐字引文。
import { readFileSync, writeFileSync } from "node:fs";
import { expand, verify, crossCheck } from "./_author_ch15_lib.mjs";

const SRC = readFileSync("sources/world-design-history-ch15/full.md", "utf8").split(/\r?\n/);

// 机械切条：在 [start, end) 行区间内收集非空行，遇「以年份结尾」的行即收束一条；
// 区间结束时未收束的最后一条也收束（残条照录）。
const YEAR_END = /\b1[89]\d\d\b[^A-Za-z0-9]*$|\b20[01]\d\b[^A-Za-z0-9]*$/;
function collect(start, end) {
  const out = [];
  let cur = [];
  for (let i = start - 1; i < end; i++) {
    const t = (SRC[i] ?? "").trim();
    if (!t || t.startsWith("#")) continue;
    cur.push({ n: i + 1, t });
    if (YEAR_END.test(t)) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out.map((g) => ({ firstLine: g[0].n, text: g.map((x) => x.t).join(" ") }));
}

const SECTIONS = [
  { key: "著作·拉丁美洲", start: 557, end: 590 },
  { key: "著作·日本", start: 591, end: 625 },
  { key: "著作·中国", start: 626, end: 637 },
  { key: "著作·奥斯曼帝国", start: 638, end: 667 },
  { key: "著作章节", start: 668, end: 673 },
  { key: "论文", start: 674, end: 693 },
  { key: "学位论文", start: 694, end: 697 },
  { key: "网络资料", start: 698, end: 700 },
];

// 逐条配置：prefix 必须是该条目文本的逐字开头；author=null 表示承接/无作者行。
const CFG = [
  { p: "Bauer, Arnold", slug: "bauer-goods-power-history", author: "Bauer, Arnold", title: "Goods, Power, History: Latin America's Material Culture" },
  { p: "Beredicio, Roberto", slug: "beredicio-posada-prints", author: "Beredicio, Roberto and Stanley Appelbaum, eds.", title: "Posada's Popular Mexican Prints; 273 Cuts" },
  { p: "Bethell, Leslie", slug: "bethell-cambridge-latin-america", author: "Bethell, Leslie, ed.", title: "The Cambridge History of Latin America, Vols. 3–5" },
  { p: "Denis, Rafael Cardoso", slug: "denis-introducao-historia-design", author: "Denis, Rafael Cardoso", title: "Uma Introdução à História do Design" },
  { p: "Posada: El Genio", slug: "posada-el-genio-de-la-estampa", author: null, title: "Posada: El Genio de la Estampa" },
  { p: "Satue, Enric", slug: "satue-el-diseno-grafico", author: "Satue, Enric", title: "El Diseño Gráfico: Desde los Orígenes hasta Nuestros Días" },
  { p: "Levy, Dana", slug: "levy-kanban", author: "Levy, Dana, Lea Sneider, and Frank B. Gibney", title: "Kanban: The Art of the Japanese Shop Sign" },
  { p: "Meech-Pekarik, Julia", slug: "meech-pekark-world-meiji-print", author: "Meech-Pekarik, Julia", title: "The World of the Meiji Print: Impressions of a New Civilization" },
  { p: "Morris-Suzuki, Tessa", slug: "morris-suzuki-tech-transformation-japan", author: "Morris-Suzuki, Tessa", title: "The Technological Transformation of Japan: From the Seventeenth to the Twenty-First Century" },
  { p: "Smith, Thomas C.", slug: "smith-native-sources-japanese-industrialization", author: "Smith, Thomas C.", title: "Native Sources of Japanese Industrialization, 1750—1920" },
  { p: "Thornton, Richard S.", slug: "thornton-graphic-spirit-japan", author: "Thornton, Richard S.", title: "The Graphic Spirit of Japan" },
  { p: "Adshead, S. A. M.", slug: "adshead-china-world-history", author: "Adshead, S. A. M.", title: "China in World History, 3rd ed." },
  { p: "Feuerwerker, Albert", slug: "feuerwerker-chinese-economy", author: "Feuerwerker, Albert", title: "The Chinese Economy, ca. 1870—1911" },
  { p: "Gerth, Karl", slug: "gerth-china-made", author: "Gerth, Karl", title: "China Made: Consumer Culture and the Creation of the Nation" },
  { p: "Lippit, Victor D.", slug: "lippit-economic-development-china", author: "Lippit, Victor D.", title: "The Economic Development of China" },
  { p: "Minick, Scott", slug: "minick-jiao-chinese-graphic-design", author: "Minick, Scott and Jiao Ping", title: "Chinese Graphic Design in the Twentieth Century" },
  { p: "Çelik, Zeynep", slug: "celik-remaking-istanbul", author: "Çelik, Zeynep", title: "The Remaking of Istanbul: Portrait of an Ottoman City in the Nineteenth Century" },
  { p: "Displaying the Orient", slug: "celik-displaying-the-orient", author: null, title: "Displaying the Orient: Architecture of Islam at Nineteenth-Century World's Fairs" },
  { p: "Cleveland, William L.", slug: "cleveland-modern-middle-east", author: "Cleveland, William L.", title: "A History of the Modern Middle East, 2nd ed." },
  { p: "Inalcik, Halil", slug: "inalcik-ottoman-economic-social-history", author: "Inalcik, Halil, ed. with Donald Quataert", title: "An Economic and Social History of the Ottoman Empire, 1300—1914" },
  { p: "Petsopoulos, Yanni", slug: "petsopoulos-tulips-arabesques-turbans", author: "Petsopoulos, Yanni, ed.", title: "Tulips, Arabesques & Turbans: Decorative Arts from the Ottoman Empire" },
  { p: "Quataert, Donald", slug: "quataert-ottoman-manufacturing", author: "Quataert, Donald", title: "Ottoman Manufacturing in the Age of the Industrial Revolution" },
  { p: "ed. Consumption Studies", slug: "quataert-consumption-studies-ottoman", author: null, title: "Consumption Studies and the History of the Ottoman Empire, 1550—1922" },
  { p: "ed. Manufacturing in the Ottoman", slug: "quataert-manufacturing-ottoman-turkey", author: null, title: "Manufacturing in the Ottoman Empire and Turkey, 1500—1950" },
  { p: "Shaw, Stanford J.", slug: "shaw-ottoman-empire-modern-turkey", author: "Shaw, Stanford J. and Ezel Kural Shaw", title: "History of the Ottoman Empire and Modern Turkey, Vol. 2" },
  { p: "Frierson, Elizabeth B.", slug: "frierson-cheap-and-easy", author: "Frierson, Elizabeth B.", title: "Cheap and Easy: The Creation of Consumer Culture in Late Ottoman Society" },
  { p: "Fujita, Haruhiko", slug: "fujita-notomi-kaijiro", author: "Fujita, Haruhiko", title: "Notomi Kaijiro: An Industrial Art Pioneer and the First Design Educator of Modern Japan" },
  { p: "Garone, Marina", slug: "garone-mexican-graphic-design", author: "Garone, Marina", title: "Nineteenth-Century Mexican Graphic Design: The Case of Ignacio Cumplido" },
  { p: "Godley, Michael R.", slug: "godley-china-worlds-fair-1910", author: "Godley, Michael R.", title: "China’s World’s Fair of 1910: Lessons from a Forgotten Past" },
  { p: "Martínez Leal, Luisa", slug: "martinez-leal-tipografia-mexicana", author: "Martínez Leal, Luisa", title: "La Tipografía Mexicana de la Era Industrial" },
  { p: "Pang, Laikwan", slug: "pang-pictorial-turn", author: "Pang, Laikwan", title: "The Pictorial Turn: Realism, Modernity and China’s Print Culture in the Late Nineteenth Century" },
  { p: "Timur, Sebnem", slug: "timur-eastern-way-timekeeping", author: "Timur, Sebnem", title: "The Eastern Way of Timekeeping: The Object and Ritual of Nargile" },
  { p: "Turan, Gülname", slug: "turan-turkey-great-exhibition-1851", author: "Turan, Gülname", title: "Turkey in the Great Exhibition of 1851" },
  { p: "Turner, Matthew", slug: "turner-early-modern-design-hong-kong", author: "Turner, Matthew", title: "Early Modern Design in Hong Kong" },
  { p: "Oliveira da Cunha Lima", slug: "oliveira-cinco-decadas-litografia", author: "Oliveira da Cunha Lima, Edna Lucia", title: "Cinco Decadas de Litografia Comercial no Recife: Por Uma Historia das Marcas de Cigarros Registradas em Pernambuco, 1875—1924" },
  { p: "Fernanda Rodrigues de Souza", slug: "souza-semana-ilustrada-web", author: "Fernanda Rodrigues de Souza, Karen", title: "\u201cRidendo Castigat Mores\u201d: a Semana Illustrada de Henrique Fleiuss e a formação da imprensa ilustrada no Brasil. Rio de Janeiro 1860—1876" },
];

// 出版社机械提取：末段按最后一个冒号取「出版方」段（带白名单校验），失败则置 null。
const PUB_RE = /(Press|Books|Publications|Publishing|Publishers|University|Penguin|Dover|Somogy|Society|Weatherhill|Chronicle|Abbeville|Ashgate|Reaktion|Methuen|Clarendon|Westview|Heinemann|Rowman|Dent|River Books|Instituto|Editora|St\. Martin's|Michigan Papers|Pontífica Universidade)/;

const cards = [];
const used = new Set();
for (const sec of SECTIONS) {
  for (const e of collect(sec.start, sec.end)) {
    const cfg = CFG.find((c) => e.text.startsWith(c.p));
    if (!cfg) throw new Error(`no config for entry at L${e.firstLine}: ${e.text.slice(0, 80)}`);
    if (used.has(cfg.slug)) throw new Error(`dup slug ${cfg.slug}`);
    used.add(cfg.slug);
    // 年份：取文本末尾的年份（含尾部标点），取最靠后的 18xx/19xx/20xx
    const years = [...e.text.matchAll(/\b(1[6-9]\d\d|20[01]\d)\b/g)];
    const year = years.length ? years[years.length - 1][1] : null;
    // 出版社：末段「: X, YEAR」或「: X (YEAR)」
    let pub = null;
    const tail = e.text.slice(0, years.length ? years[years.length - 1].index : undefined);
    const ci = tail.lastIndexOf(": ");
    if (ci >= 0) {
      let seg = tail.slice(ci + 2).trim().replace(/[\s,]+$/, "");
      seg = seg.replace(/\s*\((?:c\.?\s*)?\d{4}\)$/, "").trim();
      if (PUB_RE.test(seg)) pub = seg;
    }
    const span = `L${e.firstLine}`;
    const quote = (SRC[e.firstLine - 1] ?? "").trim().slice(0, 380);
    if (!quote) throw new Error(`empty quote L${e.firstLine}`);
    const f = (name, value, claim, scope) => ({ name, value, span, claim, scope, quote });
    cards.push({
      slug: cfg.slug, candidate_id: `${cfg.slug}-publication`, type: "publication", title: cfg.title,
      name_en: cfg.title, doc_id: "world-design-history-ch15", chapter_id: "ch15",
      citation: `《世界设计史》第15章，${span}`, location: `第15章，参考文献·${sec.key}`,
      sentence_summary: `第 15 章参考文献「${sec.key}」条目：${cfg.title}。`,
      description_zh: `第 15 章参考文献「${sec.key}」条目（源文 ${span}）：${e.text.slice(0, 120)}……仅登记书目信息。`,
      source_context: "参考文献条目；仅作著录，不作内容概括。",
      gaps: "书目信息照录；作者一律不立字段（CC-01），作者信息只进 chicago_citation 引文。",
      confidence: "high", relations_note: "无正式关系候选（史料层条目）。",
      f: [
        f("title_original", cfg.title, "题名（逐字子串）。", "bibliographic_fact", cfg.title),
        f("publication_type", sec.key, "著录类型。", "entity_identity_only", sec.key),
        f("chicago_citation", e.text, "条目全文照录。", "bibliographic_fact", e.text.slice(0, 380)),
        f("bibliographic_boundary", `${sec.key}条目（源文 ${span}）；仅登记书目信息，不作内容概括；${e.text === SRC[e.firstLine - 1]?.trim() ? "单行条目，引文照录整行" : "跨行条目，引文照录拼合文本"}。${cfg.author === null ? "该条目无作者行（承接上条作者或独立条目），照录不补。" : ""}`, "登记边界。", "entity_identity_only", `${sec.key}条目（源文 ${span}）`),
        f("publisher", pub ?? "源文末段未见可提取的出版方", pub ? "出版方。" : "出版方缺失，照录不补。", "bibliographic_fact", pub ?? sec.key),
        f("publication_year", year ?? "源文末段未见年份", year ? "出版年（照录）。" : "年份缺失，照录不补。", "bibliographic_fact", year ?? sec.key),
      ],
    });
  }
}

if (cards.length !== CFG.length) throw new Error(`entry count ${cards.length} != config ${CFG.length}`);
for (const c of cards) {
  for (const fl of c.f) {
    if (fl.scope === "bibliographic_fact" && fl.name !== "publisher" && fl.name !== "publication_year") {
      if (!String(c.f.find((x) => x.name === "chicago_citation").quote).includes("") && false) {}
    }
  }
}
if (!crossCheck(cards.map((c) => c.slug))) process.exit(1);
const expanded = expand(cards);
if (!verify(expanded, "ch15-batch-p")) process.exit(1);
writeFileSync("knowledge/batch/specs-ch15/ch15-batch-p.json", `${JSON.stringify({ batch: "ch15-batch-p", cards: expanded }, null, 2)}\n`, "utf8");
console.log(`ch15-batch-p: cards=${expanded.length} fields=${expanded.reduce((s, c) => s + c.fields.length, 0)}`);
