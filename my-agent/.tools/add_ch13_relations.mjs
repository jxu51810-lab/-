// 第 13 章关系层注入器（幂等，从 ch12 同纪律改写）。
// 只写 KDS 16 谓词能覆盖的边；机构创办/受雇/艺术指导/编辑/委托-机构等登记谓词缺口；
// 未立卡的建造者/绘制者/委托方登记 blocked_endpoint，不硬凑边。
// 所有 evidence 用 q() 从源文行内取，落盘前逐段回查；凭印象写错会当场拦下。
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const SOURCE_ID = "world-design-history-ch13";
const DATE = "2026-12-07";
const SOURCE_PATH = "sources/world-design-history-ch13/full.md";
const lines = readFileSync(SOURCE_PATH, "utf8").split(/\r?\n/);
function q(n, start, end = start) {
  const s = lines[n - 1] ?? "";
  const i = s.indexOf(start);
  if (i < 0) throw new Error(`q(L${n}) start not found: ${start}`);
  const j = s.indexOf(end, i);
  if (j < 0) throw new Error(`q(L${n}) end not found: ${end}`);
  return s.slice(i, Math.max(j + end.length, i + start.length));
}

const manifest = JSON.parse(readFileSync("knowledge/batch/ch13-manifest.json", "utf8"));
const kuName = new Map();
for (const card of manifest.cards) {
  const title = readFileSync(card.card, "utf8").match(/^title:\s*"([^"]+)"/m)?.[1] ?? card.slug;
  kuName.set(card.ku_id, title);
}
const titleCache = new Map();
const nameOf = (ku) => {
  if (kuName.has(ku)) return kuName.get(ku);
  if (!titleCache.has(ku)) {
    const path = `knowledge/${ku}.md`;
    titleCache.set(ku, existsSync(path) ? (readFileSync(path, "utf8").match(/^title:\s*"([^"]+)"/m)?.[1] ?? ku) : ku);
  }
  return titleCache.get(ku);
};

const EDGES = [
  {
    id: "rel-elias-howe-howe-sewing-machine",
    subject: "units/persons/elias-howe", predicate: "creation",
    object: "units/works/howe-sewing-machine", span: "L457",
    evidence: q(457, "伊莱亚斯·豪（Elias Howe, 1819—1867年）在1846年获得专利的缝纫机", "获得专利的缝纫机"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「获得专利的缝纫机」是定语指涉句式，判 inferred_attributive。",
  },
  {
    id: "rel-ottmar-mergenthaler-linotype-machine",
    subject: "units/persons/ottmar-mergenthaler", predicate: "creation",
    object: "units/works/linotype-machine", span: "L521",
    evidence: q(521, "在1866年发明了整行铸排机", "整行铸排机"),
    confidence: "high", claim_scope: "direct",
    note: "「发明了整行铸排机」是有限动词陈述，判 direct。",
  },
  {
    id: "rel-tolbert-lanston-monotype-machine",
    subject: "units/persons/tolbert-lanston", predicate: "creation",
    object: "units/works/monotype-machine", span: "L523",
    evidence: q(523, "于1885获得此项发明的专利", "此项发明的专利"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「此项发明的专利」以指示词回指自动铸字机，判 inferred_attributive。",
  },
  {
    id: "rel-margaret-colvin-triumph-rotary-washer",
    subject: "units/persons/margaret-colvin", predicate: "creation",
    object: "units/works/triumph-rotary-washer", span: "L129",
    evidence: q(129, "展出了她用来洗衣的机器，名为特赖姆夫旋转式洗衣机（Triumph Rotary Washer）", "（Triumph Rotary Washer）"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「她用来洗衣的机器」是所属格定语，判 inferred_attributive。",
  },
  {
    id: "rel-alexander-jackson-davis-davis-lyndhurst-side-chair",
    subject: "units/persons/alexander-jackson-davis", predicate: "creation",
    object: "units/works/davis-lyndhurst-side-chair", span: "L182",
    evidence: q(182, "亚历山大·杰克逊·戴维斯，为“林德赫斯特”别墅设计的无扶手单人椅", "无扶手单人椅"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "图注「人名，为……设计的……」署名句式，判 inferred_attributive。",
  },
  {
    id: "rel-john-henry-belter-belter-laminated-rosewood-sofa",
    subject: "units/persons/john-henry-belter", predicate: "creation",
    object: "units/works/belter-laminated-rosewood-sofa", span: "L175",
    evidence: q(175, "他将薄红木木板黏合在一起", "弯曲成一定的形状"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「他（贝尔特）将薄红木木板黏合……」层压技巧句主语指涉沙发工艺，判 inferred_attributive。",
  },
  {
    id: "rel-thomas-nast-emancipation-drawing",
    subject: "units/persons/thomas-nast", predicate: "creation",
    object: "units/works/emancipation-drawing", span: "L579",
    evidence: q(579, "他1863年的素描《解放》(Emancipation)", "(Emancipation)"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「他的素描《解放》」是所属格句式，判 inferred_attributive。",
  },
  {
    id: "rel-thomas-nast-nast-tweed-cartoon",
    subject: "units/persons/thomas-nast", predicate: "creation",
    object: "units/works/nast-tweed-cartoon", span: "L579",
    evidence: q(579, "在一张辛辣的卡通画中，纳斯特把特威德画成一位罗马君王", "一位罗马君王"),
    confidence: "high", claim_scope: "direct",
    note: "「纳斯特把特威德画成……」是有限动词陈述，判 direct。",
  },
  {
    id: "rel-patrick-henry-reason-reason-kneeling-slave-print",
    subject: "units/persons/patrick-henry-reason", predicate: "creation",
    object: "units/works/reason-kneeling-slave-print", span: "L531",
    evidence: q(531, "他以一幅铜版画闻名", "男性奴隶"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「他以一幅铜版画闻名」是归属陈述而非创作动词，判 inferred_attributive。",
  },
  {
    id: "rel-nikolai-tesla-tesla-ac-motor",
    subject: "units/persons/nikolai-tesla", predicate: "creation",
    object: "units/works/tesla-ac-motor", span: "L473",
    evidence: q(473, "尼古拉·特斯拉（Nicola Tesla）设计的基于交流电系统的小型电动机", "小型电动机"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「X 设计的 Y」是定语指涉句式，判 inferred_attributive。",
  },
  {
    id: "rel-christopher-latham-sholes-sholes-typewriter",
    subject: "units/persons/christopher-latham-sholes", predicate: "creation",
    object: "units/works/sholes-typewriter", span: "L479",
    evidence: q(479, "由机械工程师克里斯托夫·拉森·肖尔斯（Christopher Latham Sholes, 1819—1890年）与另外两人合伙开发", "合伙开发"),
    confidence: "high", claim_scope: "direct",
    note: "「由……与另外两人合伙开发」是明确开发动词，判 direct（合作者未立卡另记缺口）。",
  },
  {
    id: "rel-thomas-alva-edison-edison-lamp-1879",
    subject: "units/persons/thomas-alva-edison", predicate: "creation",
    object: "units/works/edison-lamp-1879", span: "L499",
    evidence: q(499, "托马斯·爱迪生发明的留声机、电灯泡", "电灯泡"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「爱迪生发明的留声机、电灯泡」是定语指涉；爱迪生复用 ch11 卡，判 inferred_attributive。",
  },
  {
    id: "rel-george-eastman-kodak-camera-1888",
    subject: "units/persons/george-eastman", predicate: "creation",
    object: "units/works/kodak-camera-1888", span: "L406",
    evidence: q(406, "伊士曼想出了一个名字——柯达，作为他在1888年上市的相机的名称", "相机的名称"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「他……上市的相机」是所属格句式，判 inferred_attributive。",
  },
  {
    id: "rel-bruce-rogers-montaigne-typeface",
    subject: "units/persons/bruce-rogers", predicate: "creation",
    object: "units/works/montaigne-typeface", span: "L873",
    evidence: q(873, "他的第一种字体是蒙台涅（1901年）", "蒙台涅"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「他的第一种字体」是所属格判断，判 inferred_attributive；bruce-rogers 复用 ch12 卡。",
  },
  {
    id: "rel-bruce-rogers-centaur-typeface",
    subject: "units/persons/bruce-rogers", predicate: "creation",
    object: "units/works/centaur-typeface", span: "L875",
    evidence: q(875, "罗杰斯还是创造出一种精美的字体", "一种精美的字体"),
    confidence: "high", claim_scope: "direct",
    note: "「罗杰斯还是创造出……」是有限动词陈述，判 direct。",
  },
  {
    id: "rel-fred-goudy-camelot-typeface",
    subject: "units/persons/fred-goudy", predicate: "creation",
    object: "units/works/camelot-typeface", span: "L939",
    evidence: q(939, "他把卡美洛这个名称用在了他的第一种字体上", "他的第一种字体"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「他的第一种字体」是所属格句式，判 inferred_attributive。",
  },
  {
    id: "rel-fred-goudy-village-typeface",
    subject: "units/persons/fred-goudy", predicate: "creation",
    object: "units/works/village-typeface", span: "L939",
    evidence: q(939, "算不上他在1903年设计的魏乐志字体（Village font）", "（Village font）"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「他……设计的魏乐志字体」是定语指涉句式，判 inferred_attributive。",
  },
  {
    id: "rel-will-bradley-bradley-typeface",
    subject: "units/persons/will-bradley", predicate: "creation",
    object: "units/works/bradley-typeface", span: "L957",
    evidence: q(957, "美国铸字厂买 下了他的字体专利权", "字体专利权"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「他的字体专利权」是所属格句式，判 inferred_attributive；「买 下了」空格照录。",
  },
  {
    id: "rel-will-bradley-the-twins-poster",
    subject: "units/persons/will-bradley", predicate: "creation",
    object: "units/works/the-twins-poster", span: "L959",
    evidence: q(959, "布拉德利为斯通和金博尔公司做的平版印刷招贴", "平版印刷招贴"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「布拉德利为……做的招贴」是归属陈述，判 inferred_attributive。",
  },
  {
    id: "rel-will-bradley-bradley-his-book",
    subject: "units/persons/will-bradley", predicate: "creation",
    object: "units/publications/bradley-his-book", span: "L961",
    evidence: q(961, "布拉德利为这本刊物做了一切：编辑、设计、插图", "设计、插图"),
    confidence: "high", claim_scope: "direct",
    note: "「布拉德利为这本刊物做了一切」是明确创作动词，判 direct。",
  },
  {
    id: "rel-will-bradley-strathmore-sample-book",
    subject: "units/persons/will-bradley", predicate: "creation",
    object: "units/works/strathmore-sample-book", span: "L961",
    evidence: q(961, "他为斯特拉斯莫尔纸业有限公司设计了一本样书", "一本样书"),
    confidence: "high", claim_scope: "direct",
    note: "「他……设计了一本样书」是有限动词陈述，判 direct。",
  },
  {
    id: "rel-will-bradley-american-chap-books",
    subject: "units/persons/will-bradley", predicate: "creation",
    object: "units/publications/american-chap-books", span: "L961",
    evidence: q(961, "他为美国字体创建者公司设计的一系列《美国小册子》", "《美国小册子》"),
    confidence: "high", claim_scope: "direct",
    note: "「他……设计的一系列《美国小册子》」是有限动词陈述，判 direct。",
  },
  {
    id: "rel-francis-barraud-his-masters-voice",
    subject: "units/persons/francis-barraud", predicate: "creation",
    object: "units/works/his-masters-voice", span: "L982",
    evidence: q(982, "从英国画家法兰西斯·巴罗（Francis Barraud, 1856—1924年）那里买的一张油画", "一张油画"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「从画家那里买的一张油画」是来源句式，判 inferred_attributive。",
  },
  {
    id: "rel-frank-robinson-coca-cola-script-logo",
    subject: "units/persons/frank-robinson", predicate: "creation",
    object: "units/works/coca-cola-script-logo", span: "L967",
    evidence: q(967, "罗宾逊还设计了书写式的标志", "书写式的标志"),
    confidence: "high", claim_scope: "direct",
    note: "「罗宾逊还设计了……」是有限动词陈述，判 direct。",
  },
  {
    id: "rel-theodore-low-de-vinne-century-dictionary",
    subject: "units/persons/theodore-low-de-vinne", predicate: "creation",
    object: "units/publications/century-dictionary", span: "L625",
    evidence: q(625, "德·文尼作为印刷商的最伟大的成就是《世纪词典与百科全书》", "《世纪词典与百科全书》"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「……的最伟大的成就是……」是归属判断，判 inferred_attributive。",
  },
  {
    id: "rel-herbert-horne-montallegro-type",
    subject: "units/persons/herbert-horne", predicate: "creation",
    object: "units/works/montallegro-type", span: "L890",
    evidence: q(890, "并设计了一种名为蒙塔莱格罗（Montallegro）的字体", "的字体"),
    confidence: "high", claim_scope: "direct",
    note: "「设计了一种名为……的字体」是有限动词陈述，判 direct。",
  },
  {
    id: "rel-henry-carter-frank-leslies-illustrated-newspaper",
    subject: "units/persons/henry-carter", predicate: "creation",
    object: "units/publications/frank-leslies-illustrated-newspaper", span: "L619",
    evidence: q(619, "并创办了《弗兰克·莱斯利图报》（Frank Leslie's Illustrated Newspaper）", "Illustrated Newspaper）"),
    confidence: "high", claim_scope: "direct",
    note: "「创办了《弗兰克·莱斯利图报》」是有限动词陈述（创办刊物按 ch12 斯蒂克利—《工匠》先例归 creation），判 direct。",
  },
  {
    id: "rel-frederick-douglass-douglass-monthly",
    subject: "units/persons/frederick-douglass", predicate: "creation",
    object: "units/publications/douglass-monthly", span: "L827",
    evidence: q(827, "继而在1858年创办了《道格拉斯月刊》", "《道格拉斯月刊》"),
    confidence: "high", claim_scope: "direct",
    note: "「他（道格拉斯）……创办了《道格拉斯月刊》」是有限动词陈述，判 direct。",
  },
  {
    id: "rel-frederick-douglass-north-star",
    subject: "units/persons/frederick-douglass", predicate: "creation",
    object: "units/publications/north-star", span: "L827",
    evidence: q(827, "他以一份名为《北极星》（North Star）的周报起家", "的周报起家"),
    confidence: "medium", claim_scope: "inferred_attributive",
    note: "「以……周报起家」是间接归属陈述，判 inferred_attributive。",
  },
  {
    id: "rel-j-c-holland-scribners-monthly",
    subject: "units/persons/j-c-holland", predicate: "creation",
    object: "units/publications/scribners-monthly", span: "L623",
    evidence: q(623, "和罗斯威尔·史密斯（Roswell Smith）创办了《斯克里布纳月刊》（Scribner's Monthly）", "Scribner's Monthly）"),
    confidence: "high", claim_scope: "direct",
    note: "「霍兰德和史密斯创办了……」是有限动词陈述，判 direct（两人并列各记一边）。",
  },
  {
    id: "rel-roswell-smith-scribners-monthly",
    subject: "units/persons/roswell-smith", predicate: "creation",
    object: "units/publications/scribners-monthly", span: "L623",
    evidence: q(623, "和罗斯威尔·史密斯（Roswell Smith）创办了《斯克里布纳月刊》（Scribner's Monthly）", "Scribner's Monthly）"),
    confidence: "high", claim_scope: "direct",
    note: "同上；两人并列各记一边。",
  },
  {
    id: "rel-j-c-holland-the-century-magazine",
    subject: "units/persons/j-c-holland", predicate: "creation",
    object: "units/publications/the-century-magazine", span: "L623",
    evidence: q(623, "而史密斯和霍兰德又启动了新的出版物《世纪》（The Century）", "（The Century）"),
    confidence: "high", claim_scope: "direct",
    note: "「史密斯和霍兰德又启动了新的出版物」是有限动词陈述，判 direct。",
  },
  {
    id: "rel-roswell-smith-the-century-magazine",
    subject: "units/persons/roswell-smith", predicate: "creation",
    object: "units/publications/the-century-magazine", span: "L623",
    evidence: q(623, "而史密斯和霍兰德又启动了新的出版物《世纪》（The Century）", "（The Century）"),
    confidence: "high", claim_scope: "direct",
    note: "同上；两人并列各记一边。",
  },
  {
    id: "rel-joseph-pulitzer-new-york-world",
    subject: "units/persons/joseph-pulitzer", predicate: "creation",
    object: "units/publications/new-york-world", span: "L631",
    evidence: q(631, "当约瑟夫·普利策（Joseph Pulitzer）的《纽约世界报》（New York World）", "New York World）"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「普利策的《纽约世界报》」是所属格句式，判 inferred_attributive。",
  },
  {
    id: "rel-james-gordon-bennett-new-york-herald",
    subject: "units/persons/james-gordon-bennett", predicate: "creation",
    object: "units/publications/new-york-herald", span: "L631",
    evidence: q(631, "Gordon Bennett）的《纽约先驱报》（New York Herald）", "New York Herald）"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「贝内特的《纽约先驱报》」是所属格句式（跨页切裂后半行），判 inferred_attributive。",
  },
  {
    id: "rel-fermin-gillot-charles-gillot-kinship",
    subject: "units/persons/fermin-gillot", predicate: "kinship",
    object: "units/persons/charles-gillot", span: "L559",
    evidence: q(559, "费尔明·吉洛特（1820—1872年）与其子查尔斯·吉洛特", "其子查尔斯·吉洛特"),
    confidence: "high", claim_scope: "direct",
    note: "「与其子查尔斯·吉洛特」是明确的父子关系。",
  },
  {
    id: "rel-fred-goudy-bertha-goudy-kinship",
    subject: "units/persons/fred-goudy", predicate: "kinship",
    object: "units/persons/bertha-goudy", span: "L939",
    evidence: q(939, "他与妻子贝莎（Bertha, 1869—1935年）共同掌管这家企业", "妻子贝莎"),
    confidence: "high", claim_scope: "direct",
    note: "「他与妻子贝莎」是明确的夫妻关系。",
  },
  {
    id: "rel-catharine-beecher-harriet-beecher-stowe-kinship",
    subject: "units/persons/catharine-beecher", predicate: "kinship",
    object: "units/persons/harriet-beecher-stowe", span: "L450",
    evidence: q(450, "她和妹妹哈丽叶特·比切·斯托（Harriet Beecher Stowe）", "妹妹哈丽叶特·比切·斯托"),
    confidence: "high", claim_scope: "direct",
    note: "「她和妹妹……」是明确的姐妹关系。",
  },
  {
    id: "rel-fred-goudy-w-a-dwiggins-mentorship",
    subject: "units/persons/fred-goudy", predicate: "mentorship",
    object: "units/persons/w-a-dwiggins", span: "L943",
    evidence: q(943, "他在那儿遇到了一些有才华的学生，包括W.A.威金斯（W.A.Dwiggins）", "（W.A.Dwiggins）"),
    confidence: "high", claim_scope: "direct",
    note: "「遇到了……学生」且后文明言「以高迪为榜样」，师生关系明确，判 direct。",
  },
  {
    id: "rel-fred-goudy-oswald-cooper-mentorship",
    subject: "units/persons/fred-goudy", predicate: "mentorship",
    object: "units/persons/oswald-cooper", span: "L943",
    evidence: q(943, "他在那儿遇到了一些有才华的学生，包括W.A.威金斯（W.A.Dwiggins）和奥斯瓦尔德·库珀（Oswald Cooper）", "奥斯瓦尔德·库珀（Oswald Cooper）"),
    confidence: "high", claim_scope: "direct",
    note: "同上；两名学生并列各记一边。",
  },
];

const PREDICATE_GAP = [
  { id: "gap-gustave-stickley-founded-craftsman-workshops", subject: "units/persons/gustave-stickley", predicate: "founded", object: "units/institutions/craftsman-workshops", span: "L256", evidence: q(256, "在1901年回国后，斯蒂克利重建了他在纽约锡拉丘兹的公司", "锡拉丘兹的公司"), note: "「重建了公司」的宾语是 institution，谓词表无机构类创办边，不建边；斯蒂克利复用 ch12 卡（ch13 译名异写）。" },
  { id: "gap-nathaniel-currier-founded-currier-and-ives", subject: "units/persons/nathaniel-currier", predicate: "founded", object: "units/institutions/currier-and-ives", span: "L539", evidence: q(539, "纳撒尼尔·柯里尔（Nathaniel Currier, 1813—1888年）于1834年在纽约创业", "在纽约创业"), note: "创业对象是 institution，谓词缺口；不建边。" },
  { id: "gap-james-ives-partnered-currier-and-ives", subject: "units/persons/james-ives", predicate: "co_founded", object: "units/institutions/currier-and-ives", span: "L539", evidence: q(539, "而后在1857年与詹姆斯·艾伍兹（James Ives, 1824—1895年）合伙", "合伙"), note: "「合伙」谓词表无对应项，不建边。" },
  { id: "gap-louis-prang-founded-l-prang-company", subject: "units/persons/louis-prang", predicate: "founded", object: "units/institutions/l-prang-company", span: "L543", evidence: q(543, "于1860在那里创建了印刷旗舰公司", "印刷旗舰公司"), note: "创建对象是 institution，谓词缺口；「1860在那里」漏字照录。" },
  { id: "gap-grafton-tyler-brown-founded-g-t-brown-company", subject: "units/persons/grafton-tyler-brown", predicate: "founded", object: "units/institutions/g-t-brown-company", span: "L545", evidence: q(545, "在1867年建立了自己的平版印刷公司", "平版印刷公司"), note: "建立对象是 institution，谓词缺口；不建边。" },
  { id: "gap-maria-nichols-founded-rookwood-pottery", subject: "units/persons/maria-longworth-nichols", predicate: "founded", object: "units/institutions/rookwood-pottery", span: "L230", evidence: q(230, "玛丽亚·朗沃思·尼克尔斯（Maria Longworth Nichols, 1849—1932年）在1880年建立了鲁克伍德陶瓷厂", "鲁克伍德陶瓷厂"), note: "建立对象是 institution，谓词缺口；不建边。" },
  { id: "gap-candace-wheeler-founded-associated-artists", subject: "units/persons/candace-wheeler", predicate: "founded", object: "units/institutions/associated-artists", span: "L240", evidence: q(240, "1883年，惠勒与蒂芙尼分道扬镳，并建立 了艺术家联盟", "艺术家联盟"), note: "建立对象是 institution（「建立 了」空格照录），谓词缺口；不建边。" },
  { id: "gap-candace-wheeler-founded-decorative-art-society", subject: "units/persons/candace-wheeler", predicate: "founded", object: "units/institutions/decorative-art-society", span: "L234", evidence: q(234, "百年博览会之后的第二年，惠勒在纽约建立了装饰艺术协会", "装饰艺术协会"), note: "建立对象是 institution，谓词缺口；不建边。" },
  { id: "gap-george-westinghouse-founded-westinghouse-electric-company", subject: "units/persons/george-westinghouse", predicate: "founded", object: "units/institutions/westinghouse-electric-company", span: "L420", evidence: q(420, "它是由乔治·威斯汀豪斯（George Westinghouse）在1884建立的", "在1884建立的"), note: "建立对象是 institution，谓词缺口；不建边。" },
  { id: "gap-george-eastman-founded-eastman-kodak-company", subject: "units/persons/george-eastman", predicate: "founded", object: "units/institutions/eastman-kodak-company", span: "L406", evidence: q(406, "自1892起，伊士曼的公司就以伊士曼柯达公司（Eastman Kodak Company）来命名了", "来命名了"), note: "公司命名/创办语义，宾语是 institution，谓词缺口；「自1892起」无「年」字照录。" },
  { id: "gap-fred-goudy-cofounded-camelot-press", subject: "units/persons/fred-goudy", predicate: "co_founded", object: "units/institutions/camelot-press", span: "L939", evidence: q(939, "1894年，他与人合伙开办了宣传册印刷所", "宣传册印刷所"), note: "「与人合伙开办」谓词表无对应项，不建边；合伙人不具名。" },
  { id: "gap-fred-goudy-founded-village-press", subject: "units/persons/fred-goudy", predicate: "founded", object: "units/institutions/village-press", span: "L939", evidence: q(939, "高迪设计魏乐志字体与魏乐志印刷所的建立是紧密相关的", "魏乐志印刷所"), note: "「印刷所的建立」是名词化陈述，宾语是 institution，谓词缺口；不建边。" },
  { id: "gap-bertha-goudy-partnered-village-press", subject: "units/persons/bertha-goudy", predicate: "co_founded", object: "units/institutions/village-press", span: "L939", evidence: q(939, "他与妻子贝莎（Bertha, 1869—1935年）共同掌管这家企业", "共同掌管这家企业"), note: "「共同掌管」谓词表无对应项，不建边。" },
  { id: "gap-will-bradley-founded-wayside-press", subject: "units/persons/will-bradley", predicate: "founded", object: "units/institutions/wayside-press", span: "L961", evidence: q(961, "一年以后，他创立了韦赛德印刷所", "韦赛德印刷所"), note: "创立对象是 institution，谓词缺口；不建边。" },
  { id: "gap-daniel-berkeley-updike-founded-merrymount-press", subject: "units/persons/daniel-berkeley-updike", predicate: "founded", object: "units/institutions/merrymount-press", span: "L886", evidence: q(886, "他在1893年离开，并创建了乐山印刷所", "乐山印刷所"), note: "创建对象是 institution，谓词缺口；不建边。" },
  { id: "gap-charles-parsons-employed-harper-brothers", subject: "units/persons/charles-parsons", predicate: "employed_by", object: "units/institutions/harper-brothers", span: "L575", evidence: q(575, "查尔斯·帕森斯加入了哈珀兄弟公司", "哈珀兄弟公司"), note: "「加入（受雇）」谓词表无对应项，不建边；parsons 复用 I 批卡。" },
  { id: "gap-charles-scribners-sons-published-scribners-monthly", subject: "units/institutions/charles-scribners-sons", predicate: "published", object: "units/publications/scribners-monthly", span: "L623", evidence: q(623, "由查尔斯·斯克里布纳之子（Charles Scribner's Sons）图书公司出版", "图书公司出版"), note: "「出版」谓词表无对应项，不建边。" },
  { id: "gap-n-w-ayer-client-montgomery-ward", subject: "units/institutions/n-w-ayer-and-son", predicate: "served_client", object: "units/institutions/montgomery-ward", span: "L898", evidence: q(898, "蒙哥马利·沃德公司（Montgomery Ward）、费里·西兹公司（Ferry Seeds）和辛格缝纫机公司（Singer Sewing Machines）就在其中", "就在其中"), note: "广告代理—客户关系谓词表无对应项，不建边；singer-company、费里·西兹同理登记。" },
  { id: "gap-l-prang-company-acquired-modern-art-magazine", subject: "units/institutions/l-prang-company", predicate: "acquired", object: "units/publications/modern-art-magazine", span: "L843", evidence: q(843, "该杂志为L.普朗公司（L.Prang and Company）所并购", "所并购"), note: "「并购」谓词表无对应项，不建边；「L.Prang」点号照录。" },
  { id: "gap-candace-wheeler-designed-womens-building-1893", subject: "units/persons/candace-wheeler", predicate: "designed", object: "units/institutions/womens-building-1893", span: "L509", evidence: q(509, "其室内环境由坎迪斯·惠勒（Candace Wheeler）规划和设计", "规划和设计"), note: "设计对象为机构（室内环境），creation 的 range 不含 institution，谓词缺口；不建边。" },
  { id: "gap-j-alexandre-skeete-art-director-colored-american-magazine", subject: "units/persons/j-alexandre-skeete", predicate: "art_direction", object: "units/publications/colored-american-magazine", span: "L827", evidence: q(827, "其艺术总监J.亚历山大斯基特（J. Alexandre Skeete", "J. Alexandre Skeete"), note: "「艺术总监」谓词表无对应项，不建边。" },
  { id: "gap-alexander-wilson-drake-art-director-scribners-monthly", subject: "units/persons/alexander-wilson-drake", predicate: "art_direction", object: "units/publications/scribners-monthly", span: "L623", evidence: q(623, "它的艺术总监是亚历山大·威尔逊·德雷克（Alexander Wilson Drake", "Alexander Wilson Drake"), note: "「艺术总监」谓词表无对应项，不建边。" },
  { id: "gap-alexander-wilson-drake-art-director-the-century-magazine", subject: "units/persons/alexander-wilson-drake", predicate: "art_direction", object: "units/publications/the-century-magazine", span: "L623", evidence: q(623, "德雷克又一次充任了艺术总监的角色", "艺术总监的角色"), note: "「艺术总监」谓词表无对应项，不建边。" },
  { id: "gap-winslow-homer-illustrated-harpers-weekly", subject: "units/persons/winslow-homer", predicate: "illustrated", object: "units/publications/harpers-weekly", span: "L577", evidence: q(577, "该杂志的一位首席插画家是画家兼记者温斯 洛·霍默", "首席插画家"), note: "「首席插画家」雇佣/供稿关系谓词表无对应项，不建边；「温斯 洛」空格照录。" },
  { id: "gap-edward-bok-edited-ladies-home-journal", subject: "units/persons/edward-bok", predicate: "edited", object: "units/publications/ladies-home-journal", span: "L363", evidence: q(363, "1863—1930年）编辑", "这位设计改革家在《淑女之家杂志》"), note: "「编辑」谓词表无对应项，不建边。" },
  { id: "gap-theodore-low-de-vinne-commissioned-linn-boyd-benton", subject: "units/persons/theodore-low-de-vinne", predicate: "commissioned", object: "units/persons/linn-boyd-benton", span: "L623", evidence: q(623, "他委托林·博伊德·本顿（Linn Boyd Benton, 1844—1932年）做了一个颜色更为厚重", "做了一个颜色更为厚重"), note: "「委托」的受托方是 person 而非 work（封面未立卡），commission range 仅 work，谓词缺口；不建边。" },
  { id: "gap-herbert-stone-commissioned-goudy-chapbook-typesetting", subject: "units/persons/herbert-stone", predicate: "commissioned", object: "units/persons/fred-goudy", span: "L939", evidence: q(939, "但在那时赫伯特·斯通还给了他一个差事：为《小伙子》杂志排版", "为《小伙子》杂志排版"), note: "排版委托：受托方为 person、对象为排版劳务，谓词缺口；不建边；stone 复用 L 批卡、the-chap-book 复用 L 批卡。" },
  { id: "gap-myers-bros-commissioned-reconciliation-poster", subject: "units/institutions/myers-bros", predicate: "commission", object: "units/works/myers-reconciliation-poster", span: "L906", evidence: q(906, "他们委托别人制作了一幅海报", "委托别人制作了一幅海报"), note: "委托方为 institution，commission 的 domain 仅 person，谓词缺口；不建边。" },
  { id: "gap-samuel-f-b-morse-morse-code", subject: "units/persons/samuel-f-b-morse", predicate: "creation", object: "units/terms/morse-code", span: "L396", evidence: q(396, "莫尔斯设计了一个点、横和空格组成的系统，人们称之为“莫尔斯电码”", "莫尔斯电码”"), note: "creation 的 range 只有 work/publication，电码是 term，谓词缺口；不建边。" },
  { id: "gap-inland-printer-commissioned-bradley-cover", subject: "units/publications/inland-printer", predicate: "commission", object: "units/works/bradley-typeface", span: "L957", evidence: q(957, "芝加哥一家名为《尹兰德印刷》（Inland Printer）的印刷业期刊邀请他设计永久性封面", "设计永久性封面"), note: "委托方为刊物（institution 语境），commission 的 domain 仅 person，谓词缺口；不建边。" },
];

const BLOCKED = [
  { id: "blocked-phoenix-glass-built-edison-tower", subject_text: "凤凰玻璃公司", predicate: "creation", object: "units/works/edison-tower-of-light", span: "L499", evidence: q(499, "凤凰玻璃公司建造了爱迪生光之塔", "爱迪生光之塔"), note: "建造者凤凰玻璃公司未立卡，端点缺失，只登记不建边。", blocked_by: ["missing_subject_card"], unblock_action: "待补凤凰玻璃公司 institution 卡后再建 creation 边。" },
  { id: "blocked-abendroth-brothers-uncle-sam-farm-poster", subject_text: "纽约的阿本德罗思（Abendroth）兄弟", predicate: "creation", object: "units/works/uncle-sam-farm-poster", span: "L908", evidence: q(908, "由纽约的阿本德罗思（Abendroth）兄弟绘制", "兄弟绘制"), note: "绘制者「阿本德罗思兄弟」为无单名的兄弟组合，未立卡，端点缺失，只登记不建边。", blocked_by: ["missing_subject_card"], unblock_action: "待补阿本德罗思兄弟 person 卡后再建 creation 边。" },
  { id: "blocked-anonymous-maker-myers-poster", subject_text: "受托制作海报的无名画师", predicate: "creation", object: "units/works/myers-reconciliation-poster", span: "L906", evidence: q(906, "他们委托别人制作了一幅海报", "一幅海报"), note: "受托制作者源文未具名（「别人」），端点缺失，只登记不建边。", blocked_by: ["missing_subject_card"], unblock_action: "源文无可考作者名，此缺口不可解锁，保留登记。" },
  { id: "blocked-british-anglican-commission-altar-book", subject_text: "英国圣公会", predicate: "commission", object: "units/publications/altar-book", span: "L886", evidence: q(886, "受英国圣公会之托", "《圣坛之书》"), note: "委托方英国圣公会是未立卡的机构，端点缺失，只登记不建边。", blocked_by: ["missing_subject_card"], unblock_action: "待补英国圣公会 institution 卡后再建 commission 边。" },
];

// 引文自检：evidence 按「……」切片，逐片必须逐字出现在所引行内。
const quoteErrors = [];
for (const item of [...EDGES, ...PREDICATE_GAP, ...BLOCKED]) {
  const lineNums = [...String(item.span).matchAll(/L(\d+)/g)].map((m) => Number(m[1]));
  if (lineNums.length !== 1) { quoteErrors.push(`${item.id}: span 必须只命中一行`); continue; }
  const cited = lines[lineNums[0] - 1] ?? "";
  for (const segment of String(item.evidence).split("……")) {
    const text = segment.trim();
    if (text && !cited.includes(text)) quoteErrors.push(`${item.id}: 引文不在 ${item.span} -> ${text.slice(0, 60)}`);
  }
}
if (quoteErrors.length) {
  console.error(`QUOTE ERRORS (${quoteErrors.length}):`);
  for (const e of quoteErrors) console.error(`- ${e}`);
  process.exit(1);
}

// 端点自检：正式边与谓词缺口两端必须存在；blocked 的 object 必须存在、subject 必须未立卡。
const endpointErrors = [];
for (const item of [...EDGES, ...PREDICATE_GAP]) {
  for (const key of ["subject", "object"]) {
    if (!existsSync(`knowledge/${item[key]}.md`)) endpointErrors.push(`${item.id}: ${key} 卡不存在 -> ${item[key]}`);
  }
}
for (const item of BLOCKED) {
  if (!existsSync(`knowledge/${item.object}.md`)) endpointErrors.push(`${item.id}: object 卡不存在`);
  if (!item.subject_text) endpointErrors.push(`${item.id}: 缺 subject_text`);
  if (!Array.isArray(item.blocked_by) || !item.blocked_by.length) endpointErrors.push(`${item.id}: 缺 blocked_by`);
}
if (endpointErrors.length) {
  console.error(`ENDPOINT ERRORS (${endpointErrors.length}):`);
  for (const e of endpointErrors) console.error(`- ${e}`);
  process.exit(1);
}

const candidates = JSON.parse(readFileSync("knowledge/relations/_candidates.json", "utf8"));
const relations = JSON.parse(readFileSync("knowledge/relations/relations.json", "utf8"));
const reviewPath = "knowledge/relations/_reviews.jsonl";
const reviews = readFileSync(reviewPath, "utf8").split(/\r?\n/).filter(Boolean);
const haveCand = new Set(candidates.candidates.map((c) => c.id));
const haveEdge = new Set(relations.edges.map((e) => e.relation_id));
const haveReview = new Set(reviews.map((line) => JSON.parse(line).relation_id));
let addedEdges = 0, addedCands = 0;

for (const edge of EDGES) {
  if (!haveCand.has(edge.id)) {
    candidates.candidates.push({ id: edge.id, subject: edge.subject, predicate_candidate: edge.predicate, object: edge.object, source_id: SOURCE_ID, source_span: edge.span, evidence: edge.evidence, status: "formal_kds", contract_status: "kds_16", note: edge.note });
    addedCands++;
  }
  if (!haveEdge.has(edge.id)) {
    relations.edges.push({ relation_id: edge.id, subject: edge.subject, predicate: edge.predicate, object: edge.object, source_id: SOURCE_ID, source_span: edge.span, evidence: edge.evidence, confidence: edge.confidence, claim_scope: edge.claim_scope });
    addedEdges++;
  }
  if (!haveReview.has(edge.id)) {
    reviews.push(JSON.stringify({ relation_id: edge.id, predicate: edge.predicate, verdict: "supported", reviewed: true, review_method: "KDS_16_semantic_reading", contract: "kds-16", domain_range_ok: true, kds_status: "covered", claim_scope: edge.claim_scope, reason: `${edge.note}KDS ${edge.predicate} 的 domain/range 与本边两端卡类型相符。`, source_id: SOURCE_ID, source_span: edge.span }));
  }
}
for (const gap of PREDICATE_GAP) {
  if (!haveCand.has(gap.id)) { candidates.candidates.push({ id: gap.id, subject: gap.subject, predicate_candidate: gap.predicate, object: gap.object, source_id: SOURCE_ID, source_span: gap.span, evidence: gap.evidence, status: "unsupported", contract_status: "predicate_gap", note: gap.note }); addedCands++; }
  if (!haveReview.has(gap.id)) reviews.push(JSON.stringify({ relation_id: gap.id, predicate: gap.predicate, verdict: "unsupported", reviewed: true, review_method: "KDS_16_semantic_reading", contract: "kds-16", kds_status: "evidence_insufficient", domain_range_ok: false, claim_scope: "source_claim", reason: gap.note, source_id: SOURCE_ID, source_span: gap.span }));
}
for (const rel of BLOCKED) {
  if (!haveCand.has(rel.id)) { candidates.candidates.push({ id: rel.id, subject_text: rel.subject_text, predicate_candidate: rel.predicate, object: rel.object, object_text: nameOf(rel.object), source_id: SOURCE_ID, source_span: rel.span, evidence: rel.evidence, status: "blocked_endpoint", contract_status: "kds_16", blocked_by: rel.blocked_by, note: rel.note, unblock_action: rel.unblock_action }); addedCands++; }
  if (!haveReview.has(rel.id)) reviews.push(JSON.stringify({ relation_id: rel.id, predicate: rel.predicate, verdict: "blocked", reviewed: true, review_method: "KDS_16_semantic_reading", contract: "kds-16", kds_status: "endpoint_missing", domain_range_ok: false, claim_scope: "source_claim", reason: rel.note, source_id: SOURCE_ID, source_span: rel.span }));
}

// 卡片关系段回写：只改本章受边/缺口影响的卡，口径由关系层派生。
const ch13Ku = new Set(manifest.cards.map((c) => c.ku_id));
const noteById = new Map(candidates.candidates.map((c) => [c.id, c.note]));
const byEndpoint = new Map();
for (const edge of relations.edges) {
  if (edge.source_id !== SOURCE_ID) continue;
  for (const [self, other, dir] of [[edge.subject, edge.object, "out"], [edge.object, edge.subject, "in"]]) {
    if (!ch13Ku.has(self)) continue;
    if (!byEndpoint.has(self)) byEndpoint.set(self, []);
    byEndpoint.get(self).push({ edge, other, dir });
  }
}
for (const gap of PREDICATE_GAP) for (const self of [gap.subject, gap.object]) if (ch13Ku.has(self)) { if (!byEndpoint.has(self)) byEndpoint.set(self, []); byEndpoint.get(self).push({ gap }); }
for (const rel of BLOCKED) if (ch13Ku.has(rel.object)) { if (!byEndpoint.has(rel.object)) byEndpoint.set(rel.object, []); byEndpoint.get(rel.object).push({ blocked: rel }); }
const PRED_LABEL = { creation: "创作者", commission: "委托人", kinship: "亲缘", mentorship: "师承" };
let rewritten = 0;
for (const card of manifest.cards) {
  const items = byEndpoint.get(card.ku_id) ?? [];
  if (!items.length) continue;
  const text = readFileSync(card.card, "utf8");
  const start = text.indexOf("## 关系");
  const end = text.indexOf("## 验证状态");
  if (start < 0 || end < 0 || end < start) throw new Error(`${card.slug}: 找不到关系段`);
  const out = [];
  for (const item of items) {
    if (item.edge) {
      const e = item.edge;
      const label = PRED_LABEL[e.predicate] ?? e.predicate;
      out.push(item.dir === "out"
        ? `- \`${e.predicate}\`（${label}）→ ${nameOf(item.other)}：${e.claim_scope}，${e.source_span}。${noteById.get(e.relation_id) ?? ""}`
        : `- ${nameOf(item.other)} → 本卡，\`${e.predicate}\`（${label}）：${e.claim_scope}，${e.source_span}。${noteById.get(e.relation_id) ?? ""}`);
    } else if (item.gap) {
      out.push(`- 未建边（谓词缺口 \`${item.gap.id}\`）：${item.gap.note}`);
    } else if (item.blocked) {
      out.push(`- 未建边（端点缺失 \`${item.blocked.id}\`）：${item.blocked.note}${item.blocked.unblock_action}`);
    }
  }
  const next = `${text.slice(0, start)}## 关系\n\n${out.join("\n")}\n\n${text.slice(end)}`;
  if (next !== text) { writeFileSync(card.card, next, "utf8"); rewritten++; }
}

const pending = candidates.candidates.filter((c) => c.status === "candidate_predicate_pending").length;
const unsupported = candidates.candidates.filter((c) => c.status === "unsupported").length;
const blockedCount = candidates.candidates.filter((c) => c.status === "blocked_endpoint").length;
const gapCount = candidates.candidates.filter((c) => c.status === "unsupported" && c.contract_status === "predicate_gap").length;
candidates.generated = DATE;
candidates.note = `${relations.edges.length} 条 formal_kds；${pending} 条 candidate_predicate_pending；${unsupported} 条 unsupported（其中 ${gapCount} 条 predicate_gap）；${blockedCount} 条 blocked_endpoint。`;
relations.generated = DATE;
relations.candidate_relations_pending = pending;
relations.evidence_insufficient_relations = unsupported;
relations.insufficient_by_reason = { evidence_insufficient: unsupported - gapCount, predicate_gap: gapCount };
writeFileSync("knowledge/relations/_candidates.json", `${JSON.stringify(candidates, null, 2)}\n`, "utf8");
writeFileSync("knowledge/relations/relations.json", `${JSON.stringify(relations, null, 2)}\n`, "utf8");
writeFileSync(reviewPath, `${reviews.join("\n")}\n`, "utf8");
console.log(`added_edges=${addedEdges} added_candidates=${addedCands} edges=${relations.edges.length} candidates=${candidates.candidates.length} reviews=${reviews.length} pending=${pending} unsupported=${unsupported} blocked=${blockedCount} predicate_gap=${gapCount} cards_rewritten=${rewritten}`);
