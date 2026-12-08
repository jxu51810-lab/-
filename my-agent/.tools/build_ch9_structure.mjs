// 第 9 章结构层（Topic + Theme）生成器。
// 只写第 9 章新增的 13 个 Topic 与 4 个 Theme；Dimension / Domain 的成员与文字另行更新。
// 设计纪律（前八章沿用，本章另加两条）：
//   1) Topic 按「分析问题」切，不按小节标题切——本章 16 个真小节里有 5 个是「· 某人／某物」式的人名标题
//      （萨默利、普金、森佩尔、琼斯、德雷瑟），照小节切会把「理论」与「器物」混在一格。
//   2) 角色默认由类型派生（ROLE_BY_TYPE），个别卡用 ROLE_OVERRIDE 覆盖。
//   3) 每张第 9 章卡片必须恰好进一个 Topic，漏一张即抛错（check_structure 强制）。
//   4) 史料层 Topic 不进历史 Theme，而挂到既有的元层 theme-source-apparatus。
import { writeFileSync, readFileSync, readdirSync } from "node:fs";

const DATE = "2026-12-05";
const CH9_SLUGS = (() => {
  const out = [];
  for (const file of readdirSync("knowledge/batch/specs-ch9").filter((f) => f.endsWith(".json")).sort()) {
    for (const card of JSON.parse(readFileSync(`knowledge/batch/specs-ch9/${file}`, "utf8")).cards) {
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
const TYPE_OF = new Map(CH9_SLUGS.map((c) => [c.slug, c.type]));
const KU_OF = new Map(CH9_SLUGS.map((c) => [c.slug, `${TYPE_DIR[c.type]}/${c.slug}`]));
const SUMMARY_OF = new Map(CH9_SLUGS.map((c) => [c.slug, c.summary]));
const TITLE_OF = new Map(
  CH9_SLUGS.map((c) => {
    const text = readFileSync(`knowledge/units/${KU_OF.get(c.slug)}.md`, "utf8");
    return [c.slug, (text.match(/^title:[ ]*"(.+)"$/m)?.[1] ?? c.slug).replaceAll('"', "”")];
  }),
);

const ROLE_BY_TYPE = {
  person: "key_person", institution: "key_institution", place: "geographical_context",
  work: "key_work", publication: "representative_work", term: "term_anchor",
  procedure: "procedure", event: "evidence_event", culture: "key_culture", polity: "historical_context",
};
// 本章没有需要覆盖角色的卡：role 词表沿用前八章已用的 13 个词，不新造
// （一度想给「应用艺术学院」记 planned_institution，但那是新词；该卡标题里已写明「（计划）」，
//   用 key_institution ＋标题即可表达，不为此扩词表——扩一次词表，后面每章都要交代它的定义。）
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
  return `${text.replace(/[，、]$/, "")}。`;
}

const TOPICS = [
  {
    slug: "design-reform-committee-schools",
    id: "topic-design-reform-committee-schools",
    title: "设计改革：特选委员会、设计学校与教育体系",
    question:
      "当英国制造商在国际市场上输给法国货时，国家为什么把「设计」当成一个可以由委员会调查、由学校传授、由文凭考核的对象？",
    members: [
      "select-committee-arts-manufactures", "government-school-of-design", "william-dyce",
      "female-school-of-design", "fanny-mclan", "provincial-design-schools", "ornamental-art",
      "grammar-of-ornament-concept", "design-education-system", "college-of-applied-art",
      "department-of-science-and-art", "south-kensington-museum", "society-of-arts",
    ],
    boundary:
      "本 Topic 收「制度怎么把设计变成可教的东西」这一组：调查（特选委员会）、办学（伦敦设计学校、女子设计学校、21 所分校）、命名（装饰品艺术、装饰规则）、考核与规模（设计教育体系）、以及教育机构的后续形态（应用艺术学院计划、科学与艺术系、南肯辛顿博物馆）。艺术协会作为办赛与采纳倡议的一方在组内，因为它正是 1846 年茶具竞赛的主办者。\n\n三条纪律：① **不把设计学校写成改革成功的证据**——源文自己的判断是「直至世博会召开，伦敦以及其他地区的设计学校并没有明显提升英国工业的设计水平」（L27），且 L99 把课程问题写得很重（「只学到如何精确仿制产品，在工艺和工业技术上则一无所获」）；② 女子设计学校校长的名字，正文作「范尼·麦克兰（Fanny Mclan）」（L21），章末论文条目作「Fanny McIan」（L471），两形并存、不改字，卡片 `gaps` 已照录；③ 「应用艺术学院」是**未实施的计划**——源文写「新建学校的计划尚未实施」（L95），故该卡角色记 `planned_institution`，不得当作已存在的机构引用。",
    evidence:
      "十三张卡均为第 9 章单源 `source_backed`；特选委员会与 1837 年第一所设计学校在 L15—L19，女子设计学校与 21 所分校在 L21—L23，教育规模与课程批评在 L99，南肯辛顿一线在 L95。",
  },
  {
    slug: "great-exhibition-organization",
    id: "topic-great-exhibition-organization",
    title: "万国工业博览会：组织、场馆与委员会",
    question: "一场「把本国产品推入世界市场」的展览，是怎样被一批改革者组织起来，又为什么落在一座温室设计师画的铁玻璃房子里？",
    members: [
      "great-exhibition-1851", "crystal-palace", "joseph-paxton", "albert-prince-consort",
      "henry-cole", "robert-stephenson",
    ],
    boundary:
      "本 Topic 收「博览会作为事件」的组织面：倡议的提出、委员会的构成、场馆的设计与建造、亲王的背书。它**不收**展品（归 `topic-crystal-palace-exhibits`），也不收展后的制度转化（归 `topic-design-reform-committee-schools`）。\n\n四条必须写明的判断：① **名字是嘲讽来的**——「水晶宫」源于《Punch》一位编辑对这座「怪异工业建筑」的讽刺评论（L11），不是设计者的命名，卡片不得写成「帕克斯顿命名为水晶宫」；② 场馆的方案不是一次通过——「由于委员会之前设计的方案遭到了广泛的质疑，帕克斯顿基于早年的温室设计经验提出由铁与玻璃材质构成的建筑方案得以实施」（L83），而帕克斯顿的身份源文写作「造园师」；③ 博览会的**规模数字都在源文里**（14,000 名参展商、八英里会场、十万多件展品、600 万人参观），照录，不换算、不补充其他统计；④ 罗伯特·史蒂芬孙在本章的唯一身份是「展览委员会的成员」之一，源文以「蒸汽机车发明家的儿子」称呼他而未点父名，故本卡不据这一句建父子亲缘边（关系层已登记为证据不足，不硬凑）。",
    evidence:
      "六张卡均为第 9 章单源 `source_backed`；开幕与国力数据在 L7，命名与策划者在 L11，场馆与委员会名单在 L83，参观人数与盈利在 L93。",
  },
  {
    slug: "summerly-art-manufactures",
    id: "topic-summerly-art-manufactures",
    title: "萨默利实验：把艺术家接进制造业",
    question: "科尔为什么化名办公司、办杂志、办竞赛，而不是直接去开一家工厂？这条「中间人」路线在器物上留下了什么？",
    members: [
      "summerly-art-manufactures", "summerly-tea-service", "first-christmas-card",
      "john-callcott-horsley", "richard-redgrave", "john-bell", "minton", "redgrave-mug",
      "design-and-manufactures-journal",
    ],
    boundary:
      "本 Topic 收科尔的三件作品与一个组织：以费列克斯·萨默利之名做的茶具、第一张圣诞节贺卡、萨默利艺术产品公司、以及他办的《设计与制造学报》。它**不收**科尔本人（在 `topic-great-exhibition-organization`），以免同一张人物卡在两处重复承担叙述。\n\n四条纪律：① 茶具的**装饰最少**这一点源文写得很明确（「没有外在装饰」「崇尚简约」），是本章少见的「以减法立论」的例子，卡片照录不拔高为「现代主义先声」；② 贺卡的插图是霍斯利画的、整件是科尔制作的——两者分列，不为霍斯利建 `creation` 边；③ 瑞德格瑞福的马克杯「1848 年设计、1865 年才投入生产」，且「很可能只是他设计出的版本之一」，带「很可能」的判断只进卡片 `gaps`；④ 明顿只承担「以他为名生产」，是制造方，不是创作者。\n\n一处跨章回声：源文说科尔「很可能借鉴了约书亚·威治伍德早先与罗伯特·亚当和约翰·弗拉克斯曼的联合创作形式」，三人卡均在第 8 章，本章不重复建卡，也不据这句「很可能」建任何边。",
    evidence:
      "九张卡均为第 9 章单源 `source_backed`；贺卡与幼儿图书在 L29，茶具与竞赛在 L42，公司成立与艺术家名单在 L44—L46，马克杯在 L48，《设计与制造学报》在 L69。",
  },
  {
    slug: "gothic-revival-pugin-parliament",
    id: "topic-gothic-revival-pugin-parliament",
    title: "哥特复兴：普金、议会大厦与「结构优先」的主张",
    question: "普金反对的到底是「用哥特样式做装饰」，还是「把装饰当成贴在结构外面的东西」？议会大厦为什么成了这一主张的检验场？",
    members: [
      "gothic-revival", "contrasts-pugin", "true-principles-of-pointed-or-christian-architecture",
      "houses-of-parliament", "charles-barry", "john-hardman", "j-g-crace", "strawberry-hill",
      "horace-walpole",
    ],
    boundary:
      "本 Topic 收普金的两本书、一座建筑、两个合作者与一个反例（草莓山庄）。普金本人的卡片是第 4 章所建（`units/persons/pugin`），本章**不重复建卡**，故他不出现在成员表里，只作为关系层两条 `creation` 边与两条 `creation` 边（议会大厦）的主体存在。\n\n四条纪律：① **普金的主张有一条容易被读反**——源文明写「在《真正原理》一书中他并没有明确地提倡哥特式建筑的回归」（L61），而同一段又说他把中世纪形式当作「当代建筑和装饰艺术源泉」；两处并存照录，不许择一取用；② 议会大厦的**分工不可切分**——源文只给「很可能」级的分工推测（「当年普金所负责的部分很可能是建筑正面的哥特式装潢」），故两条 `creation` 边都判 `direct_with_generalization`，`claim_scope` 不升格；③ 草莓山庄是**反例**，不是普金的作品：源文用它说明沃普尔「充斥着对哥特样式的仿制」，与普金的「结构优先」相对照；④ 哈德曼与克瑞斯都是合作关系——「合伙开办」与「共同设计」在 16 条 KDS 谓词里无对应项，已登记为谓词缺口，不建边。",
    evidence:
      "九张卡均为第 9 章单源 `source_backed`；普金的主张与草莓山庄的对照在 L52—L59，两本书在 L61，工厂合伙与共同设计在 L63，议会大厦在 L65。",
  },
  {
    slug: "crystal-palace-exhibits",
    id: "topic-crystal-palace-exhibits",
    title: "展台上的器物：批评的四个靶子",
    question: "源文用哪几件展品来指认「维多利亚式设计」的毛病？这些毛病是同一件事，还是四种不同的事？",
    members: [
      "gas-chandelier-cornelius", "jenning-and-bettridge", "daydreamer-chair", "h-fitz-cook",
      "erhard-and-sons", "garrard", "garrard-hercules-jug",
    ],
    boundary:
      "本 Topic 收源文点名批评或对照的四组器物：科尼利厄斯的燃气吊灯（装饰与结构的关系）、艾哈德公司的仿古钢琴（滥用伊丽莎白风格）、詹宁和贝特里奇／菲茨·库克的「空想家」扶手椅（新材料用于大件）、加拉德为沙皇做的大力神水壶（叙事性装饰）。\n\n三条纪律：① **四组不是同一条罪名**——吊灯的评语是「将产品的外部装饰细节融入其基本结构」，且这种做法「曾遭到普金和《设计与制造学报》的反对」；钢琴是「对仿古风格的滥用」；扶手椅是**正面案例**（新模塑材料首次用于大型产品），源文说它「则完全不同」；水壶是叙事性装饰的标本。把四者一律写成「坏设计」会抹掉源文自己的褒贬。② 源文对吊灯与扶手椅的**设计者／制造者**记载不对等：吊灯只给器物与评语、不给设计者（故不建边）；扶手椅明写菲茨·库克设计（建 `creation` 边）。③ 加拉德的水壶「为俄国沙皇制作」是委托语义，但源文未写设计者与年份，委托关系与创作关系都无从落地，只登记不建边。",
    evidence:
      "七张卡均为第 9 章单源 `source_backed`；四组器物与评语集中在 L87 一段之内，图注 9.02 与版权行在 L52—L57。",
  },
  {
    slug: "semper-jones-ornament-theory",
    id: "topic-semper-jones-ornament-theory",
    title: "森佩尔与琼斯：装饰从哪里来",
    question: "两个都在批评水晶宫的杂糅，为什么一个主张「形式由功能与材料演化」，另一个去编一部全世界的装饰图谱？",
    members: [
      "gottfried-semper", "science-industry-and-art", "zurich-polytechnic", "owen-jones",
      "grammar-of-ornament", "alhambra-plans", "alhambra",
    ],
    boundary:
      "本 Topic 收两位理论家与三本书：森佩尔的《科学、工业与艺术》与其在苏黎世的位置、琼斯的《装饰法则》与其早年的《阿尔汉布拉宫》。阿尔汉布拉宫作为建筑在组内，因为它正是琼斯那本书的对象。\n\n四条纪律：① **两人的分歧要照实写**——源文说琼斯的论述「相对于森佩尔对于装饰的态度……则更为温和」，又说森佩尔「关于形式的观念比科尔更为深刻」；不把两人写成同一主张的两个版本。② 森佩尔「不认为低质量工业产品的成因在于机器的使用」与半个世纪后的赖特「不谋而合」——这是源文的类比，不是影响关系，不建边，也不得写成「影响了赖特」（赖特卡亦未建）。③ 琼斯不鼓励复制任何一种古代风格，此事与他把世界各地纹样编进书里并不矛盾——源文的解释是「提供一些形式和色彩方面的基本参考」，卡片须同时保留这两面。④ 《装饰法则》的**数字都照录**：112 幅平版彩页、2,400 余幅装饰案例、37 项设计原则。",
    evidence:
      "七张卡均为第 9 章单源 `source_backed`；森佩尔一节在 L101—L107，琼斯一节在 L109—L119，阿尔汉布拉宫书目信息在 L111。",
  },
  {
    slug: "dresser-art-manufacture",
    id: "topic-dresser-art-manufacture",
    title: "德雷瑟：设计作为一种可交付的产品",
    question: "一个植物学出身的图案家，怎样把自己的图纸变成伯明翰与谢菲尔德工厂里的批量商品？这条路径和科尔的「中间人」路线差在哪里？",
    members: [
      "christopher-dresser", "art-of-decoration", "modern-ornamentation", "hukin-and-heath",
      "james-dixon-and-sons", "dresser-claret-jug", "dresser-electroplated-tea-set", "electroplating",
    ],
    boundary:
      "本 Topic 收德雷瑟的两种产出：书（《装饰艺术》《现代装饰品》）与批量器物（玻璃金属结合的葡萄酒壶、电镀茶具），以及承接他的两家工厂和让他能压价的电镀工艺。\n\n四条纪律：① **「现代设计鼻祖」是源文转述的时誉，不是本库的判定**——原文写「常被誉为现代风格的鼻祖」，同段末尾却说「它们并不能算做新设计风格的先驱」；两处并存照录，卡片不得把「鼻祖」写成结论。② 电镀茶具的**作者归属只能推断**：该段主体是「他们」（迪克森公司），可据的只有末句「产品的外形也是根据他在《装饰艺术》中所提及的顺应性理论设计而成」，故关系层判 `inferred_attributive`、`confidence: medium`。③ 同一本书两个名字——《装饰艺术》（The Art of Decoration，L129）与书目 The Art of Decorative Design（L322）并存，已在 `source-record.json` 登记，不取舍。④ 图注与正文的器物名不一致：图 9.04 作「镀镍银茶具」，正文作「电镀茶具」，两处都照录。",
    evidence:
      "八张卡均为第 9 章单源 `source_backed`；早年经历与《装饰艺术》在 L123—L129，两家工厂与两件器物在 L139，《现代装饰品》在 L141，时誉与反评在 L143。",
  },
  {
    slug: "bicycle-safety-rover",
    id: "topic-bicycle-safety-rover",
    title: "自行车革命：从高轮到「安全」",
    question: "「安全」在自行车史里指的是什么？为什么决定性的一步不是发明，而是把前后轮做成一模一样？",
    members: [
      "rover-safety-bicycle", "john-kemp-starley", "starley-and-sutton", "penny-farthing",
      "john-starley", "j-j-larson", "raleigh-company", "pneumatic-tyre", "john-boyd-dunlop",
    ],
    boundary:
      "本 Topic 收高轮车（便士法辛）到安全型车的过渡，以及三个相关发明点：链传动、宝石型车架、充气轮胎。\n\n四条纪律：① **「安全」是相对高轮车的骑行风险而言的**，源文写得很清楚（「由于高轮车巨大的前轮和高座椅使得骑行非常不安全」），卡片不得把它读成「现代意义上的安全标准」。② 时间线要按源文的次序写：1876 年约翰·斯塔里的三轮车专利 → 约翰·肯普·斯塔里设计「漫游者」→ 1885 年斯塔里与萨顿公司推出「安全漫游者」→ 1888 年邓禄普的充气轮胎；源文没有给出「漫游者」的年份，不得据 1885 反填。③ 三名「发明者」的关系分属三类：链传动是拉尔森（未普及）、充气轮胎是邓禄普、三轮车专利是约翰·斯塔里——三者都属「发明者→procedure/term」或端点缺卡，关系层分别登记为谓词缺口与端点缺失，不硬套 `creation`。④ 图注 9.05 作「安全浸游者」，正文作「安全漫游者」，同章异写照录；同页 L152—L159 是英文广告排字（Starley & Sutton），不作事实来源。",
    evidence:
      "九张卡均为第 9 章单源 `source_backed`；整段叙述集中在 L147，图注与广告排字在 L152—L161。",
  },
  {
    slug: "shipbuilding-armaments",
    id: "topic-shipbuilding-armaments",
    title: "造船与武器：军舰作为工业组织",
    question: "把一艘铁壳军舰造出来，需要什么样的工厂组织？为什么源文讲船厂时讲的是部门、工种与订单，而不是设计风格？",
    members: [
      "thames-ironworks", "hms-warrior", "sans-pareil", "wg-armstrong",
      "armstrong-breechloading-cannon", "shikishima", "isambard-kingdom-brunel",
    ],
    boundary:
      "本 Topic 收两家军工厂商与五件产品／舰船：泰晤士钢铁与造船公司及其「勇士号」「绝伦号」「敷岛号」，W. G. 阿姆斯特朗公司及其后膛装填野战炮，以及作为行业引子的布鲁内尔。\n\n四条纪律：① **源文讲的是组织，不是美学**——船厂「类似于大型工厂，由相互独立的不同部门协同工作」，军舰「由大批的木工、接合工、铁匠、画工和船帆索具装配工相互配合」制造；本 Topic 的论点因此是「工业组织」，不得改写成「军舰设计风格」。② 两家公司都**只给机构、不给设计者**——故本组一条 `creation` 边也建不起来（`creation` 的 subject 必须是 person），源文对设计者的沉默是事实，不是漏抄。③ 「勇士号」与「牛头人号」的年份（1860／1863）与「绝月号」的 1890 年是三个不同层级的日期，不得合并成一个「19 世纪 60 年代」。④ 布鲁内尔在本章只被写「成功设计了蒸汽船」而未点船名，`creation` 的 range 无法落到确定对象，不建边。\n\n一处版面事实：L173 被图 9.06 的图注切断（「受英国军队委托改」→ L176「进从中世纪一直沿用至今的火炮武器」），该句跨行拼接，引用时须分两段取。",
    evidence:
      "七张卡均为第 9 章单源 `source_backed`；行业总述与布鲁内尔在 L167，泰晤士钢铁与三艘船在 L169—L171，阿姆斯特朗在 L173—L179。",
  },
  {
    slug: "illustrated-press-art-director",
    id: "topic-illustrated-press-art-director",
    title: "画报与艺术总监：一个新职位怎么被造出来",
    question: "为什么「艺术总监」这个职位是画报而不是书籍造出来的？在它出现之前，一本书的图是谁在管？",
    members: [
      "illustrated-london-news", "penny-magazine", "art-director", "matthew-digby-wyatt",
      "industrial-art-of-the-nineteenth-century", "wood-engraving-assembly-line",
    ],
    boundary:
      "本 Topic 收印刷成为「大众传媒」的组织面：两份刊物（《伦敦新闻画报》《便士杂志》）、一个新职位（艺术总监）、一套新工序（木刻雕版制作组装线）、一份把博览会变成书的出版工程（怀亚特的《十九世纪工业艺术》）。\n\n四条纪律：① **职位的起源被源文自己写成「不清楚」**——「艺术总监职位是如何演变成一门专业目前仍不清楚」，只知 1848 年一位匿名出版商开始用这个职位名招聘；卡片不得补写一个更早的起源。② 《伦敦新闻画报》与《便士杂志》的关系要分清：后者是伦敦第一份周刊出版物（1832—1846），前者是伦敦第一份**带插图**周刊（1842 年起每周发行），两句不是同一件事。③ 怀亚特一例的价值在**生产流程**：20 名艺术家在展会现场绘图、平版工把图转印到石板上、怀亚特管全程；这既是 `art-director` 的实例，也是「艺术总监」从职位名变成职能的证据。④ L199 的句子被书影切断（「在英国新闻报纸继续抵制图片合成广告」→ L249「的背景下」），中间 L201—L244 全是《伦敦新闻画报》第一期头版书影（含 1 个一级标题、2 个假二级标题与严重错拼的英文 OCR），一律不作事实来源；L206—L210 的期号作「MAY 11, 1842」，而图注 L247 作「1842 年 5 月 14 日」，两处并存不改。",
    evidence:
      "六张卡均为第 9 章单源 `source_backed`；印刷业的两项变革条件在 L183，两份刊物在 L191，组装线在 L193，艺术总监在 L195，怀亚特在 L197，版面切裂在 L199／L249。",
  },
  {
    slug: "display-type-foundry",
    id: "topic-display-type-foundry",
    title: "展示字型：铸字商、复古与「印不出来」的字",
    question: "1850 年之后的英国铸字商为什么把力气花在「新奇」上？这种新奇和二十年前的古典复兴是同一件事吗？",
    members: [
      "william-pickering", "miller-and-richard", "old-tudor-black", "heraldic-type", "caslon-foundry",
    ],
    boundary:
      "本 Topic 收字型的供给面：粗黑体／埃及体／无衬线体之后的「新奇字体」浪潮、卡斯隆古体字的复兴（与其策动者皮克林）、米勒和理查德的古都铎黑体、1881 年卡斯隆铸造厂的纹章字型。\n\n四条纪律：① **跨章不重复建卡**——粗黑体、埃及体、无衬线体（`fat-face`／`egyptian-type`／`sans-serif-type`）、卡斯隆体（`caslon-type`）、卡斯隆本人、莫里斯都已在前章建卡，本章只在文字里复用，不再立卡。② 「新奇」与「复古」在本章是同一枚硬币：一边是「字体铸造师……将精力集中投入到了对新奇字体的设计上」，一边是纹章字型「借鉴了中世纪的字型设计」、古都铎黑体「唤起了人们对手工印刷的记忆」。③ 皮克林**不是字体设计者**——源文写他「策动了卡斯隆古体字的复兴运动」并广泛使用，故不为他建 `creation` 边（对象是既有字体，不是新作）。④ 有一句技术判断要照录：那些字型「虽然装饰效果更好，但却难以被印刷出来」——这是本章对「展示体过度设计」最直接的一句评价。",
    evidence:
      "五张卡均为第 9 章单源 `source_backed`；字体供给与复古倾向在 L185—L187，皮克林与古都铎黑体在 L189。",
  },
  {
    slug: "poster-advertising-graphic-art",
    id: "topic-poster-advertising-graphic-art",
    title: "海报与广告：学院派画家进入商业图像",
    question: "当画家开始画广告，改变的是画、是印刷，还是「谁来决定版面」？为什么源文说英国广告商「并没有考虑到如何将图片和文字融合在一起」？",
    members: [
      "theatre-poster", "frederick-walker", "woman-in-white-poster", "wilkie-collins", "pears-soap",
      "bubbles-millais", "john-everett-millais", "new-frock", "beggarstaff-brothers",
      "william-nicholson", "james-pryde", "rowntree-cocoa-poster", "dudley-hardy", "jules-cheret",
    ],
    boundary:
      "本 Topic 收海报作为一种图形媒介的确立：剧场海报的排版惯例、沃克的《白衣女郎》（第一份由皇家学院艺术家创作的海报）、皮尔斯肥皂买画加字的保守做法、《新连衣裙》的「直接加一句标语」、以及贝格斯塔夫兄弟的剪贴式简约风格。\n\n五条纪律：① **两种做法的分野就是本 Topic 的论点**：英国广告商「从声名卓著的学院派画家那里购买绘画后添加上文字了事」，而贝格斯塔夫兄弟「剪裁出各种彩色形状并将其粘贴到平板上」——前者是买画，后者是做版面；源文用「预示着下个世纪海报设计的简洁趋势」评后者。② 沃克的海报**只有一幅**，且木刻雕版「之后另有人制作」，故关系层只为「沃克→海报」建一条边，不为刻工建边（刻工无名）。③ 贝格斯塔夫兄弟是**合作体**：尼古尔森与普莱德是姻亲（「他的内弟」），1894—1899 年合作，故作品边为两条、`claim_scope` 判 `inferred_attributive`（署名是合作体）。④ 谢雷是**法国**设计师，源文用「更为流行的是……蹩脚设计」评他，这句褒贬要照录，不得改成中性表述。⑤ 哈迪的两幅戏剧海报（《快活姑娘》《族长》）在源文中只以形象用途出现、未逐一点名作品，故不建到具体作品卡的边，命名作品也无卡。",
    evidence:
      "十四张卡均为第 9 章单源 `source_backed`；墙体海报与剧场海报在 L249—L251，沃克在 L267，皮尔斯与《新连衣裙》在 L269—L271，贝格斯塔夫兄弟、朗特里、哈迪与谢雷在 L273。",
  },
  {
    slug: "chapter-9-sources",
    id: "topic-chapter-9-sources",
    title: "第 9 章的史料装置：文献综述与二手研究",
    question: "本章的叙述建立在哪些二手研究之上？这些研究的作者与本库已建的人物卡有没有重合？",
    members: [
      "from-gothic-revival-to-functional-form", "pioneers-of-modern-design", "high-victorian-design",
      "some-architectural-writers-of-the-nineteenth-century", "academies-of-art-past-and-present",
      "great-exhibition-a-nation-on-display", "great-exhibition-new-interdisciplinary-essays",
      "art-apart", "schools-of-design-bell", "christopher-dresser-halen",
      "christopher-dresser-primo-industrial-designer", "pugin-stanton",
      "ornament-industrial-revolution-to-today", "commodity-culture-of-victorian-england",
      "nineteenth-century-ornamented-typefaces", "printed-ephemera", "playbill-typographic-style",
      "victorian-illustrated-books", "archeology-of-the-art-director",
      "south-kensington-museum-house-of-henry-cole",
    ],
    roleFor: { publication: "source_publication" },
    boundary:
      "本 Topic 是**元层**（叙述历史对象的现代装置），不是历史对象本身，因此不进本章的历史 Theme，而挂到既有的元层 `theme-source-apparatus`。\n\n五条纪律：① 二十本书全部来自源文 L284—L292 的中文文献综述与 L294—L477 的英文书目，卡片只记源文给出的信息（书名、编著者、被引用之处、书目著录项），**不补写源文未给的页码、丛书、版次**。② **现代学者一律不立人物卡**——波耶、佩夫斯纳、奥尔巴赫、佩伯里克、贝尔、哈伦、帕斯、斯坦顿、杜兰特、麦肯德里克、布鲁尔、普拉姆、格雷、里维斯、马丁、梅格斯、米尔、莱瑟恩、波因顿，作者信息写进 `chicago_citation` 与 `bibliographic_boundary`，不写 `author` 字段（否则会撞 CC-01）。③ **跨章复用优先**：佩夫斯纳、莫里斯、拉斯金、格罗皮乌斯、梅格斯、《消费社会的诞生》已在第 4／6／7／8 章建卡，本章只在文字中引用，不重复立卡；本章二十本里没有一本是重复立卡。④ 书目层本身是**未逐页校对的转录**：L364—L365 琼斯条目断成两行、L408—L414 帕斯编本断成三段、L462 一行并列两条书目（斯坦顿与魏尔）、L470「论文」是无 `#` 的纯文本行而非标题——这些版面事实已登记在 `source-record.json`，卡片照录不改字。⑤ 一处同章异写照录：德雷瑟 1862 年那本书，正文作《装饰艺术》（The Art of Decoration），书目作 The Art of Decorative Design。",
    evidence:
      "二十张卡均为第 9 章单源 `source_backed`；中文文献综述在 L284—L292（其中 L286 与 L290 被佩夫斯纳的书名切断），英文著作条目自 L296 起，著作章节在 L466—L468，论文在 L470—L477。",
  },
];

const THEMES = [
  {
    slug: "design-reform", 
    id: "theme-design-reform",
    title: "设计改革：从委员会到博览会",
    statement:
      "本章前四分之一讲的是一次「由上而下」的尝试：先由委员会认定英国设计有问题，再由学校把它变成可教的东西，再由博览会把它变成可比较的展品，最后由一个化名的中间人把它变成可出售的器物。四步里没有一步是制造商自己发起的——这正是源文反复指出的结构性问题。",
    topics: [
      ["topic-design-reform-committee-schools", "制度一侧：调查、办学、命名与考核。"],
      ["topic-great-exhibition-organization", "事件一侧：把「国家设计水平」摆进一座铁玻璃房子。"],
      ["topic-summerly-art-manufactures", "器物一侧：一个改革者能亲手做出来的几件东西。"],
    ],
    boundary:
      "本 Theme 收「改革如何被组织起来」这一组，**不收**理论家的主张（归「从哥特复兴到装饰法则」），也不收海报与印刷（归「大众传媒」）。\n\n两条必须写明的判断：① **改革被源文判为未成功**——「直至世博会召开，伦敦以及其他地区的设计学校并没有明显提升英国工业的设计水平」（L27），且世博会后科尔「清楚地认识到：英国的设计并未受到强有力的刺激和推动」（L93）；② **失败的原因被归到制造商一端**——「他们拒绝接受设计教育的创新，坚持认为所有的科技培训都必须在他们自己的工厂中完成」（L99）。两处都照录，不替改革者辩护，也不替制造商定罪。",
    evidence: "三个 Topic 共二十八张卡，均为第 9 章单源 `source_backed`；叙述集中在 L5—L99。",
  },
  {
    slug: "gothic-revival-ornament-theory",
    id: "theme-gothic-revival-ornament-theory",
    title: "从哥特复兴到装饰法则：三条理论线",
    statement:
      "普金、森佩尔、琼斯三个人在同一座水晶宫面前给出了三种不同的不满：普金要回到哥特的结构诚实，森佩尔要形式从功能与材料里长出来，琼斯要把全世界的纹样整理成一套可以查的法则。三种不满互相批评，也不完全互相兼容——本章的价值正在于把它们并排放着。",
    topics: [
      ["topic-gothic-revival-pugin-parliament", "第一条：结构优先与哥特复兴（普金）。"],
      ["topic-semper-jones-ornament-theory", "第二、三条：形式演化与装饰图谱（森佩尔、琼斯）。"],
      ["topic-dresser-art-manufacture", "理论的落地：把图纸变成伯明翰与谢菲尔德的批量商品（德雷瑟）。"],
    ],
    boundary:
      "本 Theme 收「对装饰与结构的关系给出主张」的四个位置，**不收**展台上的器物（归「器物与机器」），**不收**印刷与海报（归「大众传媒」）。\n\n三条编辑判断：① 普金本人的卡在第 4 章、莫里斯与拉斯金分别在第 4／6 章，本章不重复建卡，故本 Theme 的成员表里看不到他们，只在成员的 `relations_note` 与描述中出现；② 三人对彼此的批评是**方向不同而非程度不同**，不得写成「越来越进步」的序列（源文没有这个意思，且明确说琼斯的说法「更为温和」）。③ 德雷瑟放在本 Theme 而不放在「器物与机器」，理由是源文把他的器物解释为「森佩尔和琼斯设计思想的产物」——他在这条线上是理论的执行者，不是展台上的被批评者。",
    evidence: "三个 Topic 共二十四张卡，均为第 9 章单源 `source_backed`；普金在 L50—L65，森佩尔与琼斯在 L101—L119，德雷瑟在 L121—L143。",
  },
  {
    slug: "objects-and-machines",
    id: "theme-objects-and-machines",
    title: "器物与机器：展台上的批评、车轮与军舰",
    statement:
      "同一章里，「设计」既被用来批评一只吊灯的装饰太多，也被用来描述一艘军舰的部门协同。这两件事共享一个前提：器物已经大到、复杂到不能由一个人从头做到尾。批评与组织因此是同一枚硬币的两面——源文对展品不满的地方，恰恰是它讲船厂时称赞的那种「协同」还没有被用到装饰上的地方。",
    topics: [
      ["topic-crystal-palace-exhibits", "批评：四组展品各自中的是什么罪名。"],
      ["topic-bicycle-safety-rover", "小型器物：自行车如何在结构与使用之间求解。"],
      ["topic-shipbuilding-armaments", "大型器物：军舰作为工业组织，而非风格问题。"],
    ],
    boundary:
      "本 Theme 收「具体器物怎么被做出来、又怎么被评价」这一组，**不收**装饰理论（归上一个 Theme），**不收**印刷与海报。\n\n三条纪律：① 三组器物的**证据密度不可比**：展品组有源文的褒贬，自行车组有型号与年份，军舰组只有机构与产品；不得据此排出「工业设计成熟度」的阶梯。② 自行车与军舰都**没有设计者**可指（军舰完全没有，自行车只到斯塔里一人），故本 Theme 的正式关系边极少——这是源文记载的限度，不是本库的取舍。③ 展品组里的「空想家」扶手椅是**正面案例**，与同组另外三件的褒贬方向相反，不得合并叙述。",
    evidence: "三个 Topic 共二十三张卡，均为第 9 章单源 `source_backed`；展品在 L85—L89，自行车在 L145—L161，造船与武器在 L165—L179。",
  },
  {
    slug: "mass-media-poster-type",
    id: "theme-mass-media-poster-type",
    title: "大众传媒：画报、字型与海报",
    statement:
      "本章最后三分之一是一条完整的供给链：画报制造了对图片的需求，需求把雕版拆成工序，工序造出了「艺术总监」这个协调者，铸字商供给字体，海报则把这些要素一次性摆到墙上。这条链上没有一件东西是「风格」，全都是生产能力。",
    topics: [
      ["topic-illustrated-press-art-director", "需求与组织：画报、组装线与艺术总监。"],
      ["topic-display-type-foundry", "字的供给：展示体、复古与印不出来的字。"],
      ["topic-poster-advertising-graphic-art", "版面成品：剧场海报、买画加字与剪贴式简约。"],
    ],
    boundary:
      "本 Theme 收「图像如何被批量生产并公开张贴」这一组，**不收**书籍排版的技术细节（斯坦霍普机、柯尼希机、木活字、石印已在第 8 章建卡，本章只在文字中复用），也不收博览会本身的宣传品。\n\n三条纪律：① 本章**没有**「广告」一节，广告只在海报与画报两处出现，故不为 `advertising`（第 8 章已建）在本章另立 Topic；② 书影排字（L152—L159 的自行车广告、L201—L244 的《伦敦新闻画报》头版）**只作版式证据，不作事实来源**，其错拼英文一律不引用；③ 「艺术总监」的起源被源文标注为不清楚，本 Theme 因此把它写成「一个新职位怎么被需求造出来」，而不是「谁发明了艺术总监」。",
    evidence: "三个 Topic 共二十五张卡，均为第 9 章单源 `source_backed`；画报与印刷在 L181—L199，字型在 L185—L189，海报在 L199／L249—L273。",
  },
];

const assigned = new Set();
for (const topic of TOPICS) {
  for (const slug of topic.members) {
    if (assigned.has(slug)) throw new Error(`卡片被两个 Topic 同时收录：${slug}`);
    if (!TYPE_OF.has(slug)) throw new Error(`Topic ${topic.id} 引用了不存在的第 9 章卡片：${slug}`);
    assigned.add(slug);
  }
}
const unassigned = CH9_SLUGS.map((c) => c.slug).filter((s) => !assigned.has(s));
if (unassigned.length) throw new Error(`${unassigned.length} 张第 9 章卡未进任何 Topic：${unassigned.join(", ")}`);

const topicIds = new Set(TOPICS.map((t) => t.id));
for (const theme of THEMES) {
  for (const [id] of theme.topics) if (!topicIds.has(id)) throw new Error(`Theme ${theme.id} 引用了不存在的 Topic：${id}`);
}
const themed = new Set(THEMES.flatMap((t) => t.topics.map(([id]) => id)));
// 史料层 Topic 不进本章的历史 Theme，而挂到既有的 theme-source-apparatus（元层）。
const EXTERNAL_MEMBERSHIP = { "topic-chapter-9-sources": "theme-source-apparatus" };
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
