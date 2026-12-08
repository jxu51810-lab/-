// 第 7 章结构层（Topic + Theme）生成器。
// 只写第 7 章新增的 13 个 Topic 与 4 个 Theme；Dimension / Domain 的标题与计数另行手工编辑。
// 设计纪律（前六章沿用，本章另加三条）：
//   1) Topic 按「分析问题」切，不按章节标题切。本章这条纪律格外吃紧：源文**没有非洲小节**，
//      贝宁、刚果、阿桑特、头枕、埃斯皮孟座椅全部落在 `## ·简介` 之下（L16—L54），
//      若照小节切，这 10 张卡会无处安放或被迫塞进「简介」这种不是节的节。
//      本章因此把非洲与美洲征服合成一个「大西洋世界」Theme，是**编辑处置**，不是源文结构，
//      边界说明里须写明这一点。
//   2) 角色默认由类型派生（ROLE_BY_TYPE），个别卡再用 ROLE_OVERRIDE 覆盖——
//      147 张卡逐条手写角色，写错一个就是一张卡挂错角色而无人发现；类型派生的错法至少是可预期的。
//   3) 每张第 7 章卡片必须恰好进一个 Topic，漏一张或多一张即抛错。
import { writeFileSync, readFileSync, readdirSync } from "node:fs";

