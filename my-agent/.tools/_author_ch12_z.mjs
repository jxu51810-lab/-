// 第 12 章规格 Z 批：参考文献·著作章节/论文/网络资料（L940–L952）。
// 引文逐字校验由 _author_ch12_lib.mjs 在落盘前完成；本文件只负责内容。
// 源文异常（照录，不代补）：
//   L940「Historiar desde la Perifera」无重音符号，照录。
//   L946 题名内 Adolf Loos's ‘Ornament and Crime’ 单引号照录。
//   L952 仅给 URL 与访问日期，无题名与作者，照录不代补。
// 史料层卡：不建边；作者信息进题名/描述，不写 CC-01 受监视字段 author / collections 等。
import { write, crossCheck, line } from "./_author_ch12_lib.mjs";

function q(n, start, end = start) {
  const s = line(n);
  const i = s.indexOf(start);
  if (i < 0) throw new Error(`q(L${n}) start not found: ${start}`);
  const j = s.indexOf(end, i);
  if (j < 0) throw new Error(`q(L${n}) end not found after start: ${end}`);
  return s.slice(i, Math.max(j + end.length, i + start.length));
}

function bib(slug, title, en, n, fields, extra = {}) {
  return {
    slug, cid: `${slug}-publication`, type: "publication",
    title, en,
    cit: `《世界设计史》第12章，L${n}`,
    loc: "第12章，`## 著作章节` / `## 论文` / `## 网络资料`",
    sum: extra.sum ?? `${title}：第 12 章参考文献条目。`,
    zh: extra.zh ?? `书目条目照录。[S1，L${n}]`,
    enDesc: `Bibliographic entry: ${en}.`,
    ctx: "史料层卡，供本章文献溯源；不建边。",
    gaps: extra.gaps ?? "源文未给页数与 ISBN。",
    conf: "high",
    rel: "史料层卡，不建边。",
    f: fields,
  };
}

