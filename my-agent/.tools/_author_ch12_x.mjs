// 第 12 章规格 X 批：参考文献·苏格兰/德国/奥匈前段（L810–L857）。
// 引文逐字校验由 _author_ch12_lib.mjs 在落盘前完成；本文件只负责内容。
// 源文异常（照录，不代补）：
//   L822/L826「Art Nouveau」+「in Munich: Masters of Jugendstil.」跨行切裂。
//   L832/L833「Jugendstil Druckkunst.」+「Baden-Baden: Holle-Verlag, 1968.」跨行切裂。
//   L849「Josef Hoffman」单 f 照录，不与正文 Josef Hoffmann 合并。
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
    loc: "第12章，`## 著作`（参考文献）",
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
  bib("glasgow-girls", "《格拉斯哥的女孩们：艺术和设计中的女性 1880—1920》", "Glasgow Girls: Women in Art and Design, 1880—1920", 810, [
    ["title_original", "Glasgow Girls: Women in Art and Design, 1880—1920", "L810", "书目给出题名。", "entity_identity_only", q(810, "Glasgow Girls:", "1920")],
    ["publication_year", "1990", "L810", "书目给出年份。", "bibliographic_fact", q(810, "1990", "1990")],
    ["publication_place", "Edinburgh", "L810", "书目给出出版地。", "bibliographic_fact", q(810, "Edinburgh:", "Edinburgh")],
    ["publisher", "Canongate", "L810", "书目给出出版方。", "bibliographic_fact", q(810, "Canongate, 1990", "Canongate")],
    ["chicago_citation", "Burkhauser, Jude, ed. Glasgow Girls: Women in Art and Design, 1880—1920. Edinburgh: Canongate, 1990.", "L810", "书目条目照录。", "bibliographic_fact", q(810, "Burkhauser, Jude, ed. Glasgow Girls:", "1990.")],
    ["bibliographic_boundary", "源文标 ed.（编者），未给页数与 ISBN", "L810", "编辑处置说明。", "bibliographic_fact", "Burkhauser, Jude, ed."],
  ]),
  bib("charles-rennie-mackintosh-1868-1928", "《查尔斯·雷尼·麦金托什 1868—1928》", "Charles Rennie Mackintosh, 1868—1928", 812, [
    ["title_original", "Charles Rennie Mackintosh, 1868—1928", "L812", "书目给出题名。", "entity_identity_only", q(812, "Charles Rennie Mackintosh, 1868—1928", "1928")],
    ["publication_year", "1995", "L812", "书目给出年份。", "bibliographic_fact", q(812, "1995", "1995")],
    ["publication_place", "Cologne", "L812", "书目给出出版地。", "bibliographic_fact", q(812, "Cologne:", "Cologne")],
    ["publisher", "Taschen", "L812", "书目给出出版方。", "bibliographic_fact", q(812, "Taschen, 1995", "Taschen")],
    ["chicago_citation", "Fiel, Charlotte and Peter. Charles Rennie Mackintosh, 1868—1928. Cologne: Taschen, 1995.", "L812", "书目条目照录。", "bibliographic_fact", q(812, "Fiel, Charlotte and Peter.", "1995.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L812", "编辑处置说明。", "bibliographic_fact", "Fiel, Charlotte"],
  ]),
  bib("charles-rennie-mackintosh-and-the-modern-movement", "《查尔斯·雷尼·麦金托什和现代运动》", "Charles Rennie Mackintosh and the Modern Movement", 814, [
    ["title_original", "Charles Rennie Mackintosh and the Modern Movement", "L814", "书目给出题名。", "entity_identity_only", q(814, "Charles Rennie Mackintosh and the Modern Movement", "Movement")],
    ["publication_year", "1977 (c. 1952)", "L814", "书目给出年份及原版年，照录。", "bibliographic_fact", q(814, "1977 (c. 1952)", "1952)")],
    ["publication_place", "London", "L814", "书目给出出版地。", "bibliographic_fact", q(814, "London:", "London")],
    ["publisher", "Routledge & Kegan Paul", "L814", "书目给出出版方。", "bibliographic_fact", q(814, "Routledge & Kegan Paul, 1977", "Routledge & Kegan Paul")],
    ["chicago_citation", "Howarth, Thomas. Charles Rennie Mackintosh and the Modern Movement. London: Routledge & Kegan Paul, 1977 (c. 1952).", "L814", "书目条目照录。", "bibliographic_fact", q(814, "Howarth, Thomas. Charles Rennie", "1952).")],
    ["bibliographic_boundary", "1977 与 c. 1952 两年度并存，照录不取舍", "L814", "编辑处置说明。", "bibliographic_fact", "1977 (c. 1952)"],
  ]),
  bib("charles-rennie-mackintosh-architect-and-artist", "《查尔斯·雷尼·麦金托什：建筑师和艺术家》", "Charles Rennie Mackintosh: Architect and Artist", 816, [
    ["title_original", "Charles Rennie Mackintosh: Architect and Artist", "L816", "书目给出题名。", "entity_identity_only", q(816, "Charles Rennie Mackintosh: Architect and Artist", "Artist")],
    ["publication_year", "1983", "L816", "书目给出年份。", "bibliographic_fact", q(816, "1983", "1983")],
    ["publication_place", "New York", "L816", "书目给出出版地。", "bibliographic_fact", q(816, "New York:", "New York")],
    ["publisher", "E. P. Dutton", "L816", "书目给出出版方。", "bibliographic_fact", q(816, "E. P. Dutton, 1983", "E. P. Dutton")],
    ["chicago_citation", "Macleod, Robert. Charles Rennie Mackintosh: Architect and Artist. New York: E. P. Dutton, 1983.", "L816", "书目条目照录。", "bibliographic_fact", q(816, "Macleod, Robert. Charles Rennie Mackintosh:", "1983.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L816", "编辑处置说明。", "bibliographic_fact", "Macleod, Robert."],
  ]),
  bib("turn-of-a-century-1885-1910", "《世纪之交：1885—1910，新艺术—青年风格的书籍》", "The Turn of a Century, 1885—1910. Art Nouveau-Jugendstil Books", 820, [
    ["title_original", "The Turn of a Century, 1885—1910. Art Nouveau-Jugendstil Books", "L820", "书目给出题名。", "entity_identity_only", q(820, "The Turn of a Century, 1885—1910.", "Books")],
    ["publication_year", "1970", "L820", "书目给出年份。", "bibliographic_fact", q(820, "1970", "1970")],
    ["publication_place", "Cambridge, MA", "L820", "书目给出出版地。", "bibliographic_fact", q(820, "Cambridge, MA:", "MA")],
    ["publisher", "The Houghton Library, Harvard University", "L820", "书目给出出版方。", "bibliographic_fact", q(820, "The Houghton Library, Harvard University, 1970", "Harvard University")],
    ["chicago_citation", "Garvey, Eleanor et al. The Turn of a Century, 1885—1910. Art Nouveau-Jugendstil Books. Cambridge, MA: The Houghton Library, Harvard University, 1970.", "L820", "书目条目照录。", "bibliographic_fact", q(820, "Garvey, Eleanor et al.", "1970.")],
    ["bibliographic_boundary", "源文用 et al.，未列全作者；未给页数与 ISBN", "L820", "编辑处置说明。", "bibliographic_fact", "Garvey, Eleanor et al."],
  ]),
  bib("art-nouveau-in-munich", "《慕尼黑的新艺术：青年风格大师》", "Art Nouveau in Munich: Masters of Jugendstil", 822, [
    ["title_original", "Art Nouveau", "L822", "书目给出题名前半。", "entity_identity_only", q(822, "Art Nouveau", "Art Nouveau")],
    ["contents", "in Munich: Masters of Jugendstil.", "L826", "书目下行续给出题名后半。", "bibliographic_fact", q(826, "in Munich: Masters of Jugendstil.", "Jugendstil.")],
    ["publication_year", "1988", "L826", "书目给出年份。", "bibliographic_fact", q(826, "1988", "1988")],
    ["publication_place", "Philadelphia", "L826", "书目给出出版地。", "bibliographic_fact", q(826, "Philadelphia:", "Philadelphia")],
    ["publisher", "Philadelphia Museum of Art", "L826", "书目给出出版方。", "bibliographic_fact", q(826, "Philadelphia Museum of Art, 1988", "Philadelphia Museum of Art")],
    ["chicago_citation", "in Munich: Masters of Jugendstil. Philadelphia: Philadelphia Museum of Art, 1988.", "L826", "书目下行照录（跨行前半见 L822）。", "bibliographic_fact", q(826, "in Munich: Masters of Jugendstil.", "1988.")],
    ["bibliographic_boundary", "L822／L826 跨行切裂，照录不代拼", "L822", "编辑处置说明。", "bibliographic_fact", "Art Nouveau"],
  ], {
    zh: "书目题名跨 L822／L826 切裂：[S1，L822、L826]",
    gaps: "L822 仅作『Art Nouveau』，L826 续作『in Munich: Masters of Jugendstil.』，照录不代拼。",
  }),
  bib("jugendstil-druckkunst", "《青年风格：德鲁克艺术》", "Jugendstil Druckkunst", 832, [
    ["title_original", "Jugendstil Druckkunst.", "L832", "书目给出题名（含句点）。", "entity_identity_only", q(832, "Jugendstil Druckkunst.", "Druckkunst.")],
    ["publication_year", "1968", "L833", "书目给出年份。", "bibliographic_fact", q(833, "1968", "1968")],
    ["publication_place", "Baden-Baden", "L833", "书目给出出版地。", "bibliographic_fact", q(833, "Baden-Baden:", "Baden-Baden")],
    ["publisher", "Holle-Verlag", "L833", "书目给出出版方。", "bibliographic_fact", q(833, "Holle-Verlag, 1968", "Holle-Verlag")],
    ["chicago_citation", "Baden-Baden: Holle-Verlag, 1968.", "L833", "书目下行照录。", "bibliographic_fact", q(833, "Baden-Baden: Holle-Verlag, 1968.", "1968.")],
    ["bibliographic_boundary", "L832／L833 跨行切裂，照录不代拼", "L832", "编辑处置说明。", "bibliographic_fact", "Jugendstil Druckkunst."],
  ], {
    zh: "书目条目跨 L832／L833 切裂：[S1，L832、L833]",
    gaps: "L832 题名独立成行，L833 续出版地/出版方/年；照录不代拼。",
  }),
  bib("munich-secession", "《慕尼黑分离派：慕尼黑世纪之交的艺术与艺术家》", "The Munich Secession: Art and Artists in Turn-of-the-Century Munich", 839, [
    ["title_original", "The Munich Secession: Art and Artists in Turn-of-the-Century Munich", "L839", "书目给出题名。", "entity_identity_only", q(839, "The Munich Secession", "Munich")],
    ["publication_year", "1990", "L839", "书目给出年份。", "bibliographic_fact", q(839, "1990", "1990")],
    ["publication_place", "Princeton, NJ", "L839", "书目给出出版地。", "bibliographic_fact", q(839, "Princeton, NJ:", "NJ")],
    ["publisher", "Princeton University Press", "L839", "书目给出出版方。", "bibliographic_fact", q(839, "Princeton University Press, 1990", "Princeton University Press")],
    ["chicago_citation", "Makela, Maria. The Munich Secession: Art and Artists in Turn-of-the-Century Munich. Princeton, NJ: Princeton University Press, 1990.", "L839", "书目条目照录。", "bibliographic_fact", q(839, "Makela, Maria. The Munich Secession", "1990.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L839", "编辑处置说明。", "bibliographic_fact", "Makela, Maria."],
  ]),
  bib("kolo-moser-graphic-artist-and-designer", "《科洛·莫泽：平面艺术家和设计师》", "Kolo Moser: Graphic Artist and Designer", 845, [
    ["title_original", "Kolo Moser: Graphic Artist and Designer", "L845", "书目给出题名。", "entity_identity_only", q(845, "Kolo Moser: Graphic Artist and Designer", "Designer")],
    ["publication_year", "1986", "L845", "书目给出年份。", "bibliographic_fact", q(845, "1986", "1986")],
    ["publication_place", "New York", "L845", "书目给出出版地。", "bibliographic_fact", q(845, "New York:", "New York")],
    ["publisher", "Rizzoli", "L845", "书目给出出版方。", "bibliographic_fact", q(845, "Rizzoli, 1986", "Rizzoli")],
    ["chicago_citation", "Baroni, Daniele and Antonio D'Auria. Kolo Moser: Graphic Artist and Designer. New York: Rizzoli, 1986.", "L845", "书目条目照录。", "bibliographic_fact", q(845, "Baroni, Daniele and Antonio D'Auria.", "1986.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L845", "编辑处置说明。", "bibliographic_fact", "Baroni, Daniele"],
  ]),
  bib("golden-age-art-and-society-in-hungary", "《黄金时代：1896—1914 年间的匈牙利艺术与协会》", "A Golden Age: Art and Society in Hungary, 1896—1914", 847, [
    ["title_original", "A Golden Age: Art and Society in Hungary, 1896—1914", "L847", "书目给出题名。", "entity_identity_only", q(847, "A Golden Age", "1914")],
    ["publication_year", "1990", "L847", "书目给出年份。", "bibliographic_fact", q(847, "1990", "1990")],
    ["publication_place", "London", "L847", "书目给出出版地。", "bibliographic_fact", q(847, "London:", "London")],
    ["publisher", "Corvina/Barbican Art Gallery", "L847", "书目给出出版方。", "bibliographic_fact", q(847, "Corvina/Barbican Art Gallery, 1990", "Corvina/Barbican Art Gallery")],
    ["chicago_citation", "Éri, Gyöngi and Zsuzsa Jobbágyi, eds. A Golden Age: Art and Society in Hungary, 1896—1914. London: Corvina/Barbican Art Gallery, 1990.", "L847", "书目条目照录。", "bibliographic_fact", q(847, "Éri, Gyöngi and Zsuzsa Jobbágyi, eds.", "1990.")],
    ["bibliographic_boundary", "源文标 eds.（编者），未给页数与 ISBN", "L847", "编辑处置说明。", "bibliographic_fact", "Éri, Gyöngi"],
  ]),
  bib("josef-hoffman-gresleri", "《约瑟夫·霍夫曼》", "Josef Hoffman", 849, [
    ["title_original", "Josef Hoffman", "L849", "书目给出题名（单 f 照录）。", "entity_identity_only", q(849, "Josef Hoffman", "Hoffman")],
    ["publication_year", "1985", "L849", "书目给出年份。", "bibliographic_fact", q(849, "1985", "1985")],
    ["publication_place", "New York", "L849", "书目给出出版地。", "bibliographic_fact", q(849, "New York:", "New York")],
    ["publisher", "Rizzoli", "L849", "书目给出出版方。", "bibliographic_fact", q(849, "Rizzoli, 1985", "Rizzoli")],
    ["chicago_citation", "Gresleri, Giuliano. Josef Hoffman. New York: Rizzoli, 1985.", "L849", "书目条目照录。", "bibliographic_fact", q(849, "Gresleri, Giuliano. Josef Hoffman.", "1985.")],
    ["bibliographic_boundary", "源文作『Josef Hoffman』（单 f），与正文 Josef Hoffmann 异写并列", "L849", "编辑处置说明。", "bibliographic_fact", "Josef Hoffman."],
  ]),
  bib("viennese-design-and-the-wiener-werkstatte", "《维也纳设计与维也纳工作室》", "Viennese Design and the Wiener Werkstätte", 851, [
    ["title_original", "Viennese Design and the Wiener Werkstätte", "L851", "书目给出题名。", "entity_identity_only", q(851, "Viennese Design and the Wiener Werkstätte", "Werkstätte")],
    ["publication_year", "1986", "L851", "书目给出年份。", "bibliographic_fact", q(851, "1986", "1986")],
    ["publication_place", "New York", "L851", "书目给出出版地。", "bibliographic_fact", q(851, "New York:", "New York")],
    ["publisher", "George Braziller", "L851", "书目给出出版方。", "bibliographic_fact", q(851, "George Braziller, 1986", "George Braziller")],
    ["chicago_citation", "Kallir, Jane. Viennese Design and the Wiener Werkstätte. New York: George Braziller, 1986.", "L851", "书目条目照录。", "bibliographic_fact", q(851, "Kallir, Jane. Viennese Design", "1986.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L851", "编辑处置说明。", "bibliographic_fact", "Kallir, Jane."],
  ]),
  bib("ornamental-posters-of-the-vienna-secession", "《维也纳分离派的装饰海报》", "Ornamental Posters of the Vienna Secession", 853, [
    ["title_original", "Ornamental Posters of the Vienna Secession", "L853", "书目给出题名。", "entity_identity_only", q(853, "Ornamental Posters of the Vienna Secession", "Secession")],
    ["publication_year", "1974", "L853", "书目给出年份。", "bibliographic_fact", q(853, "1974", "1974")],
    ["publication_place", "London", "L853", "书目给出出版地。", "bibliographic_fact", q(853, "London:", "London")],
    ["publisher", "Academy Editions", "L853", "书目给出出版方。", "bibliographic_fact", q(853, "Academy Editions, 1974", "Academy Editions")],
    ["chicago_citation", "Koschatzky, Walter and Horst-Herbert Kossatz. Ornamental Posters of the Vienna Secession. London: Academy Editions, 1974.", "L853", "书目条目照录。", "bibliographic_fact", q(853, "Koschatzky, Walter and Horst-Herbert Kossatz.", "1974.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L853", "编辑处置说明。", "bibliographic_fact", "Koschatzky, Walter"],
  ]),
  bib("spoken-into-the-void", "《遁入虚空的言谈：文选，1897—1900》", "Spoken into the Void: Collected Essays, 1897—1900", 855, [
    ["title_original", "Spoken into the Void: Collected Essays, 1897—1900", "L855", "书目给出题名。", "entity_identity_only", q(855, "Spoken into the Void", "1900")],
    ["publication_year", "1982", "L855", "书目给出年份。", "bibliographic_fact", q(855, "1982", "1982")],
    ["publication_place", "Cambridge, MA", "L855", "书目给出出版地。", "bibliographic_fact", q(855, "Cambridge, MA:", "MA")],
    ["publisher", "MIT Press", "L855", "书目给出出版方。", "bibliographic_fact", q(855, "MIT Press, 1982", "MIT Press")],
    ["chicago_citation", "Loos, Adolf. Spoken into the Void: Collected Essays, 1897—1900. Cambridge, MA: MIT Press, 1982.", "L855", "书目条目照录。", "bibliographic_fact", q(855, "Loos, Adolf. Spoken into the Void", "1982.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L855", "编辑处置说明。", "bibliographic_fact", "Loos, Adolf."],
  ]),
  bib("ver-sacrum-1898-1903", "《圣春：1898—1903》", "Ver Sacrum: 1898—1903", 857, [
    ["title_original", "Ver Sacrum: 1898—1903", "L857", "书目给出题名。", "entity_identity_only", q(857, "Ver Sacrum: 1898—1903", "1903")],
    ["publication_year", "1977", "L857", "书目给出年份。", "bibliographic_fact", q(857, "1977", "1977")],
    ["publication_place", "New York", "L857", "书目给出出版地。", "bibliographic_fact", q(857, "New York:", "New York")],
    ["publisher", "Rizzoli", "L857", "书目给出出版方。", "bibliographic_fact", q(857, "Rizzoli, 1977", "Rizzoli")],
    ["chicago_citation", "Nebehay, Christian M. Ver Sacrum: 1898—1903. New York: Rizzoli, 1977.", "L857", "书目条目照录。", "bibliographic_fact", q(857, "Nebehay, Christian M. Ver Sacrum", "1977.")],
    ["bibliographic_boundary", "本卡为书目中的同名专著；与正文期刊卡 `ver-sacrum` 分卡", "L857", "编辑处置说明。", "bibliographic_fact", "Ver Sacrum: 1898—1903."],
  ]),
];

if (!crossCheck(cards.map((c) => c.slug), "ch12-batch-x.json")) process.exit(1);
write("ch12-x", "ch12-batch-x.json", cards);
