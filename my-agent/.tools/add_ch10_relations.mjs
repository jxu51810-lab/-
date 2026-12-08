// 第 10 章关系层注入器（幂等）。
// 26 条 creation + 1 条 commission、5 条谓词缺口登记、2 条端点缺失登记。
//
// 本章的边几乎全部来自规格里被 CC-01 撤下的 30 条内容层字段（creator / commissioner / collection / author），
// 也就是说：关系层不是「顺手补的边」，而是那些字段的唯一去向。撤字段的脚本是 .tools/_remap_ch10_fields.mjs，
// 登记去向的脚本是 .tools/add_ch10_cc01.mjs，三者必须一起跑，缺一环就有信息掉在两处之间。
//
// 判读尺度（沿用第 6—9 章，先定规则再逐条套）：
//   direct                     —— 句子用有限动词陈述创作行为（设计/绘制/写），或「为 X 所设计」「由 X 设计」这类明确署名；
//   direct_with_generalization —— 合作分工（挂毯的纹章 / 前景花卉各由一人负责），贡献可切分但同属一件作品；
//   inferred_attributive       —— 只有所属格、时间状语或「出版」动词：「他的《…》」「X 出版了 Y」。
//                                 「出版≠创作」是第 6—9 章一贯的判法，本章 9 条书目边照此降格。
//
// 本章缺口的形态集中在三处：
//   ① 机构作创作者的 `creation`——谓词表 domain 只有 [person]，商行、利伯提公司、手工艺协会都进不去；
//   ② 机构作委托人的 `commission`——domain 同为 [person]，南肯辛顿博物馆委托装饰只能记缺口；
//   ③ 委托人未立卡（威廉·达西、黑塞大公爵）——端点缺失，只登记不建边。
//
// 与第 9 章同一道引文自检：evidence 逐段回查源文，凭印象写的一句话会被当场拦下。
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const SOURCE_ID = "world-design-history-ch10";
const DATE = "2026-12-06";
const SOURCE_PATH = "sources/world-design-history-ch10/full.md";

