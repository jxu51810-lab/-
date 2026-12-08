// 派生 build_ch15_structure.mjs / build_ch16_structure.mjs：复用 ch14 结构器的 head/tail，仅替换配置块。
import { readFileSync, writeFileSync } from "node:fs";

const src = readFileSync(".tools/build_ch14_structure.mjs", "utf8");
const headRaw = src.slice(0, src.indexOf("const SECTION_ORDER"));
const tail = src.slice(src.indexOf("/** 从卡片摘要截出表内笔记"));

const CH15 = `
const SECTION_ORDER = new Map(
  [
    "## ·简介", "## 平面艺术", "## 墨西哥", "## 巴西", "## 阿根廷", "## 古巴",
    "## · 德川时代晚期和明治时代早期的日本", "## 版画和书籍", "## 羽饰、招牌、招贴",
    "## 中国工业化之初", "## 印刷、出版、广告", "## 广告", "## ·香港地区",
    "## ·奥斯曼土耳其帝国和阿拉伯世界", "## 印刷、期刊和书法", "## ·波斯",
    "（未标注小节）",
  ].map((s, i) => [s, i]),
);
const TOPICS = [
  {
    slug: "ch15-periphery-context",
    id: "topic-ch15-periphery-context",
    title: "外围地区工业化的共同语境",
    question: "19 世纪中后期，拉丁美洲、日本、中国、奥斯曼与波斯如何在「中心—外围」分野下各自回应西方工业压力？",
    sections: ["## ·简介"],
    boundary:
      "本 Topic 收章引言（L8 起）：中心与外围的分野、消费群落、各地区工业化处境。它不收任何具体地区的设计门类（归后续 Topic）。判断：「世界中心与外围之分」「消费群落」均为源文转述概念，未给英文原词处照录边界。",
    evidence: "成员数由 SECTION_MAP 从 specs-ch15 派生；引言 L8—L17。",
  },
  {
    slug: "ch15-latin-america-graphics",
    id: "topic-ch15-latin-america-graphics",
    title: "拉丁美洲平面艺术：从独立建国到波萨达的骷髅",
    question: "拉美各国的印刷、出版与大众图像（波萨达、阿戈斯蒂尼、雪茄商标）如何同时服务大众市场与民族叙事？",
    sections: ["## 平面艺术", "## 墨西哥", "## 巴西", "## 阿根廷", "## 古巴"],
    boundary:
      "本 Topic 收拉美全部内容层（L19—L281）：奥夫拉赫与原住民工艺、墨西哥出版群（_cumplido、加西亚·托雷斯、波萨达、鲁拉斯）、巴西皇家印刷与《图画评论》、阿根廷艺术新艺术影响、古巴雪茄石印商标。它不收书目（归史料层 Topic）。判断：① 波萨达-阿罗约为受雇关系（企业无机构卡，记谓词缺口）；② 雪茄条带等一句术语按 term 立卡。",
    evidence: "成员数由 SECTION_MAP 派生；五节在 L19—L281。",
  },
  {
    slug: "ch15-japan",
    id: "topic-ch15-japan",
    title: "日本：明治维新、技术自建与浮世绘广告",
    question: "日本为何是外围地区中唯一「反向工程」路径成功的案例？铁路自建、万国博览会报告、工艺与美术之分、看板/引札/番付广告链如何展开？",
    sections: ["## · 德川时代晚期和明治时代早期的日本", "## 版画和书籍", "## 羽饰、招牌、招贴"],
    boundary:
      "本 Topic 收日本全部内容层（L283—L363）：佩里来航、明治维新、福泽谕吉与《西洋事情》、工部大学、内海次郎与人力车、浮世绘与横滨浮世绘、家纹/看板/引札/番付、千代岛银行券与《太阳》杂志。它不收书目。判断：① 福泽-《西洋事情》为创作正式边；② 「美术 vs 工艺」概念之争按 bijutsu-vs-kogei 词条记。",
    evidence: "成员数由 SECTION_MAP 派生；三节在 L283—L363。",
  },
  {
    slug: "ch15-china-hongkong",
    id: "topic-ch15-china-hongkong",
    title: "中国与香港：洋务运动、画报与月份牌",
    question: "从马戛尔尼使团到甲午战败，中国的工业化为何始终是「政令先行、产能不足」？《申报》《点石斋画报》、吴友如与月份牌如何塑造商业图像？",
    sections: ["## 中国工业化之初", "## 印刷、出版、广告", "## 广告", "## ·香港地区"],
    boundary:
      "本 Topic 收中国与香港全部内容层（L365—L421）：马戛尔尼、鸦片战争与南京条约、通商口岸、江南制造总局、福州船政学堂、轮船招商局、康有为、《申报》《点石斋画报》《飞影阁画报》、吴友如、周慕桥与月份牌、香港殖民地与 1906 工业艺术展览。它不收书目。判断：① 《马关条约》割让条款按事件照录；② 月份牌的「美人画」谱系按源文记不代写商业史。",
    evidence: "成员数由 SECTION_MAP 派生；四节在 L365—L421。",
  },
  {
    slug: "ch15-ottoman-persia",
    id: "topic-ch15-ottoman-persia",
    title: "奥斯曼与波斯：军工改革、布拉格印刷与书法传统",
    question: "奥斯曼帝国与波斯（卡扎尔王朝）如何在军事改革与印刷出版之间寻找现代化路径？书法主导的视觉传统如何与石印共存？",
    sections: ["## ·奥斯曼土耳其帝国和阿拉伯世界", "## 印刷、期刊和书法", "## ·波斯"],
    boundary:
      "本 Topic 收奥斯曼/阿拉伯与波斯全部内容层（L423—L537）：奥斯曼工业衰退与恢复、穆罕默德·阿里、水烟袋、东方地毯公司、1863 展览、拿破仑埃及远征与《埃及志》、布拉格出版社、《埃及事件报》、《阿布·纳达拉》、亚库布·萨努与女性报刊、19 世纪书法、阿米尔·卡比尔与达鲁尔弗农、majma'-e dar-al-sanayeh 与萨尼-奥尔-莫尔克。它不收书目。判断：① Inalcik 条目源文印「1884.」疑 OCR 错年，照录不修正；② 波斯弯撇号（Majma\\u2019）逐字照录。",
    evidence: "成员数由 SECTION_MAP 派生；三节在 L423—L537。",
  },
  {
    slug: "ch15-source-apparatus",
    id: "topic-ch15-source-apparatus",
    title: "第 15 章参考文献（史料层）",
    question: "本章书目（著作·拉美/日本/中国/奥斯曼、著作章节、论文、学位论文、网络资料）如何支撑五条地区线的证据层？",
    sections: ["（未标注小节）"],
    boundary:
      "本 Topic 收本章参考文献区（L557—L699）的 36 条书目卡：书目条目 author 不立字段（CC-01 受监视字段；作者信息在逐字引文里）；跨行条目只取首行引文、全文照录进 chicago_citation；Godley/Pang 题名弯撇号逐字照录。它不收任何内容层实体。",
    evidence: "成员数由 SECTION_MAP 派生；书目区 L557—L699，36 条机械解析。",
  },
];

const THEMES = [
  {
    slug: "ch15-state-led-industrialization",
    id: "theme-ch15-state-led-industrialization",
    title: "外围地区的国家主导工业化",
    statement:
      "日本（铁路自建与反向工程）、中国（洋务运动的政令先行）、奥斯曼与波斯（军工改革）共享同一结构：由国家政权自上而下引入西方技术，而民间消费文明与广大的市场基础构架普遍缺位；拉美则以基础设施外资合同（施耐德-智利）呈现另一种依附形态。",
    topics: [
      ["topic-ch15-periphery-context", "语境：中心—外围分野与消费群落。"],
      ["topic-ch15-japan", "日本：自建路径的成功样本。"],
      ["topic-ch15-china-hongkong", "中国：政令先行、产能不足。"],
      ["topic-ch15-ottoman-persia", "奥斯曼与波斯：军工与印刷改革。"],
    ],
    boundary:
      "本 Theme 收「国家主导的工业化回应」，不收拉美平面艺术（归印刷 Theme）。判断：① 各地区「工业化处境」表述按源文照录，不代写比较结论；② 日本的成功与中国的挫折并列呈现，不代作因果裁决。",
    evidence: "四个 Topic 的成员数由 SECTION_MAP 派生；叙述集中在 L8—L537。",
  },
  {
    slug: "ch15-transnational-print",
    id: "theme-ch15-transnational-print",
    title: "跨洋的印刷与大众图像",
    statement:
      "拉美的石印出版（波萨达的骷髅宽幅报纸、阿戈斯蒂尼的《图画评论》、古巴雪茄商标）与画报传统表明：外围地区最先成熟的视觉工业是面向大众的印刷品，而非工业制造品；这些图像同时承担娱乐、新闻与民族叙事。",
    topics: [
      ["topic-ch15-latin-america-graphics", "拉美：波萨达、阿戈斯蒂尼与雪茄商标。"],
    ],
    boundary:
      "本 Theme 只收拉美平面艺术一个 Topic（单 Topic Theme 为本库先例形态），不收日本浮世绘广告（归工业化 Theme）、不收中国画报（同上）。判断：① 通俗图像的「大众性」按源文记；② 雪茄商标的欧洲仿制脉络照录。",
    evidence: "成员数由 SECTION_MAP 派生；全节 L19—L281 单源。",
  },
];
`;