const DATE = "2026-12-05";
const CH7_SLUGS = (() => {
  const out = [];
  for (const file of readdirSync("knowledge/batch/specs-ch7").filter((f) => f.endsWith(".json")).sort()) {
    for (const card of JSON.parse(readFileSync(`knowledge/batch/specs-ch7/${file}`, "utf8")).cards) {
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
const TYPE_OF = new Map(CH7_SLUGS.map((c) => [c.slug, c.type]));
const KU_OF = new Map(CH7_SLUGS.map((c) => [c.slug, `${TYPE_DIR[c.type]}/${c.slug}`]));
const SUMMARY_OF = new Map(CH7_SLUGS.map((c) => [c.slug, c.summary]));
const TITLE_OF = new Map(
  CH7_SLUGS.map((c) => {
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
  "sun-stone": "key_work",
  "declaration-of-independence": "textual_artifact",
  "heike-monogatari": "textual_artifact",
  "ise-monogatari": "textual_artifact",
  "xianqing-ouji": "textual_artifact",
  "jikji": "textual_artifact",
  "nastaliq": "term_anchor",
  hangul: "term_anchor",
  "caslon-type": "term_anchor",
  "tamil-metal-type": "procedure",
  "korean-metal-type": "procedure",
  "japanese-matchlock": "term_anchor",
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
    slug: "atlantic-african-kingdoms",
    id: "topic-atlantic-african-kingdoms",
    title: "大西洋非洲的王国、行会与宫廷器物",
    question:
      "贝宁、刚果、阿桑特这三个王国各自用什么方式把工艺收进王权，行会、宫廷职衔与出口商品之间是什么关系？",
    members: [
      "benin-kingdom", "oba", "benin-craft-guilds", "kongo-kingdom", "asante-kingdom",
      "kumasi", "asante-brass-weights", "african-headrest", "elbow-chair", "asipim",
    ],
    boundary:
      "本 Topic 收「王国—行会—宫廷器物」这一组。它**不收**美洲一侧的征服与殖民（归下一个 Topic）。\n\n**一条必须写明的编辑事实**：源文第 7 章没有「非洲」小节。贝宁、刚果、阿桑特与三件家具器用（头枕、埃斯皮孟座椅、弯臂椅）全部落在 `## ·简介`（L6）之下（L16—L54），前面是「欧洲人到来之前」的引子。本 Topic 把这些材料从「简介」里提出来单独立题，是编辑层的重组，不是源文已有的结构；任何「源文把非洲单列一节」的说法都不成立。\n\n行会与王权的关系在源文是制度性描述（`benin-craft-guilds` 的成员资格、oba 的征用权），不构成 KDS 16 条谓词中的任何一条（`member_of` 的 domain 是 person），故关系层未建边。",
    evidence: "十张卡均为第 7 章单源 `source_backed`；非洲段在 L16—L54，其中贝宁与刚果在 L16—L22，阿桑特金凳与铜砝码在 L28—L45，头枕与埃斯皮孟座椅在 L39—L54。",
  },
  {
    slug: "americas-conquest-material",
    id: "topic-americas-conquest-material",
    title: "美洲的征服与物质遗存",
    question:
      "阿兹特克与印加的国家能力体现在哪些器物与制度上，西班牙人的征服又怎样把这些物事重新分类？",
    members: [
      "aztec-empire", "inca-empire", "tenochtitlan", "cuzco", "hernan-cortes", "francisco-pizarro",
      "sun-stone", "aztec-pottery", "urpu", "paccha", "icipalli", "quipu", "quipucamayoc",
      "maya-codex", "huan-paper",
    ],
    boundary:
      "本 Topic 收「帝国—城市—器物与记录方式」这一组，止于征服前后。它**不收**殖民地的手稿与印刷（归下一个 Topic），也不收北美英属殖民地（归北美两个 Topic）。\n\n两条纪律：① 太阳石（`sun-stone`）在源文中是历法石刻，本库按 work 建卡而非 term，因为它是一件具体器物；② `quipu` 与 `quipucamayoc` 分开建卡——前者是记录装置（term），后者是执掌者（person 不成立，源文作职衔，本库按 term 处理），两者在源文中是「工具—人」的对应，`creation`/`member_of` 都不适用，关系层未建边。\n\n征服者的两张卡（科尔特斯、皮萨罗）只有行动与年份，没有委托或创作语义，故与器物之间不建边。",
    evidence: "十五张卡均为第 7 章单源 `source_backed`；征服叙述在 L58—L62，太阳石与阿兹特克在 L64—L68，印加与 urpu、paccha 在 L68—L72，手抄本与龙舌兰纸在 L84—L90。",
  },
  {
    slug: "colonial-manuscript-print-latin-america",
    id: "topic-colonial-manuscript-print-latin-america",
    title: "殖民地的手稿、双语出版与印刷工坊",
    question:
      "传教士与本土作者各自怎么写下被征服者的世界，美洲的第一批印刷所又靠谁的字模、谁的纸张运转？",
    members: [
      "bernardino-de-sahagun", "historia-general-de-nueva-espana", "felipe-guaman-poma",
      "nueva-coronica-y-buen-gobierno", "colonial-craft-guilds-latin-america", "juan-cromberger",
      "juan-pablos", "casa-de-juan-cromberger", "manual-de-adultos", "antonio-de-espinosa",
      "alonso-de-molina", "vocabulario-lengua-castellana-mexicano", "pedro-ocharte",
      "antonio-ricardo", "jesuit-press-paraguay", "antonio-izidoro-da-fonseca", "carlos-habre",
      "gazeta-de-la-habana",
    ],
    boundary:
      "本 Topic 收「民族志写作—双语辞书—印刷工坊—报刊」这一组，覆盖墨西哥、秘鲁、巴拉圭、巴西与古巴。它**不收**北美英属殖民地的印刷（归北美印刷 Topic），也不收西班牙本土的印工（源文未展开）。\n\n三条纪律：① 萨哈贡、古阿曼·波马、莫利纳、富兰克林四条创作者关系已进关系层（CC-01 裁决 B），卡内不再保留 `creator` / `author` 字段；② 「出版者→印本」在 16 条谓词里没有对应项，克伦伯格、帕布洛、欧恰特、里卡多、哈布雷与各自印本的印制关系**一律不建边**，只在卡内 `relations_note` 记明（同一缺口第 6 章已登记，本章重复出现 4 次以上）；③ 埃斯皮诺萨与莫利纳词典的关系是「处理书中标题首字母」，属排版加工，不并入 creation 边。\n\n古阿曼·波马的两处材料在源文被版面切裂：L96 只剩「菲利佩·古阿曼·波马·德·阿亚拉（Felipe」半句，续在 L162。引用时须按 L162 定位，不能按 L96。",
    evidence: "十八张卡均为第 7 章单源 `source_backed`；萨哈贡与《通志》在 L94，古阿曼·波马在 L162，墨西哥印刷与埃斯皮诺萨、莫利纳在 L166—L168，利马、巴拉圭、巴西与哈瓦那的印刷在 L170—L176。",
  },
  {
    slug: "north-america-colonial-craft",
    id: "topic-north-america-colonial-craft",
    title: "英属北美的定居、工具与家具样式",
    question:
      "从詹姆斯敦到新英格兰，移民带去了什么、又改造了什么，工具与家具的样式为何在殖民地分叉？",
    members: [
      "birchbark-canoe", "algonquin", "tipi", "tlingit", "jamestown", "walter-raleigh",
      "marcus-jernigan", "new-england-puritans", "american-felling-axe", "american-cradle-scythe",
      "william-and-mary-style", "queen-anne-style", "windsor-chair",
    ],
    boundary:
      "本 Topic 收「原住民技术—定居点—工具改良—家具样式」这一组。它**不收**印刷与报纸（归下一个 Topic），也不收拉丁美洲殖民地（归前一个 Topic）。\n\n三条纪律：① 桦皮舟、圆锥形帐篷、特林吉特三张卡都写在「欧洲人抵达之前」的段落（L182—L208），与殖民地工艺并列而不是其产物——本 Topic 保留这个先后，不写成「原住民技术影响殖民者」的因果；② 改良斧与摇篮镰刀的创新者「既不是工匠也不是工程师」，源文明确说他们「是务实的普通人」，故不建 person 卡、不建 creation 边；③ 威廉—玛丽式与安妮女王式的设计源头是伦敦（杰森的设计思想，见第 6 章 `gerrit-jensen` 卡），本章那句只说殖民地「遵循其设计思想」，不构成 creation 关系，不建边。",
    evidence: "十三张卡均为第 7 章单源 `source_backed`；原住民技术在 L182—L208，詹姆斯敦与罗利在 L212—L216，工具改良在 L220—L226，家具样式在 L228—L240。",
  },
  {
    slug: "north-america-print-newspaper",
    id: "topic-north-america-print-newspaper",
    title: "北美的印刷所、报纸与政治图像",
    question:
      "印刷所如何在殖民地落地，报纸怎样把广告、争论与政治漫画排进同一个版面？",
    members: [
      "stephen-day", "cambridge-press", "bay-psalm-book", "william-caslon", "caslon-type",
      "benjamin-harris", "publick-occurrences", "john-campbell", "boston-news-letter",
      "william-bradford", "new-york-gazette", "benjamin-franklin", "pennsylvania-gazette",
      "join-or-die", "declaration-of-independence", "john-dunlap",
    ],
    boundary:
      "本 Topic 收「第一批印本—字体来源—报纸网络—政治图像」这一组。它**不收**家具与工具（归上一个 Topic），也不收欧洲一侧的印刷网络（第 6 章已处理）。\n\n三条纪律：① 戴与《海湾圣诗》、邓拉普与《独立宣言》都是**印制**关系，源文用「印刷了」，不建 creation 边；② 卡斯隆与卡斯隆体是字体设计关系，`creation` 的 range 不含 term，属谓词缺口，不建边；③ 富兰克林与《加入或灭亡》有「他在1754年创作了此漫画」的直陈句，是全章最干净的一条 creation，已建边并判 `direct`。\n\n报纸的「第一」类判断（首份连续出版的报纸、首份政治漫画）在源文中多带「可能」「被认为」的限定，卡片按 `source_claim` 照录，本 Topic 不升级为定论。",
    evidence: "十六张卡均为第 7 章单源 `source_backed`；剑桥印刷所在 L250，《海湾圣诗》标题页书影在 L252—L274，坎贝尔与波士顿报纸在 L287，邓拉普与《独立宣言》在 L289—L363 的书影段，富兰克林与《加入或灭亡》在 L371—L381。",
  },
  {
    slug: "mughal-court-workshop",
    id: "topic-mughal-court-workshop",
    title: "莫卧儿宫廷的工坊、手抄本与陵墓",
    question:
      "阿克巴到沙贾汗的三代宫廷如何组织画室与工坊，手抄本、织物与陵墓各自承担什么展示功能？",
    members: [
      "mughal-empire", "akbar", "jahangir", "shah-jahan", "hamzanama",
      "muhammad-husain-al-kashmiri", "mir-ali", "nastaliq", "jamdani", "taj-mahal",
    ],
    boundary:
      "本 Topic 收「王朝—君主—宫廷工坊产品」这一组。它**不收**印度与欧洲之间的家具贸易（归下一个 Topic），也不收莫卧儿之前的印度工艺（第 5 章已处理）。\n\n四条纪律：① **纪年照录不校正，也不替源文统一**——同一章里莫卧儿王朝出现了两个纪年：L10 作「（Mughal, 1526—1857年）」，L392 作「（1556—1707年）」；前者与通行纪年一致，后者不是。两处都按原文照录，本 Topic 不择一、不用 L10 去改 L392，卡片 `gaps` 已并列记明。沙贾汗在位「1628—1658年」两处一致。② 泰姬陵的建造年份源文自身不一致：正文作「1632至1648年间」，图注（L400）作「1632—1653 年」，两说并列保留；③ 阿克巴与《艾穆孜纳玛》的 commission 判证据不足（源文只说「工坊里最雄心勃勃的作品」，无委托动词），已登记为 `unsupported` 候选；④ 沙贾汗与泰姬陵的 commission 靠「他……为其第三任妻子修建的」外推，判 `inferred_attributive`，**是全库最值得复核的两条 commission 之一**（另一条是第 6 章弗朗西斯一世→塞里尼盐罐）。",
    evidence: "十张卡均为第 7 章单源 `source_backed`；王朝与阿克巴在 L390—L392，沙贾汗与泰姬陵在 L394—L404，坚达尼织物在 L390、L394。",
  },
  {
    slug: "india-europe-trade-furniture",
    id: "topic-india-europe-trade-furniture",
    title: "印度—欧洲贸易、家具与印刷",
    question:
      "欧洲市场怎样改写印度的家具与棉布，果阿与印度南部的印刷又为何先用金属活字？",
    members: [
      "indo-european-furniture", "chippendale", "sheraton", "surat", "irfan-habib",
      "calico", "goa-press", "tamil-metal-type",
    ],
    boundary:
      "本 Topic 收「混血家具—欧洲样式手册—商站—棉布—印刷」这一组。它**不收**莫卧儿宫廷工坊（归上一个 Topic），也不收中国与日本的对外贸易（归各自 Topic）。\n\n三条纪律：① 奇彭代尔与谢拉顿是英国样式手册的作者，与印度家具的关系是**被复制/被参照**，不是创作，不建边；② 哈比卜《中世纪印度的科技》一书的卡已在第 5 章建立（`technology-medieval-india`），本章不重复建卡、不建重复边，跨章引用记在该卡备注；③ 果阿印刷所与泰米尔金属活字是两条材料：前者是 institution，后者是 procedure（铸字与排印工艺），不合并成一件事。",
    evidence: "八张卡均为第 7 章单源 `source_backed`；混血家具与奇彭代尔、谢拉顿在 L406—L418，苏拉特与棉布在 L420—L424，果阿印刷与泰米尔金属活字同在 L426。",
  },
  {
    slug: "china-ming-qing-court",
    id: "topic-china-ming-qing-court",
    title: "明清宫廷：瓷器、内务府与文人室内",
    question:
      "明清两代把瓷器生产收进内务府之后，官窑与民窑的分工怎样形成，文人又如何反过来定义室内该有什么？",
    members: [
      "ming-dynasty", "qing-dynasty", "blue-and-white-porcelain", "jingdezhen", "neiwufu",
      "guanmao-chair", "li-yu", "xianqing-ouji", "warm-chair",
    ],
    boundary:
      "本 Topic 收「王朝—官窑体系—器物—文人论述」这一组。它**不收**日本的陶瓷与茶道（归日本 Topic），也不收中国更早的印刷与作坊（第 5 章已处理）。\n\n三条纪律：① 青花瓷的「发明」在源文写作「中国『青花瓷』的发明一定程度上受到波斯陶器风格的影响」，是影响关系不是发明者关系，不建边；② 官帽椅按源文的形制描述建 term 卡，不追到具体工匠（源文未给）；③ 李渔与《闲情偶寄》的 creation 已建边（`inferred_attributive`，译者注提供书目确证），暖椅是李渔的**设想**而非存世实物，源文用「他设想了」，判证据不足，登记候选不建边。",
    evidence: "九张卡均为第 7 章单源 `source_backed`；明清与青花瓷在 L430—L434，景德镇在 L434—L444，内务府与官帽椅在 L453—L455，李渔与暖椅在 L460—L462。",
  },
  {
    slug: "japan-warrior-polity",
    id: "topic-japan-warrior-polity",
    title: "日本的武家政权、刀与火枪",
    question:
      "从室町到江户，政权更替如何改写武器的形制与生产的组织方式，铁炮传入之后刀为何没有被淘汰？",
    members: [
      "ashikaga-takauji", "muromachi-shogunate", "za", "sengoku-period", "oda-nobunaga",
      "toyotomi-hideyoshi", "tokugawa-ieyasu", "atakebune", "red-seal-ship", "uchigatana",
      "tachi", "daisho", "japanese-matchlock",
    ],
    boundary:
      "本 Topic 收「政权—军事组织—武器形制」这一组。它**不收**茶道、陶瓷与纹章（归下一个 Topic），也不收日本的印刷与浮世绘（归再下一个 Topic）。\n\n三条纪律：① 太刀（`tachi`）与打刀（`uchigatana`）、大小刀（`daisho`）分列三卡，源文对三者的使用场景有区分，不合并成「日本刀」；② 信长与安宅船是「下令建造」，对象是 term 层的船型而非单件作品，`commission` 的 range 不含 term，不建边；③ 铁炮（火绳枪）传入年份 1543 在源文明确，属 basic_fact，不作推论。",
    evidence: "十三张卡均为第 7 章单源 `source_backed`；室町与应仁在 L468—L474，刀与火枪在 L478—L486，朱印船与安宅船在 L474—L476。",
  },
  {
    slug: "japan-tea-ceramics-mon",
    id: "topic-japan-tea-ceramics-mon",
    title: "茶道、乐烧与家纹",
    question: "千利休的茶室与乐烧茶碗怎样把「朴拙」变成一种可传承的样式，家纹又如何把身份做成图形？",
    members: ["kato-shirozaemon", "seto", "sen-rikyu", "raku-ware", "chojiro", "mon"],
    boundary:
      "本 Topic 收「茶人—窑口—茶碗—纹章」这一组。它**不收**武家政权与武器（归上一个 Topic），也不收浮世绘（归下一个 Topic）。\n\n两条纪律：① 千利休与朝次郎的关系在源文是明确的委托（「千利休还请了制瓦师朝次郎……制作了特殊的手造茶碗」，「请了……制作」是委托动词），但对象是**茶碗这一器类**，本批未为任何一只具名茶碗立 work 卡，故登记为 `blocked_endpoint`（missing_object_card），不建边；② 家纹（`mon`）是图形系统，源文给出的是形制与使用场景，未给设计者，故不建 person 关系。",
    evidence: "六张卡均为第 7 章单源 `source_backed`；濑户窑在 L488，茶室与乐烧在 L492，家纹在 L494。",
  },
  {
    slug: "japan-print-ukiyoe-opening",
    id: "topic-japan-print-ukiyoe-opening",
    title: "日本的印刷、物语版本与浮世绘",
    question: "从长崎的耶稣会印机到京都的嵯峨本，再到江户的浮世绘与开国，印刷与图像怎样换过几批主人？",
    members: [
      "heike-monogatari", "honami-koetsu", "suminokura-soan", "ise-monogatari",
      "jesuit-press-nagasaki", "ukiyo-e", "hokusai", "hiroshige", "sharaku",
      "matthew-perry", "convention-of-kanagawa",
    ],
    boundary:
      "本 Topic 收「教会印刷—嵯峨本—浮世绘—开国」这一组。它**不收**刀与政权（归武家 Topic），也不收朝鲜的活字（归朝鲜 Topic）。\n\n四条纪律：① 《平家物语》《伊势物语》是**被印行的文本**，角色记 `textual_artifact`，不是本章作者的创作；光悦与素庵是刊行者，与《伊势物语》**不建** creation 边（`unsupported` 候选已登记）；② 长崎耶稣会印刷所是 institution，源文给的是 1590 年获封地与设备来源，不涉及具体印本作者；③ 浮世绘三家（北斋、广重、写乐）在源文中以风格与题材出现，与 `ukiyo-e` 之间是本类与实例的关系，`creation` 的 range 只到 work/publication，单幅作品未立卡，故不建边；④ 佩里与《神奈川条约》是外交事件，不是委托或创作。",
    evidence: "十一张卡均为第 7 章单源 `source_backed`；耶稣会印刷在 L503—L505，光悦、素庵与嵯峨本在 L507—L530，浮世绘三家在 L527，佩里与开国在 L533—L537。",
  },
  {
    slug: "korea-metal-type-hangul",
    id: "topic-korea-metal-type-hangul",
    title: "朝鲜的金属活字与谚文",
    question: "朝鲜为什么先有金属活字、后由君主推动表音文字，两者之间有没有因果关系？",
    members: ["korean-metal-type", "jikji", "korean-printing-office", "sejong-the-great", "hangul"],
    boundary:
      "本 Topic 收「活字工艺—印本—官署—文字改革」这一组，是本章最短的一组（5 张卡）。它**不收**日本的活字与印刷（归日本 Topic），也不收中国的雕版（第 5 章已处理）。\n\n三条纪律：① 《直指》（`jikji`）是 1377 年的印本，本库按 work 建卡并记 `textual_artifact`，不与朝鲜金属活字工艺合并成一件事；② 世宗与谚文的关系在源文是「召集了一众学者研究书写文字的简化」＋「他推广了……拼音字母」，既无「创制」也无单一发明者，且 `creation` 的 range 不含 term，故**两重不成立**，登记为 `predicate_gap` 候选、不建边；③ 「先有金属活字、后有谚文」是源文并置的两件事，源文没有说前者导致后者，本 Topic 不补因果。",
    evidence: "五张卡均为第 7 章单源 `source_backed`；金属活字与《直指》在 L541—L543，世宗与谚文在 L545。",
  },
  {
    slug: "early-modern-sources-ch7",
    id: "topic-early-modern-sources-ch7",
    title: "第 7 章的史料层：文献综述所列著作",
    question: "本章的结论建立在哪些二手著作上，这些著作的学科出身与著录格式说明了什么？",
    members: [
      "african-furniture-household-objects", "art-of-the-andes", "grafica-e-identidad-nacional",
      "printing-in-the-americas", "modern-negro-art", "american-design-ethic",
      "first-hundred-years-printing-british-north-america", "art-history-stokstad",
      "history-of-printing-publishing-india", "the-printing-press-in-india", "friends-of-the-house",
      "the-book-in-japan", "jesuit-press-in-japan",
    ],
    roleFor: { publication: "source_publication" },
    boundary:
      "本 Topic 是**元层**，不进「技术—符号—制度」的分析轴：它记录「本章依据什么」，不记录「历史上发生了什么」。\n\n三条纪律：① 13 张卡全部据 L551 的中文文献综述段建卡，该段把 7 个区域的著作压在一段里列出，著录格式不统一（有的给出版社，有的只给作者与书名）；② 13 位作者都是现代学者（元层 `source_author`），本库未为其立 person 卡，按 CC-01 裁决 B 内容层不保留 `author` 字段，作者关系登记为 `endpoint_missing`（15 个端点，其中《住房的好伙伴》有两位作者）；③ 本章章末还有英文书目残条（L553—L640），OCR 质量差、多为断行缩写，本批**未**据其建卡，这是已知缺口。",
    evidence: "十三张卡均为第 7 章单源 `source_backed`，证据行全部指向 L551（中文文献综述段）；英文书目残条未建卡。",
  },
];

const THEMES = [
  {
    slug: "atlantic-world-encounter",
    id: "theme-atlantic-world-encounter",
    title: "大西洋世界：非洲王国与美洲征服",
    topics: [
      ["topic-atlantic-african-kingdoms", "非洲三国的王权、行会与宫廷器物。"],
      ["topic-americas-conquest-material", "美洲帝国的器物遗存与被征服的过程。"],
    ],
    statement:
      "两个 Topic 是同一片海域的两端：一端是贝宁、刚果、阿桑特——它们与欧洲人做贸易、出口象牙与铜器，王权把工艺收进行会与宫廷职衔；另一端是阿兹特克与印加——它们在没有铁器、没有车轮的条件下建起帝国，随即被西班牙人在二十年内拆掉。源文把这两端放在同一章，问的是同一个问题：**当外来者带着火器与账簿到来，本土的工艺组织还剩下什么**。",
    boundary:
      "本 Theme **不收**殖民地建立之后的印刷与家具（归下一个 Theme），也不收亚洲（归后两个 Theme）。\n\n**必须写明的编辑事实**：源文没有「非洲」小节。贝宁、刚果、阿桑特与三件器用全部落在 `## ·简介`（L6）之下（L16—L54），紧接着才是 `## ·拉丁美洲`（L56）。把这两批合成一个 Theme，是把源文的「简介」拆开重组的编辑处置；它能减轻「非洲只配当引子」的读物印象，但**不得反过来声称源文如此编排**。",
    evidence: "成员 Topic 由 25 张第 7 章 `source_backed` 卡归纳；本 Theme 不新增来源事实。",
  },
  {
    slug: "colonial-america-print-craft",
    id: "theme-colonial-america-print-craft",
    title: "殖民地美洲：手稿、印刷与家具",
    topics: [
      ["topic-colonial-manuscript-print-latin-america", "拉丁美洲的民族志写作、双语辞书与印刷工坊。"],
      ["topic-north-america-colonial-craft", "英属北美的定居、工具改良与家具样式。"],
      ["topic-north-america-print-newspaper", "北美的印刷所、报纸网络与政治图像。"],
    ],
    statement:
      "三个 Topic 是一条链：**先有记录**（传教士与本土作者写下被征服者的世界，双语辞书把语言固定成可印刷的形式）→ **再有印机**（墨西哥、利马、巴拉圭、波士顿、费城各自落地，字模大多从欧洲运来）→ **最后有公共舆论**（报纸、广告与政治漫画把印刷所变成政治工具，《独立宣言》也是印出来的）。拉丁美洲一段从 1520 年代起，英属北美一段到 1776 年止，两段的差别不在技术，而在谁付钱、谁审查。",
    boundary:
      "本 Theme **不收**非洲与美洲征服（归上一个 Theme），也不收亚洲。\n\n一条纪律：本 Theme 的三条 creation 边（萨哈贡、古阿曼·波马、富兰克林）与四条印制关系并存，读的时候不能把「印了」当「写了」。源文里「出版」「印刷」「发行」出现十几次，而 16 条谓词里没有对应项，这个缺口在第 6 章已登记，本章重复暴露，仍不硬凑边。",
    evidence: "成员 Topic 由 47 张第 7 章 `source_backed` 卡归纳；本 Theme 不新增来源事实。",
  },
  {
    slug: "mughal-china-court-craft",
    id: "theme-mughal-china-court-craft",
    title: "莫卧儿与明清：宫廷工坊与出口工艺",
    topics: [
      ["topic-mughal-court-workshop", "莫卧儿三代宫廷的画室、织物与陵墓。"],
      ["topic-india-europe-trade-furniture", "印度—欧洲贸易改写家具与棉布，果阿的印刷。"],
      ["topic-china-ming-qing-court", "明清官窑、内务府与文人的室内主张。"],
    ],
    statement:
      "三个 Topic 都在讲**宫廷需求如何塑造工艺，出口市场又如何反过来改写它**：莫卧儿的画室为手抄本服务，沙贾汗把兴趣转向宝石与建筑；印度的家具在 18 世纪为英国市场做出「混血」样式，奇彭代尔与谢拉顿的图册又被拿来参照；明清把瓷器收进内务府与官窑，同时文人（李渔）从另一头规定室内该有什么。宫廷、市场、文人三种力量，在这三节里各占一头。",
    boundary:
      "本 Theme **不收**日本与朝鲜（归下一个 Theme），也不收印度更早的种姓与行会（第 5 章已处理）。\n\n两条纪年纪律：源文自身对莫卧儿王朝给了两个纪年——L10 作「（Mughal, 1526—1857年）」，L392 作「（1556—1707年）」，后者与通行纪年不符；本库**照录不校正、不替源文统一**，两说并列，卡片 `gaps` 已记明。泰姬陵的 1632—1648（正文）与 1632—1653（图注）同样两说并列，不择一。",
    evidence: "成员 Topic 由 27 张第 7 章 `source_backed` 卡归纳；本 Theme 不新增来源事实。",
  },
  {
    slug: "japan-korea-early-modern",
    id: "theme-japan-korea-early-modern",
    title: "日本与朝鲜：武家、茶道与印刷",
    topics: [
      ["topic-japan-warrior-polity", "室町到江户的政权更替与武器形制。"],
      ["topic-japan-tea-ceramics-mon", "茶室、乐烧茶碗与家纹。"],
      ["topic-japan-print-ukiyoe-opening", "教会印刷、嵯峨本、浮世绘与开国。"],
      ["topic-korea-metal-type-hangul", "朝鲜的金属活字与谚文。"],
    ],
    statement:
      "四个 Topic 合起来是本章对东亚的叙述：**武力**（应仁之乱以后的下克上，刀与铁炮并存）、**趣味**（千利休把茶室缩到两个入口，朝次郎的乐烧茶碗随之定型）、**图像**（浮世绘把市民趣味印成可复制的商品）、**文字**（朝鲜先有金属活字，世宗再推表音文字）。四者共处同一时段，源文未把它们排成因果链，本 Theme 也不排。",
    boundary:
      "本 Theme **不收**中国与印度（归上一个 Theme），也不收欧洲的印刷（第 6 章已处理）。\n\n一条纪律：世宗与谚文的关系在本库被判**双重不成立**（源文无「创制」动词 ＋ `creation` 的 range 不含 term），登记为 `predicate_gap`；这与第 5 章蔡伦→纸、毕昇→活字同属谓词缺口，不是漏做。另一条：长崎的耶稣会印刷所与京都的嵯峨本之间没有源文支持的技术传递关系，本 Theme 不补。",
    evidence: "成员 Topic 由 35 张第 7 章 `source_backed` 卡归纳；本 Theme 不新增来源事实。",
  },
];

// —— 成员完整性 ——
const assigned = new Map();
for (const topic of TOPICS) {
  for (const slug of topic.members) {
    if (!KU_OF.has(slug)) throw new Error(`Topic ${topic.id} 引用了不存在的第 7 章卡：${slug}`);
    if (assigned.has(slug)) throw new Error(`卡 ${slug} 同时进了 ${assigned.get(slug)} 与 ${topic.id}`);
    assigned.set(slug, topic.id);
  }
}
const unassigned = CH7_SLUGS.map((c) => c.slug).filter((s) => !assigned.has(s));
if (unassigned.length) throw new Error(`${unassigned.length} 张第 7 章卡未进任何 Topic：${unassigned.join(", ")}`);
const topicIds = new Set(TOPICS.map((t) => t.id));
for (const theme of THEMES) {
  for (const [id] of theme.topics) if (!topicIds.has(id)) throw new Error(`Theme ${theme.id} 引用了不存在的 Topic：${id}`);
}
const themed = new Set(THEMES.flatMap((t) => t.topics.map(([id]) => id)));
// 史料层 Topic 不进本章的历史 Theme，而是挂到既有的 theme-source-apparatus（元层）。
// 该 Theme 的 member_topics 手工追加，不在本脚本里写（它同时收第 1—5 章的史料 Topic）。
const EXTERNAL_MEMBERSHIP = { "topic-early-modern-sources-ch7": "theme-source-apparatus" };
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
