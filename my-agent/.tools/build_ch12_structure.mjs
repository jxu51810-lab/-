// 第 12 章结构层（Topic + Theme）生成器。
// 只写第 12 章新增的 22 个 Topic 与 4 个 Theme；Dimension / Domain / 元层 Theme 的成员另行更新。
// 设计纪律（前 10 章沿用，本章另加三条）：
//   1) Topic 按「地区 + 分析问题」切，不照抄小节标题——源文 41 个 `##` 里有 15 个是
//      「平面艺术」「巴黎」「南锡」「著作」「综合」这类版式/书目层标题，不是研究问题。
//   2) 每张第 12 章卡片必须恰好进一个 Topic（本章 478 张全部单归属），漏一张或重一张即抛错。
//   3) 史料层 Topic 不进历史 Theme，而挂到既有的元层 theme-source-apparatus。
//   4) 角色默认由类型派生（ROLE_BY_TYPE），本章无一处需要覆盖。
//   5) 本章是「国际全景」章，15 个国家/地区各自成段；按地区切不是把小节搬进结构层，
//      而是因为源文对每一地区给的是同一组问题（名称、组织、渠道、形式），可并列核验。
import { writeFileSync, readFileSync, readdirSync } from "node:fs";

const DATE = "2026-12-06";
const CH12_SLUGS = (() => {
  const out = [];
  for (const file of readdirSync("knowledge/batch/specs-ch12").filter((f) => f.endsWith(".json")).sort()) {
    for (const card of JSON.parse(readFileSync(`knowledge/batch/specs-ch12/${file}`, "utf8")).cards) {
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
const TYPE_OF = new Map(CH12_SLUGS.map((c) => [c.slug, c.type]));
const KU_OF = new Map(CH12_SLUGS.map((c) => [c.slug, `${TYPE_DIR[c.type]}/${c.slug}`]));
const SUMMARY_OF = new Map(CH12_SLUGS.map((c) => [c.slug, c.summary]));
const TITLE_OF = new Map(
  CH12_SLUGS.map((c) => {
    const text = readFileSync(`knowledge/units/${KU_OF.get(c.slug)}.md`, "utf8");
    return [c.slug, (text.match(/^title:[ ]*"(.+)"$/m)?.[1] ?? c.slug).replaceAll('"', "”")];
  }),
);

const ROLE_BY_TYPE = {
  person: "key_person", institution: "key_institution", place: "geographical_context",
  work: "key_work", publication: "representative_work", term: "term_anchor",
  procedure: "procedure", event: "evidence_event", culture: "key_culture", polity: "historical_context",
};
// 本章没有需要覆盖角色的卡；role 词表沿用前 10 章已用的 13 个词，不新造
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
    slug: "ch12-defining-nouveau",
    id: "topic-ch12-defining-nouveau",
    title: "「新艺术」如何被命名：一个没有统一风格的运动",
    question: "一个 19 世纪晚期「遍及欧洲」却「从来没有形成一种统一的风格」的运动，为什么最终以巴黎一家门店的名字被叫开？「现代性」这个词在引言里是谁给的？",
    members: ["art-nouveau", "octave-maus", "symbolism", "odilon-redon", "charles-baudelaire", "the-painter-of-modern-life", "stendhal", "cultural-modernity", "whiplash-line"],
    boundary:
      "本 Topic 只收引言段（L7—L25）给出的**命名与判断**：运动名称、象征主义与波德莱尔的现代性表述、鞭索线这一形式标签，以及莫斯、雷东两位把象征主义带进造型的人。它**不收**任何地区的具体实践（归后续 20 个 Topic）。\n\n三条判断：① 名称的得来与传播在源文里是两个时间——1895 年因宾的巴黎门店得名并广泛传播，1884 年已见于比利时，卡片按两说并存写，不合并成「起源于 1895 年」；② 「从未形成统一风格」是源文自述，本库因此不把 `art-nouveau` 当作一个可套用的风格标签去给各地区作品归类；③ 波德莱尔、司汤达、尼采这类被引言引作思想背景的人物，卡片只按源文所述记其语义，不替他们补设计史身份，也不为他们建指向作品的 `creation` 边。",
    evidence: "九张卡均为第 12 章单源 `source_backed`；命名与现代性在 L7—L21，象征主义与鞭索线在 L11—L25。",
  },
  {
    slug: "ch12-belgium-line",
    id: "topic-ch12-belgium-line",
    title: "比利时：从塔塞尔旅馆的曲线到艺术家社团与殖民展览",
    question: "为什么「新艺术」最早的可核验实物出现在布鲁塞尔？霍塔的曲线、二十人团的展览机制、凡·德·维尔德的「线是力」，以及 1897 年刚果展览，是同一件事还是四条线？",
    members: [
      "victor-horta", "hotel-tassel", "emile-tassel", "jk-huysmans", "a-rebours", "eugene-viollet-le-duc",
      "entretiens-sur-larchitecture", "larte-moderne", "les-vingt", "la-libre-esthetique", "gustave-serrurier-bovy",
      "chambre-dartisan", "loeuvre-artistique", "leopold-ii", "congo-free-state", "congo-exhibition-1897", "belgium",
      "henry-van-de-velde", "bloemenwerf", "maria-van-de-velde", "le-deblaiement-dart", "line-is-a-force",
      "johan-tom-prikker", "max-elskamp", "dominical", "van-nu-en-straks", "tropon-poster", "georges-lemmen",
      "gisbert-combaz", "teo-van-rysselberghe", "leontine-joris", "le-rire", "adolph-crespin", "henri-meunier",
      "victor-minot", "armand-rassenfosse", "privat-livemont", "rajah-poster",
    ],
    boundary:
      "本 Topic 收比利时整段（含 `## 平面艺术` L88）：建筑与室内、艺术家社团（二十人团／自由美学）、理论与期刊、海报与字体、以及刚果展览这一殖民语境。它**不收**宾的巴黎门店（归 `topic-ch12-france-shop`）——虽然凡·德·维尔德后来与宾有交集，源文把两人分在两节。\n\n四条判断：① 霍塔的塔塞尔旅馆与塞吕里耶-博维的「工匠之室」分属建筑与室内两条线，不合并成「比利时家具」；② `line-is-a-force` 是凡·德·维尔德的理论命题卡，不是作品卡，卡片按 `term` 记 `term_anchor`；③ 二十人团与自由美学是前后相续的两个社团，源文两名并用，本库分建两卡、不合并；④ 利奥波德二世、刚果自由邦与 1897 年展览作为**展览的经济与政治语境**收入本 Topic，卡片按 `polity` / `event` 记，不写成新艺术的风格来源，也不替源文作因果裁决。",
    evidence: "三十八张卡均为第 12 章单源 `source_backed`；建筑与社团在 L27—L86，平面艺术与海报在 L88—L126。",
  },
  {
    slug: "ch12-france-shop",
    id: "topic-ch12-france-shop",
    title: "法国的门店与公共曲线：宾、现代之家与吉马尔的地铁入口",
    question: "一家 Japanisme 画廊、一家「现代之家」商店和一段地铁入口，谁把新艺术从私人宅邸推到了街上？这三者是同一套商业机制，还是三种不同的赞助？",
    members: [
      "siegfried-bing", "lart-nouveau-shop", "le-japon-artistique", "la-culture-artistique-en-amerique",
      "louis-comfort-tiffany", "julius-meier-graefe", "edouard-colonna", "georges-de-feure", "eugene-gaillard",
      "la-maison-moderne", "les-six", "alexandre-charpentier", "charles-plumet", "tony-selmersheim",
      "hector-guimard", "castel-beranger", "paris-metro-entrances", "metropolitaines-type", "berthier-and-durey",
    ],
    boundary:
      "本 Topic 收法国「巴黎」段（L127—L200）：宾的新艺术之家与它的期刊／美国考察、梅耶-格雷费与现代之家、六人组，以及吉马尔从贝朗热城堡到地铁入口的公共曲线。它**不收**南锡学派与法国海报／字体（归 `topic-ch12-france-nancy-graphics`）。\n\n四条判断：① 宾与梅耶-格雷费是两家不同的商店，源文分述，不合并成「巴黎新艺术商店」；② 蒂芙尼在本章出现两次——此处作为宾代理的美国艺术家（`louis-comfort-tiffany` 人物卡），美国段另建 `tiffany-studio` / `favrile-glass` / `dragonfly-lamp` 等器物与工坊卡，**人物卡全库只建一次**，不重复；③ 地铁入口的字体 `metropolitaines-type` 是吉马尔为入口配套的字母样式，按 `term` 记，不当作独立出版物；④ 贝朗热城堡与地铁入口是同一设计者的两类委托，卡片分建，不互为别名。",
    evidence: "十九张卡均为第 12 章单源 `source_backed`；宾与门店在 L133—L147，现代之家与六人组在 L160—L166，吉马尔在 L195—L229。",
  },
  {
    slug: "ch12-france-nancy-graphics",
    id: "topic-ch12-france-nancy-graphics",
    title: "南锡学派与法国的图像供给：玻璃、家具、海报与字体",
    question: "当巴黎在做门店时，南锡在做产业；法国这一段的字体、海报、图样书与戏剧印刷，是靠哪一套机构与出版方连起来的？",
    members: [
      "ecole-de-nancy", "emile-galle", "verre-double", "louis-majorelle", "jacques-guber", "eugene-vallin",
      "victor-prouve", "emmanuel-orazi", "eugene-grasset", "histoire-de-quatre-fils-aymon", "peignot-et-cie",
      "georges-peignot", "grasset-type", "la-plante-et-ses-applications-ornamentales", "ornaments-typographiques",
      "normal-school-for-design-instruction", "larousse", "sarah-bernhardt", "la-dame-aux-camelias",
      "ferdinand-champenois", "job-poster", "combinaisons-ornamentales", "documents-decoratifs",
      "georges-auriol", "auriol-type", "le-premier-livre-des-cachets",
    ],
    boundary:
      "本 Topic 收法国「南锡」与第二个「平面艺术」段（L202—L260）：南锡学派与玻璃／家具工艺、格拉塞的图样书与教学、佩尼奥铸造厂与三套字体、以及海报与装饰图样集。它**不收**巴黎门店（归 `topic-ch12-france-shop`）。\n\n四条判断：① 加莱的「双层玻璃」是 `procedure` 卡（`verre-double`），不是作品卡，不并入 `emile-galle` 人物卡；② 格拉塞体、奥里奥尔体与「装饰排版」按 `term` / `publication` 分建，源文把字体、铸造厂与图样书分在三处叙述，结构层不替它拼成一条「字体史」；③ 萨拉·伯恩哈特与《茶花女》属戏剧印刷的委托语境，卡片按 `person` / `publication` 记，不为演出建 `creation` 边；④ 佩尼奥父子（`peignot-et-cie` 与 `georges-peignot`）是机构与人两卡，不互相折叠。",
    evidence: "二十六张卡均为第 12 章单源 `source_backed`；南锡学派在 L202—L213，平面艺术与字体在 L215—L260。",
  },
  {
    slug: "ch12-netherlands-total-art",
    id: "topic-ch12-netherlands-total-art",
    title: "尼德兰：整体艺术、殖民资源与阿姆斯特丹交易所",
    question: "「新艺术」在荷兰为什么叫 Nieuwe Kunst，又为什么和爪哇蜡染、皮影、1883 年殖民博览会写在一起？贝尔拉赫的交易所与「整体艺术」是同一套主张吗？",
    members: [
      "queen-wilhelmina", "dutch-east-indies", "nieuwe-kunst", "batik", "java", "wayang",
      "amsterdam-colonial-exhibition-1883", "pjh-cuypers", "rijksmuseum", "hendrik-petrus-berlage",
      "amsterdam-beurs", "gesamtkunstwerk", "lambertus-zijl", "jan-toorop", "roland-holst",
      "anton-derkinderen", "binnenhuis", "kp-c-de-bazel", "jl-m-lauweriks", "jm-de-groot",
      "architectura-et-amicitia", "van-wisselingh-and-co", "gerrit-willem-dijsselhof", "lion-cachet",
      "teodoor-nieuwenhuis", "rijksschool-voor-kunstnijverheid", "the-claims-of-decorative-art", "vank",
    ],
    boundary:
      "本 Topic 收尼德兰前半（L262—L270）：名称、殖民资源、两座建筑、整体艺术命题、以及「室内」商店、协会、学校与工匠组织。它**不收**书籍与版画（归 `topic-ch12-netherlands-book`）。\n\n四条判断：① 荷属东印度、爪哇、蜡染、皮影与 1883 年博览会 Card 是**材料与图像来源的语境**，不写成「印尼影响荷兰风格」的单向因果，源文只并置；② `gesamtkunstwerk`（整体艺术）是 `term` 卡，作为命题而非作品，不挂在交易所下；③ 国立博物馆与交易所同属库伊珀斯／贝尔拉赫的建筑线，但委托与年代源文分述，两卡并列不合并；④ `vank` 与 `architectura-et-amicitia` 是两种组织（行业协会／建筑社团），不归成一类。",
    evidence: "二十八张卡均为第 12 章单源 `source_backed`；名称与殖民资源在 L262—L266，交易所与整体艺术在 L266—L270。",
  },
  {
    slug: "ch12-netherlands-book",
    id: "topic-ch12-netherlands-book",
    title: "尼德兰的书籍设计：从沙拉油海报到《沉默的力量》",
    question: "荷兰这一段把商业海报、小说装帧与三位英美印刷家放在同一节里，它们共同解决的是「书怎么被做成一件物品」吗？",
    members: [
      "delftsche-slaolie", "delftsche-slaolie-poster", "the-tree-brides", "klaas-groesbeek",
      "scheltema-en-holkema", "chris-lebeau", "louis-couperus", "de-stille-kracht", "psyche-couperus",
      "een-boek-van-verbeelding", "hooge-troeven", "sjoerd-de-roos", "kunst-en-maatschappij",
      "bruce-rogers", "db-updike", "emory-walker",
    ],
    boundary:
      "本 Topic 只收 `## 书籍设计`（L272—L280）这一节：代尔夫特沙拉油海报、《三新娘》、库佩鲁斯的小说与两种装帧、德·鲁斯的字体与论著，以及罗杰斯／厄普代克／沃克三位被拿来比较的英美印刷家。它**不收**交易所与整体艺术（归上一 Topic）。\n\n三条判断：① 沙拉油海报是商业广告，与书籍装帧并列收入，是因为源文在同一节里把它当作荷兰平面设计的起点，不据此声称海报属于书籍；② 《沉默的力量》与《普赛克》是同一作者的不同作品，分建两卡；③ 三位英美印刷家在本节是比较对象，源文未给各自在荷兰的活动，故不建任何跨地区关系边。",
    evidence: "十六张卡均为第 12 章单源 `source_backed`；全部落在 L272—L280。",
  },
  {
    slug: "ch12-glasgow-school",
    id: "topic-ch12-glasgow-school",
    title: "格拉斯哥学派：一所学校、四人组与女性设计师",
    question: "格拉斯哥为什么能以一个「学派」而不是几个名家被写进国际全景？学校、四人组、女性设计师与两次海外展览，哪一个是组织核心？",
    members: [
      "glasgow", "glasgow-school-of-art", "francis-newbery", "glasgow-style", "margaret-macdonald",
      "frances-macdonald", "macdonald-sisters-studio", "jessie-newbery", "begg-sisters",
      "glasgow-women-designers", "glasgow-four", "herbert-macnair", "vienna-secession-8th-exhibition-1900",
      "dresden-workshops-1904", "glasgow-school-of-art-building",
    ],
    boundary:
      "本 Topic 收苏格兰前半（L282—L296）：格拉斯哥、艺术学校与纽伯里、格拉斯哥样式、麦克唐纳姐妹与四人组、以及被源文单列的女性设计师群体与两场海外展览。它**不收**网格、凯尔特、茶室与「艺术爱好者之家」（归 `topic-ch12-glasgow-form`）。\n\n三条判断：① `glasgow-four`（四人组）与 `macdonald-sisters-studio`（姐妹工作室）是两种组织口径，分建不合并；② `glasgow-women-designers` 是源文单列的群体，不拆成逐人卡之外的第五人，也不把它写成学校的下属机构；③ 1900 年维也纳分离派展与 1904 年德累斯顿工坊展是**传播事件**，按 `event` 记 `evidence_event`，不写成格拉斯哥风格的分期标志。",
    evidence: "十五张卡均为第 12 章单源 `source_backed`；学校与人物在 L284—L296，两场展览在 L296—L298。",
  },
  {
    slug: "ch12-glasgow-form",
    id: "topic-ch12-glasgow-form",
    title: "格拉斯哥的形式：网格、凯尔特、日本与茶室",
    question: "麦金托什那套直角网格，为什么在源文里同时和凯尔特神话、日本艺术、达姆施塔特的「艺术爱好者之家」以及克兰斯顿茶室写在一起？",
    members: [
      "mackintosh-grid", "celtic-mythology", "japanese-art", "haus-eines-kunstfreundes", "darmstadt",
      "zeitschrift-fur-innendekoration", "alexander-koch", "hill-house", "walter-blackie", "talwyn-morris",
      "ladder-back-chair", "glasgow-school-of-art-1896-poster", "catherine-cranston", "cranston-tea-rooms",
      "willow-tea-rooms",
    ],
    boundary:
      "本 Topic 收苏格兰后半（L298—L324）：形式命题与图像来源、竞赛与出版物、希尔住宅、梯背椅、1896 年海报，以及三组茶室。它**不收**学校与四人组（归上一 Topic）。\n\n四条判断：① `mackintosh-grid` / `celtic-mythology` / `japanese-art` 是三张 `term` / `culture` 命题卡，源文把它们并列为形式来源，本库不排先后、不写「日本导致网格」；② 「艺术爱好者之家」与达姆施塔特出现在苏格兰段，是**竞赛与出版的语境**，不是德国艺术家村的作品，故不与 `topic-ch12-germany-workshop` 的 `darmstadt-palace` 合并；③ 克兰斯顿与三组茶室是同一委托链条，卡片按 person / work 分建，不把 `cranston-tea-rooms` 与 `willow-tea-rooms` 互为别名；④ 1896 年海报与梯背椅分属平面与家具，不并作「麦金托什作品」一条。",
    evidence: "十五张卡均为第 12 章单源 `source_backed`；形式来源与竞赛在 L298—L310，住宅与茶室在 L312—L324。",
  },
  {
    slug: "ch12-germany-print",
    id: "topic-ch12-germany-print",
    title: "德国青年风格：《青年》《潘》与字体铸造厂",
    question: "德国这一段为什么先讲工业化与尼采，再讲两本杂志、三家铸造厂和五六套字体？「青年风格」是一个风格名，还是一套出版—铸造的供给链？",
    members: [
      "germany-industrial-rise", "enlightenment-rationalism", "friedrich-nietzsche", "jugendstil",
      "jugend-magazine", "george-hirth", "hans-christensen", "bruno-paul", "ludwig-von-zumbusch",
      "peter-behrens", "otto-eckmann", "bernhard-pankok", "pan-magazine", "rudhardsche-foundry",
      "karl-klingspor", "klingspor-foundry", "eckmann-type", "akzidenz-grotesk", "berthold-foundry",
      "futura", "kabel-type", "eckmann-schriftprobe",
    ],
    boundary:
      "本 Topic 收德国前半（L326—L362）：工业化与思想背景、青年风格这一名称、《青年》与《潘》两本期刊及其编者／设计者、以及鲁德哈德、克林斯波、贝特霍尔德三家铸造厂与埃克曼体／阿克齐登茨／未来体／卡贝尔体等字体。它**不收**书籍艺术与讽刺杂志（归 `topic-ch12-germany-book`），也**不收**工坊与艺术家村（归 `topic-ch12-germany-workshop`）。\n\n四条判断：① `jugendstil` 是 `term` 卡，与第 10 章的 `arts-and-crafts-movement` 不是同一运动，不互指；② 字体一律按 `term` 记 `term_anchor`，`eckmann-schriftprobe` 是字体范例出版物，按 `publication` 记，两者不合并；③ 三家铸造厂按 `institution` 分建，源文未给合并或承继关系，不替它连成一条厂史；④ 两处书影一级标题（L348、L358）是德文排字版面，已按源文异常照录，只作版式证据，不作事实来源，也不当小节标题。",
    evidence: "二十二张卡均为第 12 章单源 `source_backed`；背景与《青年》在 L326—L346，字体与铸造厂在 L350—L362。",
  },
  {
    slug: "ch12-germany-book",
    id: "topic-ch12-germany-book",
    title: "德国的书籍与讽刺：《岛屿》《查拉图斯特拉》与《朴实画报》",
    question: "同一批人为什么既做精装书又做讽刺周刊？「岛屿」出版社、贝伦斯字体与《朴实画报》的漫画作者，是同一场改革的两面吗？",
    members: [
      "bocklin-type", "otto-weiser", "arnold-bocklin", "stuttgart", "behrens-schrift", "die-insel",
      "insel-verlag", "e-r-weiss", "felix-vallotton", "maurice-denis", "laurence-housman",
      "also-sprach-zarathustra", "ecce-homo", "stefan-george", "stefan-george-schrift", "otto-von-holten",
      "simplicissimus", "thomas-theodore-heine", "albert-langen", "olaf-gulbransson", "josef-sattler",
      "emil-preetorius",
    ],
    boundary:
      "本 Topic 收 `## 出版物设计和印刷`（L364—L411）：伯克林体与贝伦斯体、岛屿出版社与《岛屿》、尼采两书的装帧、斯特凡·乔治与其专用字体、以及《朴实画报》与它的出版者／漫画作者。它**不收**《青年》《潘》与铸造厂（归上一 Topic）。\n\n四条判断：① 「斯特凡－乔治－思瑞福特」体在源文里带中文弯引号，卡片按源文逐字照录，不改成通行拼写；② 《查拉图斯特拉如是说》与《瞧，这个人》是两本书，分建两卡，且尼采本人是第 12 章引言已出现的思想背景人物，不在此重复建卡；③ 岛屿出版社（`insel-verlag`）与《岛屿》（`die-insel`）是机构与期刊两卡，不互相折叠；④ 《朴实画报》一批漫画作者按 `person` 记，源文未给各自作品目录，不建 `creation` 边。",
    evidence: "二十二张卡均为第 12 章单源 `source_backed`；字体与岛屿在 L364—L390，讽刺杂志在 L392—L411。",
  },
  {
    slug: "ch12-germany-workshop",
    id: "topic-ch12-germany-workshop",
    title: "德国装饰艺术：联合工坊、机器家具与达姆施塔特艺术家村",
    question: "从慕尼黑到德累斯顿再到达姆施塔特，德国这一段把「工坊」做成了几种不同的东西？「机器家具」与艺术家村的手工理想是矛盾还是分工？",
    members: [
      "dresden", "dresden-international-exhibition-1897", "dekorative-kunst", "munich", "herman-obr",
      "august-endell", "atelier-elvira", "vereinigte-werkstatten", "glaspalast", "margarethe-von-brauchitsch",
      "maschinenmobel", "dresdner-werkstatten", "wilhelm-von-debschitz", "deb-schitz-school", "sophia-tauber",
      "hans-arp", "paul-renner", "deutsche-kunst-und-dekoration", "mackay-hugh-baillie-scott", "ernst-ludwig",
      "darmstadt-palace", "matildenhohe", "kunstler-kolonie", "hochzeitsturm", "joseph-maria-olbrich",
      "wurttemberg-metalware-factory", "geislingen",
    ],
    boundary:
      "本 Topic 收 `## 装饰艺术`（L413—L445）：德累斯顿与慕尼黑两地的展览／期刊／工坊、德布希茨学校与机器家具、以及达姆施塔特艺术家村（婚礼塔、奥尔布里希、符腾堡金属制品厂）。它**不收**出版与字体（归前两个 Topic）。\n\n四条判断：① `maschinenmobel`（机器家具）是 `term` 卡，源文把它与手工工坊并置而非对立，本库不写成「机器取代手工」的论断；② 德布希茨学校（`deb-schitz-school`）与德累斯顿工坊（`dresdner-werkstatten`）分属教学与生产，两卡并列；③ 达姆施塔特在苏格兰段与德国段各出现一次，`darmstadt`（place，格拉斯哥竞赛语境）与 `darmstadt-palace`（work，艺术家村）是不同卡，不合并；④ 凡·维尔德／凡·德·维尔德一类异写按源文照录不统一，跨卡同指仅在 `gaps` 里记明，不改字。",
    evidence: "二十七张卡均为第 12 章单源 `source_backed`；德累斯顿与慕尼黑在 L415—L430，达姆施塔特在 L437—L445。",
  },
  {
    slug: "ch12-vienna-secession",
    id: "topic-ch12-vienna-secession",
    title: "奥地利分离派：从艺术家之家出走，到维也纳工坊",
    question: "一场「分离」为什么先有展览馆、后有工坊？克里姆特、霍夫曼、莫泽、瓦格纳与一批女设计师，在组织上各自站在哪一环？",
    members: [
      "vienna", "budapest", "secession", "kunstlerhaus", "gustav-klimt", "joseph-hofmann", "koloman-moser",
      "otto-wagner", "ringstrasse", "hans-makart", "moderne-architektur", "secession-building",
      "secession-8th-exhibition-1900", "scottish-room", "kunstgewerbeschule", "wiener-kunst-im-hause",
      "else-unger", "gisela-falke-von-lilienstein", "jutta-sika", "terese-trethan", "marietta-peyfuss",
      "wiener-werkstatte", "fritz-waerndorfer",
    ],
    boundary:
      "本 Topic 收奥匈帝国「奥地利」段前半（L447—L472）：分离派事件、艺术家之家、四位核心人物、环城大道与马卡特、《现代建筑》、分离派展览馆与第八届展、工艺学校与「维也纳艺术之家」展览、以及工坊的成立与赞助人。它**不收**方格几何与洛斯（归下一 Topic），也**不收** Ver Sacrum 与海报（归 `topic-ch12-vienna-graphics`）。\n\n四条判断：① `secession` 是 `event` 卡（分离这一事件），`secession-building` 是 `work` 卡（展览馆），不互为别名；② 第八届分离派展中的「苏格兰厅」按 `work` 记，是格拉斯哥与维也纳的接口，不为它跨 Topic 重复收录；③ 源文单列的五位女性设计者按 `person` 记，不并入「维也纳工坊成员」一个笼统标签；④ 瓦恩多费尔是赞助人，卡片按 `person` 记，不为他建指向工坊的 `creation` 边（委托／出资语义归关系层，本章内容层 0 个受监视字段）。",
    evidence: "二十三张卡均为第 12 章单源 `source_backed`；分离派与人物在 L449—L460，展览馆与工坊在 L460—L472。",
  },
  {
    slug: "ch12-vienna-geometry",
    id: "topic-ch12-vienna-geometry",
    title: "维也纳的方格与它的反对者：几何风格、斯托克莱宫与洛斯",
    question: "从「格栅werk」到「Quadratl」，维也纳为什么在曲线的时代转向直角？洛斯的《装饰与罪恶》以及他自己的几处室内，是这套几何的外部批评还是内部延伸？",
    members: [
      "gitterwerk", "quadratl", "purkersdorf-sanatorium", "sigmund-freud", "sitzmachine",
      "jacob-joseph-kohn", "palais-stoclet", "adolphe-stoclet", "walter-branch", "adolf-loos",
      "freie-presse", "the-poor-little-rich-man", "american-bar", "goldman-salatsch", "steiner-house",
      "thonet-chair", "cafe-museum", "werkbund-exhibition",
    ],
    boundary:
      "本 Topic 收奥地利段后半（L473—L518）：两种几何命题、普克斯多夫疗养院与坐椅、斯托克莱宫、洛斯与《自由新闻》上的《可怜的小富人》、以及美国酒吧／戈德曼－萨拉奇／施泰纳住宅／博物馆咖啡馆与制造联盟展览。它**不收**分离派组织史（归上一 Topic）。\n\n四条判断：① `gitterwerk` 与 `quadratl` 是两张 `term` 卡，源文把它们作为不同的几何语汇，不合并；② 弗洛伊德出现在疗养院语境中，卡片按 `person` 记其语义，不替源文补精神分析史；③ 洛斯既是批评者又是设计者，本 Topic 把论文与几处室内并置，不据此推出「理论与实践矛盾」的评判；④ 索耐特椅（`thonet-chair`）按 `term` 记（源文作样式名），与 `sitzmachine`（作品）分开。",
    evidence: "十八张卡均为第 12 章单源 `source_backed`；几何与疗养院在 L473—L486，斯托克莱宫与洛斯在 L490—L518。",
  },
  {
    slug: "ch12-vienna-graphics",
    id: "topic-ch12-vienna-graphics",
    title: "维也纳平面设计：《圣春》、展览海报与装饰书写",
    question: "分离派自己的期刊、两次展览海报与拉里施的书写教学，是否构成一条独立的「维也纳平面」线，而不只是分离派建筑的附页？",
    members: [
      "ver-sacrum", "secession-poster-style", "first-secession-exhibition-poster", "rudolf-von-larisch",
      "beispiele-kunstlerischer-schrift", "unterricht-in-ornamentaler-schrift", "leopold-bauer",
      "wilhelm-list", "alfred-roller", "nora-exner", "secession-hall-poster",
    ],
    boundary:
      "本 Topic 只收 `## 维也纳平面设计`（L520—L536）：《圣春》、分离派海报样式、首届展览海报、拉里施与两部书写／字体著作、以及三位被源文点名的设计者。它**不收**分离派展览馆（归 `topic-ch12-vienna-secession`）。\n\n三条判断：① `ver-sacrum` 是期刊卡（`publication`），`secession-poster-style` 是样式命题卡（`term`），不合并；② 拉里施的两部著作分建两卡，其中《装饰书写教程》在书目段另有著录，跨章同一实体只建一次；③ 罗勒、鲍尔、利斯特与埃克斯纳按 `person` 记，源文未逐项给作品归属，不建 `creation` 边。",
    evidence: "十一张卡均为第 12 章单源 `source_backed`；全部落在 L520—L536。",
  },
  {
    slug: "ch12-hungary-national",
    id: "topic-ch12-hungary-national",
    title: "匈牙利：民族风格、戈多洛殖民地与若尔奈陶瓷",
    question: "「匈牙利民族风格」是怎么被造出来的？戈多洛艺术家殖民地、民俗调查著作与一家陶瓷厂，各自提供了哪一段？",
    members: [
      "hungary-national-style", "godollo-colony", "aladar-korosfoi-kriesch", "sandor-nagy",
      "istvan-medgyaszay", "ede-toroczkai-wigand", "mariska-undi", "leo-belmonte", "leo-tolstoy",
      "a-magyar-nep-muvészete", "dezso-malonyay", "katalin-keseru", "zsolnay-ceramic-company",
      "miklos-zsolnay", "julia-zsolnay", "tide-sikorski", "joszef-rippl-ronai",
    ],
    boundary:
      "本 Topic 只收 `## 匈牙利`（L539—L555）：民族风格命题、戈多洛殖民地与它的成员、托尔斯泰的影响、《匈牙利民间艺术》与两位编纂者，以及若尔奈陶瓷厂与三位相关设计者。\n\n三条判断：① `hungary-national-style` 是 `culture` 卡，作为被建构的命题而非既定风格，不为它指定「起源年」；② 托尔斯泰在此是思想影响，卡片按 `person` 记，不替源文补俄国文学史；③ 若尔奈一家三代与设计者按 person / institution 分建，源文未给各自作品目录，不建 `creation` 边。",
    evidence: "十七张卡均为第 12 章单源 `source_backed`；全部落在 L539—L555。",
  },
  {
    slug: "ch12-bohemia-poland",
    id: "topic-ch12-bohemia-poland",
    title: "捷克王室领地与波兰：展览、合作社与《生活》《客迈拉》",
    question: "1891 年布拉格周年展、话题沙龙与马内斯协会、阿特尔合作社，以及克拉科夫的两份文学期刊，为什么在本章被写成「新艺术」的东翼？",
    members: [
      "prague-jubilee-exhibition-1891", "prague", "topic-salon", "felicien-rops", "manes-society",
      "volne-smery", "artel-cooperative", "jan-kotera", "peterka-apartment-building", "macha-villa",
      "ringhofer-company", "stanislaw-przybyszowski", "cracow", "stanislaw-wyspianski", "zycie",
      "homers-iliad", "jan-bukowski", "jozef-mehofer", "chimera", "witold-wojtkiewicz",
      "stanislaw-debicki", "edward-okun",
    ],
    boundary:
      "本 Topic 收 `## 捷克王室领地`（L559—L566）与 `## 波兰`（L567—L581）：布拉格展览与三个组织／期刊、科特拉的两处建筑与林霍费尔公司，以及克拉科夫的《生活》《客迈拉》与一批插画家。\n\n四条判断：① 捷克与波兰源文分两节，本 Topic 合并是**编辑层的并列**，不是声称两国同一运动，boundary 内不写「波希米亚—波兰风格」；② 《荷马史诗·伊利亚特》与两本期刊是三种出版物，分建三卡；③ 维斯皮安斯基等人按 `person` 记，源文给的是活动描写而非逐件作品，不硬建 `creation` 边；④ 费利西安·罗普斯在本段是被引介的外来者，卡片按 `person` 记，不并入马内斯协会成员。",
    evidence: "二十二张卡均为第 12 章单源 `source_backed`；捷克在 L559—L566，波兰在 L567—L581。",
  },
  {
    slug: "ch12-russia-scandinavia",
    id: "topic-ch12-russia-scandinavia",
    title: "俄罗斯与斯堪的纳维亚：民间复兴、芭蕾与民族浪漫主义",
    question: "从巡回画派到阿布拉姆采沃／塔拉什基诺，再到《艺术世界》与佳吉列夫的芭蕾，以及芬兰的维特拉斯科，北方两段走的是同一条「民族形式」路线吗？",
    members: [
      "peredvizhniki", "st-petersburg-academy-of-art", "abramtsevo", "savva-mamontov", "elena-polenova",
      "talashkino", "maria-tenisheva", "sergei-maliutin", "mir-iskusstva", "alexander-benois",
      "sergei-diaghilev", "leon-bakst", "petrouchka", "the-firebird", "torvald-bindesboll", "denmark",
      "herman-gesellius", "armas-lindgren", "eliel-saarinen", "hvitrask",
    ],
    boundary:
      "本 Topic 收 `## ·俄罗斯`（L584—L595）与 `## · 斯堪的纳维亚`（L596—L613）：两处民间工艺殖民地、《艺术世界》与芭蕾舞剧、以及丹麦与芬兰的民族浪漫主义建筑。\n\n四条判断：① 俄罗斯与斯堪的纳维亚合并为一个 Topic 是**按「民间形式如何被转成现代设计」这个问题并列**，不是把两国写成同一运动；② 《彼得鲁什卡》《火鸟》按 `work` 记，源文未给各自的设计者逐项归属，不硬建 `creation` 边；③ 格塞利乌斯在源文有「格——塞利乌斯」与「格塞利乌斯」两种写法，两形并存不改字；④ `hvitrask` 是住所兼工作室（`work`），`denmark` 是 `place` 背景卡，不与芬兰建筑师三人组混为一类。",
    evidence: "二十张卡均为第 12 章单源 `source_backed`；俄罗斯在 L584—L595，斯堪的纳维亚在 L596—L613。",
  },
  {
    slug: "ch12-italy",
    id: "topic-ch12-italy",
    title: "意大利：自由风格、布加迪的蜗牛屋与海报工坊",
    question: "意大利为什么同时有 Stile Floreale 与 Stile Liberty 两个名字？布加迪的家具、巴西莱的家具与里科尔迪／意大利平面艺术学院的商业海报，是同一场运动还是两拨人？",
    members: [
      "stile-floreale", "stile-liberty", "enrico-tovez", "larte-decorativa-moderna", "carlo-bugatti",
      "snail-room", "ettore-bracco", "pietro-zen", "carlo-zen", "eugenio-quarti", "ernesto-basile",
      "vittorio-ducrot", "emporium-magazine", "istituto-italiano-darti-grafiche", "officine-grafiche-ricordi",
      "adolfo-hohenstein", "la-scala", "giovanni-mataloni", "leopoldo-metlicovitz", "marcello-dudovich",
      "mele-department-store",
    ],
    boundary:
      "本 Topic 只收 `## ·意大利`（L615—L633）：两个风格名、托韦兹与《新装饰艺术》、布加迪与蜗牛屋、两组家具设计者、以及 Emporium／里科尔迪／斯卡拉歌剧院／梅莱百货这一条商业海报链。\n\n四条判断：① `stile-floreale` 与 `stile-liberty` 是两张 `term` 卡，源文两名并用，本库并列不合并、不裁定哪个是正名；② 蜗牛屋是布加迪的室内作品（`work`），与 `carlo-bugatti` 人物卡分建，且 CC-01 裁决 B 下 `designer` 语义只进关系层；③ 泽恩兄弟与夸尔蒂、巴西莱／杜克罗按 `person` 分建，源文未给合伙关系，不建边；④ 海报工坊、期刊、歌剧院与百货公司是四种机构，各按 `institution` 记，不折叠成「意大利海报业」一卡。",
    evidence: "二十一张卡均为第 12 章单源 `source_backed`；风格名与布加迪在 L615—L623，海报链在 L625—L633。",
  },
  {
    slug: "ch12-catalonia-architecture",
    id: "topic-ch12-catalonia-architecture",
    title: "加泰罗尼亚的建筑：现代主义、 Renaixença 与高迪",
    question: "「现代主义」在巴塞罗那为什么首先是一场建筑运动？多梅内克、高迪、普伊赫与他们的委托人，怎样把文化复兴变成四处可核验的工地？",
    members: [
      "catalonia", "modernisme", "la-renaixenca", "association-applied-arts-industry", "barcelona",
      "lluis-domenech-i-montaner", "antoni-maria-gallissa", "eusebi-guell", "antoni-gaudi", "parc-guell",
      "casa-vicens", "casa-calvet", "casa-batllo", "sagrada-familia", "josep-puig-y-cadafalch",
      "francesc-berenguer-i-mestres", "josep-maria-jujol-i-gibert",
    ],
    boundary:
      "本 Topic 收 `## ·西班牙` 前半（L635—L649）：加泰罗尼亚与 Renaixença、现代主义、应用艺术工业协会、巴塞罗那，以及多梅内克、高迪、普伊赫、贝伦格尔、胡霍尔与五处建筑作品。它**不收**海报、期刊与「四只猫」（归 `topic-ch12-catalonia-graphics`）。\n\n四条判断：① `catalonia`（place）与 `modernisme`（term）分建，不把地区名当风格名；② 古埃尔公园、文森之家、卡尔维特之家、巴特罗之家、圣家堂是五处独立 `work` 卡，不合并成「高迪作品」一条；③ 委托人（古埃尔等）按 `person` 记，委托语义归关系层，内容层不保留 `commissioner` 字段；④ 加利萨、贝伦格尔、胡霍尔作为合作者按 `person` 记，源文未逐项给分工，不建 `creation` 边。",
    evidence: "十七张卡均为第 12 章单源 `source_backed`；全部落在 L635—L649。",
  },
  {
    slug: "ch12-catalonia-graphics",
    id: "topic-ch12-catalonia-graphics",
    title: "加泰罗尼亚的平面：海报、期刊与「四只猫」",
    question: "1896 年海报展、阿尼斯·德尔·莫诺的酒标、《四只猫》与《羽毛笔》，把现代主义从建筑带进印刷品，靠的是哪一批人？",
    members: [
      "alexandre-de-riquer-i-inglada", "barcelona-youth-magazine", "barcelona-light-magazine",
      "barcelona-poster-exhibition-1896", "vicenc-bosch-company", "anis-del-mono", "ramon-casas-i-carbo",
      "lavenç", "quatre-gats", "pel-i-ploma", "miguel-utrillo", "josep-triado", "francisco-javier-gose",
    ],
    boundary:
      "本 Topic 只收西班牙段后半（L651—L653）：里克尔、两份青年／光明杂志、1896 年海报展、博施公司与阿尼斯酒标、卡萨斯与《前进》／四只猫／《羽毛笔》，以及乌特里略、特里亚多、戈塞。它**不收**建筑（归上一 Topic）。\n\n三条判断：① `anis-del-mono` 是 `work`（酒标／海报），`vicenc-bosch-company` 是 `institution`，分建不折叠；② 「四只猫」是咖啡馆兼期刊语境，卡片按 `institution` 记，不与 `pel-i-ploma` 互为别名；③ 源文在展览句里有版面空格（「展览 给了」），已按源文照录并在卡片 `gaps` 里记明，不代补。",
    evidence: "十三张卡均为第 12 章单源 `source_backed`；全部落在 L651—L653。",
  },
  {
    slug: "ch12-ottoman-america",
    id: "topic-ch12-ottoman-america",
    title: "两处外围：奥斯曼的宫廷工艺与美国的玻璃、工艺美术",
    question: "耶尔德兹宫的瓷器与皇家工艺学校、赫斯特的圣西蒙、斯蒂克利的任务式家具与蒂芙尼的蜻蜓灯，为什么在本章结尾被并置为「新艺术」的外围？",
    members: [
      "raimondo-daronco", "yildiz-palace", "yildiz-porcelain-factory", "imperial-school-of-arts-and-crafts",
      "abdulhamid-ii", "second-national-ottoman-exhibition", "istanbul", "henry-james",
      "william-randolph-hearst", "san-simeon", "gustave-stickley", "mission-style", "the-craftsman",
      "john-la-farge", "tiffany-studio", "favrile-glass", "martin-eidelberg", "clara-driscoll",
      "dragonfly-lamp",
    ],
    boundary:
      "本 Topic 收 `## ·土耳其`（L655—L658）与 `## ·美国`（L659—L677）：达隆科与耶尔德兹宫／瓷器厂／皇家工艺学校／阿卜杜勒-哈米德二世／第二届全国奥斯曼展，以及亨利·詹姆斯、赫斯特与圣西蒙、斯蒂克利与《工匠》、拉法热、蒂芙尼工坊与法夫赖尔玻璃／蜻蜓灯。\n\n四条判断：① 土耳其与美国合并是**按「本章结尾的外围段」并列**，不声称两者有交流或共同风格；② 蒂芙尼人物卡建在 `topic-ch12-france-shop`（宾的代理艺术家），本 Topic 只收工坊与器物，全库只建一次人卡；③ 克拉拉·德里斯科尔与艾德尔伯格按 `person` 记，蜻蜓灯的归属源文有转述，不硬建 `creation` 边；④ `favrile-glass` 是 `term`（玻璃品类），`dragonfly-lamp` 是 `work`，分建不合并。",
    evidence: "十九张卡均为第 12 章单源 `source_backed`；土耳其段在 L655—L658，美国段在 L659—L677。",
  },
  {
    slug: "ch12-source-apparatus",
    id: "topic-chapter-12-sources",
    title: "本章的史料装置：文献综述、书目分组与网络资料",
    question: "这一章的国际全景建立在哪些著作上？书目为什么按国家再分节，「综合」「著作章节」「论文」「网络资料」又各是什么著录层级？",
    members: [
      "art-nouveau-and-art-deco-lighting", "art-nouveau-furniture", "art-nouveau-duncan-1994",
      "symbolism-goldwater", "art-nouveau-1890-1914", "art-nouveau-international-and-national-styles-in-europe",
      "flowering-of-art-nouveau-graphics", "treasury-of-authentic-art-nouveau-alphabets", "the-anti-rationalists",
      "flowering-of-art-nouveau", "art-nouveau-art-and-design-at-the-turn-of-the-century", "sources-of-art-nouveau",
      "la-belle-epoque-belgian-posters", "art-nouveau-and-the-social-vision-of-modern-living",
      "paris-1900-architecture-and-design", "george-auriol-fields", "emile-galle-garner",
      "hector-guimard-graham", "graphic-work-of-alphonse-mucha", "art-nouveau-in-fin-de-siecle-france",
      "art-nouveau-bing", "glasgow-girls", "charles-rennie-mackintosh-1868-1928",
      "charles-rennie-mackintosh-and-the-modern-movement", "charles-rennie-mackintosh-architect-and-artist",
      "turn-of-a-century-1885-1910", "art-nouveau-in-munich", "jugendstil-druckkunst", "munich-secession",
      "kolo-moser-graphic-artist-and-designer", "golden-age-art-and-society-in-hungary", "josef-hoffman-gresleri",
      "viennese-design-and-the-wiener-werkstatte", "ornamental-posters-of-the-vienna-secession",
      "spoken-into-the-void", "ver-sacrum-1898-1903", "sacred-spring-vienna", "fin-de-siecle-vienna",
      "geschichte-meines-lebens", "vienna-1900", "art-in-vienna-1898-1918", "vienna-moderne-1898-1918",
      "vienne-1880-1938", "vienna-1890-1920", "russian-design-and-the-fine-arts",
      "arts-and-crafts-in-late-imperial-russia", "golden-age-of-finnish-art", "the-amazing-bugattis",
      "stile-floreale-the-cult-of-nature-in-italian-design", "modernismo-the-catalan-renaissance-of-the-arts",
      "from-industry-to-art", "istanbul-1900", "artistic-america-tiffany-glass-and-art-nouveau",
      "masterworks-of-louis-comfort-tiffany", "louis-c-tiffany-rebel-in-glass",
      "de-la-aplicacion-del-arte-a-la-industria", "workshops-of-godollo",
      "origin-and-context-of-adolf-loos-ornament-and-crime", "feast-of-dutch-diversity", "jugendmagazine-net",
    ],
    boundary:
      "本 Topic 只收 `## · 参考文献` 以下（L678—L952）的 60 部现代著作、论文与网络资料，作元层证据装置。\n\n五条纪律：① 现代学者**不立人物卡**（Duncan、Goldwater、Graham、Garner、Eidelberg、Keserü 等），作者信息写进 `chicago_citation` 与 `bibliographic_boundary`，内容层不设 `author` 字段（CC-01 裁决 B）；② 书目按国家再分节（`## 综合`／`## 比利时`／`## 法国`／…／`## 美国`），这是**著录分组**而非历史分期，结构层不据此声称「各国研究史」；③ 多条书目在源文里跨两行切裂（题名一行、出版地／出版方／年份另起一行），引文只取单行，跨行拼合写进 `gaps`，不代补；④ `## 著作章节`、`## 论文`、`## 网络资料` 是三种著录层级，最后一条只有 URL 与访问日期，按 `publication` 记并注明无题名与作者；⑤ 本 Topic 挂元层 `theme-source-apparatus`，不进本章的历史 Theme。",
    evidence: "六十张卡均为第 12 章单源 `bibliographic_fact`；综述在 L680—L690，综合与各国书目在 L692—L936，章节／论文／网络资料在 L938—L952。",
  },
];

const THEMES = [
  {
    slug: "ch12-origin-and-market",
    id: "theme-ch12-origin-and-market",
    title: "命名与市场：术语、门店、展览与商品",
    statement:
      "本章前四分之一处理的是「一个新名称怎样变成可见的东西」：引言给出名称与现代性判断，比利时把它做成建筑与社团，法国把它做成门店、商店与地铁入口，南锡与法国平面段把它做成玻璃、家具、海报与字体。四个 Topic 共用一条供给链——展览与期刊提供可见性，商店与出版方提供流通，铸造厂与工坊提供可复制的形制。",
    topics: [
      ["topic-ch12-defining-nouveau", "命名的一端：一个没有统一风格的运动如何得名。"],
      ["topic-ch12-belgium-line", "实物的一端：布鲁塞尔的建筑、社团与殖民展览。"],
      ["topic-ch12-france-shop", "流通的一端：巴黎的门店、现代之家与公共曲线。"],
      ["topic-ch12-france-nancy-graphics", "复制的一端：南锡工艺、图样书与字体铸造。"],
    ],
    boundary:
      "本 Theme 收「名称如何变成商品」，**不收**尼德兰与苏格兰的几何实验（归「民族形式」），**不收**德语区的组织化（归「德语区」）。\n\n两条判断：① 源文明确说这个运动「从来没有形成一种统一的风格」，故本 Theme 的四个 Topic 是**并列的四种落地方式**，不是同一风格的四个阶段；② 比利时段的刚果展览与法国段的门店都是经济语境，本 Theme 只记录其存在与著录，不替源文写「殖民资本催生新艺术」这类因果。",
    evidence: "四个 Topic 共九十二张卡，均为第 12 章单源 `source_backed`；叙述集中在 L7—L260。",
  },
  {
    slug: "ch12-national-form",
    id: "theme-ch12-national-form",
    title: "民族形式：尼德兰、苏格兰的几何与整体艺术",
    statement:
      "与法语区的曲线并行，尼德兰与苏格兰走的是另一条路：前者把「整体艺术」与殖民资源、交易所、行会组织绑在一起，后者把直角网格、凯尔特与日本图像、以及茶室这一商业空间绑在一起。两边都拒绝把新艺术读成一种装饰纹样，而把它读成一种组织空间与图像的方法。",
    topics: [
      ["topic-ch12-netherlands-total-art", "组织的一端：整体艺术、殖民资源与交易所。"],
      ["topic-ch12-netherlands-book", "物件的一端：海报、小说装帧与印刷比较。"],
      ["topic-ch12-glasgow-school", "群体的一端：学校、四人组与女性设计师。"],
      ["topic-ch12-glasgow-form", "形式的一端：网格、凯尔特、日本与茶室。"],
    ],
    boundary:
      "本 Theme 收「形式如何被组织起来」，**不收**德语区的工坊与分离派（归「德语区」），**不收**中东欧与南欧的区域变体（归「区域变体」）。\n\n两条判断：① 尼德兰的「整体艺术」与苏格兰的「格拉斯哥样式」在源文里并非师承关系，两地区并列、不写影响；② 格拉斯哥的两次海外展览（1900 维也纳、1904 德累斯顿）在本 Theme 内只作传播事件，其接收端分别归 `topic-ch12-vienna-secession` 与 `topic-ch12-germany-workshop`，不重复收卡。",
    evidence: "四个 Topic 共七十四张卡，均为第 12 章单源 `source_backed`；叙述集中在 L262—L324。",
  },
  {
    slug: "ch12-german-institutions",
    id: "theme-ch12-german-institutions",
    title: "德语区的组织化：青年风格、工坊与分离派",
    statement:
      "本章材料最密的一段在德语区：德国把新艺术拆成期刊、字体、书籍、讽刺周刊、联合工坊与艺术家村六种组织，奥地利把分离派拆成出走事件、展览馆、工艺学校、维也纳工坊与几何样式，最后又用《圣春》与展览海报单列一条平面线。共同点是「由机构而非个人承载」——铸造厂、出版社、工坊、学校、展览会各自是可核验的组织单位。",
    topics: [
      ["topic-ch12-germany-print", "出版与铸造：两本期刊、三家铸造厂与字体。"],
      ["topic-ch12-germany-book", "书籍与讽刺：岛屿出版社与《朴实画报》。"],
      ["topic-ch12-germany-workshop", "生产与教学：联合工坊、机器家具与艺术家村。"],
      ["topic-ch12-vienna-secession", "出走与建馆：分离派与维也纳工坊。"],
      ["topic-ch12-vienna-geometry", "方格与反对者：斯托克莱宫、洛斯与几何命题。"],
      ["topic-ch12-vienna-graphics", "平面独立成线：《圣春》、海报与装饰书写。"],
    ],
    boundary:
      "本 Theme 收德语区六条组织线，**不收**匈牙利（虽在「奥匈帝国」标题下，源文单列 `## 匈牙利`，归「区域变体」），**不收**格拉斯哥的输入端。\n\n三条判断：① 源文把「奥匈帝国」作为大节标题、其下再分「奥地利」「维也纳平面设计」「匈牙利」「捷克王室领地」「波兰」，本库**不照大节切**——匈牙利与捷克／波兰各自成段且问题不同，划入「区域变体」；② 德国两处书影一级标题（L348、L358）是版面排字，只作版式证据，不作事实来源；③ 本章内容层 0 个 CC-01 受监视字段，创作者／委托人／收藏语义一律在关系层，本 Theme 不据结构层反推任何 `creation` 边。",
    evidence: "六个 Topic 共一百二十三张卡，均为第 12 章单源 `source_backed`；叙述集中在 L326—L536。",
  },
  {
    slug: "ch12-regional-variants",
    id: "theme-ch12-regional-variants",
    title: "区域变体：中东欧、北欧、南欧、奥斯曼与美国",
    statement:
      "本章后半是一组「同一名目下的地方版本」：匈牙利与捷克／波兰把它接在民族复兴上，俄罗斯与斯堪的纳维亚接在民间工艺与民族浪漫主义上，意大利与加泰罗尼亚接在本地风格名与建筑／海报业上，奥斯曼与美国则分别是宫廷工艺与商业玻璃。源文并不声称这些地区互相影响，只把它们作为 1890—1914 年欧洲现象的边界样本并列。",
    topics: [
      ["topic-ch12-hungary-national", "中东欧一：民族风格、戈多洛与若尔奈陶瓷。"],
      ["topic-ch12-bohemia-poland", "中东欧二：展览、合作社与两份文学期刊。"],
      ["topic-ch12-russia-scandinavia", "北翼：民间复兴、芭蕾与民族浪漫主义。"],
      ["topic-ch12-italy", "南翼一：两个风格名、布加迪与海报工坊。"],
      ["topic-ch12-catalonia-architecture", "南翼二：现代主义与高迪的五处建筑。"],
      ["topic-ch12-catalonia-graphics", "南翼三：海报展、期刊与「四只猫」。"],
      ["topic-ch12-ottoman-america", "两处外围：奥斯曼宫廷工艺与美国玻璃。"],
    ],
    boundary:
      "本 Theme 收七个区域样本，**不收**德奥（归「德语区」），**不收**法比（归「命名与市场」）。\n\n三条判断：① 「变体」是本库的分析用语，不是源文的分类；源文只按国家分节，不设「中心／外围」等级；② 俄罗斯与斯堪的纳维亚、土耳其与美国各自合并为一个 Topic，是按**问题的可比性**并列，不声称地区间有传播关系；③ 蒂芙尼跨法国段与美国段，人物卡全库只建一次，本 Theme 只收工坊与器物，不重复建人卡。",
    evidence: "七个 Topic 共一百二十九张卡，均为第 12 章单源 `source_backed`；叙述集中在 L539—L677。",
  },
];

const assigned = new Set();
for (const topic of TOPICS) {
  for (const slug of topic.members) {
    if (assigned.has(slug)) throw new Error(`卡片被两个 Topic 同时收录：${slug}`);
    if (!TYPE_OF.has(slug)) throw new Error(`Topic ${topic.id} 引用了不存在的第 12 章卡片：${slug}`);
    assigned.add(slug);
  }
}
const unassigned = CH12_SLUGS.map((c) => c.slug).filter((s) => !assigned.has(s));
if (unassigned.length) throw new Error(`${unassigned.length} 张第 12 章卡未进任何 Topic：${unassigned.join(", ")}`);

const topicIds = new Set(TOPICS.map((t) => t.id));
for (const theme of THEMES) {
  for (const [id] of theme.topics) if (!topicIds.has(id)) throw new Error(`Theme ${theme.id} 引用了不存在的 Topic：${id}`);
}
const themed = new Set(THEMES.flatMap((t) => t.topics.map(([id]) => id)));
// 史料层 Topic 不进本章的历史 Theme，而挂到既有的 theme-source-apparatus（元层）。
const EXTERNAL_MEMBERSHIP = { "topic-chapter-12-sources": "theme-source-apparatus" };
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