// 卡片短名（写回卡片关系段用），从清单派生，不手写第二份 slug→标题表
const manifest = JSON.parse(readFileSync("knowledge/batch/ch10-manifest.json", "utf8"));
const TYPE_DIR = {
  person: "persons", institution: "institutions", place: "places", work: "works",
  publication: "publications", term: "terms", procedure: "procedures", event: "events",
  culture: "cultures", polity: "polities",
};
const kuPath = new Map(manifest.cards.map((c) => [c.slug, c.ku_id]));
const kuName = new Map();
for (const card of manifest.cards) {
  const md = readFileSync(card.card, "utf8");
  const title = md.match(/^title:\s*"([^"]+)"/m)?.[1] ?? card.slug;
  kuName.set(card.ku_id, title);
}
// 跨章端点（拉斯金、莫里斯、南肯辛顿博物馆…）不在本章清单里，名字从卡片 frontmatter 现读，不另立对照表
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
  // ── 书目：作者 → 著作（全部 inferred_attributive，出版≠创作）──────────────
  {
    id: "rel-carlyle-signs-of-the-times",
    subject: "units/persons/thomas-carlyle",
    predicate: "creation",
    object: "units/publications/signs-of-the-times",
    span: "L9",
    evidence: "卡莱尔（1795—1881年）在他的《时代的标志》（Signs of the Times）一文中哀叹",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "源文用所属格「他的《时代的标志》一文」，未用写作动词，判 inferred_attributive。同段另有「卡莱尔赋予「机械」一词的含义远比机器的控制要多得多」，是观点而非创作行为，不进关系层。",
  },
  {
    id: "rel-ruskin-seven-lamps-of-architecture",
    subject: "units/persons/john-ruskin",
    predicate: "creation",
    object: "units/publications/seven-lamps-of-architecture",
    span: "L11",
    evidence: "在他的《建筑的七盏灯》（The Seven Lamps of Architecture, 1849年）一书中",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "所属格句式「在他的《…》一书中」，判 inferred_attributive。拉斯金卡是第 8 章已建，本章不重复建卡，本边为跨章复用。",
  },
  {
    id: "rel-ruskin-stones-of-venice",
    subject: "units/persons/john-ruskin",
    predicate: "creation",
    object: "units/publications/stones-of-venice",
    span: "L11",
    evidence: "1853年，他出版了《威尼斯之石》（The Stones of Venice）",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "动词是「出版」，按「出版≠创作」判 inferred_attributive。这是本章 9 条书目边的一贯判法，不因作者是拉斯金而上调。",
  },
  {
    id: "rel-ruskin-unto-this-last",
    subject: "units/persons/john-ruskin",
    predicate: "creation",
    object: "units/publications/unto-this-last",
    span: "L27",
    evidence: "他将自己对于道德的关注压缩为发表于新的《康希尔》（Cornhill）杂志上的一系列政治经济学方面的文章……两年后，这些文章以《给未来者言》（Unto This Last）为名出版",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "源文先说文章发表、再说结集出版，均是「出版」类动词，判 inferred_attributive。「《康希尔》杂志」不是书名，不进宾语位置。",
  },
  {
    id: "rel-talbert-gothic-forms",
    subject: "units/persons/bruce-talbert",
    predicate: "creation",
    object: "units/publications/gothic-forms-applied-to-furniture",
    span: "L176",
    evidence: "塔伯特作为一名家具设计师的声望因为他1868年的一本书而得到提升，该书名为",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「因为他1868年的一本书」是所属格加年份，未用写作动词，判 inferred_attributive。书名在下一分句给出，故 evidence 止于「该书名为」之前，不跨句取。",
  },
  {
    id: "rel-day-anatomy-of-pattern",
    subject: "units/persons/lewis-f-day",
    predicate: "creation",
    object: "units/publications/the-anatomy-of-pattern",
    span: "L178",
    evidence: "他为不同的生产商进行壁纸、彩绘玻璃、刺绣、地毯、瓷砖、陶器和书籍封面方面的设计……这包括《图案解析》（The Anatomy of Pattern, 1887年）",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "同句前半是设计业务（不是这本书的创作），后半「出版了……教材。这包括《图案解析》」才是书目边，故判 inferred_attributive 而不按前半的设计动词上调。同句另两本书（《装饰策划》《装饰中的自然》）本批未建卡，不建边。",
  },
  {
    id: "rel-eastlake-hints-on-household-taste",
    subject: "units/persons/charles-eastlake",
    predicate: "creation",
    object: "units/publications/hints-on-household-taste",
    span: "L180",
    evidence: "查尔斯·伊斯特列克（Charles Eastlake, 1836—1906年）所写的《家居品位指导》（Hints on Household Taste, 1867年）",
    confidence: "high",
    claim_scope: "direct",
    note: "「X 所写的《…》」是明确署名结构（所写＝写作行为的定语化），判 direct。同段「由伊斯特列克亲手绘制的插图」是插图作者身份，与本边的著作作者身份同指，不另建边。",
  },
  {
    id: "rel-crane-the-fairy-ship",
    subject: "units/persons/walter-crane",
    predicate: "creation",
    object: "units/publications/the-fairy-ship",
    span: "L186",
    evidence: "克兰为伊文斯设计并绘制了大量玩具书……《仙船》（The Fairy Ship, 1869年）",
    confidence: "high",
    claim_scope: "direct",
    note: "「克兰为伊文斯设计并绘制了大量玩具书」是有限动词陈述，随后点名《仙船》，判 direct。伊文斯是彩印生产方，属委托/生产而非创作，不并入本边。",
  },
  {
    id: "rel-wilde-salome",
    subject: "units/persons/oscar-wilde",
    predicate: "creation",
    object: "units/publications/salome-wilde",
    span: "L194",
    evidence: "奥斯卡·王尔德（Oscar Wilde）的剧作《莎乐美》（Salome）",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "所属格句式「X 的剧作《…》」，判 inferred_attributive。比亚兹莱只是插图作者，其边已由卡片层的 design_analysis 记录，本层不为插图另建 creation 边——插图与剧本不是同一作品。",
  },
  {
    id: "rel-morris-the-lesser-arts",
    subject: "units/persons/william-morris",
    predicate: "creation",
    object: "units/publications/the-lesser-arts",
    span: "L116",
    evidence: "他1877年在题为“次要艺术”（The Lesser Arts）的演讲中所声称的",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "源文以「他……的演讲」指认作者身份，未用写作动词，判 inferred_attributive。莫里斯卡是第 4 章已建，本章不重复建卡，本边为跨章复用。",
  },
  {
    id: "rel-morris-news-from-nowhere",
    subject: "units/persons/william-morris",
    predicate: "creation",
    object: "units/publications/news-from-nowhere",
    span: "L124",
    evidence: "这些在他出版于1893年的乌托邦小说《乌有乡消息》（News from Nowhere）中最为全面地被描述了出来",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「他出版于1893年的乌托邦小说」＝所属格加出版动词，判 inferred_attributive。",
  },
  {
    id: "rel-morris-the-story-of-the-glittering-plain",
    subject: "units/persons/william-morris",
    predicate: "creation",
    object: "units/publications/the-story-of-the-glittering-plain",
    span: "L320",
    evidence: "莫里斯对于文本和插图在跨页幅面中平衡的深思熟虑可以在他的一篇富有想象力的写作中看到",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「他的一篇富有想象力的写作」是所属格，书名在紧接的下一分句才出现，判 inferred_attributive。书影 L330 是该书的英文版面，属版面证据，不作本边依据。",
  },
  {
    id: "rel-crane-line-and-form",
    subject: "units/persons/walter-crane",
    predicate: "creation",
    object: "units/publications/line-and-form",
    span: "L373",
    evidence: "他在皇家艺术学院所引入课程的详细版——《线与形》（Line and Form）出版于1900年",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「他在皇家艺术学院所引入课程的详细版」是所属格，「出版于1900年」是出版动词，判 inferred_attributive。同段《装饰艺术的主张》《设计的基础》本批未建卡，不建边。",
  },

  // ── 作品：设计者 → 作品 ────────────────────────────────────────────
  {
    id: "rel-webb-red-house",
    subject: "units/persons/philip-webb",
    predicate: "creation",
    object: "units/works/red-house",
    span: "L43",
    evidence: "在伦敦南部为莫里斯设计了第一处私人住所",
    confidence: "high",
    claim_scope: "direct",
    note: "「为莫里斯设计了第一处私人住所「红屋」」是有限动词加明确受事，判 direct。委托方莫里斯是第 4 章已建卡，本边不为委托另立 commission 边——源文只写「为……设计」，未写委托行为。",
  },
  {
    id: "rel-morris-trellis-wallpaper",
    subject: "units/persons/william-morris",
    predicate: "creation",
    object: "units/works/trellis-wallpaper",
    span: "L88",
    evidence: "他的第一件壁纸图案",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「他的第一件壁纸图案——格子」是所属格，未用设计动词，判 inferred_attributive。同句「合作人韦伯承担的工作是画了一些与设计相融合的小鸟」是局部合作，不足以给韦伯单建边（他画的是鸟，不是这件壁纸）。",
  },
  {
    id: "rel-morris-acanthus-wallpaper",
    subject: "units/persons/william-morris",
    predicate: "creation",
    object: "units/works/acanthus-wallpaper",
    span: "L88",
    evidence: "莫里斯后期的设计",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「莫里斯后期的设计，如「莨苕」」是所属格，「设计」在此为名词，判 inferred_attributive。",
  },
  {
    id: "rel-morris-evenlode-chintz",
    subject: "units/persons/william-morris",
    predicate: "creation",
    object: "units/works/evenlode-chintz",
    span: "L94",
    evidence: "他所设计出来的最丰富的图案之一是设计于1883年的埃文洛德（Evenlode）印花棉布",
    confidence: "high",
    claim_scope: "direct",
    note: "「他所设计出来的……是……埃文洛德印花棉布」是设计动词加明确对象，判 direct。",
  },
  {
    id: "rel-morris-holy-grail-tapestry",
    subject: "units/persons/william-morris",
    predicate: "creation",
    object: "units/works/holy-grail-tapestry",
    span: "L96",
    evidence: "他设计过一套六件的挂毯",
    confidence: "high",
    claim_scope: "direct",
    note: "「他设计过一套六件的挂毯」是有限动词，判 direct。这套挂毯是三人分工（纹章、花卉背景、总体设计），三人各建一条边，不用一条边代表全体。",
  },
  {
    id: "rel-burne-jones-holy-grail-tapestry",
    subject: "units/persons/edward-burne-jones",
    predicate: "creation",
    object: "units/works/holy-grail-tapestry",
    span: "L96",
    evidence: "介绍进这个项目里，他负责挂毯的纹章设计",
    confidence: "high",
    claim_scope: "direct_with_generalization",
    note: "源文写明「他负责挂毯的纹章设计」，贡献可切分但不独立成件，判 direct_with_generalization。同段「他为……提供了展示其惊人绘画技巧的机会」是评价，不进关系层。",
  },
  {
    id: "rel-dearle-holy-grail-tapestry",
    subject: "units/persons/john-henry-dearle",
    predicate: "creation",
    object: "units/works/holy-grail-tapestry",
    span: "L96",
    evidence: "约翰·亨利·戴勒（John Henry Dearle, 1860—1932年）负责前景花卉和背景图案",
    confidence: "high",
    claim_scope: "direct_with_generalization",
    note: "「负责前景花卉和背景图案」是明文分工，判 direct_with_generalization。",
  },
  {
    id: "rel-webb-morris-chair",
    subject: "units/persons/philip-webb",
    predicate: "creation",
    object: "units/works/morris-chair",
    span: "L102",
    evidence: "由菲利普·韦伯约1866年设计",
    confidence: "high",
    claim_scope: "direct",
    note: "「由菲利普·韦伯约1866年设计」是被动明确署名，判 direct。商行是生产与销售方，属 business_practice，不为商行建 creation 边（另见谓词缺口 rel-mmf-sussex-chair）。",
  },
  {
    id: "rel-godwin-godwin-sideboard",
    subject: "units/persons/edward-william-godwin",
    predicate: "creation",
    object: "units/works/godwin-sideboard-1867",
    span: "L162",
    evidence: "戈德温1867年的自助餐桌最早是设计出来给他自己用的",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「戈德温1867年的自助餐桌」是所属格，且「设计出来」为被动、未点名施动者，判 inferred_attributive。源文同句又说「后来由英国家具制造商威廉·瓦特投入批量化生产」，那是生产行为，不进本边。",
  },
  {
    id: "rel-whistler-the-peacock-room",
    subject: "units/persons/james-mcneill-whistler",
    predicate: "creation",
    object: "units/works/the-peacock-room",
    span: "L174",
    evidence: "他为一位富有的利物浦商人弗里德里克·利兰（Frederick Leyland）所设计的餐厅之中",
    confidence: "high",
    claim_scope: "direct",
    note: "「他为……利兰所设计的餐厅」是「为 X 所设计」的明确署名结构，判 direct。托马斯·吉基尔为同一房间做的原设计被惠斯勒覆盖，源文说这一做法「毁掉了」它；那间房在改造前并不叫孔雀屋，故不为吉基建指向本卡的 creation 边，去向登记在 CC-01 实例表（endpoint_missing）。",
  },
  {
    id: "rel-voysey-perrycroft-house",
    subject: "units/persons/charles-voysey",
    predicate: "creation",
    object: "units/works/perrycroft-house",
    span: "L219",
    evidence: "沃塞随后因为他风格极其简洁的乡村别墅而闻名，如“佩里克罗夫特屋”（Perrycroft House）",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「他……的乡村别墅，如「佩里克罗夫特屋」」是所属格，未用设计动词，判 inferred_attributive。",
  },
  {
    id: "rel-baillie-scott-ducal-palace",
    subject: "units/persons/baillie-scott",
    predicate: "creation",
    object: "units/works/ducal-palace-darmstadt",
    span: "L227",
    evidence: "大公爵委托建筑师巴里·司各特（M. H. Baillie Scott, 1865—1945年）重新装饰并布置公爵府（Ducal Palace）里的休息室和餐厅",
    confidence: "high",
    claim_scope: "direct",
    note: "「委托建筑师巴里·司各特……重新装饰并布置」是有限动词加明确受事，判 direct。同一句同时给出委托人（黑塞大公爵未立卡，登记为端点缺失），委托与创作是两件事，分建两类边。",
  },
  {
    id: "rel-knox-liberty-cymbric-tudric",
    subject: "units/persons/archibald-knox",
    predicate: "creation",
    object: "units/works/liberty-cymbric-tudric",
    span: "L276",
    evidence: "推动凯尔特系列产品的背后动力是来自马恩岛(Isle of Man)的阿奇博·克诺斯(Archibald Knox, 1864—1933年)",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "源文说他是「推动……的背后动力」，既未用设计动词，也未点明具体哪几件，判 inferred_attributive；不因他是公认设计者而升格为 direct。",
  },

  // ── 委托：委托人 → 作品 ────────────────────────────────────────────
  {
    id: "rel-leyland-the-peacock-room",
    subject: "units/persons/frederick-leyland",
    predicate: "commission",
    object: "units/works/the-peacock-room",
    span: "L174",
    evidence: "他为一位富有的利物浦商人弗里德里克·利兰（Frederick Leyland）所设计的餐厅之中",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "源文只写惠斯勒「为……利兰所设计」，未出现「委托」字样，委托人身份由受益方推出，判 inferred_attributive（与第 9 章三条 commission 边同一尺度）。",
  },
];

