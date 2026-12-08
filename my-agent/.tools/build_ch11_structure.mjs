// 第 11 章结构层（Topic + Theme）生成器。
// 只写第 11 章新增的 9 个 Topic 与 4 个 Theme；Dimension / Domain / 元层 Theme 的成员另行更新。
// 设计纪律（沿 ch10/ch12）：
//   1) Topic 按「地区 + 分析问题」切，不照抄小节标题；德国段按「机构理论线 / 重工业线」拆两 Topic。
//   2) 每张第 11 章卡片必须恰好进一个 Topic（222 张全部单归属），漏一张或重一张即抛错。
//   3) 史料层 Topic 不进历史 Theme，而挂到既有的元层 theme-source-apparatus。
//   4) 角色默认由类型派生（ROLE_BY_TYPE），本章无覆盖。
import { writeFileSync, readFileSync, readdirSync } from "node:fs";

const DATE = "2026-12-06";
const CH11_SLUGS = (() => {
  const out = [];
  for (const file of readdirSync("knowledge/batch/specs-ch11").filter((f) => f.endsWith(".json")).sort()) {
    for (const card of JSON.parse(readFileSync(`knowledge/batch/specs-ch11/${file}`, "utf8")).cards) {
      out.push({ slug: card.slug, type: card.type, summary: card.sentence_summary });
    }
  }
  return out;
})();
const TYPE_DIR = {
  person: "persons", institution: "institutions", place: "places", work: "works",
  publication: "publications", term: "terms", procedure: "procedures", event: "events",
  culture: "cultures", polity: "polities",
};
const TYPE_OF = new Map(CH11_SLUGS.map((c) => [c.slug, c.type]));
const KU_OF = new Map(CH11_SLUGS.map((c) => [c.slug, `${TYPE_DIR[c.type]}/${c.slug}`]));
const SUMMARY_OF = new Map(CH11_SLUGS.map((c) => [c.slug, c.summary]));
const TITLE_OF = new Map(
  CH11_SLUGS.map((c) => {
    const text = readFileSync(`knowledge/units/${KU_OF.get(c.slug)}.md`, "utf8");
    return [c.slug, (text.match(/^title:[ ]*"(.+)"$/m)?.[1] ?? c.slug).replaceAll('"', "”")];
  }),
);

const ROLE_BY_TYPE = {
  person: "key_person", institution: "key_institution", place: "geographical_context",
  work: "key_work", publication: "representative_work", term: "term_anchor",
  procedure: "procedure", event: "evidence_event", culture: "key_culture", polity: "historical_context",
};
const ROLE_OVERRIDE = {};

function noteOf(slug) {
  const summary = SUMMARY_OF.get(slug) ?? "";
  let text = summary.split(/[；。]/)[0];
  if (text.length > 46) {
    const cut = text.slice(0, 46);
    const at = Math.max(cut.lastIndexOf("，"), cut.lastIndexOf("、"));
    text = at > 20 ? cut.slice(0, at) : cut;
  }
  return `${text.replace(/[，、]$/, "").replaceAll('"', "”")}。`;
}

