// 第 10 章结构层（Topic + Theme）生成器。
// 只写第 10 章新增的 10 个 Topic 与 4 个 Theme；Dimension / Domain 的成员与文字另行更新。
// 设计纪律（前九章沿用，本章另加两条）：
//   1) Topic 按「分析问题」切，不按小节标题切——本章 16 个真小节里有 6 个是小节名而非问题
//      （「世纪行会」「利伯提公司」「其他行会和工作室」等），照小节切会把行会、商店、印刷厂混成一格。
//   2) 角色默认由类型派生（ROLE_BY_TYPE），本章无一处需要覆盖。
//   3) 每张第 10 章卡片必须恰好进一个 Topic，漏一张或重一张即抛错（check_structure 强制）。
//   4) 史料层 Topic 不进历史 Theme，而挂到既有的元层 theme-source-apparatus。
import { writeFileSync, readFileSync, readdirSync } from "node:fs";

const DATE = "2026-12-06";
const CH10_SLUGS = (() => {
  const out = [];
  for (const file of readdirSync("knowledge/batch/specs-ch10").filter((f) => f.endsWith(".json")).sort()) {
    for (const card of JSON.parse(readFileSync(`knowledge/batch/specs-ch10/${file}`, "utf8")).cards) {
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
const TYPE_OF = new Map(CH10_SLUGS.map((c) => [c.slug, c.type]));
const KU_OF = new Map(CH10_SLUGS.map((c) => [c.slug, `${TYPE_DIR[c.type]}/${c.slug}`]));
const SUMMARY_OF = new Map(CH10_SLUGS.map((c) => [c.slug, c.summary]));
const TITLE_OF = new Map(
  CH10_SLUGS.map((c) => {
    const text = readFileSync(`knowledge/units/${KU_OF.get(c.slug)}.md`, "utf8");
    return [c.slug, (text.match(/^title:[ ]*"(.+)"$/m)?.[1] ?? c.slug).replaceAll('"', "”")];
  }),
);

const ROLE_BY_TYPE = {
  person: "key_person", institution: "key_institution", place: "geographical_context",
  work: "key_work", publication: "representative_work", term: "term_anchor",
  procedure: "procedure", event: "evidence_event", culture: "key_culture", polity: "historical_context",
};
// 本章没有需要覆盖角色的卡；role 词表沿用前九章已用的 13 个词，不新造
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
    slug: "ch10-craft-critique",
    id: "topic-ch10-craft-critique",
    title: "手工艺理想的思想来源：从卡莱尔的批评到莫里斯的社会主义",
    question:
      "「机器让人变坏」这句话是谁先说出来的？它为什么在 1860 年代的英国变成一套设计主张，又为什么最终把莫里斯推向社会主义？",
    members: [
      "thomas-carlyle", "signs-of-the-times", "mechanical-age",
      "seven-lamps-of-architecture", "stones-of-venice", "unto-this-last", "cornhill-magazine",
      "fors-clavigera", "pre-raphaelite-brotherhood", "dante-gabriel-rossetti",
      "ford-madox-brown", "edward-burne-jones", "working-mens-college",
      "frederick-denison-maurice", "arts-and-crafts-movement", "the-lesser-arts",
      "news-from-nowhere", "commonweal", "socialist-league",
    ],
    boundary:
      "本 Topic 收「主张从哪来」这一组：卡莱尔对机械时代的诊断、拉斯金的几本书与《福斯·克拉维基亚》、拉斐尔前派提供的中世纪视觉资源、工人学院的授课现场、以及莫里斯从《次要艺术》到《乌有乡消息》与社会主义联盟的转向。它**不收**这些主张在器物上的结果（归 `topic-ch10-morris-firm` 与 `topic-ch10-century-guild`）。\n\n五条必须写明的判断：① 卡莱尔的姓名拉丁转写在源文作 `Tomas Carlyle`（L9），通行拼写为 Thomas，且下一段又把中文译名写作「克莱尔」（L11）——两形并存、不改字；② 工人学院的创办人在源文写作「弗里德里克·丹尼森·莫里斯（F. D. Maurice, 1805—1872年）」（L23），`F. D. Maurice` 即 John Frederick Denison Maurice，与本运动的威廉·莫里斯**没有亲属关系**，源文把 Maurice 也译成「莫里斯」，与同页人名撞形，故本库单独立卡并以 `gaps` 记明「同姓不同人」；③ 《建筑的七盏灯》《威尼斯之石》《给未来者言》三本书的作者栏已按 CC-01 裁决 B 移入关系层（三条 `creation` 边，均 `inferred_attributive`），内容层不再保留 `author` 字段；④ 拉斯金本人是第 8 章已建卡，本章不重复建卡，故不在成员表内，只作为关系层三条边的主体出现；⑤ 「艺术与手工艺」这个名称的启用时间源文定在「到1887年5月」（L33），提议者是装订商科布登-桑德森，不得写成运动一开始就叫这个名字。",
    evidence:
      "十九张卡均为第 10 章单源 `source_backed`；卡莱尔与机械时代在 L9—L11，拉斐尔前派与工人学院在 L21—L23，拉斯金文集与《给未来者言》在 L11、L27，运动命名与莫里斯转向在 L33、L116、L124，社会主义联盟与《公共福利》在 L124、L304。",
  },
  {
    slug: "ch10-morris-firm",
    id: "topic-ch10-morris-firm",
    title: "莫里斯商行：从红屋到莫顿修道院的生产线",
    question:
      "一家由画家、建筑师和诗人合伙的装饰商行，怎样在二十多年里把壁画、彩绘玻璃、壁纸、印花棉布、挂毯和家具都做了一遍，又为什么始终没能把价格降下来？",
    members: [
      "philip-webb", "red-house", "morris-marshall-faulkner", "william-de-morgan",
      "georgiana-burne-jones", "lucy-faulkner", "kate-faulkner", "charles-faulkner",
      "green-dining-room", "warrington-taylor", "morris-and-co", "trellis-wallpaper",
      "acanthus-wallpaper", "evenlode-chintz", "merton-abbey", "holy-grail-tapestry",
      "john-henry-dearle", "may-morris", "george-jack", "morris-chair", "sussex-chair",
      "jeffrey-and-co", "thomas-wardle",
    ],
    boundary:
      "本 Topic 收「一家商行的产品谱系」：合伙人与家属、四处工作场所（红屋、伦敦店面、绿色餐厅、莫顿修道院）、六类产品（壁纸、印花棉布、挂毯、椅子、彩绘玻璃与室内）、以及两位关键的雇员与经理。它**不收**莫里斯本人（第 4 章已建卡，本章不重复建卡），也**不收**商行之外的行会与协会（归 `topic-ch10-guilds-societies`）。\n\n六条纪律：① 商行的三个名字要分清——1861 年成立的「莫里斯－马歇尔－福克纳公司（商行）」（L45）与 1875 年重组后的「莫里斯公司」（L86）是同一家企业的两个阶段，源文两名并用，本库分建两卡、不合并；② 绿色餐厅的委托方是南肯辛顿博物馆（L63），但谓词表的 `commission` domain 只有 `[person]`，「机构委托」装不下，关系层已登记为谓词缺口，不得为了凑边把它写成 `collection`——那会把「1867 年委托装饰」写成「博物馆收藏该房间」；③ 商行作创作者的 `creation` 同样卡在 domain 上（`morris-marshall-faulkner` → 绿色餐厅、萨塞克斯椅），两条均登记谓词缺口；④ 莫里斯椅与萨塞克斯椅的设计归属不同——莫里斯椅「由菲利普·韦伯约1866年设计」（L102），萨塞克斯椅是「商行在这个原型基础上发展出一系列产品」，原型构思者源文只写「据说由……罗塞蒂」，带「据说」者不建边；⑤ 圣杯挂毯是三人分工：莫里斯总体设计（`direct`）、伯恩-琼斯纹章、戴勒前景花卉与背景（后两条 `direct_with_generalization`），不用一条边代表全体；⑥ 价格问题照录源文自己的说法——「公司编织品的价格比那些机器生产的要高」（L96），不美化。",
    evidence:
      "二十三张卡均为第 10 章单源 `source_backed`；红屋与合伙人名单在 L43—L45，画家与瓷砖在 L57—L61，绿色餐厅在 L63，商行改组与壁纸在 L86—L88，莫顿修道院与挂毯在 L94—L96，椅子在 L102，代销与生产商在 L90、L92。",
  },
  {
    slug: "ch10-century-guild",
    id: "topic-ch10-century-guild",
    title: "第二代人：世纪行会、圣乔治公会与马克穆多",
    question:
      "马克穆多既是工人学院的行政人员、又是世纪行会的创办人，还办过圣乔治公会——这三件事是同一条路，还是三种不同的组织实验？",
    members: ["arthur-heygate-mackmurdo", "century-guild", "selwyn-image", "guild-of-st-george"],
    boundary:
      "本 Topic 只收四张卡：马克穆多本人、他 1882 年与伊米奇创办的世纪行会、伊米奇，以及 1880 年代后期一批道德主义者组织的圣乔治公会。它**不收**同一批人后来参与的艺术工作者协会（归 `topic-ch10-guilds-societies`）。\n\n三条纪律：① 三人行的分工要按源文写——世纪行会由马克穆多与伊米奇「怀着将普通物品的生产提升至艺术领域的目的」创办（L130），领读人不是莫里斯；② 马克穆多的思想来源在源文里有明确比较：「拉斯金比莫里斯对马克穆多有着更大的影响」，且他「热切地追随着拉斯金的月刊《福斯·克拉维基亚》的每一期」（L130），不得把他说成莫里斯的门徒；③ 圣乔治公会与世纪行会是两回事，前者以道德与行会理想结社（L132），后者以生产与设计为目标，两者不合并叙述。",
    evidence: "四张卡均为第 10 章单源 `source_backed`；马克穆多的两重身份在 L23，世纪行会与伊米奇在 L130，圣乔治公会在 L132。",
  },
  {
    slug: "ch10-art-movement-japan",
    id: "topic-ch10-art-movement-japan",
    title: "艺术运动与日本趣味：另一种现代性",
    question:
      "同样面对日本工艺，「艺术运动」的设计师为什么没有接下拉斯金与莫里斯的道德负担，而是直接去做中产阶级买得起的轻松家具？",
    members: [
      "art-movement", "aestheticism", "edward-william-godwin", "godwin-sideboard-1867",
      "william-watt", "james-mcneill-whistler", "the-peacock-room", "frederick-leyland",
      "thomas-jekyll", "bruce-talbert", "gothic-forms-applied-to-furniture", "lewis-f-day",
      "the-anatomy-of-pattern", "charles-eastlake", "hints-on-household-taste",
      "oscar-wilde", "london-international-exhibition-1862", "rutherford-alcock",
    ],
    boundary:
      "本 Topic 收「不背道德包袱的那一支」：艺术运动与唯美主义两个名目、戈德温的家具与批量生产、惠斯勒与孔雀屋（含利兰与吉基尔）、塔伯特与戴依的图样书、伊斯特列克的居家手册、王尔德的公众形象，以及 1862 年博览会日本庭院这一进口渠道。它**不收**儿童书与彩印（归 `topic-ch10-illustration-books`）。\n\n六条判断：① **一人两名**——戈德温在 L158、L162 作「戈德温」，L266 作「古德温」，同指 `E.W.Godwin`，两形并存不改字；② 佩夫斯纳式的「新艺术先声」说法源文是转述且带保留——「很多学者赞成……但是这个看法仅仅只是建立在形式类比之上的，并不受历史环境所支持」（L138），本 Topic 因此不把马克穆多扉页写成新艺术的起点；③ 孔雀屋的归属要分层：房间装饰归惠斯勒（`direct`），委托人是利兰（`commission`，`inferred_attributive`——源文只写「为……所设计」），原设计者吉基尔的设计被覆盖，那间房在改造前不叫孔雀屋，故不为他建指向本卡的边，去向登记在 CC-01 实例表；④ 戈德温自助餐桌的名称与材质源文自身不一致：正文「自助餐桌」、图注「红木（乌木）餐柜」（L168），两说并列、已写进 `instance_boundary`；⑤ 塔伯特与塔波特是同一行内的两种写法（L176），戴依那本书的年份以图注与正文所给 1887 年为准，不补其他年份；⑥ 瓦特是量产方不是设计者（L162），故其卡记 `business_practice` 而非 `representative_works`。",
    evidence:
      "十八张卡均为第 10 章单源 `source_backed`；两个名目在 L158，戈德温与瓦特在 L162，惠斯勒与孔雀屋在 L172—L174，三本图样书在 L176—L180，王尔德在 L182，1862 年博览会在 L156。",
  },
  {
    slug: "ch10-illustration-books",
    id: "topic-ch10-illustration-books",
    title: "彩印、玩具书与 1890 年代的书籍插图",
    question:
      "为什么日本版画的影响在儿童书里最先看得见，而不是在纯艺术里？彩印商、插图师与杂志经营者各自解决了哪一段？",
    members: [
      "edmund-evans", "walter-crane", "the-fairy-ship", "toy-books", "kate-greenaway",
      "randolph-caldecott", "aubrey-beardsley", "salome-wilde", "the-yellow-book", "the-savoy",
    ],
    boundary:
      "本 Topic 收「图像被批量印进书里」这一组：伊文斯的木版彩印、克兰与两位儿童书插图师、玩具书这一品类、比亚兹莱与两种 1890 年代期刊、《莎乐美》的插图本。它**不收**私人印刷厂的精装书（归 `topic-ch10-private-press`），也**不收**《工作室》杂志（归 `topic-ch10-diffusion`，它是传播渠道而非插图作品）。\n\n四条纪律：① 技术因果要按源文写——伊文斯的彩印「自从19世纪30年代以后在商业印刷中成为可能」，克兰「从1863年所认识的伊文斯那里」学到这门手艺（L186），不得反过来写成伊文斯向克兰学；② 格林纳威的日本影响「比克兰的要微妙」（L188），程度差别照录，不拉平；③ 比亚兹莱与王尔德的分工：剧本作者是王尔德（`creation`，`inferred_attributive`），比亚兹莱画插图——插图与剧本不是同一作品，故不为插图另建 `creation` 边，其判断写进卡片的 `design_analysis`；④ 《黄书》《萨伏依》是期刊，编辑与出版关系源文未逐项给出，本 Topic 只记名目与年份，不推测主编。",
    evidence:
      "十张卡均为第 10 章单源 `source_backed`；伊文斯与克兰在 L186，格林纳威与凯迪克在 L188，比亚兹莱与《莎乐美》在 L190—L194，两种期刊在 L196。",
  },
  {
    slug: "ch10-guilds-societies",
    id: "topic-ch10-guilds-societies",
    title: "行会、协会与地方实践：组织起来的手艺人",
    question:
      "从艺术工作者协会到手工艺行会与学校，这一批组织为什么大多活不长，却把「手工艺」变成了可以教、可以展、可以卖的东西？",
    members: [
      "art-workers-guild", "arts-and-crafts-exhibition-society", "home-arts-and-industries-association",
      "clarion-guild-of-handicraft", "julia-dawson", "william-lethaby", "charles-voysey",
      "perrycroft-house", "charles-rennie-mackintosh", "charles-ashbee",
      "guild-and-school-of-handicraft", "toynbee-hall", "baillie-scott",
      "ducal-palace-darmstadt", "chipping-campden",
    ],
    boundary:
      "本 Topic 收「组织形态」：四个协会／行会、三位把协会理想带进建筑的人（莱斯比、沃塞、麦金托什）、阿什比与他的手工艺行会与学校、汤恩比大厦、以及两条外销线索（达姆施塔特公爵府、奇平·坎普登的后续聚落）。它**不收**商业化的那一支（归 `topic-ch10-liberty-commerce`）。\n\n五条纪律：① 组织的性质要分清——艺术工作者协会与艺术与手工艺展览协会是「展示与倡议」型（L209—L211），手工艺行会与学校是「生产＋教学」型（L221），手工艺的号角是「女性从业者的联合」（L217，朱丽叶·道森为化名），三者不并作一类；② 源文对存续状况有明确判断——手工艺行会与学校「没有维持下去」（L240），照录，不写成成功案例；③ 达姆施塔特公爵府是两个动作：大公爵**委托**司各特重装（`direct` 的 `creation` 边），手工艺协会被邀请设计家具灯具（机构作主语，谓词缺口），委托人与机构两端分别处理，不合并；④ 沃塞的译名两形并存——L158「安尼斯雷」、L219「安尼斯莱」；⑤ 奇平·坎普登是「之后」的聚落，不是本组织的工作场所，卡片按 `place` 记 `geographical_context`，不写成行会驻地。",
    evidence:
      "十五张卡均为第 10 章单源 `source_backed`；四个组织在 L209—L217，莱斯比与沃塞、麦金托什在 L219，阿什比与汤恩比大厦在 L221，达姆施塔特在 L227，科茨沃尔德聚落在 L229、L240。",
  },
  {
    slug: "ch10-liberty-commerce",
    id: "topic-ch10-liberty-commerce",
    title: "利伯提与商业化：当「艺术趣味」变成商品目录",
    question:
      "一家亚洲货进口商怎样在二十年内变成「艺术运动」风格最大的零售商？外包工作室、系列命名与百货陈列各自起了什么作用？",
    members: [
      "liberty-and-co", "arthur-lasenby-liberty", "liberty-furniture-studio", "leonard-wyburd",
      "silver-studio", "arthur-silver", "liberty-cymbric-tudric", "archibald-knox",
      "jessie-marion-king", "eleanor-fortescue-brickdale", "george-walton", "arthur-gaskin",
      "georgie-gaskin", "heal-and-sons", "ambrose-heal", "w-a-s-benson", "kendon-and-company",
      "ernest-gimson", "sidney-barnsley", "ernest-barnsley", "richard-riemerschmid",
    ],
    boundary:
      "本 Topic 收「商业渠道」：利伯提本人与公司、它的家具与装饰工作室、外包的西沃工作室、Cymric/Tudric 两个金属器系列与诺克斯、四位女性设计者、以及三家做批发或零售的商行（希尔及其后代、本森的工坊、肯顿公司）与德累斯顿的雷曼施密特。它**不收**莫里斯商行（归 `topic-ch10-morris-firm`），也**不收**协会与行会（归 `topic-ch10-guilds-societies`）。\n\n六条纪律：① **公司名照源文**——正文只写「利伯提」，英文全名未在正文出现（只在标题层），卡片 `official_name` 因此注明「源文未给英文全名」，不自行补 `Liberty & Co.`；② 同一段里公司又叫「黎波提」（L276），是音译异写，两形并存；③ Cymric/Tudric 的归属分三层：系列归公司（机构作主语，谓词缺口）、设计动力归诺克斯（`creation`，`inferred_attributive`——源文只说他是「背后动力」）、宣传语归公司目录，三者不混；④ 沃塞之外的「四位女性设计者」只以姓名与专业出现，源文未给各自作品，故不为她们建任何边；⑤ 希尔那本小册子的引语（「机器，恰好更快……」）照录，但它代表的是**商业化一方的辩护**，与拉斯金一系相反，不得调和；⑥ 肯顿公司同章两种拼写（L240 `Kendon and Company`、L369 `Kenton and Company`），并列保留。",
    evidence:
      "二十一张卡均为第 10 章单源 `source_backed`；利伯提创业在 L264，工作室与韦伯德在 L266，西沃工作室在 L272，Cymric/Tudric 与诺克斯在 L274—L276，四位设计者在 L278，希尔与本森在 L254—L256，肯顿与科茨沃尔德工匠在 L240，雷曼施密特在 L126。",
  },
  {
    slug: "ch10-private-press",
    id: "topic-ch10-private-press",
    title: "私人印刷运动：凯尔姆斯哥特的继承者们",
    question:
      "当印刷已经工业化，「用手工印几十本书」为什么还有人做？丹弗、艾什德尼、维尔、厄哈格尼四家各自继承了什么、放弃了什么？",
    members: [
      "cobden-sanderson", "doves-press", "ashendene-press", "hornsby", "subiaco-type",
      "doves-bible", "essex-house-press", "vale-press", "charles-ricketts", "eragny-press",
      "lucien-pissarro", "golden-type", "troy-type", "chaucer-type",
      "works-of-geoffrey-chaucer", "the-story-of-the-glittering-plain",
    ],
    boundary:
      "本 Topic 收「为书而印」的一支：丹弗印刷厂与科布登-桑德森、艾什德尼与霍恩斯比、维尔与里格特、厄哈格尼与毕沙罗、艾塞克斯府印刷厂，以及三套字体与两本作为样板的书。它**不收**凯尔姆斯哥特印刷厂与莫里斯（第 4 章已建卡），也**不收**设计教育（归 `topic-ch10-diffusion`）。\n\n七条纪律：① 译名三种并存——科布登-桑德森（L33）、库布顿·桑德森（L351）、库伯登-桑德森（L355），同一人、不改字；② 霍恩斯比在 L328 首次出现后段内简称「霍恩斯」，两形并存；③ 丹弗圣经的出版年源文给「1903至1905」，卷数「五卷本」，照录不换算；④ 《闪亮平原的故事》与《乔叟作品集》是凯尔姆斯哥特的书，出现在本 Topic 只作为「被继承的样板」，卡片本身归入本 Topic 而非莫里斯商行，理由是源文把它们放在私人印刷运动的叙述里比较；⑤ 三套字体（金色、特洛伊、乔叟）与苏比亚科体是不同厂的产物，不得混为一谈——苏比亚科体属艾什德尼；⑥ 书影 L330—L364 两页（《闪亮平原》章首、《丹弗圣经》创世记开篇）**只作版式证据**，其英文排字不作事实来源，且这两页正插在被切断的正文句子之间（L328→L365），引用必须避开；⑦ 厄哈格尼的毕沙罗是画家卡米耶·毕沙罗之子，源文只给姓名与印刷厂，父子关系不建边。",
    evidence:
      "十六张卡均为第 10 章单源 `source_backed`；丹弗与艾什德尼在 L328，苏比亚科体在 L342，丹弗圣经在 L353，艾塞克斯府在 L357，维尔与厄哈格尼在 L365，三套字体在 L314—L316，《乔叟作品集》在 L316、《闪亮平原》在 L320，书影在 L330—L364。",
  },
  {
    slug: "ch10-diffusion",
    id: "topic-ch10-diffusion",
    title: "出口：设计学校、期刊与欧陆的回声",
    question:
      "英国的这套东西是靠什么传到国外的——书、杂志、展览，还是学生？为什么最先接住它的是德语区？",
    members: [
      "central-school-of-arts-and-crafts", "edward-johnston", "eric-gill", "anna-simons",
      "royal-college-of-art", "line-and-form", "the-studio-magazine", "charles-holme",
      "gleeson-white", "brussels-exhibition-1891", "association-pour-l-art",
      "turin-exhibition-1902", "hermann-muthesius", "deutscher-werkbund",
    ],
    boundary:
      "本 Topic 收「往外传」：中央工艺美术学校的教学改革、三位书法与字体学生、皇家艺术学院、克兰那本课程详录、作为渠道的《工作室》与它的两位创办者、布鲁塞尔与都灵两场展览及其激发的组织、以及穆特修斯与德意志制造联盟。它**不收**英国国内的行会与协会（归 `topic-ch10-guilds-societies`）。\n\n五条纪律：① 传播渠道源文列了三条（著作译本、《工作室》杂志、留学生），本 Topic 只按这三条组织，不添加第四条；② 艺术协会（`association-pour-l-art`）的全部内容就是一句「1891 年布鲁塞尔展激发成立」——其 `historical_context` 字段属第 10 章新增的类型限定扩展（`institution` 取 `historical_context`），因为注册字段里没有一个能装「成立契机」；③ 德意志制造联盟成立年 1907、穆特修斯的身份，均以源文为准，不补其他年份与头衔；④ 安娜·西蒙斯「将私人印刷运动改革派的理想带到了德国」（L371）是本 Topic 与私人印刷运动的唯一接口，只记这一句，不扩写她在德国的活动；⑤ 两场展览（1891 布鲁塞尔、1902 都灵）记 `event` 与 `evidence_event` 角色，不写成「第一届/第二届」这类源文没有的序数。",
    evidence:
      "十四张卡均为第 10 章单源 `source_backed`；中央工艺美术学校与三位学生在 L355、L371，皇家艺术学院与《线与形》在 L373，《工作室》在 L381，两场展览与艺术协会在 L383，穆特修斯与制造联盟在 L385。",
  },
  {
    slug: "ch10-source-apparatus",
    id: "topic-chapter-10-sources",
    title: "本章的史料装置：文献综述与书目",
    question: "这一章的说法建立在哪些著作上？哪些是综述性判断，哪些只是书目条目？",
    members: [
      "arts-and-crafts-movement-naylor", "arts-and-crafts-in-britain-and-america",
      "utopian-craftsmen", "women-artists-arts-and-crafts", "redesigning-the-world",
      "arts-and-crafts-movement-cumming-kaplan", "arts-and-crafts-movement-in-europe-and-america",
      "the-aesthetic-movement-aslin", "liberty-style-levy", "the-desire-of-my-eyes",
      "william-morris-a-biography", "walter-crane-spencer", "the-simple-life-ashbee",
      "c-r-ashbee-crawford", "the-private-presses", "william-morris-and-the-art-of-the-book",
    ],
    boundary:
      "本 Topic 只收 L399—L403 与书目段（L409—L607）里的 16 部现代著作，作元层证据装置。\n\n四条纪律：① 现代学者**不立人物卡**（内勒、安斯康、格里、兰伯恩、卡伦、斯坦斯基、卡明斯、卡普兰、阿斯琳、利维、坎普、林德斯、瓦特金森、斯宾塞、麦卡西、克罗弗德、提尔布鲁克、富兰克林与特纳、尼德汉姆、邓拉普、德雷福斯等），作者信息写进 `chicago_citation` 与 `bibliographic_boundary`，内容层不设 `author` 字段（CC-01 裁决 B）；② 佩夫斯纳那本书在正文与书目里书名不同（L399 `Pioneers of the Modern Movement…`／L549 `Pioneers of Modern Design…`），两处并列，不合并；③ 书目条目多为一行一条、亦有跨两行的（L500/L501 的林赛条目），引文只取单行；④ 本 Topic 挂元层 `theme-source-apparatus`，不进本章的历史 Theme。",
    evidence: "十六张卡均为第 10 章单源 `bibliographic_fact`；综述段在 L399—L403，书目段在 L409—L607，学位论文在 L624。",
  },
];

const THEMES = [
  {
    slug: "ch10-craft-ideals",
    id: "theme-ch10-craft-ideals",
    title: "手工艺理想：从批评到作坊",
    statement:
      "本章前半段是一条自上而下的路线：卡莱尔先把「机械时代」命名为一种精神损失，拉斯金把它转成对材料与劳动的要求，拉斐尔前派提供了中世纪的视觉资源，莫里斯再把它做成一家商行的产品。到了 1880 年代，同一条路线分裂成两种组织实验——马克穆多式的行会，与莫里斯自己的社会主义。分裂的原因不在趣味，而在「谁来买」这个问题始终没有解决：商行的东西卖得太贵，行会的东西活得太短。",
    topics: [
      ["topic-ch10-craft-critique", "源头：批评、著作与授课现场。"],
      ["topic-ch10-morris-firm", "落地：一家商行的产品谱系与价格困境。"],
      ["topic-ch10-century-guild", "分岔：第二代人办的行会与公会。"],
    ],
    boundary:
      "本 Theme 收「主张如何变成生产」这一组，**不收**不背道德负担的艺术运动（归「趣味与商品」），**不收**私人印刷（归「集体实践」）。\n\n两条必须写明的判断：① 这条路线**没有一次是制造商自己发起的**，且源文对商行的经济结果是直说的——挂毯「价格对于那些最低收入者来说难以接受」（L96）；② 莫里斯晚年的政治转向（《乌有乡消息》《公共福利》、社会主义联盟铁匠支部）与他的手工艺主张是同一条线的延长，不是两件事，故同置于本 Theme 而不另立政治专题。",
    evidence: "三个 Topic 共四十六张卡，均为第 10 章单源 `source_backed`；叙述集中在 L9—L132 与 L304。",
  },
  {
    slug: "ch10-taste-and-commerce",
    id: "theme-ch10-taste-and-commerce",
    title: "趣味与商品：艺术运动、插图与百货",
    statement:
      "与「手工艺理想」并行的是另一条线：它不问劳动是否被异化，只问一件东西好不好看、买不买得起。日本工艺在这条线上是资源而不是道德命题；彩印让它进入儿童书，百货公司让它进入中产阶级客厅，1890 年代的期刊让它进入年轻人的书架。三个环节共用一套供给：新的复制技术、新的零售渠道、新的图像作者。",
    topics: [
      ["topic-ch10-art-movement-japan", "趣味的一端：艺术运动、唯美主义与孔雀屋。"],
      ["topic-ch10-illustration-books", "复制的一端：彩印、玩具书与 1890 年代插图。"],
      ["topic-ch10-liberty-commerce", "销售的一端：利伯提、外包工作室与系列商品。"],
    ],
    boundary:
      "本 Theme 收「趣味如何被生产与销售」，**不收**行会与协会（归「集体实践」），**不收**设计教育（归「出口」）。\n\n三条判断：① 这条线与上一条线的**分歧点是道德**，源文写得很直白：艺术运动的设计师「并没有接受拉斯金和莫里斯的道德价值和社会理想」（L162），不得把两条线写成同一条路的前后段；② 孔雀屋是这条线上最贵的样本，也是唯一有明确委托人的室内，故放在趣味一端而非商业一端；③ 希尔那本小册子为机器辩护（L254），是本章唯一一处正面替机器说话的材料，放在商业一端，不调和。",
    evidence: "三个 Topic 共四十九张卡，均为第 10 章单源 `source_backed`；叙述集中在 L156—L196 与 L254—L284。",
  },
  {
    slug: "ch10-collective-practice",
    id: "theme-ch10-collective-practice",
    title: "集体实践：行会、协会与印刷厂",
    statement:
      "第三种做法既不是商行也不是百货，而是「一群人凑在一起做一件事」：协会负责展出与倡议，行会负责生产与教学，印刷厂负责把一本书做到极致。它们的共同点是规模小、寿命短、影响大——源文一边记录它们「没有维持下去」，一边记录它们的产品如何成为后来者的样板。",
    topics: [
      ["topic-ch10-guilds-societies", "组织：协会、行会与地方聚落。"],
      ["topic-ch10-private-press", "印刷：四家私人印刷厂与三套字体。"],
    ],
    boundary:
      "本 Theme 收「小规模集体」这一组，**不收**商业公司（归「趣味与商品」），**不收**教育机构（归「出口」）。\n\n三条纪律：① 存续状况照录，不为「影响大」而隐去「活不长」；② 私人印刷厂的产品在技术上属第 8 章的印刷史，但本章的叙述目的是「手工艺理想的极限样本」，故归本 Theme 而不回溯第 8 章；③ 本章两页书影（L330—L364）属本 Theme 的证据装置，只作版式证据。",
    evidence: "两个 Topic 共三十一张卡，均为第 10 章单源 `source_backed`；叙述集中在 L209—L240 与 L314—L365。",
  },
  {
    slug: "ch10-export-and-schools",
    id: "theme-ch10-export-and-schools",
    title: "出口：学校、期刊与欧陆的回声",
    statement:
      "本章最后一节把视线移出英国：著作被翻译、杂志被订阅、学生被派出去、展览被巡回。接住这套东西最快的是德语区——穆特修斯与德意志制造联盟把「手工艺」改写成了「工业质量」，这个改写正是本章与第 8 章、第 11 章之间的接缝。",
    topics: [["topic-ch10-diffusion", "渠道：教学改革、期刊、展览与德语区的改写。"]],
    boundary:
      "本 Theme 只有一个 Topic，因为源文对「英国之外」只给了一节（L379—L393），材料密度不足以再分。\n\n两条判断：① 「出口」的三条渠道（译本、杂志、留学生）是源文自列的，不添加；② 德意志制造联盟的出现不是本章的终点而是接口，本章只记其成立与穆特修斯的角色，其主张留给第 11 章。",
    evidence: "一个 Topic 共十四张卡，均为第 10 章单源 `source_backed`；叙述集中在 L355—L393。",
  },
];

const assigned = new Set();
for (const topic of TOPICS) {
  for (const slug of topic.members) {
    if (assigned.has(slug)) throw new Error(`卡片被两个 Topic 同时收录：${slug}`);
    if (!TYPE_OF.has(slug)) throw new Error(`Topic ${topic.id} 引用了不存在的第 10 章卡片：${slug}`);
    assigned.add(slug);
  }
}
const unassigned = CH10_SLUGS.map((c) => c.slug).filter((s) => !assigned.has(s));
if (unassigned.length) throw new Error(`${unassigned.length} 张第 10 章卡未进任何 Topic：${unassigned.join(", ")}`);

const topicIds = new Set(TOPICS.map((t) => t.id));
for (const theme of THEMES) {
  for (const [id] of theme.topics) if (!topicIds.has(id)) throw new Error(`Theme ${theme.id} 引用了不存在的 Topic：${id}`);
}
const themed = new Set(THEMES.flatMap((t) => t.topics.map(([id]) => id)));
// 史料层 Topic 不进本章的历史 Theme，而挂到既有的 theme-source-apparatus（元层）。
const EXTERNAL_MEMBERSHIP = { "topic-chapter-10-sources": "theme-source-apparatus" };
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