const PREDICATE_GAP = [
  {
    id: "rel-mmf-green-dining-room",
    subject: "units/institutions/morris-marshall-faulkner",
    predicate: "creation",
    object: "units/works/green-dining-room",
    span: "L63",
    evidence: "为南肯辛顿博物馆……进行装饰",
    note: "机构作创作者的 creation：谓词表 domain 只有 [person]，商行（institution）进不去。第 7—9 章同判，只记缺口不硬凑边。",
  },
  {
    id: "rel-mmf-sussex-chair",
    subject: "units/institutions/morris-marshall-faulkner",
    predicate: "creation",
    object: "units/works/sussex-chair",
    span: "L102",
    evidence: "商行在这个原型基础上发展出一系列产品",
    note: "「商行……发展出一系列产品」是机构的创作行为，同样卡在 creation 的 domain 上。原型的构思者罗塞蒂见卡片 design_analysis，源文用「据说」，不足以建边。",
  },
  {
    id: "rel-guild-school-ducal-palace",
    subject: "units/institutions/guild-and-school-of-handicraft",
    predicate: "creation",
    object: "units/works/ducal-palace-darmstadt",
    span: "L227",
    evidence: "手工艺协会被邀请设计了所有的家具、灯具配件和金工制品",
    note: "机构作创作者的 creation，domain 不符。注意源文此处称「手工艺协会」（L225–L227 段内简称），与本库 guild-and-school-of-handicraft（手工艺行会与学校）同指阿什比的组织，属同章简称异写。",
  },
  {
    id: "rel-liberty-cymbric-tudric",
    subject: "units/institutions/liberty-and-co",
    predicate: "creation",
    object: "units/works/liberty-cymbric-tudric",
    span: "L276",
    evidence: "这些物品在黎波提的宣传中被誉为",
    note: "两重缺口：① 机构作主语，creation 的 domain 不符；② 源文只说这些物品出现在利伯提的宣传里，未用生产或发行动词，「利伯提公司发行」是从销售事实反推的。故既不建边，也不按 inferred_attributive 降格建边。",
  },
  {
    id: "rel-skm-green-dining-room",
    subject: "units/institutions/south-kensington-museum",
    predicate: "commission",
    object: "units/works/green-dining-room",
    span: "L63",
    evidence: "为南肯辛顿博物馆……进行装饰",
    note: "机构作委托人的 commission：domain 同为 [person]。这条不能按 collection 建边——源文说的是委托装饰，不是收藏；按 collection 建会把「1867 年委托装饰」写成「博物馆收藏该房间」，属失真。南肯辛顿博物馆卡是第 9 章已建。",
  },
];