const TOPICS = [
  {
    slug: "ch11-france-expositions",
    id: "topic-ch11-france-expositions",
    title: "法国：帝国、世博体系与工程国家",
    question: "从拿破仑三世的巴黎改造到 1889 年的埃菲尔铁塔，法国把「设计」做成了什么样的国家工程？世博会、百货公司、施耐德的重工业与歌剧院，是同一套帝国品位的四个出口吗？",
    members: [
      "napoleon-iii", "leon-de-laborde", "de-lunion-des-arts-et-de-lindustrie", "exposition-universelle-1855",
      "haussmann", "palais-garnier", "bon-marche", "printemps", "louvre-department-store",
      "louis-charles-boileau", "gustave-eiffel", "eiffel-tower", "exposition-universelle-1867",
      "edwin-chadwick", "exposition-universelle-1878", "galerie-des-machines-1878",
      "exposition-universelle-1889", "galerie-des-machines-1889", "ferdinand-dutert", "victor-contamin",
      "schneider-et-cie", "adolphe-schneider", "eugene-schneider", "le-creusot", "corliss-steam-engine",
      "colbert", "jean-leon-gerome", "eugenie-empress",
    ],
    boundary:
      "本 Topic 收简介段（L8—L18）与法国段（L26—L60）：第二帝国与巴黎改造、1855／1867／1878／1889 四届世博会及其两个机器画廊、百货公司三店、施耐德公司与其重工业、以及拉贝德、科尔贝尔、查德威克等政策语境人物。它**不收**法国的插图期刊与海报（归 `topic-ch11-france-graphics`）。\n\n四条判断：① 四届世博会是并列的事件卡，本库不写成「进步的四个阶段」；② 蓬马歇的室内设计语义在关系层登记为谓词缺口（设计对象「室内」未立卡），本 Topic 只收机构卡；③ 科里斯蒸汽机是费城博览会展品、施耐德复制件，按 `work` 记，不归入任何一届世博会卡；④ 欧仁妮皇后与杰罗姆是**趣味与东方主义的语境人物**，卡片按 `person` 记，不参与世博工程线。",
    evidence: "二十八张卡均为第 11 章单源 `source_backed`；帝国与改造在 L14—L26，世博体系在 L30—L58，施耐德与乐魁索在 L46—L58。",
  },
  {
    slug: "ch11-france-graphics",
    id: "topic-ch11-france-graphics",
    title: "法国的图像供给：插图期刊、连环插图与海报",
    question: "法国这一段把画报月刊、普及版小说插图与石版海报写进同一节，它们共享的是哪一套图像生产机制——木刻与石版、印刷商、还是收藏风潮？",
    members: [
      "magasin-pittoresque", "edouard-charton", "le-magazin-universel", "musee-des-familles",
      "lillustration", "tour-du-monde", "gil-blas", "jean-gigoux", "don-quichotte-1836",
      "tony-johannot", "jj-grandville", "paul-gavarni", "imprimerie-chaix", "eugene-rimmel",
      "henri-gray", "les-affiches-illustres", "ernest-maindron", "cherettes", "toulouse-lautrec",
      "moulin-rouge-poster", "theophile-alexandre-steinlen", "guillot-brothers-milk-poster",
      "charles-verneau", "alfonse-mucha",
    ],
    boundary:
      "本 Topic 只收 `## 期刊、书籍和招贴`（L62—L113）：查顿的三刊一报、吉尔·布拉斯与堂吉诃德的插图系统、柴思印刷公司、马德隆的海报研究、谢雷特遗产（可人儿）、劳特累克与斯泰因勒的海报。它**不收**世博体系与施耐德（归上一 Topic）。\n\n四条判断：① 插图期刊与普及版小说是两条出版线，源文以木刻技术相接，本库不把它们合并成「通俗出版」一卡；② `cherettes` 是 `term` 卡（谢雷特笔下的女性形象类称），谢雷特本人未立卡（跨章未立，源文只评述其遗产），不为其建边；③ 斯泰因勒牛奶海报的正文年份（1894）与图注年份（1895）异，卡片按源文异常照录，不取舍；④ 穆查在本章只作「第三位海报艺术家」的对照人物，按 `person` 记，海报作品未在本章出现，不建边。",
    evidence: "二十四张卡均为第 11 章单源 `source_backed`；期刊与书籍插图在 L62—L70，海报在 L72—L110。",
  },
  {
    slug: "ch11-germany-applied-arts",
    id: "topic-ch11-germany-applied-arts",
    title: "德国的机构线：关税同盟、创办期与应用艺术装置",
    question: "德国在 1871 年统一之前靠什么追英国——关税同盟、博览会、博物馆、杂志还是协会？「实用艺术」这套装置是谁在操作？",
    members: [
      "deutscher-zollverein", "kunstgewerbe", "grunderzeit", "bayerischer-kunstgewerbeverein",
      "die-deutsche-kunst-und-kunstindustrie-ausstellung-1876", "philadelphia-centennial-exhibition-1876",
      "deutsche-kunstgewerbeverein-1886", "julius-lessing", "justus-brinckmann", "mitchell-schwarzer",
      "kunstgewerbeblatt", "kunst-und-gewerbe", "john-heskett", "august-borsig", "borsig-locomotive-works",
    ],
    boundary:
      "本 Topic 收 `## ·德国` 前半（L115—L129）：关税同盟与水晶宫参展、创办期与 1876 年德国艺术与工业博览会、应用艺术协会体系、莱辛与布林克曼两位馆长、两份应用艺术杂志、海斯科特与施瓦策尔两位现代学者、以及博西格机车厂这一早期工业样本。它**不收**西门子与克虏伯的重工业线（归下一 Topic）。\n\n三条判断：① `kunstgewerbe` 与 `grunderzeit` 是两张 `term` 卡，前者是分析范畴、后者是历史分期名，不合并；② 莱辛与埃特尔伯格在德奥两段被写成对立面（反历史主义 vs 历史典范），跨章对照只记语义，不建边；③ 费城百年博览会展是德国板块表现糟糕的**参照事件**，按 `event` 记 `evidence_event`，不写成德国史的节点。",
    evidence: "十五张卡均为第 11 章单源 `source_backed`；关税同盟与创办期在 L117—L123，博物馆与杂志在 L125—L129。",
  },
  {
    slug: "ch11-germany-heavy-industry",
    id: "topic-ch11-germany-heavy-industry",
    title: "德国的重工业线：西门子、克虏伯与远洋客轮",
    question: "从发电机到无缝钢车轮再到威廉大王号的四个烟囱，德国大企业的「设计」是谁在做——工程师、公司还是皇帝的海军雄心？",
    members: [
      "siemens-halske", "werner-siemens", "alexander-graham-bell", "friedrich-krupp", "alfred-krupp",
      "krupp", "essen", "vickers", "armstrong-company", "kiel-shipyard", "wilhelm-i", "wilhelm-ii",
      "fritz-krupp", "hamburg-amerika-line", "north-german-lloyd", "vulcan-shipyards",
      "kaiser-wilhelm-der-grosse", "great-eastern", "johann-poppe",
      "nordwestdeutsche-gewerbe-und-industrieausstellung-1890", "bremen-baroque",
    ],
    boundary:
      "本 Topic 收 `## ·德国` 后半（L131—L155）：西门子-哈尔斯克的电机与电话、克虏伯三代与武器帝国、埃森、英国竞争者威克士与阿姆斯特朗、威廉二世的海军建设、北德劳埃德与伏尔甘船厂的远洋客轮、波佩的室内设计与「不莱梅的巴洛克」。它**不收**应用艺术机构线（归上一 Topic）。\n\n四条判断：① 克虏伯家族三代与公司卡分建，亲缘边在关系层（两条 kinship），本 Topic 不写「家族企业」叙事；② `great-eastern` 出现在源文里国别误置（「布鲁塞尔的大东方号」），卡片按源文异常照录，只作比较参照；③ 北德劳埃德预订客轮的委托语义因委托方为机构而卡在 commission 的 domain 上，关系层登记缺口，本 Topic 不代写委托关系；④ `bremen-baroque` 是 `term` 卡（波佩的室内风格名），与 `johann-poppe` 人物卡分建。",
    evidence: "二十一张卡均为第 11 章单源 `source_backed`；电气与电话在 L131—L141，克虏伯在 L143—L149，客轮与波佩在 L151—L155。",
  },
  {
    slug: "ch11-habsburg-bentwood",
    id: "topic-ch11-habsburg-bentwood",
    title: "奥匈与奥地利：双元帝国、曲木体系与维也纳应用艺术装置",
    question: "一个多民族农业帝国为什么出了索耐特曲木与罗伯麦玻璃这两条「工业化的手工艺」线？博物馆—学校—公司的铁三角是怎样建起来的？",
    members: [
      "austro-hungarian-empire", "franz-josef", "michael-thonet", "gebruder-thonet", "thonet-chair-no-14",
      "metternich", "jacob-bentwood-company", "joseph-kohn-company",
      "original-austrian-bentwood-furniture-company", "vienna-world-exposition-1873",
      "austrian-museum-of-art-and-industry", "rudolf-eitelberger", "kunstgewerbeschule-vienna",
      "j-l-lobmeyr", "josef-lobmeyr-1792", "ludwig-lobmeyr", "josef-lobmeyr-1828", "emperor-ferdinand",
      "teophilus-hansen", "friedrich-von-schmidt", "josef-von-storck", "vienna-style",
      "lobmeyr-cut-glass-decanter-1867",
    ],
    boundary:
      "本 Topic 收 `## ·奥匈帝国`（L159—L161）与 `## ·奥地利`（L165—L210）：双元帝国的政治框架、索耐特与曲木体系（含三家仿制公司）、1873 年维也纳世博会、奥地利艺术与工业博物馆及其附属学校、罗伯麦玻璃与王室委托、以及汉森／施密特／施多尔克三位为公司工作的设计师。它**不收**匈牙利与捷克（归 `topic-ch11-hungary-bohemia`）。\n\n四条判断：① `austro-hungarian-empire` 是 `polity` 卡，只作政治框架背景，不为它指派设计史角色；② 索耐特父子与公司的归属语义（创办、第 14 号椅创作）在关系层（缺口 + `creation` 边），本 Topic 不写「索耐特发明曲木」这类单因叙事；③ 罗伯麦同名父子两卡以生年区分，亲缘边在关系层；④ 费迪南皇帝与弗兰茨·约瑟夫的两笔王室委托对象未立卡，关系层按端点缺失登记，本 Topic 不代写委托关系。",
    evidence: "二十三张卡均为第 11 章单源 `source_backed`；帝国框架在 L159—L161，曲木在 L165—L188，博物馆与玻璃在 L193—L210。",
  },
  {
    slug: "ch11-hungary-bohemia",
    id: "topic-ch11-hungary-bohemia",
    title: "匈牙利与捷克王室领地：教育装置、电气公司与最早的汽车",
    question: "在「几乎没有工业化」的帝国东翼，布达佩斯与比尔森各自做出了什么——博物馆与学校、交流电照明、机枪，还是中欧第一辆汽车？",
    members: [
      "budapest-museum-of-applied-art", "hungarian-school-of-arts-and-crafts", "josef-baron-eotvos",
      "hungarian-applied-arts-society", "muveszi-ipar", "magyar-iparmuveszet", "ganz-company",
      "karoly-zipernowsky", "miksa-dery", "otto-blathy", "kalman-kando", "emil-ritter-von-skoda",
      "skoda-works", "skoda-machine-gun-1893", "ignac-sustala", "sustala-and-company",
      "prasident-car", "hans-ledwinka", "edmund-rumpler", "nesseldorfer-wagenbau",
    ],
    boundary:
      "本 Topic 收 `## ·匈牙利`（L214—L222）与 `## 捷克王室领地`（L226—L238）：布达佩斯应用艺术博物馆与艺术学院、爱奥特沃斯与两份匈牙利应用艺术期刊、岗茨公司的电气产品线、斯柯达与机枪、苏斯塔拉公司与「总裁」汽车、路德维卡与路普乐两位设计师。它**不收**奥地利段（归上一 Topic）。\n\n四条判断：① 匈牙利与捷克合并为**「帝国东翼工业化尝试」的问题并列**，不声称两地同一运动；② 变压器发明因对象未立卡，关系层按端点缺失登记（三位工程师联名），本 Topic 不代写发明归属；③ 「总裁」汽车与机枪的机构创作语义卡在 creation 的 domain 上，关系层记缺口；④ 本茨的辉腾汽车只作「总裁」的灵感参照，本茨本人不立卡。",
    evidence: "二十张卡均为第 11 章单源 `source_backed`；匈牙利在 L214—L222，捷克在 L226—L238。",
  },
  {
    slug: "ch11-italy",
    id: "topic-ch11-italy",
    title: "意大利：铁路与机车、光学器具与三大画报",
    question: "一个南北分裂、1871 年才统一的国家，靠什么补工业化——机车国产化、技术协会与理工大学，还是三大插图周刊的图像供给？",
    members: [
      "ansaldo", "franco-tosi-company", "ernesto-breda-company", "ansaldo-locomotive-1880",
      "societa-incorragiamento-milano", "politecnico-di-milano", "royal-industrial-museum-turin",
      "pirelli-company", "ignacio-porro", "angelo-salmoiraghi", "ofcina-salmoiraghi",
      "eugenio-cassina", "milan-national-exhibition-1881", "lillustrazione-italiana", "emilio-treves",
      "luigi-bompard", "pietro-scoppetta", "ettore-ximenes", "la-tribuna-illustrata", "aleardo-terzi",
      "basilio-cascella", "la-domenica-del-corriere", "achille-beltrame",
    ],
    boundary:
      "本 Topic 收 `## ·意大利` 整段（L244—L282）：安萨尔多与两家机车厂、米兰激励协会与理工大学、都灵皇家工业博物馆、倍特力、保罗与萨马拉奇的光学线、卡西诺的车厢家具、1881 年米兰国家展、以及《意大利图画》《论坛画报》《星期天邮报》三大画报及其插图师。它**不收**斯堪的纳维亚与希腊（归各自 Topic）。\n\n四条判断：① 机构创办（激励协会由群体创办）与接管（萨马拉奇接管公司）语义在关系层分别按端点缺失与谓词缺口登记，本 Topic 不代写；② 三家画报分建三卡，特乌斯创办《意大利图画》的 `creation` 边在关系层；③ 贝尔特拉姆与特兹在里科尔迪的受雇语义为谓词缺口（雇主卡复用 ch12），不硬凑；④ 1881 年米兰国家展是「展品依旧高度装饰」的**批评语境**，按 `event` 记，不写成意大利设计的起点。",
    evidence: "二十三张卡均为第 11 章单源 `source_backed`；工业与机构在 L248—L270，画报在 L272—L282。",
  },
  {
    slug: "ch11-scandinavia",
    id: "topic-ch11-scandinavia",
    title: "斯堪的纳维亚：复兴风格、玻璃陶瓷厂与通讯工业",
    question: "四个农业占主导的国家，怎么同时产出维京复兴的雕绘松木椅、七十家玻璃厂、和一台被认作最早的打字机的「写作球」？",
    members: [
      "viking-revival-style", "karelia-style", "kensavik-carved-pine-chair-1900",
      "nordic-industrial-agricultural-art-exhibition-1888", "martin-nyrop", "malling-hansen",
      "skrivekugle", "hagafors-chair-factory", "nassjo-chair-factory", "fritz-hansen-company",
      "kosta", "reijmyre-glassworks", "hadeland-glassworks", "iittala", "orrefors", "rorstrand",
      "royal-porcelain-factory-copenhagen", "gustavsberg-porcelain-factory", "bing-grondahl",
      "arabia-porcelain-factory", "arabia-decorative-vase-1902", "fiskars", "lars-magnus-ericsson",
      "lm-ericsson-company", "ericsson-telephone-1893",
    ],
    boundary:
      "本 Topic 只收 `## · 斯堪的纳维亚`（L286—L360）：维京复兴与卡雷利亚两种风格名、1888 年哥本哈根博览会与厄若普、写作球、瑞典两家制椅厂与弗里茨·汉森、瑞典与挪威的玻璃厂和丹麦芬兰的陶瓷厂、菲斯卡的铁器扩张、以及爱立信的电话体系。它**不收**任何其他地区段。\n\n四条判断：① `viking-revival-style` 与 `karelia-style` 是两张风格命题卡（term），本库不据此给任何具体器物归类；② 肯萨维可椅与阿拉比花瓶的机构/个人创作语义在关系层分别按端点缺失与缺口登记；③ 玻璃与陶瓷厂按 `institution` 逐厂分建，源文未给厂际承继关系，不连厂史；④ 爱立信公司 1878 年起产电话的语义，卡片按源文记于 products 字段，不为其建 creation 边。",
    evidence: "二十五张卡均为第 11 章单源 `source_backed`；风格与博览会在 L288—L298，器物与工厂在 L300—L322，爱立信在 L332—L360。",
  },
  {
    slug: "ch11-greece",
    id: "topic-ch11-greece",
    title: "希腊：巴伐利亚统治、大国理想与一个迟到的工业国",
    question: "一个 1832 年才由列强条约造出来的君主国，为什么把设计史写成了「印刷、报纸和广告」——它工业化的答案在哪？",
    members: [
      "philiki-etaireia", "otto-von-wittelsbach", "ioannis-kolettis", "megali-idea",
      "kharilaos-trikoupis", "artemis-yagou", "athens-school-of-arts", "greek-pavilion-1851",
      "reverend-agathangelos", "olympia-national-exhibitions", "ambroise-firmin-didot",
      "didot-greek-typeface-1805", "gerry-leonidas", "ephemeris", "hermes-the-scholar",
      "salpinx-hellenike", "hellenikos-tachydromos", "maria-nicholas", "auge-newspaper",
      "klimis-mastoridis",
    ],
    boundary:
      "本 Topic 收 `## ·希腊` 整段（L364—L416）：友谊社与独立战争、巴伐利亚统治与大国理想、特科皮斯的现代化政党、雅格的工业化判断、雅典艺术学院、1851 年希腊场馆与奥林匹亚国展、迪多特希腊字体、以及早期报刊与广告装置。它**不收**文献综述段（归史料层 Topic）。\n\n四条判断：① `megali-idea` 是 `term` 卡（政治纲领），不写成设计观念；② 希腊场馆是 1851 年水晶宫的**边缘参照事件**，按 `event` 记，其工艺（教会木雕）未逐件立卡；③ 迪多特的字体 `creation` 边在关系层，早期报刊（Ephemeris、Salpinx 等）源文未给创办人，不建边；④ 雅格与列奥尼达斯、马斯特里迪斯、尼古拉斯是现代学者（仍按本章人物卡记），他们的现代著作另入史料层 Topic，人物卡不重复。",
    evidence: "二十张卡均为第 11 章单源 `source_backed`；政治与工业化在 L364—L386，印刷与字体在 L390—L416。",
  },
  {
    slug: "ch11-source-apparatus",
    id: "topic-chapter-11-sources",
    title: "本章的史料装置：文献综述、书目分组与网络资料",
    question: "这一章的「英国之外的欧洲」建立在哪些著作上？综述、各国书目、章节、论文与网络资料各是什么著录层级？",
    members: [
      "emergence-of-industrial-societies-cipolla", "book-typography-day-1966", "the-poster-in-history-gallo",
      "ephemeral-vistas-greenhalgh", "history-of-industrial-design-1851-1918",
      "a-history-of-graphic-design-meggs", "railways-economic-development-western-europe",
      "the-poster-weill", "schneider-et-cie-dangio", "the-house-of-krupp-batty",
      "design-in-germany-1870-1918", "rise-of-popular-antimodernism-germany",
      "thonet-150-years-of-furniture", "il-disegno-del-prodotto-industriale",
      "italian-design-1870-to-the-present", "a-concise-history-of-greece-clogg",
      "fragile-innovation-yagou", "innovation-in-an-industrial-late-comer",
      "a-primer-on-greek-type-design", "the-poster-as-art-collins",
      "the-design-prototype-as-artistic-boundary", "a-history-of-twentieth-century-greek-advertising",
      "greek-font-society-website",
    ],
    boundary:
      "本 Topic 只收 `## · 参考文献` 以下（L420—L542）的 23 部著作、论文与网络资料，作元层证据装置。\n\n五条纪律：① 现代学者不另立人物卡（Cipolla、Heskett、Yagou、Leonidas 等在正文段已按本章人物卡记，书目里只进 `chicago_citation`）；② 书目按国家再分节，这是**著录分组**而非历史分期；③ 多条书目跨行／跨页切裂（Greenhalgh 跨 L450/L456、Batty 综述跨 L422/L424、Davis 章 跨 L526/L528），引文只取单行，跨行拼合写进 `gaps`；④ `il-disegno-del-prodotto-industriale` 的综述年份（1870—1918）与书目年份（1860—1980）差异照录不取舍；⑤ 本 Topic 挂元层 `theme-source-apparatus`，不进本章历史 Theme。",
    evidence: "二十三张卡均为第 11 章单源 `bibliographic_fact`；综述在 L422—L424，各国书目在 L426—L522，章节／论文／学位论文／网络资料在 L524—L542。",
  },
];

