// 第 12 章规格 Y 批：参考文献·奥匈后段/俄/斯堪的纳维亚/西班牙/土耳其/美国（L859–L936）。
// 引文逐字校验由 _author_ch12_lib.mjs 在落盘前完成；本文件只负责内容。
// 源文异常（照录，不代补、不统一）：
//   L859「The Sacred Spring: e Arts in Vienna 1898—1918」缺 The，照录。
//   L865/L866「Geschichte Meines」+「Lebens.」跨行切裂。
//   L878/L879「Art in Vienna 1898—1918.」+「London: Phaidon, 1975.」跨行切裂。
//   L891/L892「Vienne, 1880—1938: L'Apocalypse Joyeuse.」+「Paris: Centre Pompidou, 1986.」跨行切裂。
//   L918 同一行含两条书目（The Amazing Bugattis / Stile Floreale），各自按行内引文建卡。
//   L924「Barcelona 1914—1914」照录；L936 仅题名无出版项，照录不代补。
//   L898《装饰字体指导》已在 N 批建卡，本批不重建。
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
  bib("sacred-spring-vienna", "《神圣的春天：1898—1918 年维也纳艺术》", "The Sacred Spring: The Arts in Vienna, 1898—1918", 859, [
    ["title_original", "The Sacred Spring: e Arts in Vienna 1898—1918", "L859", "书目给出题名（源文缺 The，照录）。", "entity_identity_only", q(859, "The Sacred Spring: e Arts in Vienna", "1918")],
    ["publication_year", "1974", "L859", "书目给出年份。", "bibliographic_fact", q(859, "1974", "1974")],
    ["publication_place", "London", "L859", "书目给出出版地。", "bibliographic_fact", q(859, "London:", "London")],
    ["publisher", "Studio Vista", "L859", "书目给出出版方。", "bibliographic_fact", q(859, "Studio Vista, 1974", "Studio Vista")],
    ["chicago_citation", "Powell, Nicolas. The Sacred Spring: e Arts in Vienna 1898—1918. London: Studio Vista, 1974.", "L859", "书目条目照录。", "bibliographic_fact", q(859, "Powell, Nicolas. The Sacred Spring:", "1974.")],
    ["bibliographic_boundary", "源文『e Arts』缺 The，照录不代补", "L859", "编辑处置说明。", "bibliographic_fact", "e Arts in Vienna"],
  ]),
  bib("fin-de-siecle-vienna", "《世纪末的维也纳：政治与文化》", "Fin-de-Siècle Vienna: Politics and Culture", 861, [
    ["title_original", "Fin-de-Siècle Vienna: Politics and Culture", "L861", "书目给出题名。", "entity_identity_only", q(861, "Fin-de-Siècle Vienna", "Culture")],
    ["publication_year", "1961", "L861", "书目给出年份。", "bibliographic_fact", q(861, "1961", "1961")],
    ["publication_place", "New York", "L861", "书目给出出版地。", "bibliographic_fact", q(861, "New York:", "New York")],
    ["publisher", "Vintage Books", "L861", "书目给出出版方。", "bibliographic_fact", q(861, "Vintage Books, 1961", "Vintage Books")],
    ["chicago_citation", "Schorske, Carl E. Fin-de-Siècle Vienna: Politics and Culture. New York: Vintage Books, 1961.", "L861", "书目条目照录。", "bibliographic_fact", q(861, "Schorske, Carl E. Fin-de-Siècle Vienna", "1961.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L861", "编辑处置说明。", "bibliographic_fact", "Schorske, Carl E."],
  ]),
  bib("geschichte-meines-lebens", "《我的生活史》", "Geschichte Meines Lebens", 865, [
    ["title_original", "Geschichte Meines", "L865", "书目给出题名前半。", "entity_identity_only", q(865, "Geschichte Meines", "Meines")],
    ["contents", "Lebens.", "L866", "书目下行续给出题名后半。", "bibliographic_fact", q(866, "Lebens.", "Lebens.")],
    ["publication_year", "1972", "L866", "书目给出年份。", "bibliographic_fact", q(866, "1972", "1972")],
    ["publication_place", "Munich", "L866", "书目给出出版地。", "bibliographic_fact", q(866, "Munich:", "Munich")],
    ["publisher", "R. Piper Verlag", "L866", "书目给出出版方。", "bibliographic_fact", q(866, "R. Piper Verlag, 1972", "R. Piper Verlag")],
    ["chicago_citation", "Lebens. Munich: R. Piper Verlag, 1972.", "L866", "书目下行照录（前半见 L865）。", "bibliographic_fact", q(866, "Lebens. Munich:", "1972.")],
    ["bibliographic_boundary", "L865／L866 跨行切裂，照录不代拼", "L865", "编辑处置说明。", "bibliographic_fact", "Geschichte Meines"],
  ], {
    zh: "书目条目跨 L865／L866 切裂：[S1，L865、L866]",
    gaps: "L865『Geschichte Meines』与 L866『Lebens.』跨行切裂，照录不代拼。",
  }),
  bib("vienna-1900", "《1900 年的维也纳：艺术、建筑与设计》", "Vienna 1900: Art, Architecture & Design", 872, [
    ["title_original", "Vienna 1900: Art, Architecture & Design", "L872", "书目给出题名。", "entity_identity_only", q(872, "Vienna 1900: Art, Architecture & Design", "Design")],
    ["publication_year", "1986", "L872", "书目给出年份。", "bibliographic_fact", q(872, "1986", "1986")],
    ["publication_place", "New York", "L872", "书目给出出版地。", "bibliographic_fact", q(872, "New York:", "New York")],
    ["publisher", "Museum of Modern Art", "L872", "书目给出出版方。", "bibliographic_fact", q(872, "Museum of Modern Art, 1986", "Museum of Modern Art")],
    ["chicago_citation", "Varnedoe, Kirk. Vienna 1900: Art, Architecture & Design. New York: Museum of Modern Art, 1986.", "L872", "书目条目照录。", "bibliographic_fact", q(872, "Varnedoe, Kirk. Vienna 1900", "1986.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L872", "编辑处置说明。", "bibliographic_fact", "Varnedoe, Kirk."],
  ]),
  bib("art-in-vienna-1898-1918", "《维也纳艺术 1898—1918》", "Art in Vienna 1898—1918", 878, [
    ["title_original", "Art in Vienna 1898—1918.", "L878", "书目给出题名（含句点）。", "entity_identity_only", q(878, "Art in Vienna 1898—1918.", "1918.")],
    ["publication_year", "1975", "L879", "书目给出年份。", "bibliographic_fact", q(879, "1975", "1975")],
    ["publication_place", "London", "L879", "书目给出出版地。", "bibliographic_fact", q(879, "London:", "London")],
    ["publisher", "Phaidon", "L879", "书目给出出版方。", "bibliographic_fact", q(879, "Phaidon, 1975", "Phaidon")],
    ["chicago_citation", "London: Phaidon, 1975.", "L879", "书目下行照录。", "bibliographic_fact", q(879, "London: Phaidon, 1975.", "1975.")],
    ["bibliographic_boundary", "L878／L879 跨行切裂，照录不代拼", "L878", "编辑处置说明。", "bibliographic_fact", "Art in Vienna 1898—1918."],
  ], {
    zh: "书目条目跨 L878／L879 切裂：[S1，L878、L879]",
    gaps: "L878 题名独立成行，L879 续出版地/出版方/年；照录不代拼。",
  }),
  bib("vienna-moderne-1898-1918", "《维也纳现代风格——1898—1918》", "Vienna Moderne: 1898—1918", 885, [
    ["title_original", "Vienna Moderne: 1898—1918", "L885", "书目给出题名。", "entity_identity_only", q(885, "Vienna Moderne: 1898—1918", "1918")],
    ["publication_type", "展览目录（Exh. Cat.）", "L885", "书目标注 Exh. Cat.。", "bibliographic_fact", q(885, "Exh. Cat.", "Exh. Cat.")],
    ["publication_year", "1979", "L885", "书目给出年份。", "bibliographic_fact", q(885, "1979", "1979")],
    ["publication_place", "New York", "L885", "书目给出出版地。", "bibliographic_fact", q(885, "New York:", "New York")],
    ["publisher", "Cooper-Hewitt", "L885", "书目给出出版方。", "bibliographic_fact", q(885, "Cooper-Hewitt, 1979", "Cooper-Hewitt")],
    ["chicago_citation", "Vienna Moderne: 1898—1918. Exh. Cat. New York: Cooper-Hewitt, 1979.", "L885", "书目条目照录。", "bibliographic_fact", q(885, "Vienna Moderne:", "1979.")],
    ["bibliographic_boundary", "源文未给作者与页数", "L885", "编辑处置说明。", "bibliographic_fact", "Vienna Moderne:"],
  ]),
  bib("vienne-1880-1938", "《维也纳，1880—1938：茹瓦约斯启示录》", "Vienne, 1880—1938: L'Apocalypse Joyeuse", 891, [
    ["title_original", "Vienne, 1880—1938: L'Apocalypse Joyeuse.", "L891", "书目给出题名（含句点）。", "entity_identity_only", q(891, "Vienne, 1880—1938:", "Joyeuse.")],
    ["publication_year", "1986", "L892", "书目给出年份。", "bibliographic_fact", q(892, "1986", "1986")],
    ["publication_place", "Paris", "L892", "书目给出出版地。", "bibliographic_fact", q(892, "Paris:", "Paris")],
    ["publisher", "Centre Pompidou", "L892", "书目给出出版方。", "bibliographic_fact", q(892, "Centre Pompidou, 1986", "Centre Pompidou")],
    ["chicago_citation", "Paris: Centre Pompidou, 1986.", "L892", "书目下行照录。", "bibliographic_fact", q(892, "Paris: Centre Pompidou, 1986.", "1986.")],
    ["bibliographic_boundary", "L891／L892 跨行切裂，照录不代拼", "L891", "编辑处置说明。", "bibliographic_fact", "Vienne, 1880—1938:"],
  ], {
    zh: "书目条目跨 L891／L892 切裂：[S1，L891、L892]",
    gaps: "L891 题名独立成行，L892 续出版地/出版方/年；照录不代拼。",
  }),
  bib("vienna-1890-1920", "《维也纳，1890—1920》", "Vienna 1890—1920", 904, [
    ["title_original", "Vienna 1890—1920", "L904", "书目给出题名。", "entity_identity_only", q(904, "Vienna 1890—1920", "1920")],
    ["publication_year", "1984", "L904", "书目给出年份。", "bibliographic_fact", q(904, "1984", "1984")],
    ["publication_place", "New York", "L904", "书目给出出版地。", "bibliographic_fact", q(904, "New York:", "New York")],
    ["publisher", "Tabard Press", "L904", "书目给出出版方。", "bibliographic_fact", q(904, "Tabard Press, 1984", "Tabard Press")],
    ["chicago_citation", "Waissenberger, Robert, ed. Vienna 1890—1920. New York: Tabard Press, 1984.", "L904", "书目条目照录。", "bibliographic_fact", q(904, "Waissenberger, Robert, ed. Vienna 1890—1920.", "1984.")],
    ["bibliographic_boundary", "源文标 ed.（编者），未给页数与 ISBN", "L904", "编辑处置说明。", "bibliographic_fact", "Waissenberger, Robert, ed."],
  ]),
  bib("russian-design-and-the-fine-arts", "《俄罗斯设计与美术，1750—1917》", "Russian Design and the Fine Arts, 1750—1917", 910, [
    ["title_original", "Russian Design and the Fine Arts, 1750—1917", "L910", "书目给出题名。", "entity_identity_only", q(910, "Russian Design and the Fine Arts", "1917")],
    ["publication_year", "1991", "L910", "书目给出年份。", "bibliographic_fact", q(910, "1991", "1991")],
    ["publication_place", "New York", "L910", "书目给出出版地。", "bibliographic_fact", q(910, "New York:", "New York")],
    ["publisher", "Harry N. Abrams", "L910", "书目给出出版方。", "bibliographic_fact", q(910, "Harry N. Abrams, 1991", "Harry N. Abrams")],
    ["chicago_citation", "Kirichenko, Evgenia and Mikhail Anikst. Russian Design and the Fine Arts, 1750—1917. New York: Harry N. Abrams, 1991.", "L910", "书目条目照录。", "bibliographic_fact", q(910, "Kirichenko, Evgenia and Mikhail Anikst.", "1991.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L910", "编辑处置说明。", "bibliographic_fact", "Kirichenko, Evgenia"],
  ]),
  bib("arts-and-crafts-in-late-imperial-russia", "《俄罗斯帝国晚期的艺术与手工艺：1870—1917 年间工业艺术产业的复苏》", "Arts and Crafts in Late Imperial Russia: Reviving the Kustar Art Industries, 1870—1917", 912, [
    ["title_original", "Arts and Crafts in Late Imperial Russia: Reviving the Kustar Art Industries, 1870—1917", "L912", "书目给出题名。", "entity_identity_only", q(912, "Arts and Crafts in Late Imperial Russia", "1917")],
    ["publication_year", "1996", "L912", "书目给出年份。", "bibliographic_fact", q(912, "1996", "1996")],
    ["publication_place", "New York and Cambridge", "L912", "书目给出出版地。", "bibliographic_fact", q(912, "New York and Cambridge:", "Cambridge")],
    ["publisher", "Cambridge University Press", "L912", "书目给出出版方。", "bibliographic_fact", q(912, "Cambridge University Press, 1996", "Cambridge University Press")],
    ["chicago_citation", "Salmond, Wendy R. Arts and Crafts in Late Imperial Russia: Reviving the Kustar Art Industries, 1870—1917. New York and Cambridge: Cambridge University Press, 1996.", "L912", "书目条目照录。", "bibliographic_fact", q(912, "Salmond, Wendy R. Arts and Crafts", "1996.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L912", "编辑处置说明。", "bibliographic_fact", "Salmond, Wendy R."],
  ]),
  bib("golden-age-of-finnish-art", "《芬兰艺术的黄金年代：新艺术与民族精神》", "The Golden Age of Finnish Art: Art Nouveau and the National Spirit", 916, [
    ["title_original", "The Golden Age of Finnish Art: Art Nouveau and the National Spirit", "L916", "书目给出题名。", "entity_identity_only", q(916, "The Golden Age of Finnish Art", "Spirit")],
    ["publication_year", "1985", "L916", "书目给出年份。", "bibliographic_fact", q(916, "1985", "1985")],
    ["publication_place", "Helsinki", "L916", "书目给出出版地。", "bibliographic_fact", q(916, "Helsinki:", "Helsinki")],
    ["publisher", "Otava Publishing Company", "L916", "书目给出出版方。", "bibliographic_fact", q(916, "Otava Publishing Company, 1985", "Otava Publishing Company")],
    ["chicago_citation", "Boulton Smith, J. The Golden Age of Finnish Art: Art Nouveau and the National Spirit. Helsinki: Otava Publishing Company, 1985.", "L916", "书目条目照录。", "bibliographic_fact", q(916, "Boulton Smith, J. The Golden Age", "1985.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L916", "编辑处置说明。", "bibliographic_fact", "Boulton Smith, J."],
  ]),
  bib("the-amazing-bugattis", "《惊人的布加迪》", "The Amazing Bugattis", 918, [
    ["title_original", "The Amazing Bugattis", "L918", "书目给出题名。", "entity_identity_only", q(918, "The Amazing Bugattis", "Bugattis")],
    ["publication_year", "1979", "L918", "书目给出年份。", "bibliographic_fact", q(918, "1979", "1979")],
    ["publication_place", "Woodbury, NY", "L918", "书目给出出版地。", "bibliographic_fact", q(918, "Woodbury, NY:", "NY")],
    ["publisher", "Barron's", "L918", "书目给出出版方。", "bibliographic_fact", q(918, "Barron's, 1979", "Barron's")],
    ["chicago_citation", "The Amazing Bugattis. Woodbury, NY: Barron's, 1979.", "L918", "书目条目照录。", "bibliographic_fact", q(918, "The Amazing Bugattis.", "1979.")],
    ["bibliographic_boundary", "源文未给作者；同 L918 另有 Weisberg 条目，分卡", "L918", "编辑处置说明。", "bibliographic_fact", "The Amazing Bugattis."],
  ], { gaps: "源文未给作者、页数与 ISBN；同 L918 另有 Weisberg 条目，照录分卡。" }),
  bib("stile-floreale-the-cult-of-nature-in-italian-design", "《花样：意大利设计中的自然崇拜》", "Stile Floreale: The Cult of Nature in Italian Design", 918, [
    ["title_original", "Stile Floreale: The Cult of Nature in Italian Design", "L918", "书目给出题名。", "entity_identity_only", q(918, "Stile Floreale: The Cult of Nature in Italian Design", "Design")],
    ["publication_year", "1988", "L918", "书目给出年份。", "bibliographic_fact", q(918, "1988", "1988")],
    ["publication_place", "Miami", "L918", "书目给出出版地。", "bibliographic_fact", q(918, "Miami:", "Miami")],
    ["publisher", "The Wolfsonian Foundation", "L918", "书目给出出版方。", "bibliographic_fact", q(918, "The Wolfsonian Foundation, 1988", "The Wolfsonian Foundation")],
    ["chicago_citation", "Weisberg, Gabriel P. Stile Floreale: The Cult of Nature in Italian Design. Miami: The Wolfsonian Foundation, 1988.", "L918", "书目条目照录。", "bibliographic_fact", q(918, "Weisberg, Gabriel P. Stile Floreale", "1988.")],
    ["bibliographic_boundary", "本卡为书目专著；与正文术语卡 `stile-floreale` 分卡", "L918", "编辑处置说明。", "bibliographic_fact", "Stile Floreale: The Cult of Nature in Italian Design."],
  ], { gaps: "源文未给页数与 ISBN；与正文术语卡 `stile-floreale` 分卡，不合并。" }),
  bib("modernismo-the-catalan-renaissance-of-the-arts", "《现代主义：加泰罗尼亚的艺术文艺复兴》", "Modernismo: The Catalan Renaissance of the Arts", 922, [
    ["title_original", "Modernismo: The Catalan Renaissance of the Arts", "L922", "书目给出题名。", "entity_identity_only", q(922, "Modernismo: The Catalan Renaissance of the Arts", "Arts")],
    ["publication_year", "1976", "L922", "书目给出年份。", "bibliographic_fact", q(922, "1976", "1976")],
    ["publication_place", "New York and London", "L922", "书目给出出版地。", "bibliographic_fact", q(922, "New York and London:", "London")],
    ["publisher", "Garland Publishing", "L922", "书目给出出版方。", "bibliographic_fact", q(922, "Garland Publishing, 1976", "Garland Publishing")],
    ["chicago_citation", "Cervera, Joseph Phillip. Modernismo: The Catalan Renaissance of the Arts. New York and London: Garland Publishing, 1976.", "L922", "书目条目照录。", "bibliographic_fact", q(922, "Cervera, Joseph Phillip. Modernismo", "1976.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L922", "编辑处置说明。", "bibliographic_fact", "Cervera, Joseph Phillip."],
  ]),
  bib("from-industry-to-art", "《从工业到艺术：通过奢侈品与精美工艺塑造设计市场（巴塞罗那 1914—1914）》", "From Industry to Art: Shaping a Design Market through Luxury and Fine Crafts (Barcelona 1914—1914)", 924, [
    ["title_original", "From Industry to Art: Shaping a Design Market through Luxury and Fine Crafts (Barcelona 1914—1914)", "L924", "书目给出题名。", "entity_identity_only", q(924, "From Industry to Art", "1914)")],
    ["publication_year", "2013", "L924", "书目给出年份。", "bibliographic_fact", q(924, "2013", "2013")],
    ["publication_place", "Barcelona", "L924", "书目给出出版地。", "bibliographic_fact", q(924, "Barcelona:", "Barcelona")],
    ["publisher", "Gustavo Gili", "L924", "书目给出出版方。", "bibliographic_fact", q(924, "Gustavo Gili, 2013", "Gustavo Gili")],
    ["chicago_citation", "From Industry to Art: Shaping a Design Market through Luxury and Fine Crafts (Barcelona 1914—1914). Barcelona: Gustavo Gili, 2013.", "L924", "书目条目照录。", "bibliographic_fact", q(924, "From Industry to Art:", "2013.")],
    ["bibliographic_boundary", "源文括注『Barcelona 1914—1914』照录，不代改为 1900—1914", "L924", "编辑处置说明。", "bibliographic_fact", "Barcelona 1914—1914"],
  ]),
  bib("istanbul-1900", "《伊斯坦布尔 1900：新艺术建筑与室内设计》", "Istanbul 1900; Art Nouveau Architecture and Interiors", 928, [
    ["title_original", "Istanbul 1900; Art Nouveau Architecture and Interiors", "L928", "书目给出题名（分号照录）。", "entity_identity_only", q(928, "Istanbul 1900; Art Nouveau Architecture and Interiors", "Interiors")],
    ["publication_year", "1996", "L928", "书目给出年份。", "bibliographic_fact", q(928, "1996", "1996")],
    ["publication_place", "New York", "L928", "书目给出出版地。", "bibliographic_fact", q(928, "New York:", "New York")],
    ["publisher", "Rizzoli", "L928", "书目给出出版方。", "bibliographic_fact", q(928, "Rizzoli, 1996", "Rizzoli")],
    ["chicago_citation", "Barilli, Diana and Ezio Godoli. Istanbul 1900; Art Nouveau Architecture and Interiors. New York: Rizzoli, 1996.", "L928", "书目条目照录。", "bibliographic_fact", q(928, "Barilli, Diana and Ezio Godoli.", "1996.")],
    ["bibliographic_boundary", "源文题名用分号（文献综述作逗号），照录不统一", "L928", "编辑处置说明。", "bibliographic_fact", "Istanbul 1900;"],
  ]),
  bib("artistic-america-tiffany-glass-and-art-nouveau", "《艺术化的美国、蒂芙尼玻璃与新艺术》", "Artistic America, Tiffany Glass, and Art Nouveau", 932, [
    ["title_original", "Artistic America, Tiffany Glass, and Art Nouveau", "L932", "书目给出题名。", "entity_identity_only", q(932, "Artistic America, Tiffany Glass, and Art Nouveau", "Nouveau")],
    ["publication_year", "1980", "L932", "书目给出年份。", "bibliographic_fact", q(932, "1980", "1980")],
    ["publication_place", "Cambridge, MA, and London", "L932", "书目给出出版地。", "bibliographic_fact", q(932, "Cambridge, MA, and London:", "London")],
    ["publisher", "MIT Press", "L932", "书目给出出版方。", "bibliographic_fact", q(932, "MIT Press, 1980", "MIT Press")],
    ["contents", "Introduction by Robert Koch", "L932", "书目给出导言者。", "bibliographic_fact", q(932, "Introduction by Robert Koch", "Koch")],
    ["chicago_citation", "Bing, Samuel. Artistic America, Tiffany Glass, and Art Nouveau. Introduction by Robert Koch. Cambridge, MA, and London: MIT Press, 1980.", "L932", "书目条目照录。", "bibliographic_fact", q(932, "Bing, Samuel. Artistic America", "1980.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L932", "编辑处置说明。", "bibliographic_fact", "Bing, Samuel."],
  ]),
  bib("masterworks-of-louis-comfort-tiffany", "《路易斯·康福特·蒂芙尼的杰作》", "Masterworks of Louis Comfort Tiffany", 934, [
    ["title_original", "Masterworks of Louis Comfort Tiffany", "L934", "书目给出题名。", "entity_identity_only", q(934, "Masterworks of Louis Comfort Tiffany", "Tiffany")],
    ["publication_year", "1989", "L934", "书目给出年份。", "bibliographic_fact", q(934, "1989", "1989")],
    ["publication_place", "New York", "L934", "书目给出出版地。", "bibliographic_fact", q(934, "New York:", "New York")],
    ["publisher", "Harry N. Abrams", "L934", "书目给出出版方。", "bibliographic_fact", q(934, "Harry N. Abrams, 1989", "Harry N. Abrams")],
    ["chicago_citation", "Duncan, Alastair, Martin Eidelberg, and Neil Harris. Masterworks of Louis Comfort Tiffany. New York: Harry N. Abrams, 1989.", "L934", "书目条目照录。", "bibliographic_fact", q(934, "Duncan, Alastair, Martin Eidelberg, and Neil Harris.", "1989.")],
    ["bibliographic_boundary", "源文未给页数与 ISBN", "L934", "编辑处置说明。", "bibliographic_fact", "Duncan, Alastair"],
  ]),
  bib("louis-c-tiffany-rebel-in-glass", "《路易斯·C·蒂芙尼：玻璃的反叛者》", "Louis C. Tiffany, Rebel in Glass", 936, [
    ["title_original", "Louis C. Tiffany, Rebel in Glass.", "L936", "书目给出题名（含句点）。", "entity_identity_only", q(936, "Louis C. Tiffany, Rebel in Glass.", "Glass.")],
    ["chicago_citation", "Koch, Robert. Louis C. Tiffany, Rebel in Glass.", "L936", "书目条目照录。", "bibliographic_fact", q(936, "Koch, Robert. Louis C. Tiffany", "Glass.")],
    ["bibliographic_boundary", "源文无出版地、出版方与年份，照录不代补", "L936", "编辑处置说明。", "bibliographic_fact", "Koch, Robert."],
  ], {
    zh: "书目仅给题名：[S1，L936]",
    gaps: "源文该条无出版地、出版方与年份，照录不代补。",
  }),
];

if (!crossCheck(cards.map((c) => c.slug), "ch12-batch-y.json")) process.exit(1);
write("ch12-y", "ch12-batch-y.json", cards);