// 端点缺失用的是「缺哪一端」的约定：conftract-conflicts 与 check_relations 都把 blocked_by 当**原因码**数组，
// 不是卡路径（第 2 章 rel-egypt-commission-book-of-dead 起就是这个写法）。本章缺的都是委托人＝subject，
// 故用 subject_text 记人名、blocked_by 记 missing_subject_card —— 写卡路径会让校验器去找一张不存在的卡。
const BLOCKED = [
  {
    id: "rel-darcy-holy-grail-tapestry",
    subject_text: "威廉·达西（William D'Arcy）",
    predicate: "commission",
    object: "units/works/holy-grail-tapestry",
    span: "L96",
    evidence: "这套挂毯是受一个富有的主顾威廉·达西（William D'Arcy）所委托",
    blocked_by: ["missing_subject_card"],
    note: "源文明确写「受……威廉·达西所委托」，属 commission 的 direct 写法；但委托人未立卡（全书只在此处出现一次），端点缺失，只登记不建边。",
    unblock_action: "为威廉·达西建 person 卡后，改建 commission 边（direct，L96）。",
  },
  {
    id: "rel-hesse-ducal-palace",
    subject_text: "黑塞大公爵（Grand Duke of Hesse in Darmstadt）",
    predicate: "commission",
    object: "units/works/ducal-palace-darmstadt",
    span: "L227",
    evidence: "大公爵委托建筑师巴里·司各特",
    blocked_by: ["missing_subject_card"],
    note: "源文写「大公爵委托」，是 commission 的 direct 写法；黑塞大公爵只作为委托人出现（「德国达姆施塔特市黑塞大公爵（Grand Duke of Hesse in Darmstadt）」），本批未立卡，端点缺失。",
    unblock_action: "为黑塞大公爵建 person 卡后，改建 commission 边（direct，L227）。",
  },
];