const THEMES = [
  {
    slug: "ch11-exposition-state",
    id: "theme-ch11-exposition-state",
    title: "帝国与展览：法国的世博体系、巴黎与图像供给",
    statement:
      "本章开头用法国回答「水晶宫之后谁来接棒」：拿破仑三世把展览做成国家工程，奥斯曼把首都做成现代都市，百货公司把中产阶级做成消费者，施耐德把工程做成出口品；与此同时，画报月刊、普及版小说与石版海报把图像做成了可以批量供给的商品。四届世博会与两条图像线共用同一批技术——铁、玻璃、木刻与石版。",
    topics: [
      ["topic-ch11-france-expositions", "工程的一端：世博体系、巴黎改造与重工业。"],
      ["topic-ch11-france-graphics", "图像的一端：插图期刊、连环插图与海报。"],
    ],
    boundary:
      "本 Theme 收法国整章（简介段 + 法国段），**不收**德奥的重工业与应用艺术机构（归「工业权力」），**不收**北欧与后发国家。\n\n两条判断：① 世博体系与图像供给在本 Theme 内并列，不写「展览催生画报」的因果；② 施耐德的科里斯蒸汽机与费城博览会是跨章参照（1876 年费城展同时出现在德国段），本 Theme 只按法国视角收卡，不重复收德国段参照语义。",
    evidence: "两个 Topic 共五十二张卡，均为第 11 章单源 `source_backed`；叙述集中在 L8—L113。",
  },
  {
    slug: "ch11-industrial-power",
    id: "theme-ch11-industrial-power",
    title: "工业权力：德国与奥地利的重工业、应用艺术装置与曲木体系",
    statement:
      "本章材料最密的两段给了德意志与哈布斯堡：德国用关税同盟、博览会、博物馆—杂志—协会的「实用艺术」装置追赶英国，同时让西门子与克虏伯这样的公司在电力和武器上建立世界领导权；奥地利则把曲木椅做成第一种真正国际化的工业家具，并用博物馆—学校—公司的铁三角复制英国范例。两条线的共同点是「设计被组织进国家与公司的机器里」。",
    topics: [
      ["topic-ch11-germany-applied-arts", "机构的一端：关税同盟、创办期与应用艺术装置。"],
      ["topic-ch11-germany-heavy-industry", "机器的一端：西门子、克虏伯与远洋客轮。"],
      ["topic-ch11-habsburg-bentwood", "帝国的一端：双元帝国、曲木体系与维也纳装置。"],
    ],
    boundary:
      "本 Theme 收德奥整段，**不收**匈牙利与捷克（归「后发工业化」）——虽同属哈布斯堡政治框架，源文分节且问题不同。\n\n三条判断：① 「机构线」与「重工业线」是本库的分析切分，源文同章连叙，切分只为可核验；② 莱辛与埃特尔伯格的路线分歧跨本 Theme 两个 Topic，对照语义记于卡内，不建边；③ 克虏伯与施耐德（法国）的相似性是源文明写的比较，本 Theme 不跨 Theme 建边，只在卡内记对照。",
    evidence: "三个 Topic 共五十九张卡，均为第 11 章单源 `source_backed`；叙述集中在 L115—L210。",
  },
  {
    slug: "ch11-late-industrializers",
    id: "theme-ch11-late-industrializers",
    title: "后发工业化：匈牙利—捷克、意大利与希腊",
    statement:
      "本章把三个「迟到的工业国」并列：匈牙利与捷克在农业帝国东翼做出电气公司与机枪汽车，意大利靠机车国产化、技术协会与三大画报补课，希腊直到世纪末仍以印刷报纸和广告回答工业化问题。它们共同的参照是英国的博物馆—学校—博览会装置，共同的落差是制造业深度不足、图像与文本先行。",
    topics: [
      ["topic-ch11-hungary-bohemia", "帝国东翼：教育装置、电气公司与最早的汽车。"],
      ["topic-ch11-italy", "南翼：铁路与机车、光学器具与三大画报。"],
      ["topic-ch11-greece", "东翼：巴伐利亚统治、大国理想与印刷广告。"],
    ],
    boundary:
      "本 Theme 收三个后发地区，**不收**法国与德奥（归前两个 Theme），**不收**斯堪的纳维亚（虽同为后发，源文单列且问题不同，归「北欧」）。\n\n三条判断：① 「后发」是雅格对希腊的分析用语与本章总体叙述，不是本库对三地的统一评级；② 匈牙利与捷克、土耳其与美国一类**合并 Topic**是问题并列，不声称地区间有传播关系；③ 希腊段以印刷广告而非工业产品作答，这是源文的叙述结构，本 Theme 不写成「希腊没有设计」。",
    evidence: "三个 Topic 共六十三张卡，均为第 11 章单源 `source_backed`；叙述集中在 L212—L238、L240—L282、L362—L416。",
  },
  {
    slug: "ch11-nordic-variant",
    id: "theme-ch11-nordic-variant",
    title: "北欧的变体：复兴风格、玻璃陶瓷厂与通讯工业",
    statement:
      "斯堪的纳维亚在本章单列，因为它同时走两条路：一条是维京复兴与卡雷利亚的民族形式，一条是玻璃、陶瓷、制椅与电话的出口工业。民族形式提供叙事，工业产能提供商品——爱立信的电话与肯萨维可的雕绘椅在源文里同章并置，互不隶属。",
    topics: [
      ["topic-ch11-scandinavia", "单一 Topic：风格名、工厂群与电话体系。"],
    ],
    boundary:
      "本 Theme 只收斯堪的纳维亚段，**不收**任何其他地区。\n\n两条判断：① 本 Theme 只含一个 Topic，是源文单列一节的结构事实，不为凑对称而拆分；② 两种风格命题卡不作为任何工厂产品的归类标签。",
    evidence: "一个 Topic 共二十五张卡，均为第 11 章单源 `source_backed`；叙述集中在 L284—L360。",
  },
];