const CH16 = `
const SECTION_ORDER = new Map(
  [
    "## · 简介", "## ·印度", "## 印度的设计教育", "## 会展", "## 对工业化的兴趣", "## 出版和广告",
    "## ·非洲", "## 南非", "## 殖民地图形", "## 越南", "## 荷属东印度群岛", "## ·暹罗",
    "（未标注小节）",
  ].map((s, i) => [s, i]),
);
const TOPICS = [
  {
    slug: "ch16-colonial-display",
    id: "topic-ch16-colonial-display",
    title: "殖民展示的视觉体制",
    question: "19 世纪各大展会如何制造「文明的西方人 vs 蒙昧的原住民」的拟制差异，并把殖民地生产排除在工业设计之外？",
    sections: ["## · 简介"],
    boundary:
      "本 Topic 收章引言（L8—L16）：列强经济霸权、原住民展示、工业制造系统之外的生产行为。它不收各地区具体内容。判断：「拟制差异」「不被工业设计认可」均按 source_claim 记，不代写批判结论。",
    evidence: "成员数由 SECTION_MAP 从 specs-ch16 派生；引言 L8—L16。",
  },
  {
    slug: "ch16-india",
    id: "topic-ch16-india",
    title: "印度：殖民展示、铁路与去工业化",
    question: "1851 年博览会的印度会场、铁路双层车厢与「去工业化」如何呈现同一枚硬币：殖民经济榨取与本土设计适应？",
    sections: ["## ·印度"],
    boundary:
      "本 Topic 收印度导论节（L20—L61）：水晶宫印度会场、罗耶尔、大象献礼、孟加拉侵占与 1857 兵变、达尔豪西与铁路扩张、双层车厢色彩系统、去工业化。它不收设计教育（归教育 Topic）。判断：① 「1859 年完全统治」按 basic_fact 记；② 车厢三色系统为源文给出的对应关系。",
    evidence: "成员数由 SECTION_MAP 派生；本节 L20—L61。",
  },
  {
    slug: "ch16-india-education",
    id: "topic-ch16-india-education",
    title: "印度的设计教育：从力学研究所到梅奥艺术学院",
    question: "殖民设计教育（加尔各答/马德拉斯/吉吉学校/梅奥）与本土政权主导的斋浦尔学校，分别培养「工匠」还是「设计师」？伯德伍德的工艺浪漫主义如何与帝国主义政策合流？",
    sections: ["## 印度的设计教育"],
    boundary:
      "本 Topic 收设计教育节（L65—L90）：柯本、亨特、吉吉学校与吉吉拜、洛克伍德·吉卜林、拜·朗姆·孙与奥斯本庄园、《印度艺术与工业周刊》、伯德伍德与《印度的工业艺术》、斋浦尔学校与柯夫塔加莉。它不收会展（归会展 Topic）。判断：① 创办机构一律不立正式边（第 14 章先例）；② 「1860 年孙成立公共事业部」主语归属存疑，照录不取舍。",
    evidence: "成员数由 SECTION_MAP 派生；本节 L65—L90。",
  },
  {
    slug: "ch16-india-exhibitions",
    id: "topic-ch16-india-exhibitions",
    title: "印度的会展：斋浦尔展览与 1886 伦敦殖民展会",
    question: "本地政权出资的斋浦尔展览与英国主办的殖民文化与印度文明展会，如何分别呈现「保护传统」与「殖民宣传」？",
    sections: ["## 会展"],
    boundary:
      "本 Topic 收会展节（L94—L107）：斋浦尔展览与亨得利、瓜廖尔大门、1886 伦敦展会与印度展区。判断：① 提洛森「当地人民主动发起」按学者评述记；② J.B.基思全名源文未给，不立卡。",
    evidence: "成员数由 SECTION_MAP 派生；本节 L94—L107。",
  },
  {
    slug: "ch16-india-industrialization",
    id: "topic-ch16-india-industrialization",
    title: "印度对工业化的诉求：斯瓦黛西到国民大会党",
    question: "拉内德的斯瓦黛西、博斯的科学工业与那鲁吉的贫困理论，如何在 19 世纪末汇成印度工业化的思想基础？",
    sections: ["## 对工业化的兴趣"],
    boundary:
      "本 Topic 收工业化诉求节（L111—L121）：拉内德与斯瓦黛西、博斯与科学工业、印度工业协会、印度国民大会党与那鲁吉。判断：① 斯瓦黛西/科学工业提出者进 proposed_by 字段；② 1903—1908 抵制运动超出本章时段，按背景提及处理。",
    evidence: "成员数由 SECTION_MAP 派生；本节 L111—L121。",
  },
  {
    slug: "ch16-india-publishing",
    id: "topic-ch16-india-publishing",
    title: "印度的出版与广告：孟加拉活字到瓦尔玛石印",
    question: "从威尔肯与卡玛卡的孟加拉活字、赛兰普铸刻厂，到《德里速写集》的殖民讽刺与 Basantak 的反讽，再到瓦尔玛的神话石印广告，印度出版业走出了一条什么链？",
    sections: ["## 出版和广告"],
    boundary:
      "本 Topic 收出版和广告节（L125—L185）：《孟加拉公报》群、威尔肯、卡玛卡、《孟加拉语语法》、赛兰普米申出版社、巴各吉与加尔各答艺术工作室、《德里速写集》、Basantak、瓦尔玛与 Ravi Varma 出版社、《沙坤塔拉的诞生》广告版。它不收书目。判断：① 瓦尔玛创办出版社记谓词缺口；② 梅林牌婴儿食品广告细节按源文照录。",
    evidence: "成员数由 SECTION_MAP 派生；本节 L125—L185。",
  },
  {
    slug: "ch16-africa",
    id: "topic-ch16-africa",
    title: "非洲：瓜分、机枪、工艺连续性与殖民广告",
    question: "瓜分非洲的武器（加特林、马克沁）与几乎未变的家庭用品工艺、皮尔斯肥皂与祖鲁海报的殖民图形，如何在同一大陆并存？",
    sections: ["## ·非洲", "## 南非", "## 殖民地图形"],
    boundary:
      "本 Topic 收非洲全部内容层（L189—L235）：瓜分非洲、加特林与马克沁机枪、1898 苏丹战役、家庭用品工艺与性别分工、戴恩枪、南非殖民史与 1910 联邦、罗兹与戴比尔斯、皮尔斯肥皂苏丹广告、邦布拉鞋油、谢雷特祖鲁海报。判断：① 加特林/马克沁发明为正式边（发明者→器物合法）；② 罗兹-戴比尔斯为联合创办谓词缺口。",
    evidence: "成员数由 SECTION_MAP 派生；三节在 L189—L235。",
  },
  {
    slug: "ch16-southeast-asia",
    id: "topic-ch16-southeast-asia",
    title: "越南与荷属东印度群岛：掠夺型殖民与宫廷工艺",
    question: "法国的印度支那开发（杜梅、河内博览会）与荷兰的耕作制度如何都不给殖民地留下工业基础？爪哇宫廷工艺为何反而在殖民体制外保持完整？",
    sections: ["## 越南", "## 荷属东印度群岛"],
    boundary:
      "本 Topic 收东南亚两节（L241—L261）：法国入侵越南、杜梅、河内博览会与杜芙海报、耕作制度、爪哇宫廷工艺、1914 三宝垄殖民地博览会与哈恩海报。判断：① Bloembergen 书目条目为残条（被节标题截断），年份缺失照录不补；② 博览会海报作者为受托谓词缺口。",
    evidence: "成员数由 SECTION_MAP 派生；两节在 L241—L261。",
  },
  {
    slug: "ch16-siam",
    id: "topic-ch16-siam",
    title: "暹罗：未殖民国家的印刷现代化",
    question: "暹罗如何在未被殖民的前提下，经由布莱德利、蒙固王完成印刷出版现代化？暹罗主题的外国广告（普兰巧克力）又如何区别于刻板殖民图形？",
    sections: ["## ·暹罗"],
    boundary:
      "本 Topic 收暹罗节（L266—L285）：《泰式语法》、布莱德利与《曼谷记录者》、蒙固王与《皇家公报》、佛像平版画与普兰巧克力交易卡。判断：① 暹罗 1939 年改名泰国为名称沿革；② 普兰卡「更尊重暹罗文化」按源文评述记。",
    evidence: "成员数由 SECTION_MAP 派生；本节 L266—L285。",
  },
  {
    slug: "ch16-source-apparatus",
    id: "topic-ch16-source-apparatus",
    title: "第 16 章参考文献（史料层）",
    question: "本章书目（综合/印度/非洲/荷属东印度群岛/暹罗、著作章节、网络资料）如何支撑亚非前工业化地区的证据层？",
    sections: ["（未标注小节）"],
    boundary:
      "本 Topic 收本章参考文献区（L289—L451）的 27 条书目卡：author 不立字段（CC-01）；Purbrick 条目跨 L339—L345 拼合；L393 无作者行（承接 Mitter）照录不补；L447 单行双条目（Spear/Tillotson）硬拆处照录；Bloembergen 残条年份缺失照录不补。它不收任何内容层实体。",
    evidence: "成员数由 SECTION_MAP 派生；书目区 L289—L451，27 条。",
  },
];

const THEMES = [
  {
    slug: "ch16-colonial-extraction",
    id: "theme-ch16-colonial-extraction",
    title: "殖民榨取下的设计与工艺",
    statement:
      "印度（去工业化）、非洲（机枪征服与工艺连续性）、越南与荷属东印度群岛（不引入技术的资源掠夺）共享同一结构：殖民经济把殖民地限定为原材料产地与成品市场，本土设计只能在工艺传统或殖民展示框架内存续；暹罗作为未殖民对照样本，反而完成了印刷现代化。",
    topics: [
      ["topic-ch16-colonial-display", "语境：殖民展示体制。"],
      ["topic-ch16-india", "印度：铁路与去工业化。"],
      ["topic-ch16-africa", "非洲：机枪、工艺与殖民广告。"],
      ["topic-ch16-southeast-asia", "越南与荷属东印度：掠夺型殖民。"],
      ["topic-ch16-siam", "暹罗：未殖民的对照样本。"],
    ],
    boundary:
      "本 Theme 收「殖民经济结构」，不收印度的教育/会展/出版（归印度的制度性回应 Theme）。判断：① 「去工业化」是源文术语，按 source_claim 记；② 各地「唯一未被殖民」等「第一/唯一」均单源照录。",
    evidence: "五个 Topic 的成员数由 SECTION_MAP 派生；叙述集中在 L8—L285。",
  },
  {
    slug: "ch16-india-institutional-response",
    id: "theme-ch16-india-institutional-response",
    title: "印度的制度性回应：教育、会展与出版",
    statement:
      "印度是本章制度密度最高的地区：殖民设计学校（吉吉、梅奥）与本土政权学校（斋浦尔）并行，本土出资的斋浦尔展览与殖民宣传展会对照，孟加拉活字到瓦尔玛石印的出版链又提供了大众图像市场——制度回应的多样性是印度线区别于非洲/东南亚的关键。",
    topics: [
      ["topic-ch16-india-education", "设计教育：殖民学校 vs 斋浦尔学校。"],
      ["topic-ch16-india-exhibitions", "会展：斋浦尔展览 vs 伦敦殖民展会。"],
      ["topic-ch16-india-industrialization", "工业化诉求：斯瓦黛西与国大党。"],
      ["topic-ch16-india-publishing", "出版与广告：活字、讽刺画与神话石印。"],
    ],
    boundary:
      "本 Theme 收印度的四条制度线，不收印度导论节的铁路/去工业化（归殖民榨取 Theme）。判断：① 伯德伍德的浪漫主义与帝国主义政策的合流按源文批判性评述照录；② 创办/任职一律记谓词缺口。",
    evidence: "四个 Topic 的成员数由 SECTION_MAP 派生；叙述集中在 L65—L185。",
  },
];
`;

const head15 = headRaw.replaceAll("specs-ch14", "specs-ch15").replaceAll("第 14 章", "第 15 章");
writeFileSync(".tools/build_ch15_structure.mjs", head15 + CH15 + tail, "utf8");
const head16 = headRaw.replaceAll("specs-ch14", "specs-ch16").replaceAll("第 14 章", "第 16 章");
writeFileSync(".tools/build_ch16_structure.mjs", head16 + CH16 + tail, "utf8");
console.log("derived build_ch15_structure.mjs / build_ch16_structure.mjs");