// 卡片里已写「不建边」而此处又建了边的，必须在同一处把口径改过来（见文件末的关系段回写）。
const candidates = JSON.parse(readFileSync("knowledge/relations/_candidates.json", "utf8"));
const relations = JSON.parse(readFileSync("knowledge/relations/relations.json", "utf8"));
const reviewPath = "knowledge/relations/_reviews.jsonl";
const reviews = readFileSync(reviewPath, "utf8").split(/\r?\n/).filter(Boolean);

// 引文自检（fail-closed）：evidence 是手写的，最容易出现「读着像源文、实际源文没有」的句子。
const linesSource = readFileSync(SOURCE_PATH, "utf8").split(/\r?\n/);
const quoteErrors = [];
for (const item of [...EDGES, ...PREDICATE_GAP, ...BLOCKED]) {
  const lineNums = [...String(item.span).matchAll(/L(\d+)/g)].map((m) => Number(m[1]));
  if (lineNums.length !== 1) {
    quoteErrors.push(`${item.id}: span 必须只命中一行，得到 ${item.span}`);
    continue;
  }
  const cited = lineNums.map((n) => linesSource[n - 1] ?? "");
  for (const segment of String(item.evidence).split("……")) {
    const text = segment.trim();
    if (!text) continue;
    if (!cited.some((line) => line.includes(text))) {
      quoteErrors.push(`${item.id}: 引文片段不在 ${item.span} -> 「${text.slice(0, 60)}」`);
    }
  }
}
if (quoteErrors.length) {
  console.error(`QUOTE ERRORS (${quoteErrors.length}):`);
  for (const error of quoteErrors) console.error(`- ${error}`);
  process.exit(1);
}

