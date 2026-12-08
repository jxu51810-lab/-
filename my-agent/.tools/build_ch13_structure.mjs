// 第 13 章结构层（Topic + Theme）生成器。
// 只写第 13 章新增的 11 个 Topic 与 4 个 Theme；Dimension / Domain / 元层 Theme 的成员另行更新。
// 设计纪律（前 11 章沿用）：
//   1) Topic 按「地区 + 分析问题」切，不照抄小节标题——本章是「美国 1840—1900」通史章，
//      小节标题（期刊／海报／著作等）是版式／书目层标题，不是研究问题。
//   2) 每张第 13 章卡片必须恰好进一个 Topic（本章 425 张全部单归属），漏一张或重一张即抛错。
//   3) 史料层 Topic 不进历史 Theme，而挂到既有的元层 theme-source-apparatus。
//   4) 角色默认由类型派生（ROLE_BY_TYPE），本章无一处需要覆盖。
//   5) 成员清单不写死：从 specs-ch13 的 location 小节字段按 SECTION_MAP 派生，行序确定，
//      避免「写死的清单」复发性 bug 家族（ch11/ch12 教训）。
import { writeFileSync, readFileSync, readdirSync } from "node:fs";

const DATE = "2026-12-07";
const CH13_SLUGS = (() => {
  const out = [];
  for (const file of readdirSync("knowledge/batch/specs-ch13").filter((f) => f.endsWith(".json")).sort()) {
    for (const card of JSON.parse(readFileSync(`knowledge/batch/specs-ch13/${file}`, "utf8")).cards) {
      const section = card.location.match(/`([^`]+)`/)?.[1] ?? "（未标注小节）";
      out.push({ slug: card.slug, type: card.type, summary: card.sentence_summary, section });
    }
  }
  return out;
})();
const TYPE_DIR = {
  person: "persons", institution: "institutions", place: "places", work: "works",
  publication: "publications", term: "terms", procedure: "procedures", event: "events",
  culture: "cultures", polity: "polities",
};
const TYPE_OF = new Map(CH13_SLUGS.map((c) => [c.slug, c.type]));
const KU_OF = new Map(CH13_SLUGS.map((c) => [c.slug, `${TYPE_DIR[c.type]}/${c.slug}`]));
const SUMMARY_OF = new Map(CH13_SLUGS.map((c) => [c.slug, c.summary]));
const TITLE_OF = new Map(
  CH13_SLUGS.map((c) => {
    const text = readFileSync(`knowledge/units/${KU_OF.get(c.slug)}.md`, "utf8");
    return [c.slug, (text.match(/^title:[ ]*"(.+)"$/m)?.[1] ?? c.slug).replaceAll('"', "”")];
  }),
);
const SECTION_ORDER = new Map(
  [
    // 与 specs-ch13 location 反引号实测值逐字对齐（空格／「·」写法照录，不归一）；
    // 「职业平面设计」在源文里两种写法并存（1 张无「·」、18 张有「·」），都登记；
    // 书目卡 location 无反引号（「参考文献·著作」等），统一落到「（未标注小节）」哨兵。
    "## ·简介", "## ·震颤派", "## · 纽约水晶宫和费城百年博览会", "## ·设计教育",
    "## 家具", "## 装饰艺术", "## · 美国工艺美术运动", "## · 科技发明与机械艺术",
    "## · 电和声与光的传输", "## · 农业的工业化", "## ·造船", "## · 住宅和办公室的设计",
    "## · 1893 年世界哥伦比亚博览会", "## · 大众传播", "## · 阅读民族",
    "## · 阅读民族 · 报纸", "## · 阅读民族 · 书籍出版商", "## · 面向大众的广告",
    "## · 海报", "## 职业平面设计", "## · 职业平面设计", "## · 包装和商标",
    "（未标注小节）",
  ].map((s, i) => [s, i]),
);

const ROLE_BY_TYPE = {
  person: "key_person", institution: "key_institution", place: "geographical_context",
  work: "key_work", publication: "representative_work", term: "term_anchor",
  procedure: "procedure", event: "evidence_event", culture: "key_culture", polity: "historical_context",
};
// 本章没有需要覆盖角色的卡；role 词表沿用前 11 章已用的词，不新造
const ROLE_OVERRIDE = {};

/** 从卡片摘要截出表内笔记：取第一个分句，超过 46 字符再退到最近的分句边界 */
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
    slug: "ch13-industrial-context",
    id: "topic-ch13-industrial-context",
    title: "引言与机器艺术：内战后的技术语境（科技发明、电声光、农业与造船）",
    question: "内战、宅地法与「垂直成长」之后，美国设计的语境是什么？科技发明与机械艺术、电和声与光的传输、农业的工业化与造船四个小节合起来，回答的是同一组问题：发明如何被组织进企业？",
    sections: ["## ·简介", "## · 科技发明与机械艺术", "## · 电和声与光的传输", "## · 农业的工业化", "## ·造船"],
    boundary:
      "本 Topic 收引言段（内战／宅地法／格里诺的先声）与四个技术小节（L382—L434）：发明家、企业实验室（柯达／通用电气／威斯汀豪斯）、国际收割机公司与马汉的海权论。它**不收**任何具体设计门类（家具、印刷、住宅等归后续 Topic）。\n\n四条判断：① 波特、唐恩、吉迪恩三人是**史家与理论家**，卡片按其论点记，不为他们发明设计身份；② 摩尔斯电码按 `term` 记 `term_anchor`，发明者语义归关系层（谓词缺口）；③ 爱迪生、特斯拉、贝尔复用前章卡，本章不重建人物，新器物（灯泡、交流电动机）另卡；④ 阿拉斯加包装与鲑鱼帆船（造船段）是**边缘样本**，按源文一句提及处理，不扩写。",
    evidence: "成员数由 SECTION_MAP 从 specs-ch13 派生；引言在 L9—L48，技术四节在 L382—L434。",
  },
  {
    slug: "ch13-shakers",
    id: "topic-ch13-shakers",
    title: "震颤派：一个共同体的简约美学",
    question: "一个以节制为教义的宗教共同体，为什么成了本章「自相矛盾的美国设计」里唯一的例外？震颤派家具、改良洗衣机与《路标》，是同一美学的三个出口吗？",
    sections: ["## ·震颤派"],
    boundary:
      "本 Topic 只收震颤派段（L17—L48）：安·李与共同体、三位家具师、《路标》与 лестнница 梯背椅、改良洗衣机。它**不收**任何非震颤派的生产者。\n\n三条判断：① 震颤派是 `culture` 卡（`key_culture`），成员按 person / work 分建，不把共同体写成企业；② 梯背椅 creator 为佚名（CC-01 不进内容层，语义归关系层候选）；③ 家具师三人（梅查姆、罗利、哈斯金斯、卡尔弗）按源文逐人立卡，不合并为「震颤派家具师」。",
    evidence: "成员数由 SECTION_MAP 派生；全段 L17—L48 单源。",
  },
  {
    slug: "ch13-exhibitions",
    id: "topic-ch13-exhibitions",
    title: "两次博览会的机制：水晶宫—费城与 1893 年哥伦比亚博览会",
    question: "博览会是怎么把美国制造「摆给世界看」的？1876 年费城百年博览会的「炫耀制造业」与 1893 年怀特城的「电器时代开始」，中间隔着的 17 年改变了什么？",
    sections: ["## · 纽约水晶宫和费城百年博览会", "## · 1893 年世界哥伦比亚博览会"],
    boundary:
      "本 Topic 收两个博览会小节（L50—L134、L495—L513）：纽约水晶宫、费城百年博览会及其展品群（沃顿写字台、帕尔默假肢、铂尔曼车厢等）、1893 年博览会（电器大楼、光之塔、妇女馆、殖民地展览）。它**不收**零散企业的独立产品线（按展品卡各自归 Topic）。\n\n四条判断：① 两个妇女馆（1876／1893）是不同届博览会的建筑，分建两卡不合并；② 殖民地展览（达荷美村、开罗街）按源文的批判性评述收进 1893 卡的 gaps，不单独立卡；③ 科利斯蒸汽机复用 ch11 卡，本章引用不回写；④ L497「1876 年世界哥伦比亚博览会」年份疑误照录，不代改。",
    evidence: "成员数由 SECTION_MAP 派生；水晶宫与费城在 L50—L134，1893 博览会在 L495—L513。",
  },
  {
    slug: "ch13-design-education",
    id: "topic-ch13-design-education",
    title: "设计教育：为工业培养眼睛",
    question: "设计学校为什么最先在北方出现、内战后向西扩展？为女性开的学校、为黑人开的产业培训学校（塔斯基吉／汉普顿），与「为制造业服务」的正规学校，是同一种教育吗？",
    sections: ["## ·设计教育"],
    boundary:
      "本 Topic 只收设计教育小节（L135—L167）：辛辛那提、费城、新英格兰、马里兰、纽约各校，库珀联盟，史密斯与《手工图画教学手册》，以及杜波依斯—布克·华盛顿之争与《黑人工匠》。它**不收**建筑师与设计师的个人履历。\n\n三条判断：① 一句提及的六校（圣路易斯等）不立卡，登记于相应卡 gaps；② 《解放奴隶宣言》作为教育语境的 event 卡，不写成教育史本身；③ 杜波依斯与华盛顿的分歧按源文并置照录，不代作裁决。",
    evidence: "成员数由 SECTION_MAP 派生；全节 L135—L167 单源。",
  },
  {
    slug: "ch13-furniture-decorative-arts",
    id: "topic-ch13-furniture-decorative-arts",
    title: "家具与装饰艺术：从洛可可复兴到罗克伍德",
    question: "当机器造廉价家具时，奢侈品市场靠什么活？贝尔特的层压技术、赫特兄弟的综合装饰、大急流城的产业群与罗克伍德的女性陶瓷，是一条产业链还是四个世界？",
    sections: ["## 家具", "## 装饰艺术"],
    boundary:
      "本 Topic 收家具小节（L169—L218）与装饰艺术小节（L220—L240）：戴维斯、贝尔特、戴、伊斯特莱克《家宅品味》、赫特兄弟、桑迪耶、大急流城公司群，以及装饰艺术协会、联合艺术家、罗克伍德与皇家艺术刺绣学校的影响。它**不收**震颤派家具（归震颤派 Topic）与工艺美术运动家具（归美国工艺美术 Topic）。\n\n三条判断：① 「这其中 包括」版面空格、Easterlake 人名跨行照录，不代改；② 大急流城城市卡的 research_boundary 收公司名录（一句提及的公司不立卡）；③ 王尔德与蒂芙尼复用前章卡，本章不重建。",
    evidence: "成员数由 SECTION_MAP 派生；家具在 L169—L218，装饰艺术在 L220—L240。",
  },
  {
    slug: "ch13-arts-crafts-america",
    id: "topic-ch13-arts-crafts-america",
    title: "美国工艺美术运动：从波士顿社团到赖特的机器之艺",
    question: "当英国工艺美术把机器当敌人时，美国版为什么走出了「机器用得好也能出好东西」的路线？斯蒂克利、哈伯德、赖特与聂德肯，是同一条改良链吗？",
    sections: ["## · 美国工艺美术运动"],
    boundary:
      "本 Topic 只收美国工艺美术运动小节（L242—L380）：波士顿社团、《手工艺》杂志、赫尔之家、工业艺术联盟、斯蒂克利与手艺人工坊、哈伯德与罗伊克罗夫特、达德·亨特、托比家具公司、赖特演讲与罗比住宅家具、聂德肯公司。它**不收**莫里斯本人（复用 ch4 卡）与英国理论文本。\n\n三条判断：① 斯蒂克利复用 ch12 卡（ch13 译名「斯蒂克利」与 ch12「斯迪克里」异写，同人一卡——本次入库修正），其 ch13 专属信息并入手艺人工坊卡；② 布拉德利在本节与平面设计节两见，人物卡全库只建一次（职业平面设计节引用不重复）；③ 罗比住宅餐厅家具的 creator 语义归关系层（赖特另卡）。",
    evidence: "成员数由 SECTION_MAP 派生；全节 L242—L380 单源。",
  },
  {
    slug: "ch13-domestic-office",
    id: "topic-ch13-domestic-office",
    title: "住宅与办公室：功效成为主旋律",
    question: "为什么「功效」既统治了厨房也统治了办公室？铸铁厨灶、缝纫机、专利家具、肖尔斯打字机与 qwerty 键盘，是在回答同一个问题（怎么用更少的动作干更多的活）吗？",
    sections: ["## · 住宅和办公室的设计"],
    boundary:
      "本 Topic 只收住宅与办公室小节（L436—L492）：比切姐妹与《美国妇女的家》、豪与缝纫机市场、辛格销售系统、吉迪恩的发明黄金时代、专利家具、肖尔斯打字机与 qwerty、雷明顿 2 号。它**不收** 1893 博览会（归博览会 Topic）。\n\n三条判断：① 比切的「土坐便」按源文照录，不扩写为生态设计史；② qwerty 是 `term` 卡，打字机是 `work` 卡，分建不合并；③ 打字机使书面交流「标准化」的后果（女性进入办公室）按源文评述收进卡内，不单独立卡。",
    evidence: "成员数由 SECTION_MAP 派生；全节 L436—L492 单源。",
  },
  {
    slug: "ch13-mass-communication",
    id: "topic-ch13-mass-communication",
    title: "大众传播：从「多彩文明」的骂名到图像工业",
    question: "当戈德金用「多彩文明」骂图像泛滥时，他骂中的是一个正在成形的新工业——铸排机、木刻师、钞票刻版、石版印刷与网版，是怎么把图像变成大众日用品的？",
    sections: ["## · 大众传播"],
    boundary:
      "本 Topic 只收大众传播小节（L515—L559）：戈德金与 chromo-civilization、整行铸排机与自动铸字机、木版印刷三法、安德森与比尤伊克、邮购目录、钞票刻版（含种族排斥的评述）、石版印刷（塞尼菲尔德、霍、柯里尔和艾伍兹、普朗、G.T.布朗）、网版印刷。它**不收**期刊与报纸（归阅读民族 Topic）。\n\n三条判断：① 「多彩石印版／彩色平版印刷／平版套色印刷术」三称谓并列照录，不取舍；② lithography、chromolithography 复用 ch8 卡，本章引用不回写；③ 比尔博姆条目的英文名 OCR 疑误照录，不代改。",
    evidence: "成员数由 SECTION_MAP 派生；全节 L515—L559 单源。",
  },
  {
    slug: "ch13-reading-nation",
    id: "topic-ch13-reading-nation",
    title: "阅读民族：期刊、报纸与书籍出版商",
    question: "一个「阅读的民族」靠什么组织起来？哈珀帝国、《莱斯利》的扒粪、种群报纸、斯克里布纳—《世纪》的更替与《世纪词典》，出版业是怎么把文字设计成商品的？",
    sections: ["## · 阅读民族", "## · 阅读民族 · 报纸", "## · 阅读民族 · 书籍出版商"],
    boundary:
      "本 Topic 收期刊小节（L561—L625）、报纸小节（L627—L635）与书籍出版商小节（L829—L894）：哈珀系刊物、霍默与纳斯特、画刊竞争、便士报与先驱报、种群报纸、普利策与《世界报》、斯克里布纳—《世纪》—《世纪词典》链条，以及帕特南／阿普尔顿、彩色精装圣经、小型文学印刷所（科普蓝和戴、斯通和金博尔、韦和威廉姆斯）、罗杰斯与阿普迪克的字体事业。它**不收**海报与职业平面设计（归广告图形 Topic）。\n\n四条判断：① 《哈珀新月刊》书名跨页切裂、《弗兰克·莱斯利图报》跨页切裂照录；② L637—L821 是《世纪词典》书影 OCR 噪声区（含 L763「## harestane」假标题），不作事实来源；③ L631「图画故事」句完整保留（1845 全页图画并入先驱报卡）；④ 凯姆斯科特与莫里斯复用 ch4 卡、卡斯隆复用 ch7 卡、詹森复用 ch6 卡、比亚兹莱／王尔德／《莎乐美》复用 ch10 卡、罗杰斯复用 ch12 卡。",
    evidence: "成员数由 SECTION_MAP 派生；期刊在 L561—L625，报纸在 L627—L635，书籍出版商在 L829—L894。",
  },
  {
    slug: "ch13-advertising-graphics",
    id: "topic-ch13-advertising-graphics",
    title: "面向大众的广告：代理、海报、职业平面设计与包装商标",
    question: "广告怎么从「把客户的字排进刊物」长成一个行业？艾耶的展示站、平版海报的黄金时代、潘菲尔德的月刊招贴、高迪与布拉德利的字体事业，以及可口可乐与李维斯的商标，是一条产业链的哪几段？",
    sections: ["## · 面向大众的广告", "## · 海报", "## 职业平面设计", "## · 职业平面设计", "## · 包装和商标"],
    boundary:
      "本 Topic 收面向大众的广告整节四小节（L896—L995）：第一代代理商与艾耶、平版海报黄金时代（梅尔斯兄弟、山姆大叔牧场、格拉塞—潘菲尔德—期刊海报群）、职业平面设计（汤姆森五行业、高迪—魏乐志、布拉德利—韦赛德）、包装与商标（可口可乐、李维斯、主人的声音、尤尼塔、种族刻画商标）。它**不收**期刊本体（归阅读民族 Topic）。\n\n四条判断：① 「威尔·布拉德（Will Bradley）」（L926）与「威尔·布拉德利」（L930）是同一人异写照录，will-bradley 人物卡全库只建一次（F 批）；② 五本小型杂志（回声／猫头鹰／心情／红字／云雀）各立一卡，不合并成「小型杂志群」；③ 种族刻画商标段是源文的批判性分析，按 term／work 分卡照录其描述，不为历史商标人物（杰迈玛大婶等）建 person 卡；④ 布拉德利的 L930 与 L955 两段在 F 批已立卡，本节其他新卡（inland-printer、bradley-typeface、the-twins-poster 等）补足其语境。",
    evidence: "成员数由 SECTION_MAP 派生；广告代理在 L896—L900，海报在 L902—L927，职业平面设计在 L928—L961，包装商标在 L963—L995。",
  },
  {
    slug: "ch13-source-apparatus",
    id: "topic-chapter-13-sources",
    title: "本章的史料装置：文献综述与书目三类",
    question: "这一章的美国设计史建立在哪些著作上？「著作」「论文」「学位论文」三类书目各是什么著录层级，为什么跨行条目只取首行引文？",
    sections: ["（未标注小节）"],
    boundary:
      "本 Topic 收本章参考文献区（L996—L1482）的 77 条书目卡（pulos-american-design-ethic 复用 ch8 卡不重建）：书目卡 location 无反引号小节（写作「参考文献·著作／论文／学位论文」），由「（未标注小节）」哨兵统一归入本 Topic；跨行条目按 ch12 先例只取首行引文、第二行内容照录进 bibliographic_boundary。它**不收**任何内容层实体。\n\n两条判断：① 书目条目是现代装置（source_publication / 元层语义），全部挂元层 theme-source-apparatus，不进任何历史 Theme；② OCR 疑误（索姆斯「1990年加入」、泰曼「优质的老龄服务」等）照录不代改。",
    evidence: "成员数由 SECTION_MAP 派生；书目区 L996—L1482 单源。",
  },
];

const THEMES = [
  {
    slug: "ch13-industrial-system",
    id: "theme-ch13-industrial-system",
    title: "工业语境与机制：博览会、设计教育与发明组织",
    statement:
      "19 世纪美国设计的第一层结构是机制：内战与宅地法圈定了劳动力与土地，两次博览会把产品摆给世界与国内观众看，设计学校为制造业供给眼睛，企业实验室把发明家变成雇员。这一 Theme 收「设计发生的环境」，不收任何具体设计门类。",
    topics: [
      ["topic-ch13-industrial-context", "技术与企业：发明如何进实验室。"],
      ["topic-ch13-exhibitions", "展示机制：水晶宫—费城—怀特城。"],
      ["topic-ch13-design-education", "人才机制：正规学校与解放后的产业培训。"],
    ],
    boundary:
      "本 Theme 收「机制与环境」，**不收**任何具体设计门类（家具、印刷、住宅、广告等归其他 Theme），**不收**震颤派与工艺美术（归「改革与工艺」）。\n\n两条判断：① 博览会的妇女馆跨费城与怀特城两届，本 Theme 内按届分卡不合并；② 殖民展览（达荷美村、开罗街）是博览会的阴暗面，按源文批判性评述收进 1893 卡，不替源文写「博览会即帝国主义」的因果。",
    evidence: "三个 Topic 的成员数由 SECTION_MAP 派生；叙述集中在 L9—L167 与 L382—L513。",
  },
  {
    slug: "ch13-reform-craft",
    id: "theme-ch13-reform-craft",
    title: "改革与工艺：震颤派、家具与工艺美术运动",
    statement:
      "与机器平行，本章有两支「反功效」的线：震颤派以教义立简约，家具与装饰艺术在奢侈品市场延续手工雕凿，美国工艺美术运动则试图把莫里斯的原则适配给中产阶级市场——斯蒂克利与哈伯德建工坊，赖特为机器辩护。三支线的共同点是把「造物的方式」当作伦理陈述。",
    topics: [
      ["topic-ch13-shakers", "教义的出口：共同体家具与改良器械。"],
      ["topic-ch13-furniture-decorative-arts", "市场的另一端：洛可可复兴、赫特兄弟与罗克伍德。"],
      ["topic-ch13-arts-crafts-america", "改良的一端：工坊、社群与「机器的工艺美术」。"],
    ],
    boundary:
      "本 Theme 收「造物的伦理」，**不收**办公与家务的功效线（归「家庭与办公的功效」），**不收**博览会机制（归「工业语境与机制」）。\n\n两条判断：① 震颤派与工艺美术是两种不同性质的共同体（宗教／社会运动），本 Theme 并列不写传承；② 斯蒂克利人物卡全库归 ch12（gustave-stickley），本 Theme 内的工坊、杂志与家具卡各自承载 ch13 信息。",
    evidence: "三个 Topic 的成员数由 SECTION_MAP 派生；叙述集中在 L17—L48、L169—L240 与 L242—L380。",
  },
  {
    slug: "ch13-domestic-office",
    id: "theme-ch13-domestic-office",
    title: "家庭与办公的功效",
    statement:
      "「功效」是本章家居设计的主题词，也是办公室管理的目标：铸铁厨灶、缝纫机与专利家具重组了家务，肖尔斯打字机与 qwerty 键盘重组了文书。两边共享同一组动作（标准化、省力、把使用者当操作员），也共享同一批后果（女性的劳动位置被重新定义）。",
    topics: [
      ["topic-ch13-domestic-office", "厨房与书房：从铸铁厨灶到雷明顿 2 号。"],
    ],
    boundary:
      "本 Theme 只收住宅与办公室一个 Topic，**不收**家务器械的博览会展出（归博览会 Topic）与震颤派的改良洗衣机（归震颤派 Topic）。\n\n两条判断：① 单 Topic Theme 是本库先例允许的形态（问题域足够独立）；② 吉迪恩的「发明黄金时代」观点卡同时触及本 Theme 与工业语境，卡片单归本 Topic，跨 Theme 的关联不另建。",
    evidence: "成员数由 SECTION_MAP 派生；全节 L436—L492 单源。",
  },
  {
    slug: "ch13-print-publicity",
    id: "theme-ch13-print-publicity",
    title: "印刷与广告：图像如何变成大众日用品",
    statement:
      "本章篇幅最大的一条线是图像的工业化：铸排机与网版印刷改变生产，木刻师与平版技师被取代，「多彩文明」的骂名与扒粪报道同时出现，期刊与报纸把插画变成常规武器，广告代理商与职业平面设计师把图像变成生意，包装与商标把图像变成货架上的商品。四个 Topic 是一条产业链的四段。",
    topics: [
      ["topic-ch13-mass-communication", "生产端：铸排、木刻、钞票刻版与石印。"],
      ["topic-ch13-reading-nation", "发行端：哈珀帝国、扒粪、种群报纸与书籍出版商。"],
      ["topic-ch13-advertising-graphics", "销售端：代理、海报、职业设计与商标。"],
    ],
    boundary:
      "本 Theme 收「图像工业」，**不收**设计教育（归「工业语境与机制」），**不收**《世纪词典》的书影 OCR 噪声区（不作事实来源）。\n\n两条判断：① 四个小节在源文里都属于「面向大众的广告」及其前置的印刷讨论，本 Theme 不按小节边界切 Topic，而按产业链功能切；② 种族刻画商标（金砂、杰迈玛、灭鼠药）与钞票刻版的种族排斥是本 Theme 的批判性材料，按源文照录，不为刻板形象立 person 卡。",
    evidence: "三个 Topic 的成员数由 SECTION_MAP 派生；叙述集中在 L515—L995。",
  },
];

const assigned = new Set();
for (const topic of TOPICS) {
  if (!topic.sections.every((s) => SECTION_ORDER.has(s))) {
    throw new Error(`Topic ${topic.id} 引用了未登记的小节：${topic.sections.join(", ")}`);
  }
}
for (const topic of TOPICS) {
  const members = CH13_SLUGS
    .filter((c) => topic.sections.includes(c.section))
    .sort((a, b) => (SECTION_ORDER.get(a.section) - SECTION_ORDER.get(b.section)) || a.slug.localeCompare(b.slug))
    .map((c) => c.slug);
  if (!members.length) throw new Error(`Topic ${topic.id} 成员为空`);
  topic._members = members;
  for (const slug of members) {
    if (assigned.has(slug)) throw new Error(`卡片被两个 Topic 同时收录：${slug}`);
    if (!TYPE_OF.has(slug)) throw new Error(`Topic ${topic.id} 引用了不存在的第 13 章卡片：${slug}`);
    assigned.add(slug);
  }
}
const unassigned = CH13_SLUGS.map((c) => c.slug).filter((s) => !assigned.has(s));
if (unassigned.length) throw new Error(`${unassigned.length} 张第 13 章卡未进任何 Topic：${unassigned.join(", ")}`);

const topicIds = new Set(TOPICS.map((t) => t.id));
for (const theme of THEMES) {
  for (const [id] of theme.topics) if (!topicIds.has(id)) throw new Error(`Theme ${theme.id} 引用了不存在的 Topic：${id}`);
}
const themed = new Set(THEMES.flatMap((t) => t.topics.map(([id]) => id)));
// 史料层 Topic 不进本章的历史 Theme，而挂到既有的 theme-source-apparatus（元层）。
const EXTERNAL_MEMBERSHIP = { "topic-chapter-13-sources": "theme-source-apparatus" };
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
  const members = topic._members.map((slug) => ({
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
