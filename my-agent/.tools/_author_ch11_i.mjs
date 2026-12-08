// 第 11 章规格 I 批：参考文献史料层（L418–L544）——文献综述所引著作与书目条目。
// 引文逐字校验由 _author_ch11_lib.mjs 在落盘前完成；本文件只负责内容。
// 史料层纪律（同 ch12 W–Z 批）：publication 卡；作者人名进 chicago_citation 与描述，
// 不写 CC-01 受监视字段 author / collections；不建边。
// 源文异常（照录，不代补）：
//   L450 Greenhalgh 条目行末「Great Exhibitions and 」切裂，L456 续「World's Fairs, 1851—1939.」；
//   L526 Davis 章节条目行末「Oxford and Cambridge, MA: 」切裂，L528 续「Basil Blackwell, 1991.」；
//   L534/L536 论文条目用中文弯引号“”，照录；
//   L522 Yagou 条目以「Copyright Artemis Yagou 2011.」代出版项，照录；
//   L544 网络资料条目行尾有空格；「玛利亚·托马斯（Maria Tomas）」（L424）与书目「Nicholas, Maria A.」（L540）
//   同著作异姓并存（正文 L414 又作「玛利亚·尼古拉斯」），三写照录不取舍（见 maria-nicholas 卡）。
//   文献综述段 L422／L424 长段的转述信息分别并入对应著作卡的 historical_context，不为综述段单独建卡。
import { write, crossCheck, line } from "./_author_ch11_lib.mjs";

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
    cit: `《世界设计史》第11章，L${n}`,
    loc: "第11章，`## 著作`（参考文献）",
    sum: extra.sum ?? `${title}：第 11 章参考文献条目。`,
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
  bib("emergence-of-industrial-societies-cipolla", "《工业社会的涌现：第二部分》", "The Emergence of Industrial Societies: Part 2", 432, [
    ["title_original", "The Emergence of Industrial Societies: Part 2 (The Fontana Economic History of Europe, Vol. 4)", "L432", "书目给出题名与丛书卷次。", "entity_identity_only", q(432, "The Emergence of Industrial Societies: Part 2", "Vol. 4)")],
    ["editor", "Carlo M. (ed.)——书名人名照录，不建边", "L432", "书目给出编者缩写。", "bibliographic_fact", "Cipolla, Carlo M., ed."],
    ["publication_year", "1976", "L432", "书目给出年份。", "bibliographic_fact", q(432, "1976", "1976")],
    ["publication_place", "London", "L432", "书目给出出版地。", "bibliographic_fact", q(432, "London:", "London")],
    ["publisher", "Harvester Press and Barnes & Noble", "L432", "书目给出出版方。", "bibliographic_fact", q(432, "Harvester Press and Barnes & Noble, 1976", "Barnes & Noble")],
    ["chicago_citation", "Cipolla, Carlo M., ed. The Emergence of Industrial Societies: Part 2 (The Fontana Economic History of Europe, Vol. 4). London: Harvester Press and Barnes & Noble, 1976.", "L432", "书目条目照录。", "bibliographic_fact", q(432, "Cipolla, Carlo M., ed.", "1976.")],
  ], { zh: "文献综述称其为「关于许多欧洲国家工业化的很好的介绍」。[S1，L422]" }),
  bib("book-typography-day-1966", "《书籍字体排印 1815—1965》", "Book Typography 1815—1965", 438, [
    ["title_original", "Book Typography 1815—1965: In Europe and the United States of America", "L438", "书目给出题名。", "entity_identity_only", q(438, "Book Typography 1815—1965", "United States of America")],
    ["editor", "Kenneth (ed.)——书名人名照录，不建边", "L438", "书目给出编者缩写。", "bibliographic_fact", "Day, Kenneth, ed."],
    ["publication_year", "1966", "L438", "书目给出年份。", "bibliographic_fact", q(438, "1966", "1966")],
    ["publication_place", "Chicago", "L438", "书目给出出版地。", "bibliographic_fact", q(438, "Chicago:", "Chicago")],
    ["publisher", "University of Chicago Press", "L438", "书目给出出版方。", "bibliographic_fact", q(438, "University of Chicago Press, 1966", "University of Chicago Press")],
    ["chicago_citation", "Day, Kenneth, ed. Book Typography 1815—1965: In Europe and the United States of America. Chicago: University of Chicago Press, 1966.", "L438", "书目条目照录。", "bibliographic_fact", q(438, "Day, Kenneth, ed.", "1966.")],
  ]),
  bib("the-poster-in-history-gallo", "《历史上的海报》", "The Poster in History", 444, [
    ["title_original", "The Poster in History", "L444", "书目给出题名。", "entity_identity_only", q(444, "The Poster in History", "History")],
    ["publication_year", "1974", "L444", "书目给出年份。", "bibliographic_fact", q(444, "1974", "1974")],
    ["publication_place", "New York", "L444", "书目给出出版地。", "bibliographic_fact", q(444, "New York:", "New York")],
    ["publisher", "American Heritage", "L444", "书目给出出版方。", "bibliographic_fact", q(444, "American Heritage, 1974", "American Heritage")],
    ["chicago_citation", "Gallo, Max. The Poster in History. New York: American Heritage, 1974.", "L444", "书目条目照录。", "bibliographic_fact", q(444, "Gallo, Max.", "1974.")],
  ], { zh: "文献综述将其列为「平面设计被不同来源的资料所填满」之一。[S1，L424]" }),
  bib("ephemeral-vistas-greenhalgh", "《短暂的回顾：世博会、伟大展览和世界市场，1851—1939》", "Ephemeral Vistas: The Expositions Universelles, Great Exhibitions and World's Fairs, 1851—1939", 450, [
    ["title_original", "Ephemeral Vistas: The Expositions Universelles, Great Exhibitions and World's Fairs, 1851—1939", "L450", "书目题名跨 L450／L456 切裂，照录不代拼。", "entity_identity_only", q(450, "Ephemeral Vistas: The Expositions Universelles, Great Exhibitions and", "Great Exhibitions and")],
    ["publication_year", "1988", "L456", "书目给出年份。", "bibliographic_fact", q(456, "1988", "1988")],
    ["publication_place", "Manchester and New York", "L456", "书目给出出版地。", "bibliographic_fact", q(456, "Manchester and New York:", "Manchester and New York")],
    ["publisher", "Manchester University Press", "L456", "书目给出出版方。", "bibliographic_fact", q(456, "Manchester University Press, 1988", "Manchester University Press")],
    ["chicago_citation", "Greenhalgh, Paul. Ephemeral Vistas: The Expositions Universelles, Great Exhibitions and World's Fairs, 1851—1939. Manchester and New York: Manchester University Press, 1988.", "L456", "书目条目（后半行）照录。", "bibliographic_fact", q(456, "World's Fairs, 1851—1939.", "1988.")],
    ["bibliographic_boundary", "题名跨 L450／L456 切裂：L450 行末「Great Exhibitions and 」、L456 续「World's Fairs, 1851—1939.」；两行各自引文，不拼成一句", "L450", "编辑处置说明。", "bibliographic_fact", q(450, "Greenhalgh, Paul. Ephemeral Vistas", "and")],
  ], { zh: "文献综述称其「有非常多的英国之外的展览信息」。[S1，L422]" }),
  bib("history-of-industrial-design-1851-1918", "《工业设计史，1851—1918》（第二卷）", "History of Industrial Design, 1851—1918, Vol. 2", 462, [
    ["title_original", "History of Industrial Design, 1851—1918, Vol. 2", "L462", "书目给出题名与卷次。", "entity_identity_only", q(462, "History of Industrial Design, 1851—1918, Vol. 2", "Vol. 2")],
    ["publication_year", "1990", "L462", "书目给出年份。", "bibliographic_fact", q(462, "1990", "1990")],
    ["publication_place", "Milan", "L462", "书目给出出版地。", "bibliographic_fact", q(462, "Milan:", "Milan")],
    ["publisher", "Electa", "L462", "书目给出出版方。", "bibliographic_fact", q(462, "Electa, 1990", "Electa")],
    ["chicago_citation", "History of Industrial Design, 1851—1918, Vol. 2. Milan: Electa, 1990.", "L462", "书目条目照录。", "bibliographic_fact", q(462, "History of Industrial Design", "1990.")],
  ], { zh: "文献综述称其为「伊莱克塔（Electa）的三卷本的一部分，是一部开始阅读时的好书」；源文未给作者（承 Electa 丛书惯例），照录不代补。[S1，L422]" }),
  bib("a-history-of-graphic-design-meggs", "《平面设计史》（第三版）", "A History of Graphic Design, 3rd ed.", 468, [
    ["title_original", "A History of Graphic Design, 3rd. ed.", "L468", "书目给出题名与版次。", "entity_identity_only", q(468, "A History of Graphic Design, 3rd. ed.", "3rd. ed.")],
    ["publication_year", "1998 (c. 1983)", "L468", "书目给出年份与版权年。", "bibliographic_fact", q(468, "1998 (c. 1983)", "(c. 1983)")],
    ["publication_place", "New York", "L468", "书目给出出版地。", "bibliographic_fact", q(468, "New York:", "New York")],
    ["publisher", "John Wiley & Sons", "L468", "书目给出出版方。", "bibliographic_fact", q(468, "John Wiley & Sons, 1998", "John Wiley & Sons")],
    ["chicago_citation", "Meggs, Philip. A History of Graphic Design, 3rd. ed. New York: John Wiley & Sons, 1998 (c. 1983).", "L468", "书目条目照录。", "bibliographic_fact", q(468, "Meggs, Philip.", "(c. 1983).")],
  ]),
  bib("railways-economic-development-western-europe", "《西欧的铁路与经济发展，1830—1914》", "Railways and the Economic Development of Western Europe, 1830—1914", 474, [
    ["title_original", "Railways and the Economic Development of Western Europe, 1830—1914", "L474", "书目给出题名。", "entity_identity_only", q(474, "Railways and the Economic Development of Western Europe, 1830—1914", "1830—1914")],
    ["editor", "Patrick (ed.)——书名人名照录，不建边", "L474", "书目给出编者缩写。", "bibliographic_fact", "O'Brien, Patrick, ed."],
    ["publication_year", "1983", "L474", "书目给出年份。", "bibliographic_fact", q(474, "1983", "1983")],
    ["publication_place", "New York", "L474", "书目给出出版地。", "bibliographic_fact", q(474, "New York:", "New York")],
    ["publisher", "St. Martin's Press", "L474", "书目给出出版方。", "bibliographic_fact", q(474, "St. Martin's Press, 1983", "St. Martin's Press")],
    ["chicago_citation", "O'Brien, Patrick, ed. Railways and the Economic Development of Western Europe, 1830—1914. New York: St. Martin's Press, 1983.", "L474", "书目条目照录。", "bibliographic_fact", q(474, "O'Brien, Patrick, ed.", "1983.")],
  ], { zh: "文献综述称其「探讨了19世纪大半时间和20世纪早期部分的铁路发展」。[S1，L422]" }),
  bib("the-poster-weill", "《海报》", "The Poster", 480, [
    ["title_original", "The Poster", "L480", "书目给出题名。", "entity_identity_only", q(480, "The Poster", "Poster")],
    ["publication_year", "1985", "L480", "书目给出年份。", "bibliographic_fact", q(480, "1985", "1985")],
    ["publication_place", "Boston", "L480", "书目给出出版地。", "bibliographic_fact", q(480, "Boston:", "Boston")],
    ["publisher", "G. K. Hall & Co.", "L480", "书目给出出版方。", "bibliographic_fact", q(480, "G. K. Hall & Co., 1985", "Hall & Co.")],
    ["chicago_citation", "Weill, Alain, The Poster. Boston: G. K. Hall & Co., 1985.", "L480", "书目条目照录。", "bibliographic_fact", q(480, "Weill, Alain,", "1985.")],
  ]),
  bib("schneider-et-cie-dangio", "《施耐德公司及其工程：国际国内的实践探索，1836—1949》", "Schneider et Cie et la Naissance de L'Ingenérie: Des Pratiques Internes à l'Aventure Internationale, 1836—1949", 486, [
    ["title_original", "Schneider et Cie et la Naissance de L'Ingenérie: Des Pratiques Internes à l'Aventure Internationale, 1836—1949", "L486", "书目给出法文题名（L'Ingenérie 拼写照录）。", "entity_identity_only", q(486, "Schneider et Cie et la Naissance de L'Ingenérie", "1836—1949")],
    ["publication_year", "2000", "L486", "书目给出年份。", "bibliographic_fact", q(486, "2000", "2000")],
    ["publication_place", "Paris", "L486", "书目给出出版地。", "bibliographic_fact", q(486, "Paris:", "Paris")],
    ["publisher", "CNRS Editions", "L486", "书目给出出版方。", "bibliographic_fact", q(486, "CNRS Editions, 2000", "CNRS Editions")],
    ["chicago_citation", "D'Angio, Agnès. Schneider et Cie et la Naissance de L'Ingenérie: Des Pratiques Internes à l'Aventure Internationale, 1836—1949. Paris: CNRS Editions, 2000.", "L486", "书目条目照录。", "bibliographic_fact", q(486, "D'Angio, Agnès.", "2000.")],
  ], { zh: "文献综述将其列为「关于武器设计」的推荐读物之一。[S1，L422]" }),
  bib("the-house-of-krupp-batty", "《克虏伯之屋：武装纳粹的钢铁王朝》", "The House of Krupp: The Steel Dynasty That Armed the Nazis", 492, [
    ["title_original", "The House of Krupp; The Steel Dynasty That Armed the Nazis", "L492", "书目给出题名（分号连接副题写照录）。", "entity_identity_only", q(492, "The House of Krupp; The Steel Dynasty That Armed the Nazis", "Armed the Nazis")],
    ["publication_year", "2001 (c. 1966)", "L492", "书目给出年份与版权年。", "bibliographic_fact", q(492, "2001 (c. 1966)", "(c. 1966)")],
    ["publication_place", "New York", "L492", "书目给出出版地。", "bibliographic_fact", q(492, "New York:", "New York")],
    ["publisher", "Cooper Square Press", "L492", "书目给出出版方。", "bibliographic_fact", q(492, "Cooper Square Press, 2001", "Cooper Square Press")],
    ["chicago_citation", "Batty, Peter. The House of Krupp; The Steel Dynasty That Armed the Nazis. With a New Afterword by the Author. New York: Cooper Square Press, 2001 (c. 1966).", "L492", "书目条目照录（含「With a New Afterword by the Author.」）。", "bibliographic_fact", q(492, "Batty, Peter.", "(c. 1966).")],
    ["bibliographic_boundary", "文献综述段 L422 行末「The Steel Dynasty That 」与 L424「Armed the Nazis）」跨行切裂，照录不代拼", "L422", "编辑处置说明。", "bibliographic_fact", "The Steel Dynasty That"],
  ]),
  bib("design-in-germany-1870-1918", "《德国设计，1870—1918》", "Design in Germany 1870—1918", 498, [
    ["title_original", "Design in Germany 1870—1918", "L498", "书目给出题名。", "entity_identity_only", q(498, "Design in Germany 1870—1918", "1870—1918")],
    ["publication_year", "1986", "L498", "书目给出年份。", "bibliographic_fact", q(498, "1986", "1986")],
    ["publication_place", "London", "L498", "书目给出出版地。", "bibliographic_fact", q(498, "London:", "London")],
    ["publisher", "Trefoil", "L498", "书目给出出版方。", "bibliographic_fact", q(498, "Trefoil, 1986", "Trefoil")],
    ["chicago_citation", "Heskett, John. Design in Germany 1870—1918. London: Trefoil, 1986.", "L498", "书目条目照录。", "bibliographic_fact", q(498, "Heskett, John.", "1986.")],
  ], { zh: "文献综述称其与沃尔科夫著作「描述了经常被这段时期的历史遗漏了的对于工业化的抵抗」。作者 john-heskett 已在内容批建卡。[S1，L424]" }),
  bib("rise-of-popular-antimodernism-germany", "《德国公众反现代主义的兴起：城市里的工匠大师，1873—1896》", "The Rise of Popular Antimodernism in Germany: The Urban Master Artisans, 1873—1896", 504, [
    ["title_original", "The Rise of Popular Antimodernism in Germany: The Urban Master Artisans, 1873—1896", "L504", "书目给出题名。", "entity_identity_only", q(504, "The Rise of Popular Antimodernism in Germany", "1873—1896")],
    ["publication_year", "1978", "L504", "书目给出年份。", "bibliographic_fact", q(504, "1978", "1978")],
    ["publication_place", "Princeton NJ", "L504", "书目给出出版地。", "bibliographic_fact", q(504, "Princeton NJ:", "Princeton NJ")],
    ["publisher", "Princeton University Press", "L504", "书目给出出版方。", "bibliographic_fact", q(504, "Princeton University Press, 1978", "Princeton University Press")],
    ["chicago_citation", "Volkov, Shulamit. The Rise of Popular Antimodernism in Germany: The Urban Master Artisans, 1873—1896. Princeton NJ: Princeton University Press, 1978.", "L504", "书目条目照录。", "bibliographic_fact", q(504, "Volkov, Shulamit.", "1978.")],
  ]),
  bib("thonet-150-years-of-furniture", "《索耐特：家具 150 年》", "Thonet: 150 Years of Furniture", 510, [
    ["title_original", "Thonet: 150 Years of Furniture", "L510", "书目给出题名。", "entity_identity_only", q(510, "Thonet: 150 Years of Furniture", "Furniture")],
    ["publication_year", "1980", "L510", "书目给出年份。", "bibliographic_fact", q(510, "1980", "1980")],
    ["publication_place", "Woodbury, NY, and London", "L510", "书目给出出版地。", "bibliographic_fact", q(510, "Woodbury, NY, and London:", "London")],
    ["publisher", "Barron's", "L510", "书目给出出版方。", "bibliographic_fact", q(510, "Barron's, 1980", "Barron's")],
    ["chicago_citation", "Wilk, Christopher. Thonet: 150 Years of Furniture. Woodbury, NY, and London: Barron's, 1980.", "L510", "书目条目照录。", "bibliographic_fact", q(510, "Wilk, Christopher.", "1980.")],
  ], { zh: "文献综述称其为「对于该时段里具体国家的设计的研究」之一（索耐特专题）。[S1，L422]" }),
  bib("il-disegno-del-prodotto-industriale", "《工业产品设计：意大利，1860—1980》", "Il Disegno del Prodotto Industriale: Italia, 1860—1980", 514, [
    ["title_original", "Il Disegno del Prodotto Industriale: Italia, 1860—1980", "L514", "书目给出意大利文题名。", "entity_identity_only", q(514, "Il Disegno del Prodotto Industriale: Italia, 1860—1980", "1860—1980")],
    ["publication_year", "1982", "L514", "书目给出年份。", "bibliographic_fact", q(514, "1982", "1982")],
    ["publication_place", "Milan", "L514", "书目给出出版地。", "bibliographic_fact", q(514, "Milan:", "Milan")],
    ["publisher", "Electa", "L514", "书目给出出版方。", "bibliographic_fact", q(514, "Electa, 1982", "Electa")],
    ["chicago_citation", "Gregotti, Vittorio. Il Disegno del Prodotto Industriale: Italia, 1860—1980. With contributions by Giampiero Bosoni, Manolo De Giorgi, and Andrea Nulli. Milan: Electa, 1982.", "L514", "书目条目照录（含贡献者行）。", "bibliographic_fact", q(514, "Gregotti, Vittorio.", "1982.")],
    ["bibliographic_boundary", "文献综述段作《工业产品设计：意大利，1870—1918》并署「vittorio gregotti」（小写照录）；书目题名年代段为 1860—1980，两处年代差异照录不取舍", "L514", "编辑对综述与书目差异的登记。", "bibliographic_fact", "With contributions by Giampiero Bosoni"],
  ]),
  bib("italian-design-1870-to-the-present", "《意大利设计：1870 年到当下》", "Italian Design: 1870 to the Present", 516, [
    ["title_original", "Italian Design: 1870 to the Present", "L516", "书目给出题名。", "entity_identity_only", q(516, "Italian Design: 1870 to the Present", "the Present")],
    ["publication_year", "1988", "L516", "书目给出年份。", "bibliographic_fact", q(516, "1988", "1988")],
    ["publication_place", "London", "L516", "书目给出出版地。", "bibliographic_fact", q(516, "London:", "London")],
    ["publisher", "Thames and Hudson", "L516", "书目给出出版方。", "bibliographic_fact", q(516, "Thames and Hudson, 1988", "Thames and Hudson")],
    ["chicago_citation", "Sparke, Penny. Italian Design: 1870 to the Present. London: Thames and Hudson, 1988.", "L516", "书目条目照录。", "bibliographic_fact", q(516, "Sparke, Penny.", "1988.")],
  ]),
  bib("a-concise-history-of-greece-clogg", "《希腊简史》（第二版）", "A Concise History of Greece, 2nd ed.", 520, [
    ["title_original", "A Concise History of Greece, 2nd. ed.", "L520", "书目给出题名与版次。", "entity_identity_only", q(520, "A Concise History of Greece, 2nd. ed.", "2nd. ed.")],
    ["publication_year", "1992", "L520", "书目给出年份。", "bibliographic_fact", q(520, "1992", "1992")],
    ["publication_place", "Cambridge", "L520", "书目给出出版地。", "bibliographic_fact", q(520, "Cambridge:", "Cambridge")],
    ["publisher", "Cambridge University Press", "L520", "书目给出出版方。", "bibliographic_fact", q(520, "Cambridge University Press, 1992", "Cambridge University Press")],
    ["chicago_citation", "Clogg, Richard. A Concise History of Greece, 2nd. ed. Cambridge: Cambridge University Press, 1992.", "L520", "书目条目照录。", "bibliographic_fact", q(520, "Clogg, Richard.", "1992.")],
  ]),
  bib("fragile-innovation-yagou", "《虚弱的创新：希腊设计史中的片段》", "Fragile Innovation: Episodes in Greek Design History", 522, [
    ["title_original", "Fragile Innovation: Episodes in Greek Design History", "L522", "书目给出题名。", "entity_identity_only", q(522, "Fragile Innovation: Episodes in Greek Design History", "Design History")],
    ["publication_year", "2011（版权年，「Copyright Artemis Yagou 2011.」代出版项）", "L522", "书目以版权声明代出版项，照录。", "bibliographic_fact", q(522, "Copyright Artemis Yagou 2011", "2011")],
    ["chicago_citation", "Yagou, Artemis. Fragile Innovation: Episodes in Greek Design History. Copyright Artemis Yagou 2011.", "L522", "书目条目照录。", "bibliographic_fact", q(522, "Yagou, Artemis.", "2011.")],
    ["bibliographic_boundary", "源文该条无出版地与出版方，以「Copyright Artemis Yagou 2011.」代之，照录不代补", "L522", "编辑处置说明。", "bibliographic_fact", "Copyright Artemis Yagou 2011."],
  ], { zh: "文献综述称「对于研究希腊材料的收集，我严重依赖」此书。作者 artemis-yagou 已在内容批建卡。[S1，L424]" }),
  bib("innovation-in-an-industrial-late-comer", "《工业后来者中的创新：19 世纪的意大利》（著作章节）", "Innovation in an Industrial Late-comer: Italy in the Nineteenth Century (book chapter)", 526, [
    ["title_original", "Innovation in an Industrial Late-comer: Italy in the Nineteenth Century", "L526", "书目给出章节题名。", "entity_identity_only", q(526, "Innovation in an Industrial Late-comer: Italy in the Nineteenth Century", "Nineteenth Century")],
    ["contents", "载于 Peter Mathias and John A. Davis, eds. Innovation & Technology in Europe: From the Eighteenth Century to the Present Day", "L526", "书目给出容器书信息。", "bibliographic_fact", q(526, "in Peter Mathias and John A. Davis, eds. Innovation & Technology in Europe", "Present Day")],
    ["publication_year", "1991", "L528", "书目给出年份。", "bibliographic_fact", q(528, "1991", "1991")],
    ["publisher", "Basil Blackwell", "L528", "书目给出出版方。", "bibliographic_fact", q(528, "Basil Blackwell, 1991", "Basil Blackwell")],
    ["chicago_citation", "Davis, John A., \"Innovation in an Industrial Late-comer: Italy in the Nineteenth Century,\" in Peter Mathias and John A. Davis, eds. Innovation & Technology in Europe: From the Eighteenth Century to the Present Day. Oxford and Cambridge, MA: Basil Blackwell, 1991.", "L526", "书目条目（前半行）照录。", "bibliographic_fact", q(526, "Davis, John A.,", "Cambridge, MA:")],
    ["bibliographic_boundary", "条目跨 L526／L528 切裂：L526 行末「Oxford and Cambridge, MA: 」、L528 续「Basil Blackwell, 1991.」；两行各自引文，不拼成一句", "L526", "编辑处置说明。", "bibliographic_fact", "Oxford and Cambridge, MA:"],
  ]),
  bib("a-primer-on-greek-type-design", "《希腊字体设计入门》（著作章节）", "A Primer on Greek Type Design (book chapter)", 530, [
    ["title_original", "A Primer on Greek Type Design", "L530", "书目给出章节题名。", "entity_identity_only", q(530, "A Primer on Greek Type Design", "Type Design")],
    ["contents", "载于 John D. Berry, ed. Language Culture Type: International Type Design in the Age of Unicode", "L530", "书目给出容器书信息。", "bibliographic_fact", q(530, "in John D. Berry, ed. Language Culture Type", "Age of Unicode")],
    ["publication_year", "2002", "L530", "书目给出年份。", "bibliographic_fact", q(530, "2002", "2002")],
    ["publication_place", "Redhill: ATypI and New York: Graphis", "L530", "书目给出两地出版信息。", "bibliographic_fact", q(530, "Redhill: ATypI and New York: Graphis, 2002", "Graphis")],
    ["chicago_citation", "Leonidas, Gerry, \"A Primer on Greek Type Design,\" in John D. Berry, ed. Language Culture Type: International Type Design in the Age of Unicode. Redhill: ATypI and New York: Graphis, 2002.", "L530", "书目条目照录。", "bibliographic_fact", q(530, "Leonidas, Gerry,", "2002.")],
  ], { zh: "文献综述称「在约翰·拜里（John D. Berry）编的《语言文化字体：统一码时代的国际字体设计》一书中发现了盖里·列奥尼达斯非常有价值的短文」。[S1，L424]" }),
  bib("the-poster-as-art-collins", "《作为艺术的海报：朱尔斯·谢雷特以及19世纪后期法国为艺术平等的斗争》（论文）", "The Poster as Art: Jules Chéret and the Struggle for the Equality of the Arts in Late Nineteenth-Century France (article)", 534, [
    ["title_original", "The Poster as Art: Jules Chéret and the Struggle for the Equality of the Arts in Late Nineteenth-Century France", "L534", "书目给出论文题名（弯引号照录）。", "entity_identity_only", q(534, "“The Poster as Art: Jules Chéret", "France,”")],
    ["volume_issue", "Design issues 2, no. 1 (Spring 1985)", "L534", "书目给出刊物卷期（「Design issues」小写照录）。", "bibliographic_fact", q(534, "Design issues 2, no. 1 (Spring 1985)", "(Spring 1985)")],
    ["publication_year", "1985", "L534", "书目给出年份。", "bibliographic_fact", q(534, "1985", "1985")],
    ["chicago_citation", "Collins, Bradford R., “The Poster as Art: Jules Chéret and the Struggle for the Equality of the Arts in Late Nineteenth-Century France,” Design issues 2, no. 1 (Spring 1985).", "L534", "书目条目照录。", "bibliographic_fact", q(534, "Collins, Bradford R.,", "(Spring 1985).")],
  ], { zh: "文献综述称「该文大约是第一次在对法国海报中的『美好年代』在更广泛研究下对谢雷特职业的复杂性进行表述的文章」。[S1，L424]" }),
  bib("the-design-prototype-as-artistic-boundary", "《作为艺术边界的设计原型：中欧应用艺术博物馆里对历史和产业的辩论，1860—1900》（论文）", "The Design Prototype as Artistic Boundary: The Debate on History and Industry in Central European Applied Arts Museums, 1860—1900 (article)", 536, [
    ["title_original", "The Design Prototype as Artistic Boundary: The Debate on History and Industry in Central European Applied Arts Museums, 1860—1900", "L536", "书目给出论文题名（弯引号照录）。", "entity_identity_only", q(536, "“The Design Prototype as Artistic Boundary", "1860—1900,”")],
    ["volume_issue", "Design Issues 9, no. 1 (Fall 1992)", "L536", "书目给出刊物卷期。", "bibliographic_fact", q(536, "Design Issues 9, no. 1 (Fall 1992)", "(Fall 1992)")],
    ["publication_year", "1992", "L536", "书目给出年份。", "bibliographic_fact", q(536, "1992", "1992")],
    ["chicago_citation", "Schwarzer, Mitchell, “The Design Prototype as Artistic Boundary: The Debate on History and Industry in Central European Applied Arts Museums, 1860—1900,” Design Issues 9, no. 1 (Fall 1992).", "L536", "书目条目照录。", "bibliographic_fact", q(536, "Schwarzer, Mitchell,", "(Fall 1992).")],
  ], { zh: "文献综述称其为「一篇经过深思熟虑记述19世纪后期德国和奥地利设计哲学以及应用艺术博物馆的文章」。作者 mitchell-schwarzer 已在内容批建卡。[S1，L424]" }),
  bib("a-history-of-twentieth-century-greek-advertising", "《20 世纪希腊广告史》（学位论文）", "A History of Twentieth Century Greek Advertising (MA thesis)", 540, [
    ["title_original", "A History of Twentieth Century Greek Advertising", "L540", "书目给出论文题名。", "entity_identity_only", q(540, "A History of Twentieth Century Greek Advertising", "Greek Advertising")],
    ["publication_type", "MA thesis, Master of Arts in Advertising Design", "L540", "书目给出学位与专业。", "bibliographic_fact", q(540, "MA thesis, Master of Arts in Advertising Design", "Advertising Design")],
    ["publication_year", "2000", "L540", "书目给出年份。", "bibliographic_fact", q(540, "2000", "2000")],
    ["publisher", "Syracuse University", "L540", "书目给出授予机构。", "bibliographic_fact", q(540, "Syracuse University, 2000", "Syracuse University")],
    ["chicago_citation", "Nicholas, Maria A. A History of Twentieth Century Greek Advertising. MA thesis, Master of Arts in Advertising Design, Syracuse University, 2000.", "L540", "书目条目照录。", "bibliographic_fact", q(540, "Nicholas, Maria A.", "2000.")],
    ["bibliographic_boundary", "作者姓氏三种写法并存：正文 L414「玛利亚·尼古拉斯（Maria Nicholas）」、综述 L424「玛利亚·托马斯（Maria Tomas）」、书目 L540「Nicholas, Maria A.」；照录不取舍（见 maria-nicholas 卡）", "L540", "编辑处置说明。", "bibliographic_fact", "Nicholas, Maria A."],
  ], { zh: "文献综述称其为「我获知的这个时期里的希腊报纸和报纸广告历史的主要材料来源」。[S1，L424]" }),
  bib("greek-font-society-website", "希腊字体学会网站", "Greek Font Society website", 544, [
    ["title_original", "Greek Font Society", "L544", "源文给出站点名。", "entity_identity_only", q(544, "Greek Font Society", "Font Society")],
    ["archive_url", "http://www.greekfontsociety.gr", "L544", "源文给出网址。", "entity_identity_only", q(544, "http://www.greekfontsociety.gr", "greekfontsociety.gr")],
    ["publication_year", "accessed March 15, 2012", "L544", "源文给出访问日期。", "bibliographic_fact", q(544, "(accessed March 15, 2012)", "2012")],
    ["chicago_citation", "Greek Font Society, http://www.greekfontsociety.gr (accessed March 15, 2012).", "L544", "源文网络资料条目照录（行尾有空格）。", "bibliographic_fact", q(544, "Greek Font Society,", "2012).")],
    ["bibliographic_boundary", "源文仅给站点名、网址与访问日期，无题名全名与责任者说明，照录不代补", "L544", "编辑处置说明。", "bibliographic_fact", "(accessed March 15, 2012)"],
  ]),
];

if (!crossCheck(cards.map((c) => c.slug))) process.exit(1);
write("ch11-i", "ch11-batch-i.json", cards);