// 端点自检：正式边的两端必须真的在磁盘上；缺口的端点必须存在（缺的是谓词，不是卡）；
// 堵住的端点必须「尚未」存在（否则应当改建边）。
const endpointErrors = [];
for (const edge of EDGES) {
  for (const key of ["subject", "object"]) {
    if (!existsSync(`knowledge/${edge[key]}.md`)) endpointErrors.push(`${edge.id}: ${key} 卡不存在 -> ${edge[key]}`);
  }
}
for (const gap of PREDICATE_GAP) {
  for (const key of ["subject", "object"]) {
    if (!existsSync(`knowledge/${gap[key]}.md`)) endpointErrors.push(`${gap.id}: ${key} 卡不存在（缺口缺的应是谓词，不是端点）-> ${gap[key]}`);
  }
}
for (const rel of BLOCKED) {
  // 本章两条缺的都是「委托人」＝subject，故记 subject_text + blocked_by=["missing_subject_card"]，
  // 端点键里不再有 subject 字段；要查的只有：object 卡必须在，且 blockage 原因码必须是约定的那几个。
  if (!existsSync(`knowledge/${rel.object}.md`)) endpointErrors.push(`${rel.id}: object 卡不存在 -> ${rel.object}`);
  if (!rel.subject_text) endpointErrors.push(`${rel.id}: 缺 subject_text（缺的是委托人，且委托人未立卡）`);
  const OK_CODES = new Set(["missing_subject_card", "subject_not_a_person", "missing_object_card"]);
  if (!Array.isArray(rel.blocked_by) || !rel.blocked_by.length) endpointErrors.push(`${rel.id}: blocked_by 必须是非空原因码数组`);
  else for (const code of rel.blocked_by) if (!OK_CODES.has(code)) endpointErrors.push(`${rel.id}: 未知 blocked_by 原因码 ${code}`);
}
if (endpointErrors.length) {
  console.error(`ENDPOINT ERRORS (${endpointErrors.length}):`);
  for (const error of endpointErrors) console.error(`- ${error}`);
  process.exit(1);
}

// 归一化：谓词缺口的判读一律记 evidence_insufficient，缺口信息写进候选的 contract_status（第 7 章起的规矩）
{
  const gapIds = new Set(PREDICATE_GAP.map((r) => r.id));
  let fixed = 0;
  for (let i = 0; i < reviews.length; i += 1) {
    const obj = JSON.parse(reviews[i]);
    if (gapIds.has(obj.relation_id) && obj.kds_status !== "evidence_insufficient") {
      obj.kds_status = "evidence_insufficient";
      obj.domain_range_ok = false;
      reviews[i] = JSON.stringify(obj);
      fixed += 1;
    }
  }
  if (fixed) console.log(`normalized ${fixed} predicate-gap reviews -> evidence_insufficient`);
}

const haveCand = new Set(candidates.candidates.map((c) => c.id));
const haveEdge = new Set(relations.edges.map((e) => e.relation_id));
const haveReview = new Set(reviews.map((line) => JSON.parse(line).relation_id));

let addedEdges = 0;
let addedCands = 0;