const assigned = new Set();
for (const topic of TOPICS) {
  for (const slug of topic.members) {
    if (assigned.has(slug)) throw new Error(`卡片被两个 Topic 同时收录：${slug}`);
    if (!TYPE_OF.has(slug)) throw new Error(`Topic ${topic.id} 引用了不存在的第 11 章卡片：${slug}`);
    assigned.add(slug);
  }
}
const unassigned = CH11_SLUGS.map((c) => c.slug).filter((s) => !assigned.has(s));
if (unassigned.length) throw new Error(`${unassigned.length} 张第 11 章卡未进任何 Topic：${unassigned.join(", ")}`);

const topicIds = new Set(TOPICS.map((t) => t.id));
for (const theme of THEMES) {
  for (const [id] of theme.topics) if (!topicIds.has(id)) throw new Error(`Theme ${theme.id} 引用了不存在的 Topic：${id}`);
}
const themed = new Set(THEMES.flatMap((t) => t.topics.map(([id]) => id)));
const EXTERNAL_MEMBERSHIP = { "topic-chapter-11-sources": "theme-source-apparatus" };
for (const id of topicIds) {
  if (themed.has(id)) continue;
  if (!EXTERNAL_MEMBERSHIP[id]) throw new Error(`Topic ${id} 未挂到任何 Theme`);
  console.log(`topic ${id} -> ${EXTERNAL_MEMBERSHIP[id]}（元层，手工挂接）`);
}

