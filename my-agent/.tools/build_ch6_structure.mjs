// 第 6 章结构层（Topic + Theme）生成器。
// 只写第 6 章新增的 12 个 Topic 与 4 个 Theme；Dimension / Domain 的标题与计数另有手工编辑。
// 设计纪律（前五章沿用）：
//   1) Topic 按「分析问题」切，不按章节标题切 —— 源文的小节是中世纪手稿式的区域＋专题混排，
//      照抄会把「意大利」出现两次的问题带进结构层；
//   2) 成员笔记优先取卡片自己的 sentence_summary（同一份事实，不在结构层另写一套），
//      需要改口径的才在 NOTE_OVERRIDE 里显式覆盖；
//   3) 每张第 6 章卡片必须恰好进一个 Topic，漏一张就 assert 失败，不静默放行。
import { writeFileSync, readFileSync, readdirSync } from "node:fs";

const DATE = "2026-12-05";
const CH6_SLUGS = (() => {
  const out = [];
  for (const file of readdirSync("knowledge/batch/specs-ch6").filter((f) => f.endsWith(".json")).sort()) {
    for (const card of JSON.parse(readFileSync(`knowledge/batch/specs-ch6/${file}`, "utf8")).cards) {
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
const KU_OF = new Map(CH6_SLUGS.map((c) => [c.slug, `${TYPE_DIR[c.type]}/${c.slug}`]));
const SUMMARY_OF = new Map(CH6_SLUGS.map((c) => [c.slug, c.summary]));
const TITLE_OF = new Map(
  CH6_SLUGS.map((c) => {
    const text = readFileSync(`knowledge/units/${KU_OF.get(c.slug)}.md`, "utf8");
    return [c.slug, (text.match(/^title:[ ]*"(.+)"$/m)?.[1] ?? c.slug).replaceAll('"', "”")];
  }),
);

// 笔记覆盖：卡片摘要作表内「贡献」列过长或口径不合时改这里（当前为空，留作后续订正位）
const NOTE_OVERRIDE = {};

/** 从卡片摘要截出表内笔记：取第一个分句，超过 46 字符再退到最近的分句边界 */
function noteOf(slug) {
  if (NOTE_OVERRIDE[slug]) return NOTE_OVERRIDE[slug];
  const summary = SUMMARY_OF.get(slug) ?? "";
  let text = summary.split(/[；。]/)[0];
  if (text.length > 46) {
    const cut = text.slice(0, 46);
    const at = Math.max(cut.lastIndexOf("，"), cut.lastIndexOf("、"));
    text = at > 20 ? cut.slice(0, at) : cut;
  }
  return `${text.replace(/[，、]$/, "")}。`;
}

// 成员写 slug，ku 与 role 分开给：role 由类型定默认值，个别覆盖
const ROLE_BY_TYPE = {
  person: "key_person", institution: "key_institution", place: "geographical_context",
  work: "key_work", publication: "representative_work", term: "term_anchor",
  procedure: "procedure", event: "evidence_event", culture: "key_culture", polity: "historical_context",
};

const TOPICS = [
  {
    slug: "design-drawing-workshop",
    id: "topic-design-drawing-workshop",
    title: "绘图、工坊与「设计」的确立",
    question:
      "文艺复兴把「设计」从手工里抽出来，抬成一种心智能力；这一抬升落在什么制度载体上，又靠谁的定义成立？",
    members: [
      ["bottega", "key_institution", "艺术生产的基本单位：留行会、可自选项目、跨绘画雕塑建筑。"],
      ["disegno", "term_anchor", "被抬为观察自然而得的「心智力」，不只是绘画能力。"],
      ["giorgio-vasari", "key_person", "艺术理论家，参与界定 disegno 的含义。"],
      ["francesco-de-hollanda", "key_person", "把 disegno 进一步扩为一种判断力品质。"],
      ["leon-battista-alberti", "key_person", "建筑理论家，主张以和谐的空间结构呈现建筑形式。"],
      ["alberti-on-the-art-of-building", "representative_work", "1485 年（作者身后）出版的建筑论著。"],
      ["andrea-del-verrocchio", "key_person", "佛罗伦萨最全能的工坊主，金匠出身兼绘画与雕塑。"],
      ["verrocchio-lamp", "key_work", "1468 年梅蒂奇家族为领主宫小教堂委托的铜灯台。"],
      ["leonardo-da-vinci", "key_person", "以工程与机械图著名，图纸比前人含更多机械细节。"],
    ],
    boundary:
      "本 Topic 收「概念（disegno）—载体（bottega）—代表人物与作品」这一组，问的是设计如何获得独立地位。它**不收**机械图册与劳动分工（归机械与分工 Topic），也不收宫廷奢侈品（归宫廷消费 Topic）。\n\n成员笔记取各卡 `sentence_summary` 的截句，口径以卡片为准；此处不新增判断。韦罗基奥与灯台的关系在源文中**没有**「韦罗基奥制造」的直述句（L54 的委托句主语是梅蒂奇家族），故关系层该 creation 边判 `inferred_attributive`，本 Topic 不写成确证归属。",
    evidence: "九张卡均为第 6 章单源 `source_backed`；disegno 的两处定义在 L46、L48，灯台的委托与工序分别在 L54、L56。",
  },
  {
    slug: "machines-and-division-of-labour",
    id: "topic-machines-and-division-of-labour",
    title: "机械图册、劳动分工与科学的新位置",
    question:
      "16—17 世纪的机械书写的多是已有设备，为什么仍被当作新知识？把工序拆给不同工匠，又解决了什么问题？",
    members: [
      ["ramelli-diverse-machines", "representative_work", "1588 年机械著作，兼收现存设备与想象设备。"],
      ["zonca-theater-of-machines", "representative_work", "1607 年《机械博览》，性质与拉梅利同类。"],
      ["william-petty", "key_person", "把工坊工序拆给不同工匠专责的劳动分工实践者。"],
      ["francis-bacon", "key_person", "主张观察自然，区分失效的科学应用与机械艺术。"],
      ["galileo-galilei", "key_person", "以木梁的数学分析推出尺度放大后的自重问题。"],
    ],
    boundary:
      "本 Topic 收「机械书写—生产组织—科学方法论」这一组，问的是知识形态的变化。它**不收**工坊与 disegno（归绘图与工坊 Topic），也不收具体行业的分工（纺织、印刷归各自 Topic）。\n\n源文对机械书的判断是「基本是对现存设备的描述」，同时承认其中含「仅存于想象中的设备」如永动机；两半并列，本 Topic **不**把机械书读成纯技术手册，也不把它们读成纯幻想。培根 1620 年《伟大的复兴》在卡内以 `source_claim` 记录，关系层未建边（见该卡 relations_note）。",
    evidence: "五张卡均为第 6 章单源 `source_backed`；机械书与想象设备同在 L50，佩蒂的分工在 L34—L36 段的调查叙述。",
  },
  {
    slug: "court-patronage-luxury",
    id: "topic-court-patronage-luxury",
    title: "宫廷赞助与奢侈品制造",
    question:
      "从佛罗伦萨的工坊到凡尔赛的御用厂，奢侈品生产如何被宫廷需求重塑，匠人的身份又随之怎样变化？",
    members: [
      ["francis-i", "key_person", "1515—1547 年在位，招意大利工匠入法王室工场。"],
      ["benvenuto-cellini", "key_person", "意大利金匠，1540 年抵法为国王制作金盐罐。"],
      ["cellini-salt-cellar", "key_work", "1540—1543 年为法王所作黄金珐琅盐罐。"],
      ["jean-baptiste-colbert", "key_person", "法国财政主管，改组哥布林厂为王室制造机构。"],
      ["gobelins", "key_institution", "由染坊转为王室家具与挂毯制造厂。"],
      ["charles-le-brun", "key_person", "哥布林厂艺术总监，统一宫廷装饰风格。"],
      ["andre-charles-boulle", "key_person", "以铜与玳瑁镶嵌细工闻名的王室家具师。"],
      ["boulle-style", "term_anchor", "以其姓名命名的镶嵌工艺风格。"],
      ["murano-glass", "term_anchor", "威尼斯慕拉诺岛的无色玻璃与水晶玻璃工艺。"],
      ["cassone", "term_anchor", "意大利婚礼用彩绘长箱。"],
      ["vargueno", "term_anchor", "西班牙以铁件与雕花装饰的书写柜。"],
      ["sillon-frailero", "term_anchor", "西班牙修士椅，直线框架与皮革或织物座面。"],
      ["nonesuch-chest", "term_anchor", "英国以细木镶嵌饰面的抽屉柜。"],
      ["tallboy", "term_anchor", "上下分层的英国高脚抽屉柜。"],
      ["gerrit-jensen", "key_person", "以日本漆饰英式家具的伦敦细木匠。"],
    ],
    boundary:
      "本 Topic 收「赞助人—御用机构—产品类型」这一组，跨法国、意大利、西班牙与英国。它**不收**船舶与贸易公司（归远洋 Topic），也不收印刷与字体（归印刷各 Topic）。\n\n家具术语按源文的中译与原文并列保留（`vargueño`／`sillón frailero`／`nonesuch chest`／`tallboy`），不合并成「柜类」这种源文没有的上位词。塞里尼盐罐的创作者与委托人都进关系层（CC-01 裁决 B），卡内不保留 creator 字段。",
    evidence: "十五张卡均为第 6 章单源 `source_backed`；塞里尼与盐罐在 L122，哥布林厂与勒·布朗在 L128—L132，布勒在 L141。",
  },
  {
    slug: "oceanic-shipbuilding",
    id: "topic-oceanic-shipbuilding",
    title: "远洋船型与国家造船产能",
    question:
      "跨洋航行需要什么样的船？三种船型各自解决的是载重、浅水还是成本问题，威尼斯的军械厂又如何把造船变成可计件的产能？",
    members: [
      ["caravel", "term_anchor", "葡萄牙人的轻快帆船，用于沿非洲海岸探索。"],
      ["carrack", "term_anchor", "大型多桅帆船，承载远洋货物与武装。"],
      ["fluitschip", "term_anchor", "荷兰为大宗运输设计的低成本平底船。"],
      ["venetian-arsenal", "key_institution", "约 1104 年建的国家船坞，用标准件与水道生产线造船。"],
    ],
    boundary:
      "本 Topic 收**船型与造船组织**。它**不收**贸易公司与航海赞助（归特许公司与远航 Topic），也不收地中海轻帆船（归奥斯曼军事技术 Topic，源文把它写在奥斯曼造船段）。\n\n三张术语卡给的是形制与用途，没有吨位、造价或图纸，本 Topic 不补这些数字。军械厂的「一天交付一艘船」与「雇工 16,000 人」是源文的规模判断，卡片标为 `academic_significance`；它「被视为工业革命前欧洲最大工业综合体」属研究者的评价，不作事实陈述。",
    evidence: "四张卡均为第 6 章单源 `source_backed`；卡拉维尔与克拉克在 L94—L96 段的西葡扩张叙述，快速平底船在 L116，威尼斯军械厂在 L82、L84。",
  },
  {
    slug: "chartered-companies-expansion",
    id: "topic-chartered-companies-expansion",
    title: "特许公司、航海赞助与全球商品",
    question: "国家把远洋贸易交给特许公司之后，谁承担风险、谁获得垄断，商品流向又如何被改写？",
    members: [
      ["henry-the-navigator", "key_person", "赞助沿非洲海岸的航行，卡拉维尔据其需求而造。"],
      ["christopher-columbus", "key_person", "1492 年横渡大西洋，开启欧洲在美洲的殖民。"],
      ["dutch-east-india-company", "key_institution", "1602 年成立的荷兰特许贸易公司。"],
      ["english-east-india-company", "key_institution", "英国特许公司，在印度设商站并介入中国贸易。"],
    ],
    boundary:
      "本 Topic 收「赞助—航行—公司」这一组制度安排。它**不收**船型（归远洋船型 Topic），也不收具体的进口商品清单（源文散在陶瓷、玻璃、漆器各段，未建独立卡）。\n\n两家东印度公司在源文中是**不同国家、不同年份**的两个机构，本 Topic 分列而不合并；英国东印度公司「在中国海岸设海关与贸易中心、而内陆难以触及」的判断属 `source_claim`，照录。",
    evidence: "四张卡均为第 6 章单源 `source_backed`；荷兰东印度公司在 L114、英国东印度公司在 L155。",
  },
  {
    slug: "print-invention-mainz",
    id: "topic-print-invention-mainz",
    title: "美因茨的活字：技术、合伙与第一批印本",
    question:
      "活字印刷在美因茨被拆成哪几个技术问题解决？为什么《圣经》的成就在源文里不归于古腾堡一人？",
    members: [
      ["johann-gutenberg", "key_person", "把问题拆为耐用活字、压印机械与稠厚油墨三项。"],
      ["metal-movable-type", "procedure", "钢材凸模→铜或黄铜凹模→铸字，配螺杆压印机与油性墨。"],
      ["peter-schoffer", "key_person", "古腾堡的助手与领班，后与福斯特合伙。"],
      ["johann-fust", "key_person", "出资合伙人，与舍弗共同经营印刷所。"],
      ["gutenberg-bible", "key_work", "1455 年问世的 42 行本，共 1,282 页。"],
      ["intaglio", "term_anchor", "铜版凹线印刷，与浮雕凸印相反。"],
      ["anton-koberger", "key_person", "经营 15—16 世纪最大印刷商号，24 家出版社。"],
      ["nuremberg-chronicle", "key_work", "1493 年印本，645 块雕版组成 1,800 余幅插图。"],
      ["hartmann-schedel", "key_person", "《纽伦堡纪事》的撰述者。"],
      ["michael-wohlgemut", "key_person", "受雇的雕版与插图工匠。"],
    ],
    boundary:
      "本 Topic 收「技术拆解—合伙经营—印本产品」这一组，兼收与活字并行的凹雕术。它**不收**宗教改革与书籍市场（归印刷与公共 Topic），也不收字体设计（归字体 Topic）。\n\n一条硬约束：源文把《圣经》的成书归于**福斯特与舍弗的合伙公司**（L193），不归于古腾堡本人。因此关系层**不建** `gutenberg → gutenberg-bible` 的 creation 边，本 Topic 的写法也不得暗示单一作者。`metal-movable-type` 是 procedure 卡（工序与用材），与第 5 章中国泥/木活字的 `movable-type` 是两条技术传统，源文未作比较，未建边。",
    evidence: "十张卡均为第 6 章单源 `source_backed`；三项技术问题与凸模凹模在 L181，油墨与压印机在 L185，成书归属在 L193。",
  },
  {
    slug: "print-reformation-public",
    id: "topic-print-reformation-public",
    title: "印刷、宗教改革与新的公众",
    question: "印刷如何把一场神学争论变成公共事件，图像与插图在其中承担了什么？",
    members: [
      ["martin-luther", "key_person", "1517 年将《九十五条论纲》钉于维滕贝格教堂门。"],
      ["ninety-five-theses", "textual_artifact", "1517 年的论纲，以张贴而非刊行进入传播。"],
      ["lucas-cranach", "key_person", "为路德绘制肖像的画家，兼营印刷与出版。"],
      ["albrecht-durer", "key_person", "掌握木刻、雕版、蚀刻与铜版，兼作图书插图。"],
      ["durer-underweysung", "representative_work", "1515 年《度量的艺术》，提出方形框内造罗马字母。"],
      ["hans-holbein", "key_person", "以木刻创造全新的书籍装饰设计。"],
      ["dance-of-death", "key_work", "霍尔拜因的木刻《死亡之舞》系列。"],
      ["johann-froben", "key_person", "巴塞尔的印刷与出版人，雇霍尔拜因作插图。"],
      ["desiderius-erasmus", "key_person", "人文主义学者，其著作由弗罗本印行。"],
      ["johann-oporinus", "key_person", "巴塞尔的出版者与印工。"],
    ],
    boundary:
      "本 Topic 收「事件—图像生产者—出版人」这一组，核心问题是印刷如何改变传播。它**不收**字体与排版技术（归字体与印刷网络两个 Topic），也不收奥斯曼一侧的印刷（归奥斯曼文字与印刷 Topic）。\n\n路德与论纲的关系**未建 creation 边**：源文用「钉上」描述张贴，未说撰写，撰写关系在 16 条谓词中亦无对应项。这一处理与第 5 章蔡伦→纸、毕昇→活字同类，属谓词缺口而非漏做，卡片 `relations_note` 已记明。",
    evidence: "十张卡均为第 6 章单源 `source_backed`；论纲与张贴在 L187、L191，丢勒与霍尔拜因同在 L316—L333 的德国印刷段。",
  },
  {
    slug: "type-design-roman-italic",
    id: "topic-type-design-roman-italic",
    title: "罗马体、斜体与字模的南传",
    question: "罗马体如何在意大利被定形，斜体又为何出自威尼斯而非罗马？字模的迁移路线说明了什么？",
    members: [
      ["conrad-sweynheym", "key_person", "与帕纳茨在苏比亚克修道院印出意大利最早印本。"],
      ["arnold-pannartz", "key_person", "斯温海姆的合作者，同赴意大利设印所。"],
      ["subiaco-monastery", "key_institution", "意大利最早印本的诞生地。"],
      ["roman-type", "term_anchor", "以小写字母为主的罗马体，取代哥特体。"],
      ["antonio-sinibaldi", "key_person", "在罗马经营印所，印本使用罗马体。"],
      ["gherardo-del-fora", "key_person", "佛罗伦萨画家与彩饰师，为梅蒂奇家族创作圣诗。"],
      ["psalter-hymnal", "key_work", "1480 年前后为梅蒂奇家族所作的《韵文圣诗》。"],
      ["nicolas-jenson", "key_person", "威尼斯印工，其罗马体成为后世范本。"],
      ["aldus-manutius", "key_person", "威尼斯学者印刷家，阿尔丁出版社创办人。"],
      ["aldine-press", "key_institution", "以希腊文与袖珍本著称的威尼斯出版社。"],
      ["francesco-griffo", "key_person", "为阿尔都斯刻制斜体字的铸字师。"],
      ["italic-type", "term_anchor", "倾斜、连贯的斜体，为压缩篇幅而设计。"],
      ["hypnerotomachia-poliphili", "key_work", "1499 年阿尔丁版《寻爱绮梦》，插图与排版并重。"],
    ],
    boundary:
      "本 Topic 收「罗马体的定形—斜体的发明—字模与印所的迁移」这一组。它**不收**法国与低地国家的字体（归印刷网络 Topic），也不收德国本地的字体设计（归美因茨活字 Topic）。\n\n两条归属须分清：《寻爱绮梦》的**作者**克罗纳未立卡，出版者为阿尔丁（机构），故 creation 边缺作者端点而未建；阿尔都斯本人与该书是出版关系，不是创作关系。Jenson 的罗马体「成为范本」是源文的评价，卡片标为 `source_claim`。",
    evidence: "十三张卡均为第 6 章单源 `source_backed`；苏比亚克与斯温海姆、帕纳茨在 L203—L205，罗马体与辛尼巴蒂在 L335 段，斜体在 L389 之后。",
  },
  {
    slug: "press-network-europe",
    id: "topic-press-network-europe",
    title: "印刷网络：法国、低地国家与英伦",
    question:
      "印刷业从美因茨扩散之后，法国、低地国家与英国各自形成了什么样的字体与市场，谁在替谁刻字？",
    members: [
      ["henri-estienne", "key_person", "巴黎的学者印刷家，校勘与印本并重。"],
      ["geoffroy-tory", "key_person", "学者、印工、字型设计师与雕工，1530 年任国王印刷匠。"],
      ["champ-fleury", "representative_work", "1529 年《鲜花遍野》，以字体为主题的第一份理论文本。"],
      ["claude-garamond", "key_person", "法国字体设计师，罗马体设计的代表。"],
      ["romain-du-roi", "term_anchor", "国王罗马字体，为王室印刷所刻制。"],
      ["philippe-grandjean", "key_person", "法国字模雕刻师，皇家罗马字体的刻工。"],
      ["william-caxton", "key_person", "英国第一位印刷商，译印英文书籍。"],
      ["canterbury-tales", "representative_work", "卡克斯顿印行的《坎特伯雷故事集》。"],
      ["le-morte-darthur", "representative_work", "卡克斯顿印行的《亚瑟之死》。"],
      ["christophe-plantin", "key_person", "安特卫普印刷家，兼营字体与插图。"],
      ["house-of-elzevir", "key_institution", "莱顿的家族出版社，以小开本著称。"],
      ["jacob-cromberger", "key_person", "在巴黎与西班牙经营印所的印工。"],
      ["abraham-garton", "key_person", "在巴黎营业的印工。"],
      ["daniel-bomberg", "key_person", "威尼斯印工，以希伯来文印本著称。"],
      ["soncino-press", "key_institution", "以希伯来文印刷闻名的家族印坊。"],
      ["fell-types", "term_anchor", "以菲尔命名的字体，用于牛津的印刷。"],
      ["coranto", "term_anchor", "早期的新闻传单，报纸的前身。"],
      ["london-gazette", "representative_work", "1665 年起的官方公报。"],
      ["erhard-ratdolt", "key_person", "奥格斯堡与威尼斯的印工，装饰印本的代表。"],
      ["albert-pfister", "key_person", "在班贝格印出最早的德语插图本。"],
    ],
    boundary:
      "本 Topic 收「扩散—字体—市场」这一组，覆盖法国、低地国家、英国与希伯来文印坊。它**不收**意大利的罗马体与斜体（归罗马体与斜体 Topic），也不收报纸之后的定期刊物（源文止于 17 世纪，未建卡）。\n\n两条纪律：① 卡克斯顿与两部书是**出版**关系，不是创作关系，creation 边未建；《坎特伯雷故事集》《亚瑟之死》的作者（乔叟、马洛里）在源文中未立卡，已在契约冲突登记表按 `endpoint_missing` 记录。② 希伯来文印坊（鲍姆博格、松奇诺）与拉丁文印坊同列，因为源文把它们写在同一条扩散叙述里；本 Topic 不据此推断任何书目的宗教政策。",
    evidence: "二十张卡均为第 6 章单源 `source_backed`；法国字体段在 L456 之后，英国印本在 L584 段，希伯来文与低地国家在 L608、L618。",
  },
  {
    slug: "ottoman-court-craft",
    id: "topic-ottoman-court-craft",
    title: "奥斯曼宫廷：工匠团体、瓷砖与金属工艺",
    question:
      "宫廷如何把来自帝国各地的匠人编成一个可调度的团体，伊兹尼克瓷砖与金属工艺又服务什么样的展示需求？",
    members: [
      ["ottoman-empire", "historical_context", "14—18 世纪横跨三洲的帝国，以伊斯坦布尔为都。"],
      ["mehmed-ii", "key_person", "1453 年攻占君士坦丁堡，以减税与招匠复兴城市。"],
      ["topkapi-palace", "key_work", "1465 年建成的宫殿，形制类似小型城池。"],
      ["suleiman-the-magnificent", "key_person", "苏莱曼大帝，宫廷风格成型的时期。"],
      ["ehl-i-hiref", "key_institution", "皇家艺人与工匠团体，跨伊斯兰与欧洲地区征召。"],
      ["saz-style", "term_anchor", "以细长叶片与卷草构成的宫廷装饰风格。"],
      ["sah-kulu", "key_person", "与萨兹风格相关的画师。"],
      ["kara-memi", "key_person", "宫廷画坊中的画师。"],
      ["iznik-tiles", "term_anchor", "伊兹尼克瓷砖，建筑与器物上的主要装饰材料。"],
      ["murassa", "term_anchor", "宝石镶嵌工艺，用于武器与器物。"],
      ["brazier", "term_anchor", "苏雷曼尼亚火盆，宫廷铜器代表。"],
      ["yatagan", "key_work", "奥斯曼弯刀，无护手、单刃内弯。"],
    ],
    boundary:
      "本 Topic 收「帝国与君主—宫廷机构—装饰工艺」这一组。它**不收**火器与舰船（归奥斯曼军事技术 Topic），也不收书法与印刷（归奥斯曼文字与印刷 Topic）。\n\n一条纪律：托普卡皮宫殿的营建在源文中作「1465 年建成的」，**没有**委托动词，故 `mehmed-ii → topkapi-palace` 的 commission 边未建；宫殿家具「委托法国工匠」的对象是群体，无具名端点，同样未建边。这两条都在关系候选里留档，不硬凑。",
    evidence: "十二张卡均为第 6 章单源 `source_backed`；帝国与穆罕默德二世在 L644—L648，瓷砖在 L660 之后，金属工艺在 L674。",
  },
  {
    slug: "ottoman-gunpowder-navy",
    id: "topic-ottoman-gunpowder-navy",
    title: "奥斯曼的火器、铸造厂与海军",
    question: "围攻君士坦丁堡的巨炮如何被造出来，铸造厂与造船业又如何支撑帝国的海上力量？",
    members: [
      ["orban", "key_person", "匈牙利加农炮工匠，铸造了那门巨炮。"],
      ["great-turkish-bombard", "key_work", "长 27 英尺、可发射 1,000 磅石弹的巨炮。"],
      ["tophane-foundry", "key_institution", "伊斯坦布尔的加农炮铸造厂，1562 年造 1,012 支火枪。"],
      ["light-galley", "term_anchor", "伊斯坦布尔最常见的地中海轻帆船。"],
      ["naval-engineers-school", "key_institution", "1775 年设立的皇家海军工程学校。"],
    ],
    boundary:
      "本 Topic 收「匠人—火器—铸造与造船机构」这一组。它**不收**宫廷装饰工艺（归奥斯曼宫廷 Topic），也不收欧洲一侧的火器演进（源文只给 14 世纪加农炮投入使用的概述，未建卡）。\n\n奥班与巨炮的 creation 边可建（源文「铸造了这门大炮」）；但奥班先为康斯坦丁国王效力而被拒的插曲属人物际遇，不构成第二条关系。铸造厂 1562 年造 1,012 支火枪的数字照录，不改算。",
    evidence: "五张卡均为第 6 章单源 `source_backed`；巨炮与奥班在 L692—L694，铸造厂与轻帆船在 L694—L696，工程学校在 L706。",
  },
  {
    slug: "ottoman-script-print",
    id: "topic-ottoman-script-print",
    title: "书法、图格拉与奥斯曼的印刷尝试",
    question:
      "在书法被视为最高技艺的奥斯曼，活字印刷为何迟到，又为何先在非穆斯林语言上落地？",
    members: [
      ["diwani-script", "term_anchor", "迪瓦尼体，奥斯曼官方文书用的连写书体。"],
      ["husam-rumi", "key_person", "与迪瓦尼体相关的书法家。"],
      ["tughra", "term_anchor", "苏丹的花押，由名字与涡卷纹样构成。"],
      ["nakkas-osman", "key_person", "宫廷画坊的画师，参与手稿插图。"],
      ["ibrahim-muteferrika", "key_person", "1729 年创办奥斯曼第一家活字印刷所。"],
      ["muteferrika-press", "key_institution", "奥斯曼第一家穆斯林活字印刷所。"],
      ["gregorio-de-gregori", "key_person", "威尼斯印工，印出第一本阿拉伯语活字书。"],
      ["kitab-salat-al-sawai", "representative_work", "1514 年在法诺印出的阿拉伯语祈祷书。"],
      ["medici-press", "key_institution", "罗马的梅蒂奇出版社，印东方语言书籍。"],
      ["giovan-battista-raimondi", "key_person", "为梅蒂奇出版社设计阿拉伯字模的负责人。"],
      ["alphabetum-arabicum", "representative_work", "1592 年的《阿拉伯语字母表》。"],
      ["abd-allah-zakhir", "key_person", "1704 年在黎巴嫩山设印所的教士。"],
    ],
    boundary:
      "本 Topic 收「书体与花押—奥斯曼印刷—欧洲的阿拉伯文印刷」这一组，跨伊斯坦布尔、威尼斯、罗马与黎巴嫩山。它**不收**欧洲拉丁文印刷（归印刷各 Topic），也不收瓷砖与金属工艺（归宫廷工艺 Topic）。\n\n三条纪律：① 书法家/画师与**术语**（迪瓦尼体、萨兹风格）之间的关系判为谓词缺口——`creation` 的 range 只到 work/publication，term 不在契约内，故未建边；② 穆特菲卡与《国家的秩序》可建 creation 边，但该书未立卡，端点缺失，只登记不建边；③ 《Kitab salat al-sawa'i》的印者格里高利是印工不是作者，未建 creation 边。",
    evidence: "十二张卡均为第 6 章单源 `source_backed`；图格拉与迪瓦尼体在 L727 前后，穆特菲卡在 L737—L743，欧洲阿拉伯文印刷在 L743—L769。",
  },
];

const THEMES = [
  {
    slug: "design-knowledge-court",
    id: "theme-design-knowledge-court",
    title: "设计作为知识：工坊、机械与宫廷需求",
    topics: [
      ["topic-design-drawing-workshop", "把 disegno 从手工中抬出，工坊是其制度载体。"],
      ["topic-machines-and-division-of-labour", "机械书写与劳动分工重排知识的形态。"],
      ["topic-court-patronage-luxury", "宫廷需求把匠人收入御用机构，重塑产品类型。"],
    ],
    statement:
      "三个 Topic 都在回答同一个问题：**设计凭什么成为一种知识**。第一个从概念与工坊制度入手，第二个从机械图册与生产组织入手，第三个从需求侧入手——宫廷把匠人养进御用机构，产品随之从器物变成身份标志。三者合起来，是文艺复兴把「做」变成「设计」的三条路径。",
    boundary:
      "本 Theme **不收**远洋贸易与印刷（另两个 Theme）。它也不把三者排成因果链：源文没有说工坊制度「导致」机械书，也没有说宫廷需求「催生」disegno，本 Theme 只记录三者共处同一时段。",
    evidence: "成员 Topic 由 29 张第 6 章 `source_backed` 卡归纳；本 Theme 不新增来源事实。",
  },
  {
    slug: "expansion-and-exchange",
    id: "theme-expansion-and-exchange",
    title: "远洋扩张与商品交换",
    topics: [
      ["topic-oceanic-shipbuilding", "船型与造船产能回应载重、浅水、成本的不同约束。"],
      ["topic-chartered-companies-expansion", "特许公司把风险与垄断制度化。"],
    ],
    statement:
      "两个 Topic 分别从**技术**与**制度**两头切同一件事：卡拉维尔、克拉克、快速平底船与威尼斯军械厂回应的是航程、货运与产能的技术约束，特许公司与航海赞助回应的是资金与风险的组织方式。源文把二者写在同一段扩张叙述里，本 Theme 保留这种并置，但分成两个 Topic，以免把船型读成公司的产物。",
    boundary:
      "本 Theme 只有 8 张卡，是第 6 章最薄的一组。它**不收**进口商品的具体品类（陶瓷、玻璃、漆器散在各段，未建独立卡），也不收殖民地的工艺（源文未展开）。薄是实况，不用推论补厚。",
    evidence: "成员 Topic 由 8 张第 6 章 `source_backed` 卡归纳。",
  },
  {
    slug: "print-type-public",
    id: "theme-print-type-public",
    title: "印刷、字体与公共领域",
    topics: [
      ["topic-print-invention-mainz", "美因茨把活字拆成三个技术问题并解决。"],
      ["topic-print-reformation-public", "印刷把神学争论变成公共事件，图像参与其中。"],
      ["topic-type-design-roman-italic", "罗马体与斜体在意大利定形，字模随印所迁移。"],
      ["topic-press-network-europe", "扩散到法国、低地国家与英伦后形成各自的字体与市场。"],
    ],
    statement:
      "四个 Topic 是一条链上的四段：**技术**（美因茨的凸模、凹模、油墨、压印机）→ **事件**（论纲与图像把争论推向公众）→ **形式**（罗马体、斜体把文本固定成可复制的样子）→ **网络**（印所、字模与市场在欧洲铺开）。链是叙述顺序，不是因果证明。",
    boundary:
      "本 Theme 是全书卡最密的一组（53 张），但它**不**主张「印刷导致文艺复兴」这类单因论：源文只说印刷使古典文献「得以广泛传播」，本 Theme 按这个强度记录。它**不收**奥斯曼与阿拉伯文印刷（归下个 Theme），也不收纸张与造纸（第 5 章已处理）。",
    evidence: "成员 Topic 由 53 张第 6 章 `source_backed` 卡归纳。",
  },
  {
    slug: "ottoman-craft-technology",
    id: "theme-ottoman-craft-technology",
    title: "奥斯曼帝国：宫廷工艺、火器与文字",
    topics: [
      ["topic-ottoman-court-craft", "工匠团体、瓷砖与金属工艺服务宫廷展示。"],
      ["topic-ottoman-gunpowder-navy", "巨炮、铸造厂与造船业支撑帝国的武力。"],
      ["topic-ottoman-script-print", "书法居首，活字印刷迟到且先在非穆斯林语言落地。"],
    ],
    statement:
      "三个 Topic 合起来是本章对奥斯曼的唯一一段系统叙述：**宫廷**把各地匠人编成可调度的团体，**军事**用铸造厂与造船厂把技术集中到国家手里，**文字**则把书法抬到最高技艺的位置、同时让活字印刷迟到两百年。三者共同解释同一件事：技术在这里主要不是市场行为，而是宫廷与国家的行为。",
    boundary:
      "本 Theme **不收**欧洲一侧的对应工艺（分在各自 Topic）。它与前三个 Theme 并列而不从属：源文把奥斯曼写成与欧洲并行的另一条线，本 Theme 保留这种并列，不写成「欧洲冲击—奥斯曼回应」的单向叙事。\n\n这一段的卡量（29 张）与源文篇幅（L640—L753）相称，但**页级映射缺失**：第 6 章没有 PDF，行号只对应 `sources/world-design-history-ch6/full.md`。",
    evidence: "成员 Topic 由 29 张第 6 章 `source_backed` 卡归纳；本 Theme 不新增来源事实。",
  },
];

// —— 成员完整性：每张第 6 章卡片必须恰好出现一次 ——
const assigned = new Map();
for (const topic of TOPICS) {
  for (const [slug] of topic.members) {
    if (!KU_OF.has(slug)) throw new Error(`Topic ${topic.id} 引用了不存在的第 6 章卡：${slug}`);
    if (assigned.has(slug)) throw new Error(`卡 ${slug} 同时进了 ${assigned.get(slug)} 与 ${topic.id}`);
    assigned.set(slug, topic.id);
  }
}
const unassigned = CH6_SLUGS.map((c) => c.slug).filter((s) => !assigned.has(s));
if (unassigned.length) throw new Error(`${unassigned.length} 张第 6 章卡未进任何 Topic：${unassigned.join(", ")}`);
const topicIds = new Set(TOPICS.map((t) => t.id));
for (const theme of THEMES) {
  for (const [id] of theme.topics) if (!topicIds.has(id)) throw new Error(`Theme ${theme.id} 引用了不存在的 Topic：${id}`);
}

for (const topic of TOPICS) {
  const members = topic.members.map(([slug, role]) => ({
    ku: `units/${KU_OF.get(slug)}`,
    role,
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
  const path = `knowledge/structure/topics/${topic.slug}.md`;
  writeFileSync(path, front + body, "utf8");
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
  const path = `knowledge/structure/themes/${theme.slug}.md`;
  writeFileSync(path, front + body, "utf8");
  console.log(`theme ${theme.slug} topics=${theme.topics.length}`);
}

console.log(`topics=${TOPICS.length} memberships=${assigned.size} themes=${THEMES.length}`);