for (const edge of EDGES) {
  if (!haveCand.has(edge.id)) {
    candidates.candidates.push({
      id: edge.id,
      subject: edge.subject,
      predicate_candidate: edge.predicate,
      object: edge.object,
      source_id: SOURCE_ID,
      source_span: edge.span,
      evidence: edge.evidence,
      status: "formal_kds",
      contract_status: "kds_16",
      note: edge.note,
    });
    addedCands += 1;
  }
  if (!haveEdge.has(edge.id)) {
    relations.edges.push({
      relation_id: edge.id,
      subject: edge.subject,
      predicate: edge.predicate,
      object: edge.object,
      source_id: SOURCE_ID,
      source_span: edge.span,
      evidence: edge.evidence,
      confidence: edge.confidence,
      claim_scope: edge.claim_scope,
    });
    addedEdges += 1;
  }
  if (!haveReview.has(edge.id)) {
    reviews.push(
      JSON.stringify({
        relation_id: edge.id,
        predicate: edge.predicate,
        verdict: "supported",
        reviewed: true,
        review_method: "KDS_16_semantic_reading",
        contract: "kds-16",
        domain_range_ok: true,
        kds_status: "covered",
        claim_scope: edge.claim_scope,
        reason: `${edge.note}KDS ${edge.predicate} 的 domain/range 与本边两端卡类型相符。`,
        source_id: SOURCE_ID,
        source_span: edge.span,
      }),
    );
  }
}

for (const rel of PREDICATE_GAP) {
  if (!haveCand.has(rel.id)) {
    candidates.candidates.push({
      id: rel.id,
      subject: rel.subject,
      predicate_candidate: rel.predicate,
      object: rel.object,
      source_id: SOURCE_ID,
      source_span: rel.span,
      evidence: rel.evidence,
      status: "unsupported",
      contract_status: "predicate_gap",
      note: rel.note,
    });
    addedCands += 1;
  }
  if (!haveReview.has(rel.id)) {
    reviews.push(
      JSON.stringify({
        relation_id: rel.id,
        predicate: rel.predicate,
        verdict: "unsupported",
        reviewed: true,
        review_method: "KDS_16_semantic_reading",
        contract: "kds-16",
        kds_status: "evidence_insufficient",
        domain_range_ok: false,
        claim_scope: "source_claim",
        reason: rel.note,
        source_id: SOURCE_ID,
        source_span: rel.span,
      }),
    );
  }
}

for (const rel of BLOCKED) {
  if (!haveCand.has(rel.id)) {
    candidates.candidates.push({
      id: rel.id,
      subject_text: rel.subject_text,
      predicate_candidate: rel.predicate,
      object: rel.object,
      object_text: nameOf(rel.object),
      source_id: SOURCE_ID,
      source_span: rel.span,
      evidence: rel.evidence,
      status: "blocked_endpoint",
      contract_status: "kds_16",
      blocked_by: rel.blocked_by,
      note: rel.note,
      unblock_action: rel.unblock_action,
    });
    addedCands += 1;
  }
  if (!haveReview.has(rel.id)) {
    reviews.push(
      JSON.stringify({
        relation_id: rel.id,
        predicate: rel.predicate,
        verdict: "blocked",
        reviewed: true,
        review_method: "KDS_16_semantic_reading",
        contract: "kds-16",
        kds_status: "endpoint_missing",
        domain_range_ok: false,
        claim_scope: "source_claim",
        reason: rel.note,
        source_id: SOURCE_ID,
        source_span: rel.span,
      }),
    );
  }
}

// ── 卡片「关系」段回写（从关系层派生，不手写第二份说法）────────────────────
// 起因：规格阶段按「本章对文本不建边」写过几句 relations_note，后来按 CC-01 裁决 B 把 author 字段撤下、
// 改为建 creation 边，卡面与关系层就此矛盾。手改 30 处卡面既易漏又会与关系层再次脱节，
// 故这里按 relations.json 的实际边重排受影响卡片的关系段；未受影响的卡片一个字不动。
const ch10Ku = new Set(manifest.cards.map((c) => c.ku_id));
// 判读理由存在候选表里（relations.json 的边不带 note），按 id 取回，避免卡面写成 undefined
const noteById = new Map(candidates.candidates.map((c) => [c.id, c.note]));
const edgeByEndpoint = new Map();
for (const edge of relations.edges) {
  if (edge.source_id !== SOURCE_ID) continue;
  for (const [self, other, direction] of [
    [edge.subject, edge.object, "out"],
    [edge.object, edge.subject, "in"],
  ]) {
    if (!ch10Ku.has(self)) continue;
    if (!edgeByEndpoint.has(self)) edgeByEndpoint.set(self, []);
    edgeByEndpoint.get(self).push({ edge, other, direction });
  }
}
const gapByEndpoint = new Map();
for (const rel of PREDICATE_GAP) {
  for (const self of [rel.subject, rel.object]) {
    if (!ch10Ku.has(self)) continue;
    if (!gapByEndpoint.has(self)) gapByEndpoint.set(self, []);
    gapByEndpoint.get(self).push(rel);
  }
}
const blockedByEndpoint = new Map();
for (const rel of BLOCKED) {
  for (const self of [rel.object]) {
    if (!ch10Ku.has(self)) continue;
    if (!blockedByEndpoint.has(self)) blockedByEndpoint.set(self, []);
    blockedByEndpoint.get(self).push(rel);
  }
}