const cards = [
  bib("de-la-aplicacion-del-arte-a-la-industria", "《艺术应用行业：19 世纪巴塞罗那制成品艺术的再生》", "De la Aplicación del Arte a la Industria: La Regeneración de las Manufacturas Artísticas Barcelonenesas en el s. XIX", 940, [
    ["publication_type", "著作章节", "L940", "源文列于 `## 著作章节`。", "bibliographic_fact", q(940, "Maestre, Vicente,", "in Anna Calvera")],
    ["title_original", "De la Aplicación del Arte a la Industria: La Regeneración de las Manufacturas Artísticas Barcelonenesas en el s. XIX", "L940", "书目给出章节题名。", "entity_identity_only", q(940, "“De la Aplicación del Arte a la Industria", "s. XIX")],
    ["contents", "in Anna Calvera and Miquel Mallol, eds. Historiar desde la Perifera: Historia e Historias del Diseño/Design History Seen from Abroad: History and Histories of Design", "L940", "书目给出载入卷册。", "bibliographic_fact", q(940, "in Anna Calvera and Miquel Mallol, eds.", "Design")],
    ["publication_year", "2001", "L940", "书目给出年份。", "bibliographic_fact", q(940, "2001", "2001")],
    ["publication_place", "Barcelona", "L940", "书目给出出版地。", "bibliographic_fact", q(940, "Barcelona:", "Barcelona")],
    ["publisher", "Universitat de Barcelona", "L940", "书目给出出版方。", "bibliographic_fact", q(940, "Universitat de Barcelona, 2001", "Universitat de Barcelona")],
    ["chicago_citation", "Maestre, Vicente, “De la Aplicación del Arte a la Industria: La Regeneración de las Manufacturas Artísticas Barcelonenesas en el s. XIX,” in Anna Calvera and Miquel Mallol, eds. Historiar desde la Perifera: Historia e Historias del Diseño/Design History Seen from Abroad: History and Histories of Design. Barcelona: Universitat de Barcelona, 2001.", "L940", "书目条目照录。", "bibliographic_fact", q(940, "Maestre, Vicente,", "2001.")],
    ["bibliographic_boundary", "源文『Historiar desde la Perifera』无重音符号，照录不代补", "L940", "编辑处置说明。", "bibliographic_fact", "Historiar desde la Perifera"],
  ], { gaps: "源文『Perifera』无重音符号；未给页码，照录不代补。" }),
  bib("workshops-of-godollo", "《葛德乐的工作室：莫里斯主题的变换》", "The Workshops of Gödöllö: Transformations of a Morrisian Theme", 944, [
    ["publication_type", "论文", "L944", "源文列于 `## 论文`。", "bibliographic_fact", q(944, "Keserü, Katalin,", "Journal of Design History")],
    ["title_original", "The Workshops of Gödöllö: Transformations of a Morrisian Theme", "L944", "书目给出论文题名。", "entity_identity_only", q(944, "“The Workshops of Gödöllö", "Theme")],
    ["journal", "Journal of Design History 1, no. 1", "L944", "书目给出刊物与卷期。", "bibliographic_fact", q(944, "Journal of Design History 1, no. 1", "no. 1")],
    ["publication_year", "1988", "L944", "书目给出年份。", "bibliographic_fact", q(944, "1988", "1988")],
    ["chicago_citation", "Keserü, Katalin, “The Workshops of Gödöllö: Transformations of a Morrisian Theme,” Journal of Design History 1, no. 1 (1988).", "L944", "书目条目照录。", "bibliographic_fact", q(944, "Keserü, Katalin,", "1988).")],
    ["bibliographic_boundary", "源文未给页码", "L944", "编辑处置说明。", "bibliographic_fact", "Journal of Design History 1, no. 1 (1988)."],
  ]),
  bib("origin-and-context-of-adolf-loos-ornament-and-crime", "《阿道夫·卢斯〈装饰与罪恶〉的起源与语境》", "The Origin and Context of Adolf Loos's ‘Ornament and Crime’", 946, [
    ["publication_type", "论文", "L946", "源文列于 `## 论文`。", "bibliographic_fact", q(946, "Long, Christopher,", "Journal of the Society")],
    ["title_original", "The Origin and Context of Adolf Loos's ‘Ornament and Crime’", "L946", "书目给出论文题名（单引号照录）。", "entity_identity_only", q(946, "“The Origin and Context of Adolf Loos’s", "Crime")],
    ["journal", "Journal of the Society of Architectural Historians 68, no. 2 (June 2009)", "L946", "书目给出刊物与卷期。", "bibliographic_fact", q(946, "Journal of the Society of Architectural Historians", "2009)")],
    ["publication_year", "2009", "L946", "书目给出年份。", "bibliographic_fact", q(946, "2009", "2009")],
    ["chicago_citation", "Long, Christopher, “The Origin and Context of Adolf Loos's ‘Ornament and Crime’,” Journal of the Society of Architectural Historians 68, no. 2 (June 2009).", "L946", "书目条目照录。", "bibliographic_fact", q(946, "Long, Christopher,", "2009).")],
    ["bibliographic_boundary", "源文题名使用单引号，照录；未给页码", "L946", "编辑处置说明。", "bibliographic_fact", "‘Ornament and Crime’"],
  ]),
  bib("feast-of-dutch-diversity", "《荷兰多样化的盛宴：新艺术书籍设计》", "Feast of Dutch Diversity; Nieuwe Kunst Book Design", 948, [
    ["publication_type", "论文", "L948", "源文列于 `## 论文`。", "bibliographic_fact", q(948, "Purvis, Alston W.,", "The Journal of Decorative")],
    ["title_original", "Feast of Dutch Diversity; Nieuwe Kunst Book Design", "L948", "书目给出论文题名（分号照录）。", "entity_identity_only", q(948, "“Feast of Dutch Diversity; Nieuwe Kunst Book Design", "Design")],
    ["journal", "The Journal of Decorative and Propaganda Arts 24", "L948", "书目给出刊物与卷号。", "bibliographic_fact", q(948, "The Journal of Decorative and Propaganda Arts 24", "24")],
    ["publication_year", "2002", "L948", "书目给出年份。", "bibliographic_fact", q(948, "2002", "2002")],
    ["chicago_citation", "Purvis, Alston W., “Feast of Dutch Diversity; Nieuwe Kunst Book Design,” The Journal of Decorative and Propaganda Arts 24 (2002).", "L948", "书目条目照录。", "bibliographic_fact", q(948, "Purvis, Alston W.,", "2002).")],
    ["bibliographic_boundary", "源文题名用分号（文献综述作冒号），照录不统一", "L948", "编辑处置说明。", "bibliographic_fact", "Feast of Dutch Diversity;"],
  ]),
  bib("jugendmagazine-net", "青年杂志网站", "jugendmagazine.net", 952, [
    ["title_original", "jugendmagazine.net", "L952", "源文网络地址。", "entity_identity_only", q(952, "http://www.jugendmagazine.net", "net")],
    ["publication_type", "网络资料", "L952", "源文列于 `## 网络资料`。", "bibliographic_fact", q(952, "http://www.jugendmagazine.net", "net")],
    ["archive_url", "http://www.jugendmagazine.net", "L952", "源文给出 URL。", "bibliographic_fact", q(952, "http://www.jugendmagazine.net", "net")],
    ["chicago_citation", "http://www.jugendmagazine.net (accessed June 14, 2014).", "L952", "书目条目照录。", "bibliographic_fact", q(952, "http://www.jugendmagazine.net", "2014).")],
    ["bibliographic_boundary", "源文仅给 URL 与访问日期，无题名与作者，照录不代补", "L952", "编辑处置说明。", "bibliographic_fact", "accessed June 14, 2014"],
  ], {
    zh: "网络资料条目照录：[S1，L952]",
    gaps: "源文仅给 URL 与访问日期，无题名、作者与站点全名，照录不代补。",
  }),
];

if (!crossCheck(cards.map((c) => c.slug), "ch12-batch-z.json")) process.exit(1);
write("ch12-z", "ch12-batch-z.json", cards);
