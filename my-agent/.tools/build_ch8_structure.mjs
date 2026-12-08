// 第 8 章结构层（Topic + Theme）生成器。
// 只写第 8 章新增的 13 个 Topic 与 6 个 Theme；Dimension 的 member_themes 另行手工追加。
// 设计纪律（前七章沿用，本章另加两条）：
//   1) Topic 按「分析问题」切，不按章节标题切。本章的章节标题是「・起源于英国」「・排版」
//      「・印刷」「・法国」「・德国与奥地利」……而 `## 排版` 在同章出现两次（L649 德奥、L655 意大利），
//      照小节切会造出两个同名 Topic，引用时只能靠行号区分。故一律按问题切。
//   2) 角色默认由类型派生（ROLE_BY_TYPE），个别卡用 ROLE_OVERRIDE 覆盖——
//      151 张卡逐条手写角色不现实，类型派生的错法至少是可预期的。
//   3) 每张第 8 章卡片必须恰好进一个 Topic，漏一张或多一张即抛错（check_structure 强制）。
//   4) 史料层 Topic 不进历史 Theme，而挂到既有的元层 theme-source-apparatus。
import { writeFileSync, readFileSync, readdirSync } from "node:fs";

const DATE = "2026-12-05";
const CH8_SLUGS = (() => {
  const out = [];
  for (const file of readdirSync("knowledge/batch/specs-ch8").filter((f) => f.endsWith(".json")).sort()) {
    for (const card of JSON.parse(readFileSync(`knowledge/batch/specs-ch8/${file}`, "utf8")).cards) {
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
const TYPE_OF = new Map(CH8_SLUGS.map((c) => [c.slug, c.type]));
const KU_OF = new Map(CH8_SLUGS.map((c) => [c.slug, `${TYPE_DIR[c.type]}/${c.slug}`]));
const SUMMARY_OF = new Map(CH8_SLUGS.map((c) => [c.slug, c.summary]));
const TITLE_OF = new Map(
  CH8_SLUGS.map((c) => {
    const text = readFileSync(`knowledge/units/${KU_OF.get(c.slug)}.md`, "utf8");
    return [c.slug, (text.match(/^title:[ ]*"(.+)"$/m)?.[1] ?? c.slug).replaceAll('"', "”")];
  }),
);

const ROLE_BY_TYPE = {
  person: "key_person", institution: "key_institution", place: "geographical_context",
  work: "key_work", publication: "representative_work", term: "term_anchor",
  procedure: "procedure", event: "evidence_event", culture: "key_culture", polity: "historical_context",
};
// 个别卡的语义比类型默认值更具体时才覆盖
const ROLE_OVERRIDE = {
  waverly: "textual_artifact",
  "ho-for-kansas": "textual_artifact",
};

/** 从卡片摘要截出表内笔记：取第一个分句，超过 46 字符再退到最近的分句边界 */
function noteOf(slug) {
  const summary = SUMMARY_OF.get(slug) ?? "";
  let text = summary.split(/[；。]/)[0];
  if (text.length > 46) {
    const cut = text.slice(0, 46);
    const at = Math.max(cut.lastIndexOf("，"), cut.lastIndexOf("、"));
    text = at > 20 ? cut.slice(0, at) : cut;
  }
  return `${text.replace(/[，、]$/, "")}。`;
}

const TOPICS = [
  {
    slug: "industrial-power-textile-factory",
    id: "topic-industrial-power-textile-factory",
    title: "英国的工业化：焦炭、蒸汽、纺织与工厂制",
    question:
      "煤、铁、蒸汽与纺织机械如何在一个世纪内互相咬合，工厂制又为什么被写成「规模扩张」而非「制度首创」？",
    members: [
      "industrial-revolution", "birmingham", "coke-smelting", "abraham-darby", "thomas-newcomen",
      "james-watt", "matthew-boulton", "steam-engine", "joseph-priestley", "wealth-of-nations",
      "adam-smith", "factory-system", "spinning-jenny", "james-hargreaves", "water-frame",
      "richard-arkwright",
    ],
    boundary:
      "本 Topic 收「能源—动力—纺织机械—工厂制度—对其的理论表述」这一组，覆盖源文 L3—L30 的英国总述。它**不收**铁路与机车（归下一个 Topic），也不收家具、陶瓷与印刷（归各自 Topic）。\n\n三条纪律：① **工厂制的「首创」被源文自己否掉了**——`factory-system` 卡照录「与工业革命前的差别是扩张规模而非体制首创」，不把工厂写成 18 世纪的发明；② 阿克莱特一条在源文内自相矛盾：L22 先说「阿克莱特……发明的水力纺纱机」，紧接着又说「据推测，阿克莱特很可能不是纺织机械的发明人」，两说并列保留、不改字，关系层因此不建边（登记为 `predicate_gap` 并记明证据冲突）；③ 瓦特与纽克曼的关系是「改良」不是「创作」，且对象是 term，谓词缺口已登记，不建边。\n\n《国富论》与亚当·斯密在此的作用是**为工业化提供论证**，不是技术条目；卡片把它放在这一组，是因为源文正是在讲「企业化创新为何被背书」。",
    evidence: "十六张卡均为第 8 章单源 `source_backed`；工业革命的定义与焦炭炼铁在 L5，纽克曼—瓦特—博尔顿的蒸汽机线在 L20，纺织机械在 L22，工厂制与童工在 L24—L28。",
  },
  {
    slug: "railway-locomotive-engineering",
    id: "topic-railway-locomotive-engineering",
    title: "铁路与机车：从展品到干线",
    question:
      "特里维西克到史蒂芬孙这两代人，把蒸汽机从固定式搬到轨道上时，究竟解决了哪些工程问题、又留下了哪些没解决？",
    members: [
      "richard-trevithick", "catch-me-who-can", "george-stephenson", "stephenson-and-company",
      "rocket", "stockton-darlington-railway",
    ],
    boundary:
      "本 Topic 收「发明者—试验车—公司—干线—竞赛机车」这一组，覆盖 L30—L44。它**不收**蒸汽船（归美国 Topic 的克莱蒙特号），也不收蒸汽机本身（归上一个 Topic）。\n\n三条纪律：① 「谁能抓住我号」是**展出品**，源文说它之后「放弃了蒸汽引擎的研究」，原因是铸铁轨道强度不足——这条失败史照录，不写成成功叙事；② 「火箭号」的归属写作「他和儿子罗伯特一起推出了」，是父子合作，本库只有乔治的卡，故只建单人边并在边注里记明合作者缺卡；③ 斯托克顿—达灵顿铁路的「世界第一条」带主语限定（货运和客运），卡片照录不升级为「世界第一条铁路」。",
    evidence: "六张卡均为第 8 章单源 `source_backed`；特里维西克与试验车在 L32，史蒂芬孙、公司与斯托克顿线在 L42，火箭号与 36 英里竞赛同在 L42，八台机车订单在 L44。",
  },
  {
    slug: "neoclassical-interior-furniture",
    id: "topic-neoclassical-interior-furniture",
    title: "新古典室内：亚当、样式手册与橱柜业",
    question:
      "当「整体设计」成为室内装饰的原则，样式手册与大型工坊如何把设计从工匠手里挪到出版商与经理人手里？",
    members: [
      "william-kent", "robert-adam", "syon-house", "osterley-park", "neo-classicism", "chinoiserie",
      "thomas-chippendale", "gentleman-and-cabinet-makers-director", "george-hepplewhite",
      "thomas-sheraton", "cabinet-making", "ebenistes", "ormolu", "waverly", "dancing-hours",
      "john-flaxman",
    ],
    boundary:
      "本 Topic 收「风格—设计师—宅邸—样式手册—工坊分工—装饰工艺」这一组，覆盖 L64—L137 的家具与室内部分。它**不收**陶瓷与韦奇伍德（归下一个 Topic），也不收版画与广告（归印刷组）。\n\n四条纪律：① **罗伯特·亚当与两座宅邸的边是本批最弱的一条**：源文只说「亚当操刀了如塞昂宫和奥斯特利庄园的项目」，且把他的身份限定为「室内装饰设计师」，故只能归属室内装饰，不能归属建筑本体，判 `inferred_attributive`、confidence medium；② 奇彭代尔与《绅士与木匠指导》的边同样是「发表≠创作」，且源文明说「其本人也并不负责所有设计工作」，confidence 取 medium；③ 《威弗利》被源文写作哥特式风格兴起的源头，这是**文学影响**不是设计作品，卡片按 `textual_artifact` 挂，不与其他作品混排；④ 埃贝尼斯特（ébénistes）与奥尔莫鲁（ormolu）是法语行当与工艺名，按 term / procedure 分建，不合并。",
    evidence: "十六张卡均为第 8 章单源 `source_backed`；肯特与新古典在 L64—L72，亚当与两座宅邸在 L74，奇彭代尔与样式手册在 L91，赫波怀特与谢拉顿同段，橱柜业分工在 L95—L137，弗拉克斯曼与《舞蹈时刻》在 L124。",
  },
  {
    slug: "ceramics-court-workshop-market",
    id: "topic-ceramics-court-workshop-market",
    title: "陶瓷：从宫廷工场到消费市场",
    question:
      "塞佛尔与麦森靠君主养着，韦奇伍德靠订货与目录卖货——同一门手艺为什么走出两条完全不同的生产组织？",
    members: [
      "josiah-wedgwood", "queens-ware", "etruria", "staffordshire", "sevres-porcelain-factory",
      "meissen", "madame-de-pompadour", "francois-boucher", "etienne-maurice-falconet",
      "adam-weisweiler",
    ],
    boundary:
      "本 Topic 收「英国陶瓷商—法国皇家厂—德国瓷厂—受雇艺术家」这一组，覆盖 L99—L137 与 L570—L580。它**不收**俄国皇家瓷器厂（归俄罗斯 Topic），也不收家具（归上一个 Topic）。\n\n三条纪律：① 塞佛尔与麦森是**两条材料**：前者 1753 年被路易十五收为皇家厂，后者 1710 年成立并在此前垄断欧洲市场；源文说塞佛尔「很可能模仿」麦森，故这一层是推断不是确证，卡片按 `interpretive_claim` 照录；② 韦奇伍德的「制造不会犯错的机器工人」是他的**生产原则**（细化分工），不是对工人的评价，卡片不引申为劳工批判；③ 受雇艺术家（布歇、法尔科内、魏斯魏勒）与器物之间**不建 creation 边**——源文说他们「为新产品制作模型」，模型是中间物，不是成品。",
    evidence: "十张卡均为第 8 章单源 `source_backed`；韦奇伍德与王后御用陶器在 L99—L112，伊特鲁里亚工厂在 L122，营销与订单在 L137，塞佛尔、麦森、蓬巴杜与两位法国艺术家在 L570—L580，魏斯魏勒在 L625。",
  },
  {
    slug: "display-type-wood-type-foundry",
    id: "topic-display-type-wood-type-foundry",
    title: "展示字体：从巴斯克维尔到木活字",
    question:
      "商业印刷需要越来越大的字，字体铸造业怎么从「一套正文字」变成「一整排粗细任选的展示体」？",
    members: [
      "old-style-type", "baskerville-type", "john-baskerville", "john-houghton", "display-type",
      "joseph-jackson", "thomas-cotterell", "robert-thorne", "william-thorowgood", "vincent-figgins",
      "fat-face", "egyptian-type", "sans-serif-type", "tuscan-type", "wood-type", "darius-wells",
      "hamilton-manufacturing-company",
    ],
    boundary:
      "本 Topic 收「正文字—展示体谱系—铸造商—木活字—美国制造商」这一组，覆盖 L141—L530 与 L777—L806。它**不收**广告与插图（归下一个 Topic），也不收印刷机械（归印刷机械 Topic）。\n\n四条纪律：① **本章的假标题全在样张书影里**（L165—L391 共 43 条、L488/L495/L508 共 3 条），建卡时一律当排字而非小节，`section` 按最近的真 `##` 回算；② 巴斯克维尔的接受史是**跨国反向**的（英国平平、法国意大利热烈），卡片分列不合并；③ 索罗古德购得索恩字体版权一事被拆成两条：`robert-thorne` 的后事记在人物卡（`influences`），`fat-face` 的归属变更记在术语卡（`historical_context`），同一事件两处出现，不重复建边；④ 木活字是**美国式解法**（廉价、耐久、规格统一），与欧洲铸字路线并列，不写成「取代金属活字」。",
    evidence: "十七张卡均为第 8 章单源 `source_backed`；巴斯克维尔与字体在 L141—L163，卡斯隆 1734 年样张书影在 L165—L391，展示体谱系（fat-face、埃及体、无衬线、托斯卡纳）在 L470—L530，木活字与威尔斯、汉密尔顿在 L777—L806。",
  },
  {
    slug: "advertising-illustration-print-culture",
    id: "topic-advertising-illustration-print-culture",
    title: "广告、插图与印刷公共性",
    question:
      "报纸先有文字后有图、传单先有图后有文——广告的图像政策为什么两边相反，谁在付印、谁在看？",
    members: [
      "advertising", "daily-courant", "london-times", "pt-barnum", "george-cruikshank",
      "william-hogarth", "rakes-progress", "warren-shoe-polish-advertisement", "thomas-bewick",
      "general-history-of-quadrupeds", "history-of-british-birds", "wood-engraving", "ho-for-kansas",
    ],
    boundary:
      "本 Topic 收「广告业—报纸—插图师—版画—木口木刻—传单」这一组，覆盖 L139—L530 的广告与插图部分。它**不收**字体与铸字（归上一个 Topic），也不收蒸汽印刷机（归印刷机械 Topic）。\n\n四条纪律：① 报纸长期拒用图片、传单与海报用图随意，是**同一时期的两套图像政策**，卡片并列写明，不归纳成「印刷业怕图」；② 沃伦鞋油广告被称为第一个「观点呈现型」广告，这个「第一」带来源限定（普利斯布瑞的判定），按 `source_claim` 照录；③ 比威克的《四足动物通史》《英国鸟类史》是**木口木刻**的代表作，木口木刻（wood-engraving）与木版画不是一回事，卡片分开；④ `ho-for-kansas` 是 19 世纪美国传单，图与字挤在一起、特粗体与库存刻板混用，作为「排版失序」的实例挂在此组，不单独立题。",
    evidence: "十三张卡均为第 8 章单源 `source_backed`；广告起源与《每日新闻》在 L139—L150，荷加斯与版画在 L442，比威克与木口木刻在 L415，沃伦鞋油广告与克鲁克山在 L438—L445，巴纳姆在 L470，传单在 L777—L786。",
  },
  {
    slug: "statistical-graphics-quantification",
    id: "topic-statistical-graphics-quantification",
    title: "把世界变成图表：统计图形的发明",
    question:
      "柱形、饼状、时间线三种图形在半个世纪内相继出现，它们各自要解决哪一类「说不清的量」，又为什么都出自苏格兰启蒙圈？",
    members: [
      "william-playfair", "commercial-and-political-atlas", "statistical-breviary",
      "timeline-chart", "bar-chart", "pie-chart",
    ],
    boundary:
      "本 Topic 收「制图者—图集—三种图形」这一组，覆盖 L520—L545。它**不收**印刷技术（归印刷机械 Topic），也不收地图与地形图（源文未展开）。\n\n三条纪律：① 时间线方法「深刻影响普莱费尔」是源文引自贝尼格与罗宾的判断，属**史学判断**，按 `interpretive_claim` 照录，不写成因果定论；② 饼状图的「首次使用」定位在 1801 年《统计学摘要》对土耳其帝国领土比例的表现，这个「首次」是源文说法，卡片不扩写为「世界第一张饼图」；③ 柱形图的原始数据在 1801 年第三版被省略一事，是版本差异不是设计变化，卡片按 `source_claim` 记在出处旁。\n\n本组只有六张卡，是本章最小的一组——源文对统计图形的篇幅确实只有两页，不为凑数并进其他 Topic。",
    evidence: "六张卡均为第 8 章单源 `source_backed`；普莱费尔与《商业与政治图解》在 L532，折叠插页与《统计学摘要》在 L541，时间线与柱形、饼状的判读在 L532—L541。",
  },
  {
    slug: "printing-machinery-reproduction",
    id: "topic-printing-machinery-reproduction",
    title: "印刷机械与图像复制：从铸铁机到石版",
    question:
      "斯坦霍普的铸铁机、柯尼格的滚筒机、塞尼菲尔德的石版，三次提速与转向各自改变了印刷业里的哪一种人？",
    members: [
      "charles-stanhope", "stanhope-press", "friedrich-koenig", "steam-cylinder-press",
      "william-cowper", "stereotype-plate", "lithography", "chromolithography", "alois-senefelder",
      "john-ruskin",
    ],
    boundary:
      "本 Topic 收「手动印刷机的改良—蒸汽滚筒机—铅版—石版与彩石版—对石版的反对」这一组，覆盖 L547—L568。它**不收**字体（归展示字体 Topic），也不收广告内容（归广告 Topic）。\n\n四条纪律：① 斯坦霍普与柯尼格都是**改良/发明机器本身**，对象是 term（机器名），`creation` 的 range 不含 term，两边都不建边，登记为谓词缺口；② 「淘汰大部分印刷匠、排字仍靠手工」是源文对机械化的判断，卡片照录，不补写「因此失业」之类推论；③ 石版（lithography）与彩石版（chromolithography）分建 procedure 卡，前者 1796 年发明、后者是其彩色分支；④ 拉斯金 1857 年公开劝人拒用石版印品，是**使用者立场**不是技术评价，卡片按 `source_claim` 照录并在 `critiques` 里写明这是谁的判断。",
    evidence: "十张卡均为第 8 章单源 `source_backed`；斯坦霍普与铸铁机在 L547，柯尼格与蒸汽滚筒机在 L549，柯珀与纸胶模、四缸机在 L551，石版与塞尼菲尔德在 L553，拉斯金在 L560—L566。",
  },
  {
    slug: "france-italy-typography-measure",
    id: "topic-france-italy-typography-measure",
    title: "法国与意大利：字号度量、盲文与帕尔马印刷",
    question:
      "把字号统一成点数、把字母凸成盲文、把印刷机装上轮子——这三件看起来无关的事，为什么都发生在法国？",
    members: [
      "didot-family", "francois-ambroise-didot", "pierre-simon-fournier", "manuel-typographique-fournier",
      "point-system", "types-poetiques", "louis-braille", "braille", "marc-seguin", "louis-rene-luce",
      "nicolas-joseph-cugnot", "cugnot-steam-tricycle", "parma-ducal-press", "giambattista-bodoni",
      "bodoni-type", "bodoni-manuale-tipografico",
    ],
    boundary:
      "本 Topic 收「字号度量—装饰字体—盲文—蒸汽三轮车—帕尔马与博多尼」这一组，覆盖 L600—L670。它**不收**德语区的毕德麦雅与瓦尔鲍姆（归下一个 Topic），也不收英国印刷机械（归上一个 Topic）。\n\n四条纪律：① 富尼尔与迪多两家的字号体系是**竞争关系**，源文说迪多「接管其父铸字厂」后更活跃，卡片不写成「迪多继承富尼尔」；② 盲文一线有三人（布莱叶、塞甘、吕斯），源文对三人的角色分述不同，卡片按源文分别记，不合并成「共同发明」；③ 古诺的蒸汽三轮车是**军用牵引车**改造而来，卡片照录用途，不写成「第一辆汽车」的定论（源文用的是「被认为是」）；④ 博多尼是意大利人、帕尔马公爵印刷所是意大利机构，与法国部分合组是因为源文把「字体度量—字体设计」作为一条线叙述，这是编辑处置，边界在此写明。",
    evidence: "十六张卡均为第 8 章单源 `source_backed`；富尼尔与《排版指南》在 L610，迪多家族与点数制在 L625—L635，盲文三人在 L640—L646，古诺与三轮车在 L588，帕尔马与博多尼在 L655—L670。",
  },
  {
    slug: "german-austrian-biedermeier",
    id: "topic-german-austrian-biedermeier",
    title: "德语区：毕德麦雅家具与瓦尔鲍姆字体",
    question:
      "拿破仑战争之后的德语区为什么会同时出现「朴素的居家趣味」与「断裂感极强的黑字体」，两者是不是同一种市民趣味的正反两面？",
    members: [
      "biedermeier", "joseph-danhauser", "danhauser-furniture-factory", "justus-erich-walbaum",
      "walbaum-type", "fraktur",
    ],
    boundary:
      "本 Topic 收「风格—家具厂—字体商—黑字体」这一组，覆盖 L639—L655。它**不收**意大利与法国（归上一个 Topic），也不收俄国（归下一个 Topic）。\n\n三条纪律：① 毕德麦雅的名称词源（「朴实、谦逊的迈厄」，Meier 是通用德语名）是**贬义的讹称**转正，卡片照录词源，不写成褒义自号；② 丹豪瑟的两件事要分开：他本人与齐本德尔不同（设计整条生产线而非按固定风格接单），而以其名命名的工厂只做厂主自己设计的家具——人与厂不能混为一谈，故 person 与 institution 两张卡分开挂；③ 瓦尔鲍姆的「19 世纪德国主流字体」带「可能」限定，按 `source_claim` 照录。\n\n本组六张卡，是本章第二小的一组；源文德语区篇幅本就短。",
    evidence: "六张卡均为第 8 章单源 `source_backed`；毕德麦雅在 L639—L645，丹豪瑟与工厂在 L647—L653，瓦尔鲍姆与黑字体在 L649—L655。",
  },
  {
    slug: "russia-peter-reforms-industry",
    id: "topic-russia-peter-reforms-industry",
    title: "俄国：彼得大帝的字母、报纸与皇家工场",
    question:
      "把文字、报纸、瓷器与金属工艺一并收进国家手里之后，俄国的「西化」到底改造了器物还是改造了生产者？",
    members: [
      "peter-the-great", "civic-alphabet", "vedomosti", "moscow-print-yard",
      "imperial-porcelain-factory", "dmitri-vinogradov", "nikolai-pimenov", "ivan-lisitsyn",
      "guriev-service", "tula-samovar",
    ],
    boundary:
      "本 Topic 收「君主—字母改革—报纸与印刷厂—皇家瓷器厂—图拉金属工艺」这一组，覆盖 L689—L700。它**不收**西欧的字体与印刷（归前述各 Topic）。\n\n四条纪律：① 国民字母表（civic-alphabet）是**国家推行的文字标准**，与谚文、纳斯塔利体同属「文字系统」类，卡片按 term 建，不按 procedure；② 《新闻》报的创作者是彼得大帝（「创建并编辑」），印制者是莫斯科印刷厂——创作与印制分属两人两机构，只建前者；③ 皮姆诺夫与古里耶夫餐具那条是**全库少见的「创作与命名分属两人」**：创造者是皮姆诺夫，命名者是帝国总理府总理，命名不构成创作；④ 图拉茶炊的材质一线（黄铜为大众、银与珐琅为贵族）是**分层市场**的证据，卡片照录，不写成「工艺水平差异」。",
    evidence: "十张卡均为第 8 章单源 `source_backed`；彼得大帝与字母、报纸在 L693，莫斯科印刷厂在 L693，皇家瓷器厂与维诺格拉多夫在 L700 附近，皮姆诺夫与古里耶夫餐具在 L676，图拉茶炊在 L678—L687。",
  },
  {
    slug: "american-standardized-manufacture",
    id: "topic-american-standardized-manufacture",
    title: "美国：可替换部件、专利与机械化",
    question:
      "「美国制造体系」到底是不是惠特尼发明的，专利法、军方的订单与收割机的推销术各自在其中起了什么作用？",
    members: [
      "us-patent-act-1790", "eli-whitney", "cotton-gin", "american-system-of-manufacture",
      "eli-terry", "honore-blanc", "samuel-colt", "colt-revolver", "cyrus-mccormick",
      "grain-reaper", "robert-fulton", "clermont", "william-dunlap",
    ],
    boundary:
      "本 Topic 收「专利法—轧棉机—可替换部件—钟表—枪支—收割机—蒸汽船—设计教育」这一组，覆盖 L713—L769。它**不收**英国一侧的工业化（归前两个 Topic）。\n\n五条纪律：① **惠特尼不是可替换部件的首创者**——源文明确说 1729 年瑞典钟表、1782 年布朗克步枪已用类似方法，卡片把这层边界写在 `research_boundary`，不写成「惠特尼发明标准化」；② 轧棉机的社会后果（刺激奴隶制复苏至 1865 年）是源文明写的，照录，不淡化；③ 柯尔特左轮枪的「美国政府订购 1,000 支」是订单不是委托设计，`commission` 不适用；④ 麦克尔米克的推销术（广告、展览、保单、信用）单列 `business_practice`，不混进「主要贡献」；⑤ 邓拉普那句「画师、雕塑师、雕刻师、建筑师与机械师在『艺术设计』上互为义务」是**美国设计教育的早期表述**，卡片按 `source_claim` 照录。",
    evidence: "十三张卡均为第 8 章单源 `source_backed`；专利法与惠特尼、轧棉机在 L715—L717，特里、布朗克、柯尔特在 L725—L735，麦克尔米克与收割机在 L739—L749，富尔顿与克莱蒙特号在 L757—L763，邓拉普在 L769。",
  },
  {
    slug: "chapter-8-sources",
    id: "topic-chapter-8-sources",
    title: "第 8 章的史料装置：文献综述与二手研究",
    question:
      "本章的叙述建立在哪些二手研究之上，这些研究的作者与本书是什么关系？",
    members: [
      "history-of-industrial-design-vol1", "armytage-social-history-of-engineering",
      "forty-objects-of-desire", "birth-of-a-consumer-society", "edwards-eighteenth-century-furniture",
      "kirichenko-russian-design", "pulos-american-design-ethic",
      "chappell-short-history-of-the-printed-word", "meggs-history-of-graphic-design",
      "kelly-american-wood-types", "barrow-cosmic-imagery", "beniger-robyn-quantitative-graphics",
    ],
    roleFor: { publication: "source_publication" },
    boundary:
      "本 Topic 是**元层**（叙述历史对象的现代装置），不是历史对象本身，因此不进本章的历史 Theme，而挂到既有的 `theme-source-apparatus`。\n\n四条纪律：① 这十二本书是源文 L806—L980 文献综述里被点名的二手研究，卡片只记源文给出的信息（书名、作者、被引用之处），**不补写出版年、出版社等源文未给的书目项**；② 十位现代学者**未建人物卡**——史料层作者属元层，为其立卡须另立一批并单列取舍理由，本批只作 CC-01 登记（`endpoint_missing`）；③ 阿米蒂奇是唯一例外：其人物卡建在第 7 章（同一作者跨章复用），故 `creation` 边可建；④ 书目作「德国和奥地利」（L944）而正文作「德国与奥地利」（L639），一字之差，两处并存不改。",
    evidence: "十二张卡均为第 8 章单源 `source_backed`；主要参考书在 L810—L814，分国别书目自 L923 起（英国 L923、德国和奥地利 L944、俄国 L948、美国 L964、论文 L974、网络资料 L982）。",
  },
];

const THEMES = [
  {
    slug: "industrial-production-machine",
    id: "theme-industrial-production-machine",
    title: "工业化：动力、纺织与铁路",
    statement:
      "本章前三分之一讲的是同一件事的三个阶段：把能源换成煤、把动力换成蒸汽、把机器装上轨道。三者不是先后替代，而是层层加码——焦炭让铁便宜，便宜的铁让蒸汽机与轨道成为可能，轨道又反过来要求更轻更小的锅炉。",
    topics: [
      ["topic-industrial-power-textile-factory", "起点：焦炭、蒸汽机、纺织机械与工厂制的组织形态。"],
      ["topic-railway-locomotive-engineering", "外溢：把固定式蒸汽机搬上轨道，失败与成功都记在案。"],
    ],
    boundary:
      "本 Theme 只收英国本土的动力与运输。它**不收**陶瓷、家具、印刷（归后续 Theme），也不收美国的机械化（另立 Theme）。\n\n一条必须写明的判读：源文对「工业革命」的年代给出 1760—1830（L5），与章题「1750—1830」相差十年。两处并存，不改字、不择一。",
    evidence: "两个 Topic 共二十二张卡，均为第 8 章单源 `source_backed`；叙述集中在 L3—L44。",
  },
  {
    slug: "consumption-interior-ceramics",
    id: "theme-consumption-interior-ceramics",
    title: "消费社会：室内、家具与陶瓷",
    statement:
      "当购买者从中介变成「有品位的公众」，设计就从工匠的手艺变成可被印刷、可被邮寄、可被目录化的一件商品。亚当把整间屋子当作一个设计对象，韦奇伍德把整条产品线当作一个可订货的目录——两者是同一种转变的两面。",
    topics: [
      ["topic-neoclassical-interior-furniture", "室内一侧：整体设计原则、样式手册与大型工坊的分工。"],
      ["topic-ceramics-court-workshop-market", "器物一侧：宫廷供养与市场竞争两种生产组织。"],
    ],
    boundary:
      "本 Theme 收「为市场而设计」的两条路径，**不收**为宫廷而做的奢侈品（塞佛尔与麦森虽在组内，但作为「另一种组织方式」的对照出现），也不收印刷与字体。\n\n一条编辑事实：本章没有「消费社会」这一节，本节标题取自参考文献里的书名（《消费社会的诞生》，L812），是**借用的概念**，不是源文的章节名——任何「源文设有消费社会一节」的说法都不成立。",
    evidence: "两个 Topic 共二十六张卡，均为第 8 章单源 `source_backed`；家具与室内在 L64—L137，陶瓷在 L99—L137 与 L570—L580。",
  },
  {
    slug: "print-industry-public",
    id: "theme-print-industry-public",
    title: "印刷产业化：字体、广告与机械",
    statement:
      "印刷业在这一百年里被拆成三段各自狂奔：字越来越粗（展示体）、图越来越便宜（木口木刻与石版）、机器越来越快（铸铁机与滚筒机）。三段合起来的结果，是「版面」第一次成为可以出售注意力的东西。",
    topics: [
      ["topic-display-type-wood-type-foundry", "字的供给：展示体谱系与铸字商，直到木活字。"],
      ["topic-advertising-illustration-print-culture", "版面的内容：广告、报纸、插图与传单。"],
      ["topic-printing-machinery-reproduction", "机器的一端：提速与图像复制工艺。"],
    ],
    boundary:
      "本 Theme 是本章最大的一组，收「字—图—机」三条供给链。它**不收**统计图形（另立 Theme），也不收欧洲大陆的字体（归大陆 Theme）。\n\n**必须写明的取文风险**：本章有 46 个假 `##` 标题（L165—L391 的卡斯隆 1734 年样张 43 条、L488/L495/L508 的演讲广告 3 条）与 6 个书影里的 `#` 标题。它们全是书影上的排字，不是章内小节；任何按标题切分的统计都会在这两处失真。",
    evidence: "三个 Topic 共四十张卡，均为第 8 章单源 `source_backed`；字体在 L141—L530 与 L777—L806，广告在 L139—L470，机械在 L547—L568。",
  },
  {
    slug: "quantification-graphics",
    id: "theme-quantification-graphics",
    title: "把世界变成图表",
    statement:
      "统计图形是本章唯一不以「造物」为中心的段落：它的产物是认知形式。柱形比较大小、饼状比较份额、时间线比较先后——三种图形对应三种提问方式，而它们都出现在同一个苏格兰启蒙圈子里，不是偶然。",
    topics: [["topic-statistical-graphics-quantification", "全部：制图者、图集与三种图形的分工。"]],
    boundary:
      "本 Theme 只有一个 Topic、六张卡。**不合并进印刷 Theme**的理由：源文对统计图形的处理是独立小节（L520—L545），且其对象是抽象形式而非器物，与印刷工艺不是同一类材料。\n\n一条判读边界：普莱费尔的「发明」在源文是分散陈述的（柱形在 1786、饼状在 1801），本 Theme 不替他做优先权排序。",
    evidence: "一个 Topic 六张卡，均为第 8 章单源 `source_backed`；材料集中在 L520—L545。",
  },
  {
    slug: "continental-state-industry",
    id: "theme-continental-state-industry",
    title: "欧洲大陆：国家工业与宫廷工艺",
    statement:
      "英吉利海峡对岸的工业化走的是另一条路：资本与市场不足，国家就成了最大的订户与最大的工厂主。法国的字号度量、意大利的宫廷印刷所、德语区的市民家具、俄国的皇家瓷器厂，形态各异，共同点是都有一只君主的手。",
    topics: [
      ["topic-france-italy-typography-measure", "法国与意大利：度量标准化、盲文与宫廷印刷所。"],
      ["topic-german-austrian-biedermeier", "德语区：市民趣味的家具与断裂感的黑字体。"],
      ["topic-russia-peter-reforms-industry", "俄国：自上而下的字母、报纸与皇家工场。"],
    ],
    boundary:
      "本 Theme 收「国家在场的三条路径」。它**不收**英国（归前三个 Theme），也不收美国（另立 Theme）。\n\n三条纪律：① 三国材料在源文里是三个独立小节，本 Theme 把它们并成一个分析单元，是**编辑处置**；② 法国的部分与英国共享「字体度量」这条线（富尼尔—迪多 vs 卡斯隆—索恩），但本库不跨章合并，各自成 Topic；③ 俄国的「西化」是否成功，源文给的是分项判断（军事成功、制造业私有化无进展），本 Theme 不替它总结。",
    evidence: "三个 Topic 共三十二张卡，均为第 8 章单源 `source_backed`；法国在 L588—L646，德语区在 L639—L655，俄国在 L676—L700。",
  },
  {
    slug: "american-standardized-production",
    id: "theme-american-standardized-production",
    title: "美国的标准化生产",
    statement:
      "「美国制造体系」常被写成惠特尼的发明，本章的材料却指向另一幅图景：专利法提供了激励，军方订单提供了市场，钟表匠与枪匠提供了工艺，而推销术提供了需求。可替换部件是这五件事的产物，不是某一个人的灵感。",
    topics: [["topic-american-standardized-manufacture", "全部：从专利法到收割机推销术。"]],

    boundary:
      "本 Theme 只有一个 Topic、十三张卡。它**不收**英国或欧洲大陆的机械化（前已分述）。\n\n两条纪律：① 源文对「惠特尼首创」明确设了边界（1729 年瑞典钟表、1782 年布朗克步枪），本 Theme 照录这条边界，不写成「美国人发明了标准化」；② 轧棉机与奴隶制的关系是本章唯一一处把技术与社会后果直接连写的段落，照录，不作缓和处理。",
    evidence: "一个 Topic 十三张卡，均为第 8 章单源 `source_backed`；材料集中在 L713—L769。",
  },
];

// ── 归属校验：每张卡恰好一个 Topic ──────────────────────────────
const assigned = new Map();
for (const topic of TOPICS) {
  for (const slug of topic.members) {
    if (!TYPE_OF.has(slug)) throw new Error(`Topic ${topic.id} 引用了不存在的卡：${slug}`);
    if (assigned.has(slug)) throw new Error(`卡 ${slug} 同时进 ${assigned.get(slug)} 与 ${topic.id}`);
    assigned.set(slug, topic.id);
  }
}
const unassigned = CH8_SLUGS.map((c) => c.slug).filter((s) => !assigned.has(s));
if (unassigned.length) throw new Error(`${unassigned.length} 张第 8 章卡未进任何 Topic：${unassigned.join(", ")}`);

const topicIds = new Set(TOPICS.map((t) => t.id));
for (const theme of THEMES) {
  for (const [id] of theme.topics) if (!topicIds.has(id)) throw new Error(`Theme ${theme.id} 引用了不存在的 Topic：${id}`);
}
const themed = new Set(THEMES.flatMap((t) => t.topics.map(([id]) => id)));
// 史料层 Topic 不进本章的历史 Theme，而挂到既有的 theme-source-apparatus（元层）。
// 该 Theme 的 member_topics 手工追加，不在本脚本里写（它同时收第 1—7 章的史料 Topic）。
const EXTERNAL_MEMBERSHIP = { "topic-chapter-8-sources": "theme-source-apparatus" };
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