const PRED_LABEL = { creation: "创作者", commission: "委托人", collection: "收藏" };
let rewritten = 0;
for (const card of manifest.cards) {
  const ku = card.ku_id;
  const out = edgeByEndpoint.get(ku) ?? [];
  const gaps = gapByEndpoint.get(ku) ?? [];
  const blocked = blockedByEndpoint.get(ku) ?? [];
  if (!out.length && !gaps.length && !blocked.length) continue;
  const path = card.card;
  const text = readFileSync(path, "utf8");
  const start = text.indexOf("## 关系");
  const end = text.indexOf("## 验证状态");
  if (start < 0 || end < 0 || end < start) throw new Error(`${card.slug}: 找不到「## 关系」或「## 验证状态」段`);

  const lines = [];
  for (const { edge, other, direction } of out) {
    const label = PRED_LABEL[edge.predicate] ?? edge.predicate;
    const sentence =
      direction === "out"
        ? `- \`${edge.predicate}\`（${label}）→ ${nameOf(other)}：${edge.claim_scope}，${edge.source_span}。${noteById.get(edge.relation_id) ?? ""}`
        : `- ${nameOf(other)} → 本卡，\`${edge.predicate}\`（${label}）：${edge.claim_scope}，${edge.source_span}。${noteById.get(edge.relation_id) ?? ""}`;
    lines.push(sentence);
  }
  for (const gap of gaps) {
    const label = PRED_LABEL[gap.predicate] ?? gap.predicate;
    lines.push(`- 未建边（谓词缺口 \`${gap.id}\`，${label}）：${gap.note}`);
  }
  for (const rel of blocked) {
    lines.push(`- 未建边（端点缺失 \`${rel.id}\`）：${rel.note}${rel.unblock_action}`);
  }
  const section = `## 关系\n\n${lines.join("\n")}\n\n`;
  const next = `${text.slice(0, start)}${section}${text.slice(end)}`;
  if (next !== text) {
    writeFileSync(path, next, "utf8");
    rewritten += 1;
  }
}

const pending = candidates.candidates.filter((c) => c.status === "candidate_predicate_pending").length;
const unsupported = candidates.candidates.filter((c) => c.status === "unsupported").length;
const blockedCount = candidates.candidates.filter((c) => c.status === "blocked_endpoint").length;
const gaps = candidates.candidates.filter((c) => c.status === "unsupported" && c.contract_status === "predicate_gap").length;
candidates.generated = DATE;
candidates.note = `${relations.edges.length} 条 formal_kds；${pending} 条 candidate_predicate_pending（判读 verdict=pending）；${unsupported} 条 unsupported（判读 kds_status 多为 evidence_insufficient，其中 ${gaps} 条为 predicate_gap）；${blockedCount} 条 blocked_endpoint（谓词已登记、端点卡缺失，只登记不建边）。候选谓词登记在 predicates.candidates.yml，不是 KDS 44 条的一部分，不得计入 44，也不得用于 formal_kds 边。`;
relations.generated = DATE;
relations.candidate_relations_pending = pending;
relations.evidence_insufficient_relations = unsupported;
relations.insufficient_by_reason = {
  evidence_insufficient: candidates.candidates.filter(
    (c) => c.status === "unsupported" && (c.contract_status ?? "evidence_insufficient") === "evidence_insufficient",
  ).length,
  predicate_gap: gaps,
};

writeFileSync("knowledge/relations/_candidates.json", `${JSON.stringify(candidates, null, 2)}\n`, "utf8");
writeFileSync("knowledge/relations/relations.json", `${JSON.stringify(relations, null, 2)}\n`, "utf8");
writeFileSync(reviewPath, `${reviews.join("\n")}\n`, "utf8");
console.log(
  `added_edges=${addedEdges} added_candidates=${addedCands} edges=${relations.edges.length} ` +
    `candidates=${candidates.candidates.length} reviews=${reviews.length} pending=${pending} unsupported=${unsupported} blocked=${blockedCount} ` +
    `predicate_gap=${gaps} cards_rewritten=${rewritten}`,
);
