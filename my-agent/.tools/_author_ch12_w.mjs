// 第 12 章规格 W 批：参考文献·综合/比利时/法国（L698–L804）。
// 引文逐字校验由 _author_ch12_lib.mjs 在落盘前完成；本文件只负责内容。
// 源文异常（照录，不代补）：L774「George Auriol」条目在 L774 行末「Catalogue Raisonné by」处截断，
//   L776 续作「Marie Leroy-Crevecoeur.」，两行各自引文，不拼成一句。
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
  bib("art-nouveau-and-art-deco-lighting", "《新艺术与装饰艺术灯具》", "Art Nouveau and Art Deco Lighting", 698, [
    ["title_original", "Art Nouveau and Art Deco Lighting", "L698", "书目给出题名。", "entity_identity_only", q(698, "Art Nouveau and Art Deco Lighting", "Lighting")],
    ["publication_year", "1978", "L698", "书目给出年份。", "bibliographic_fact", q(698, "1978", "1978")],
    ["publication_place", "London", "L698", "书目给出出版地。", "bibliographic_fact", q(698, "London:", "London")],
    ["publisher", "Thames and Hudson", "L698", "书目给出出版方。", "bibliographic_fact", q(698, "Thames and Hudson, 1978", "Thames and Hudson")],
    ["chicago_citation", "Duncan, Alastair. Art Nouveau and Art Deco Lighting. London: Thames and Hudson, 1978.", "L698", "书目条目照录。", "bibliographic_fact", q(698, "Duncan, Alastair. Art Nouveau and Art Deco Lighting.", "1978.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L698", "编辑处置说明。", "bibliographic_fact", "Duncan, Alastair."],
  ]),
  bib("art-nouveau-furniture", "《新艺术家具》", "Art Nouveau Furniture", 704, [
    ["title_original", "Art Nouveau Furniture", "L704", "书目给出题名。", "entity_identity_only", q(704, "Art Nouveau Furniture", "Furniture")],
    ["publication_year", "1982", "L704", "书目给出年份。", "bibliographic_fact", q(704, "1982", "1982")],
    ["publication_place", "London", "L704", "书目给出出版地。", "bibliographic_fact", q(704, "London:", "London")],
    ["publisher", "Thames and Hudson", "L704", "书目给出出版方。", "bibliographic_fact", q(704, "Thames and Hudson, 1982", "Thames and Hudson")],
    ["chicago_citation", "Art Nouveau Furniture. London: Thames and Hudson, 1982.", "L704", "书目条目照录。", "bibliographic_fact", q(704, "Art Nouveau Furniture. London: Thames and Hudson, 1982.", "1982.")],
    ["bibliographic_boundary", "源文未给作者（承上条 Duncan），照录不代补", "L704", "编辑处置说明。", "bibliographic_fact", "Art Nouveau Furniture."],
  ]),
  bib("art-nouveau-duncan-1994", "《新艺术》", "Art Nouveau", 710, [
    ["title_original", "Art Nouveau", "L710", "书目给出题名。", "entity_identity_only", q(710, "Art Nouveau", "Art Nouveau")],
    ["publication_year", "1994", "L710", "书目给出年份。", "bibliographic_fact", q(710, "1994", "1994")],
    ["publication_place", "London", "L710", "书目给出出版地。", "bibliographic_fact", q(710, "London:", "London")],
    ["publisher", "Thames and Hudson", "L710", "书目给出出版方。", "bibliographic_fact", q(710, "Thames and Hudson, 1994", "Thames and Hudson")],
    ["chicago_citation", "Art Nouveau. London: Thames and Hudson, 1994.", "L710", "书目条目照录。", "bibliographic_fact", q(710, "Art Nouveau. London: Thames and Hudson, 1994.", "1994.")],
    ["bibliographic_boundary", "源文未给作者（承上条 Duncan），照录不代补", "L710", "编辑处置说明。", "bibliographic_fact", "Art Nouveau."],
  ]),
  bib("symbolism-goldwater", "《象征主义》", "Symbolism", 716, [
    ["title_original", "Symbolism", "L716", "书目给出题名。", "entity_identity_only", q(716, "Symbolism", "Symbolism")],
    ["publication_year", "1979", "L716", "书目给出年份。", "bibliographic_fact", q(716, "1979", "1979")],
    ["publication_place", "New York", "L716", "书目给出出版地。", "bibliographic_fact", q(716, "New York:", "New York")],
    ["publisher", "Harper & Row", "L716", "书目给出出版方。", "bibliographic_fact", q(716, "Harper & Row, 1979", "Harper & Row")],
    ["chicago_citation", "Goldwater, Robert. Symbolism. New York: Harper & Row, 1979.", "L716", "书目条目照录。", "bibliographic_fact", q(716, "Goldwater, Robert. Symbolism.", "1979.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L716", "编辑处置说明。", "bibliographic_fact", "Goldwater, Robert."],
  ]),
  bib("art-nouveau-1890-1914", "《1890—1914 年间的新艺术》", "Art Nouveau 1890—1914", 722, [
    ["title_original", "Art Nouveau 1890—1914", "L722", "书目给出题名。", "entity_identity_only", q(722, "Art Nouveau 1890—1914", "1914")],
    ["publication_year", "2000", "L722", "书目给出年份。", "bibliographic_fact", q(722, "2000", "2000")],
    ["publication_place", "New York", "L722", "书目给出出版地。", "bibliographic_fact", q(722, "New York:", "New York")],
    ["publisher", "Harry N. Abrams", "L722", "书目给出出版方。", "bibliographic_fact", q(722, "Harry N. Abrams, 2000", "Harry N. Abrams")],
    ["chicago_citation", "Greenhalgh, Paul, ed. Art Nouveau 1890—1914. New York: Harry N. Abrams, 2000.", "L722", "书目条目照录。", "bibliographic_fact", q(722, "Greenhalgh, Paul, ed. Art Nouveau 1890—1914.", "2000.")],
    ["bibliographic_boundary", "源文标 ed.（编者），未给页数与 ISBN", "L722", "编辑处置说明。", "bibliographic_fact", "Greenhalgh, Paul, ed."],
  ]),
  bib("art-nouveau-international-and-national-styles-in-europe", "《新艺术：欧洲的国际风格和民族风格》", "Art Nouveau: International and National Styles in Europe", 728, [
    ["title_original", "Art Nouveau: International and National Styles in Europe", "L728", "书目给出题名。", "entity_identity_only", q(728, "Art Nouveau: International and National Styles in Europe", "Europe")],
    ["publication_year", "1996", "L728", "书目给出年份。", "bibliographic_fact", q(728, "1996", "1996")],
    ["publication_place", "Manchester and New York", "L728", "书目给出出版地。", "bibliographic_fact", q(728, "Manchester and New York:", "New York")],
    ["publisher", "Manchester University Press", "L728", "书目给出出版方。", "bibliographic_fact", q(728, "Manchester University Press, 1996", "Manchester University Press")],
    ["chicago_citation", "Howard, Jeremy. Art Nouveau: International and National Styles in Europe. Manchester and New York: Manchester University Press, 1996.", "L728", "书目条目照录。", "bibliographic_fact", q(728, "Howard, Jeremy. Art Nouveau:", "1996.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L728", "编辑处置说明。", "bibliographic_fact", "Howard, Jeremy."],
  ]),
  bib("flowering-of-art-nouveau-graphics", "《新艺术平面艺术的繁荣》", "The Flowering of Art Nouveau Graphics", 734, [
    ["title_original", "The Flowering of Art Nouveau Graphics", "L734", "书目给出题名。", "entity_identity_only", q(734, "The Flowering of Art Nouveau Graphics", "Graphics")],
    ["publication_year", "1990", "L734", "书目给出年份。", "bibliographic_fact", q(734, "1990", "1990")],
    ["publication_place", "Salt Lake City", "L734", "书目给出出版地。", "bibliographic_fact", q(734, "Salt Lake City:", "Salt Lake City")],
    ["publisher", "Peregrine Smith Books", "L734", "书目给出出版方。", "bibliographic_fact", q(734, "Peregrine Smith Books, 1990", "Peregrine Smith Books")],
    ["chicago_citation", "King, Julia. The Flowering of Art Nouveau Graphics. Salt Lake City: Peregrine Smith Books, 1990.", "L734", "书目条目照录。", "bibliographic_fact", q(734, "King, Julia. The Flowering of Art Nouveau Graphics.", "1990.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L734", "编辑处置说明。", "bibliographic_fact", "King, Julia."],
  ]),
  bib("treasury-of-authentic-art-nouveau-alphabets", "《可靠的新艺术字母表、装饰性首字母、字母组合、边框与装饰的宝库》", "Treasury of Authentic Art Nouveau Alphabets, Decorative Initials, Monograms, Frames and Ornaments", 740, [
    ["title_original", "Treasury of Authentic Art Nouveau Alphabets, Decorative Initials, Monograms, Frames and Ornaments", "L740", "书目给出题名。", "entity_identity_only", q(740, "Treasury of Authentic Art Nouveau Alphabets", "Ornaments")],
    ["publication_year", "1984", "L740", "书目给出年份。", "bibliographic_fact", q(740, "1984", "1984")],
    ["publication_place", "New York", "L740", "书目给出出版地。", "bibliographic_fact", q(740, "New York:", "New York")],
    ["publisher", "Dover Publications", "L740", "书目给出出版方。", "bibliographic_fact", q(740, "Dover Publications, 1984", "Dover Publications")],
    ["chicago_citation", "Petzendorfer, Ludwig, ed. Treasury of Authentic Art Nouveau Alphabets, Decorative Initials, Monograms, Frames and Ornaments. New York: Dover Publications, 1984.", "L740", "书目条目照录。", "bibliographic_fact", q(740, "Petzendorfer, Ludwig, ed. Treasury", "1984.")],
    ["bibliographic_boundary", "题名较长，引文按行内起止锚点取；未给页数与 ISBN", "L740", "编辑处置说明。", "bibliographic_fact", "Petzendorfer, Ludwig, ed."],
  ]),
  bib("the-anti-rationalists", "《反理性主义者：新艺术、建筑与设计》", "The Anti-Rationalists: Art Nouveau, Architecture and Design", 746, [
    ["title_original", "The Anti-Rationalists: Art Nouveau, Architecture and Design", "L746", "书目给出题名。", "entity_identity_only", q(746, "The Anti-Rationalists", "Design")],
    ["publication_year", "1978", "L746", "书目给出年份。", "bibliographic_fact", q(746, "1978", "1978")],
    ["publication_place", "New York", "L746", "书目给出出版地。", "bibliographic_fact", q(746, "New York:", "New York")],
    ["publisher", "Harper & Row", "L746", "书目给出出版方。", "bibliographic_fact", q(746, "Harper & Row, 1978", "Harper & Row")],
    ["chicago_citation", "Pevsner, Nikolaus and J. M. Richards. The Anti-Rationalists: Art Nouveau, Architecture and Design. New York: Harper & Row, 1978.", "L746", "书目条目照录。", "bibliographic_fact", q(746, "Pevsner, Nikolaus and J. M. Richards.", "1978.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L746", "编辑处置说明。", "bibliographic_fact", "Pevsner, Nikolaus"],
  ]),
  bib("flowering-of-art-nouveau", "《新艺术的繁荣》", "The Flowering of Art Nouveau", 752, [
    ["title_original", "The Flowering of Art Nouveau", "L752", "书目给出题名。", "entity_identity_only", q(752, "The Flowering of Art Nouveau", "Nouveau")],
    ["publication_year", "1966", "L752", "书目给出年份。", "bibliographic_fact", q(752, "1966", "1966")],
    ["publication_place", "New York", "L752", "书目给出出版地。", "bibliographic_fact", q(752, "New York:", "New York")],
    ["publisher", "Harry N. Abrams", "L752", "书目给出出版方。", "bibliographic_fact", q(752, "Harry N. Abrams, 1966", "Harry N. Abrams")],
    ["chicago_citation", "Rheims, Maurice. The Flowering of Art Nouveau. New York: Harry N. Abrams, 1966.", "L752", "书目条目照录。", "bibliographic_fact", q(752, "Rheims, Maurice. The Flowering of Art Nouveau.", "1966.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN；与 W 批 Julia King 同名主题分卡", "L752", "编辑处置说明。", "bibliographic_fact", "Rheims, Maurice."],
  ]),
  bib("art-nouveau-art-and-design-at-the-turn-of-the-century", "《新艺术：世纪之交的艺术与设计》", "Art Nouveau: Art and Design at the Turn of the Century", 758, [
    ["title_original", "Art Nouveau: Art and Design at the Turn of the Century", "L758", "书目给出题名。", "entity_identity_only", q(758, "Art Nouveau: Art and Design at the Turn of the Century", "Century")],
    ["publication_type", "展览目录（Exh. Cat.）", "L758", "书目标注 Exh. Cat.。", "bibliographic_fact", q(758, "Exh. Cat.", "Exh. Cat.")],
    ["publication_year", "1972 (c. 1959)", "L758", "书目给出年份及原版年，照录。", "bibliographic_fact", q(758, "1972 (c. 1959)", "1959)")],
    ["publication_place", "New York", "L758", "书目给出出版地。", "bibliographic_fact", q(758, "New York: Museum of Modern Art", "New York")],
    ["publisher", "Museum of Modern Art", "L758", "书目给出出版方。", "bibliographic_fact", q(758, "Museum of Modern Art, 1972", "Museum of Modern Art")],
    ["chicago_citation", "Selz, Peter and Mildred Constantine, eds. Art Nouveau: Art and Design at the Turn of the Century. Exh. Cat. New York: Museum of Modern Art, 1972 (c. 1959).", "L758", "书目条目照录。", "bibliographic_fact", q(758, "Selz, Peter and Mildred Constantine, eds.", "1959).")],
    ["bibliographic_boundary", "1972 与 c. 1959 两年度并存，照录不取舍", "L758", "编辑处置说明。", "bibliographic_fact", "1972 (c. 1959)"],
  ]),
  bib("sources-of-art-nouveau", "《新艺术的来源》", "Sources of Art Nouveau", 762, [
    ["title_original", "Sources of Art Nouveau", "L762", "书目给出题名。", "entity_identity_only", q(762, "Sources of Art Nouveau", "Nouveau")],
    ["publication_year", "1976", "L762", "书目给出年份。", "bibliographic_fact", q(762, "1976", "1976")],
    ["publication_place", "New York", "L762", "书目给出出版地。", "bibliographic_fact", q(762, "New York:", "New York")],
    ["publisher", "Da Capo", "L762", "书目给出出版方。", "bibliographic_fact", q(762, "Da Capo, 1976", "Da Capo")],
    ["chicago_citation", "Tschudi-Madsen, Stephen. Sources of Art Nouveau. New York: Da Capo, 1976.", "L762", "书目条目照录。", "bibliographic_fact", q(762, "Tschudi-Madsen, Stephen. Sources of Art Nouveau.", "1976.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L762", "编辑处置说明。", "bibliographic_fact", "Tschudi-Madsen, Stephen."],
  ]),
  bib("la-belle-epoque-belgian-posters", "《美好年代：比利时海报、水彩与图画》", "La Belle Epoque: Belgian Posters, Watercolors and Drawings from the L. Wittamer de Camps Collection", 766, [
    ["title_original", "La Belle Epoque: Belgian Posters, Watercolors and Drawings from the L. Wittamer de Camps Collection", "L766", "书目给出题名。", "entity_identity_only", q(766, "La Belle Epoque:", "Collection")],
    ["publication_year", "1970", "L766", "书目给出年份。", "bibliographic_fact", q(766, "1970", "1970")],
    ["publication_place", "New York", "L766", "书目给出出版地。", "bibliographic_fact", q(766, "New York:", "New York")],
    ["publisher", "Grossman Publishers", "L766", "书目给出出版方。", "bibliographic_fact", q(766, "Grossman Publishers, 1970", "Grossman Publishers")],
    ["contents", "Introduction and Catalogue by Yolande Oostens-Wittamer", "L766", "书目给出导言与目录作者。", "bibliographic_fact", q(766, "Introduction and Catalogue by Yolande Oostens-Wittamer", "Oostens-Wittamer")],
    ["chicago_citation", "La Belle Epoque: Belgian Posters, Watercolors and Drawings from the L. Wittamer de Camps Collection. Introduction and Catalogue by Yolande Oostens-Wittamer. New York: Grossman Publishers, 1970.", "L766", "书目条目照录。", "bibliographic_fact", q(766, "La Belle Epoque:", "1970.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L766", "编辑处置说明。", "bibliographic_fact", "La Belle Epoque:"],
  ]),
  bib("art-nouveau-and-the-social-vision-of-modern-living", "《新艺术与现代生活的社会视角：欧洲背景下的比利时艺术家》", "Art Nouveau and the Social Vision of Modern Living: Belgian Artists in a European Context", 768, [
    ["title_original", "Art Nouveau and the Social Vision of Modern Living: Belgian Artists in a European Context", "L768", "书目给出题名。", "entity_identity_only", q(768, "Art Nouveau and the Social Vision of Modern Living", "Context")],
    ["publication_year", "2001", "L768", "书目给出年份。", "bibliographic_fact", q(768, "2001", "2001")],
    ["publication_place", "New York and Cambridge", "L768", "书目给出出版地。", "bibliographic_fact", q(768, "New York and Cambridge:", "Cambridge")],
    ["publisher", "Cambridge University Press", "L768", "书目给出出版方。", "bibliographic_fact", q(768, "Cambridge University Press, 2001", "Cambridge University Press")],
    ["chicago_citation", "Ogata, Amy F. Art Nouveau and the Social Vision of Modern Living: Belgian Artists in a European Context. New York and Cambridge: Cambridge University Press, 2001.", "L768", "书目条目照录。", "bibliographic_fact", q(768, "Ogata, Amy F. Art Nouveau", "2001.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L768", "编辑处置说明。", "bibliographic_fact", "Ogata, Amy F."],
  ]),
  bib("paris-1900-architecture-and-design", "《巴黎 1900：建筑与设计》", "Paris 1900: Architecture and Design", 772, [
    ["title_original", "Paris 1900: Architecture and Design", "L772", "书目给出题名。", "entity_identity_only", q(772, "Paris 1900: Architecture and Design", "Design")],
    ["publication_year", "1978", "L772", "书目给出年份。", "bibliographic_fact", q(772, "1978", "1978")],
    ["publication_place", "New York", "L772", "书目给出出版地。", "bibliographic_fact", q(772, "New York:", "New York")],
    ["publisher", "Rizzoli", "L772", "书目给出出版方。", "bibliographic_fact", q(772, "Rizzoli, 1978", "Rizzoli")],
    ["chicago_citation", "Borsi, Franco and E. Godoli. Paris 1900: Architecture and Design. New York: Rizzoli, 1978.", "L772", "书目条目照录。", "bibliographic_fact", q(772, "Borsi, Franco and E. Godoli.", "1978.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L772", "编辑处置说明。", "bibliographic_fact", "Borsi, Franco"],
  ]),
  bib("george-auriol-fields", "《乔治·奥理奥勒》", "George Auriol", 774, [
    ["title_original", "George Auriol", "L774", "书目给出题名。", "entity_identity_only", q(774, "George Auriol", "Auriol")],
    ["publication_year", "1985", "L774", "书目给出年份。", "bibliographic_fact", q(774, "1985", "1985")],
    ["publication_place", "Layton, Utah", "L774", "书目给出出版地。", "bibliographic_fact", q(774, "Layton, Utah:", "Utah")],
    ["publisher", "Gibbs M. Smith", "L774", "书目给出出版方。", "bibliographic_fact", q(774, "Gibbs M. Smith, 1985", "Gibbs M. Smith")],
    ["contents", "Catalogue Raisonné by Marie Leroy-Crevecoeur", "L776", "书目下行续给出目录编者。", "bibliographic_fact", q(776, "Marie Leroy-Crevecoeur", "Crevecoeur")],
    ["chicago_citation", "Fields, Armond. George Auriol. Layton, Utah: Gibbs M. Smith, 1985. Catalogue Raisonné by", "L774", "书目条目照录（跨行处不拼）。", "bibliographic_fact", q(774, "Fields, Armond. George Auriol.", "by")],
    ["bibliographic_boundary", "L774／L776 跨行切裂，照录不代拼", "L774", "编辑处置说明。", "bibliographic_fact", "Catalogue Raisonné by"],
  ], {
    zh: "书目条目跨 L774／L776 切裂：[S1，L774、L776]",
    gaps: "L774 行末『Catalogue Raisonné by』与 L776『Marie Leroy-Crevecoeur.』跨行切裂，照录不代拼。",
  }),
  bib("emile-galle-garner", "《艾米利·葛莱》", "Emile Galle", 780, [
    ["title_original", "Emile Galle", "L780", "书目给出题名。", "entity_identity_only", q(780, "Emile Galle", "Galle")],
    ["publication_year", "1979", "L780", "书目给出年份。", "bibliographic_fact", q(780, "1979", "1979")],
    ["publication_place", "New York", "L780", "书目给出出版地。", "bibliographic_fact", q(780, "New York:", "New York")],
    ["publisher", "Rizzoli", "L780", "书目给出出版方。", "bibliographic_fact", q(780, "Rizzoli, 1979", "Rizzoli")],
    ["chicago_citation", "Garner, Philippe. Emile Galle. New York: Rizzoli, 1979.", "L780", "书目条目照录。", "bibliographic_fact", q(780, "Garner, Philippe. Emile Galle.", "1979.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L780", "编辑处置说明。", "bibliographic_fact", "Garner, Philippe."],
  ]),
  bib("hector-guimard-graham", "《赫克多·吉玛德》", "Hector Guimard", 786, [
    ["title_original", "Hector Guimard", "L786", "书目给出题名。", "entity_identity_only", q(786, "Hector Guimard", "Guimard")],
    ["publication_year", "1970", "L786", "书目给出年份。", "bibliographic_fact", q(786, "1970", "1970")],
    ["publication_place", "New York", "L786", "书目给出出版地。", "bibliographic_fact", q(786, "New York:", "New York")],
    ["publisher", "Museum of Modern Art", "L786", "书目给出出版方。", "bibliographic_fact", q(786, "Museum of Modern Art, 1970", "Museum of Modern Art")],
    ["chicago_citation", "Graham, F. Lanier. Hector Guimard. New York: Museum of Modern Art, 1970.", "L786", "书目条目照录。", "bibliographic_fact", q(786, "Graham, F. Lanier. Hector Guimard.", "1970.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L786", "编辑处置说明。", "bibliographic_fact", "Graham, F. Lanier."],
  ]),
  bib("graphic-work-of-alphonse-mucha", "《阿方斯·穆夏的平面作品》", "The Graphic Work of Alphonse Mucha", 792, [
    ["title_original", "The Graphic Work of Alphonse Mucha", "L792", "书目给出题名。", "entity_identity_only", q(792, "The Graphic Work of Alphonse Mucha", "Mucha")],
    ["publication_year", "1973", "L792", "书目给出年份。", "bibliographic_fact", q(792, "1973", "1973")],
    ["publication_place", "New York", "L792", "书目给出出版地。", "bibliographic_fact", q(792, "New York:", "New York")],
    ["publisher", "St. Martin's Press", "L792", "书目给出出版方。", "bibliographic_fact", q(792, "St. Martin's Press, 1973", "St. Martin's Press")],
    ["chicago_citation", "Mucha, Jiri, ed. The Graphic Work of Alphonse Mucha. New York: St. Martin's Press, 1973.", "L792", "书目条目照录。", "bibliographic_fact", q(792, "Mucha, Jiri, ed. The Graphic Work of Alphonse Mucha.", "1973.")],
    ["bibliographic_boundary", "源文标 ed.（编者），未给页数与 ISBN", "L792", "编辑处置说明。", "bibliographic_fact", "Mucha, Jiri, ed."],
  ]),
  bib("art-nouveau-in-fin-de-siecle-france", "《19 世纪末的法国新艺术：政治、心理和风格》", "Art Nouveau in Fin-de-Siècle France: Politics, Psychology and Style", 798, [
    ["title_original", "Art Nouveau in Fin-de-Siècle France: Politics, Psychology and Style", "L798", "书目给出题名。", "entity_identity_only", q(798, "Art Nouveau in Fin-de-Siècle France", "Style")],
    ["publication_year", "1989", "L798", "书目给出年份。", "bibliographic_fact", q(798, "1989", "1989")],
    ["publication_place", "Berkeley, Los Angeles, and London", "L798", "书目给出出版地。", "bibliographic_fact", q(798, "Berkeley, Los Angeles, and London:", "London")],
    ["publisher", "University of California Press", "L798", "书目给出出版方。", "bibliographic_fact", q(798, "University of California Press, 1989", "University of California Press")],
    ["chicago_citation", "Silverman, Debora L. Art Nouveau in Fin-de-Siècle France: Politics, Psychology and Style. Berkeley, Los Angeles, and London: University of California Press, 1989.", "L798", "书目条目照录。", "bibliographic_fact", q(798, "Silverman, Debora L. Art Nouveau", "1989.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L798", "编辑处置说明。", "bibliographic_fact", "Silverman, Debora L."],
  ]),
  bib("art-nouveau-bing", "《新艺术的宾：巴黎风格 1900》", "Art Nouveau Bing: Paris Style 1900", 804, [
    ["title_original", "Art Nouveau Bing: Paris Style 1900", "L804", "书目给出题名。", "entity_identity_only", q(804, "Art Nouveau Bing: Paris Style 1900", "1900")],
    ["publication_year", "1986", "L804", "书目给出年份。", "bibliographic_fact", q(804, "1986", "1986")],
    ["publication_place", "New York", "L804", "书目给出出版地。", "bibliographic_fact", q(804, "New York:", "New York")],
    ["publisher", "Harry N. Abrams", "L804", "书目给出出版方。", "bibliographic_fact", q(804, "Harry N. Abrams, 1986", "Harry N. Abrams")],
    ["chicago_citation", "Weisberg, Gabriel P. Art Nouveau Bing: Paris Style 1900. New York: Harry N. Abrams, 1986.", "L804", "书目条目照录。", "bibliographic_fact", q(804, "Weisberg, Gabriel P. Art Nouveau Bing", "1986.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L804", "编辑处置说明。", "bibliographic_fact", "Weisberg, Gabriel P."],
  ]),
];

if (!crossCheck(cards.map((c) => c.slug), "ch12-batch-w.json")) process.exit(1);
write("ch12-w", "ch12-batch-w.json", cards);