const roleOf = (slug, topic) => {
  const override = ROLE_OVERRIDE[slug];
  if (override) return override;
  const type = TYPE_OF.get(slug);
  return topic.roleFor?.[type] ?? ROLE_BY_TYPE[type];
};

for (const topic of TOPICS) {
  const members = topic.members.map((slug) => ({
    ku: `units/${KU_OF.get(slug)}`,
    role: roleOf(slug, topic),
    note: noteOf(slug),
    title: TITLE_OF.get(slug),
  }));
  const front = [
    "---",
    `id: "${topic.id}"`,
    `title: "${topic.title}"`,
    'type: "topic"',
    'status: "active"',
    `created: "${DATE}"`,
    `updated: "${DATE}"`,
    `research_question: "${topic.question}"`,
    "members:",
    members.map((m) => `  - ku: "${m.ku}"\n    role: "${m.role}"\n    note: "${m.note}"`).join("\n"),
    "---",
    "",
  ].join("\n");
  const body = [
    "## 研究问题",
    "",
    topic.question,
    "",
    "## 成员与角色",
    "",
    "| KU | 角色 | 贡献 |",
    "|---|---|---|",
    members.map((m) => `| ${m.title} | ${m.role} | ${m.note} |`).join("\n"),
    "",
    "## 边界",
    "",
    topic.boundary,
    "",
    "## 证据基础",
    "",
    topic.evidence,
    "",
  ].join("\n");
  writeFileSync(`knowledge/structure/topics/${topic.slug}.md`, front + body, "utf8");
  console.log(`topic ${topic.slug} members=${members.length}`);
}

for (const theme of THEMES) {
  const front = [
    "---",
    `id: "${theme.id}"`,
    `title: "${theme.title}"`,
    'type: "theme"',
    'status: "active"',
    `created: "${DATE}"`,
    `updated: "${DATE}"`,
    "member_topics:",
    theme.topics.map(([id, note]) => `  - id: "${id}"\n    note: "${note}"`).join("\n"),
    "---",
    "",
  ].join("\n");
  const body = [
    "## 主题陈述",
    "",
    theme.statement,
    "",
    "## 构成",
    "",
    "| Topic | 在 Theme 中的角色 |",
    "|---|---|",
    theme.topics.map(([id, note]) => `| ${TOPICS.find((t) => t.id === id).title} | ${note} |`).join("\n"),
    "",
    "## 边界",
    "",
    theme.boundary,
    "",
    "## 证据基础",
    "",
    theme.evidence,
    "",
  ].join("\n");
  writeFileSync(`knowledge/structure/themes/${theme.slug}.md`, front + body, "utf8");
  console.log(`theme ${theme.slug} topics=${theme.topics.length}`);
}

console.log(`topics=${TOPICS.length} memberships=${assigned.size} themes=${THEMES.length}`);
