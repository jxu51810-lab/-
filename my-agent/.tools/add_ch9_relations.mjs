// 第 9 章关系层注入器（幂等）。
// 25 条正式边（creation 23 + kinship 2）、13 条谓词缺口登记、3 条端点缺失登记。
//
// 本章的判读尺度（先定规则再逐条套，避免逐条临时找理由）：
//   direct                   —— 句子用有限动词陈述创作行为（设计/创办/制作/绘制/写于），
//                               或「由 X 设计的 Y」这类明确署名结构；
//   direct_with_generalization —— 合作创作（巴里与普金、琼斯合著），无法切分各自贡献；
//   inferred_attributive     —— 只有所属格或时间状语：「X 的 Y」「X 在 Y 中的论述」「X 出版了 Y」。
//                               「出版≠创作」是第 6—8 章一贯的判法，本章 5 条书目边照此降格。
//
// 本章缺口的形态比第 8 章更集中，全部可归到三类：
//   ① person→institution（创办公司、建成博物馆、组建院系）；
//   ② 任职／受雇（校长、主编、系主任、被科尔雇为教师）；
//   ③ 合伙（普金与哈德曼合办工厂）；另有「机构→工艺」「机构委托」「事件→场所」各 1—2 例。
//
// 与第 8 章同一道引文自检：evidence 逐段回查源文，凭印象写的一句话会被当场拦下。
import { readFileSync, writeFileSync } from "node:fs";

const SOURCE_ID = "world-design-history-ch9";
const DATE = "2026-12-05";
const SOURCE_PATH = "sources/world-design-history-ch9/full.md";

const EDGES = [
  {
    id: "rel-paxton-crystal-palace",
    subject: "units/persons/joseph-paxton",
    predicate: "creation",
    object: "units/works/crystal-palace",
    span: "L83",
    evidence: "由曾经设计过温室的造园师约瑟夫·帕克斯顿（1801—1865年）设计",
    confidence: "high",
    claim_scope: "direct",
    note: "「由……设计」是被动明确署名，设计者与对象都在同一句内，判 direct。同段另说「帕克斯顿基于早年的温室设计经验提出由铁与玻璃材质构成的建筑方案得以实施」，是方案的采纳过程，与设计行为同指，不另建边。",
  },
  {
    id: "rel-cole-design-and-manufactures-journal",
    subject: "units/persons/henry-cole",
    predicate: "creation",
    object: "units/publications/design-and-manufactures-journal",
    span: "L69",
    evidence: "他在1849年创办了一份设计杂志《设计与制造学报》（Journal of Design and Manufactures）",
    confidence: "high",
    claim_scope: "direct",
    note: "「创办了一份设计杂志」是直陈的创办动词，主体与对象同句，判 direct。创办期刊兼有出版行为，但源文用的是「创办」而非「出版」，故不按「出版≠创作」降格。",
  },
  {
    id: "rel-cole-summerly-tea-service",
    subject: "units/persons/henry-cole",
    predicate: "creation",
    object: "units/works/summerly-tea-service",
    span: "L42",
    evidence: "科尔唯一的作品是他在1846年为参加艺术协会（Society of Arts）举办的竞赛而设计的日用茶具（图9.01）",
    confidence: "high",
    claim_scope: "direct",
    note: "「科尔唯一的作品是……茶具」是系表结构对作者身份的直陈，且后文又写「科尔说服了著名的瓷器制造商明顿（Minton）以他为名生产这套茶具」，「以他为名」进一步确认设计者身份，判 direct。生产者明顿是制造方，不并入本边。",
  },
  {
    id: "rel-cole-christmas-card",
    subject: "units/persons/henry-cole",
    predicate: "creation",
    object: "units/works/first-christmas-card",
    span: "L29",
    evidence: "他还制作了第一张圣诞节贺卡，并由艺术家约翰·考克特·霍斯利（John Callcott Horsley, 1817—1903年）设计插图",
    confidence: "high",
    claim_scope: "direct",
    note: "「他还制作了第一张圣诞节贺卡」是直陈制作动词，「他」回指前句的科尔（化名费列克斯·萨默利），判 direct。插图设计者霍斯利只负责插图，不是整件作品的创作者，故不为他建边。",
  },
  {
    id: "rel-redgrave-redgrave-mug",
    subject: "units/persons/richard-redgrave",
    predicate: "creation",
    object: "units/works/redgrave-mug",
    span: "L48",
    evidence: "瑞德格瑞福1848年为萨默利艺术产品公司设计的马克杯在1865年才投入生产",
    confidence: "high",
    claim_scope: "direct",
    note: "「瑞德格瑞福……设计的马克杯」是明确署名结构，判 direct。同句还说他「认为装饰应当是产品结构的一部分」，是设计观念，已写入卡片的 design_analysis，不重复计入关系层。",
  },
  {
    id: "rel-pugin-contrasts",
    subject: "units/persons/pugin",
    predicate: "creation",
    object: "units/publications/contrasts-pugin",
    span: "L61",
    evidence: "1836年，普金出版了一本蚀刻版画合集",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "源文用「普金出版了一本蚀刻版画合集《对 照》」——动词是「出版」，按「出版≠创作」判 inferred_attributive。主体端点 units/persons/pugin 是第 4 章已建卡，本章不重复建卡，本边是跨章复用。注意源文书名排版作「《对 照》」（中间夹一空格，分栏残留），引文因此止于「合集」，不把书名写进 evidence。",
  },
  {
    id: "rel-pugin-true-principles",
    subject: "units/persons/pugin",
    predicate: "creation",
    object: "units/publications/true-principles-of-pointed-or-christian-architecture",
    span: "L61",
    evidence: "在普金1841年出版的《尖顶或基督教建筑的真正原理》（The True Principles of Pointed or Christian Architecture）中",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「在普金1841年出版的《……》中」是所属格＋出版动词，无创作动词，判 inferred_attributive。同段末句「但是在《真正原理》一书中他并没有明确地提倡哥特式建筑的回归」是内容判断，属卡片层。",
  },
  {
    id: "rel-barry-houses-of-parliament",
    subject: "units/persons/charles-barry",
    predicate: "creation",
    object: "units/works/houses-of-parliament",
    span: "L65",
    evidence: "查尔斯·巴里爵士（Sir Charles Barry）与普金合作设计了哥特复兴风格的议会大厦（Houses of Parliament）",
    confidence: "high",
    claim_scope: "direct_with_generalization",
    note: "「与普金合作设计了」是直陈合作创作动词，但两人贡献无法从本句切分，判 direct_with_generalization。同段给出分工线索：「当年普金所负责的部分很可能是建筑正面的哥特式装潢，以及上议院的室内装修部分」——带「很可能」，是源文自身的推测，故只写进卡片 gaps，不用来把本边细化为「巴里→建筑外壳」。",
  },
  {
    id: "rel-pugin-houses-of-parliament",
    subject: "units/persons/pugin",
    predicate: "creation",
    object: "units/works/houses-of-parliament",
    span: "L65",
    evidence: "查尔斯·巴里爵士（Sir Charles Barry）与普金合作设计了哥特复兴风格的议会大厦（Houses of Parliament）",
    confidence: "high",
    claim_scope: "direct_with_generalization",
    note: "与上一条同句、同一动词，主体换成普金。两条边并存不是重复：源文明写「合作设计」，两人都是创作者。判 direct_with_generalization 的理由同上——贡献不可切分。",
  },
  {
    id: "rel-fitz-cook-daydreamer-chair",
    subject: "units/persons/h-fitz-cook",
    predicate: "creation",
    object: "units/works/daydreamer-chair",
    span: "L87",
    evidence: "H.菲茨·库克（H.Fitz Cook）为詹宁和贝特里奇（Jennens & Bettridge）公司设计的“空想家”（Daydreamer）扶手椅",
    confidence: "high",
    claim_scope: "direct",
    note: "「H.菲茨·库克……设计的扶手椅」是明确署名结构，判 direct。詹宁和贝特里奇是制作方（源文只写「设计的」，未写「制作」），属制造语义，谓词表无对应项，不建边。",
  },
  {
    id: "rel-semper-science-industry-art",
    subject: "units/persons/gottfried-semper",
    predicate: "creation",
    object: "units/publications/science-industry-and-art",
    span: "L103",
    evidence: "1852年，森佩尔用德语出版了一本小书《科学、工业与艺术》（Wissenschaft, Industrie und Kunst）",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「森佩尔用德语出版了一本小书」——动词是「出版」，判 inferred_attributive。同句「这本书的最初目标可能源于阿尔伯特亲王的要求」带「可能」，是源文推测，不据此建 commission 边。",
  },
  {
    id: "rel-jones-grammar-of-ornament",
    subject: "units/persons/owen-jones",
    predicate: "creation",
    object: "units/publications/grammar-of-ornament",
    span: "L111",
    evidence: "他在1856年《装饰法则》（The Grammar of Ornament）中的论述则更为温和",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「他在1856年《装饰法则》中的论述」——所属格＋时间状语，无创作动词，判 inferred_attributive。同一段与 L119 另有「他就提出」「他在书中……提出」等表述，均属书内主张，写入卡片字段，不重复建边。",
  },
  {
    id: "rel-jones-alhambra-plans",
    subject: "units/persons/owen-jones",
    predicate: "creation",
    object: "units/publications/alhambra-plans",
    span: "L111",
    evidence: "他参与合著过一本重要书籍《阿尔汉布拉宫的平面、立面、截面与细节》（Plans, Elevations, Sections and Details of the Alhambra）",
    confidence: "high",
    claim_scope: "direct_with_generalization",
    note: "「参与合著过」是直陈的写作行为，但「参与」「合著」都表明不是独著，合作者姓名源文未载，判 direct_with_generalization。同段另给该书分十二个部分、涵盖格拉纳达摩尔王宫的彩色灰泥板，属内容事实，写入卡片。",
  },
  {
    id: "rel-dresser-art-of-decoration",
    subject: "units/persons/christopher-dresser",
    predicate: "creation",
    object: "units/publications/art-of-decoration",
    span: "L129",
    evidence: "在1862年他出版的第一本装饰理论书籍《装饰艺术》（The Art of Decoration）中",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「在1862年他出版的第一本装饰理论书籍《装饰艺术》中」——出版动词＋所属格，判 inferred_attributive。本章书目把同年的同一本书写作 The Art of Decorative Design（L322），两形并存已在 source-record 登记，本边不取舍。",
  },
  {
    id: "rel-dresser-modern-ornamentation",
    subject: "units/persons/christopher-dresser",
    predicate: "creation",
    object: "units/publications/modern-ornamentation",
    span: "L141",
    evidence: "但是直到1886年，他才将此写于《现代装饰品》（Modern Ornamentation）中",
    confidence: "high",
    claim_scope: "direct",
    note: "「他才将此写于《现代装饰品》中」是直陈的写作动词，主语「他」承本段指德雷瑟，判 direct。与上一条区别就在这里：一个是「他出版的」，一个是「他写于」，动词性质不同，scope 因此不同。",
  },
  {
    id: "rel-dresser-claret-jug",
    subject: "units/persons/christopher-dresser",
    predicate: "creation",
    object: "units/works/dresser-claret-jug",
    span: "L139",
    evidence: "他为伯明翰玻璃制品生产商休金和希思公司（Hukin & Heath）设计了敞口葡萄酒壶",
    confidence: "high",
    claim_scope: "direct",
    note: "「他为……公司设计了敞口葡萄酒壶」是直陈设计动词，判 direct。受委托方休金和希思是生产商（源文称「玻璃制品生产商」），属制造语义，不建边；委托关系源文未用「委托」字样，也不建 commission。",
  },
  {
    id: "rel-dresser-electroplated-tea-set",
    subject: "units/persons/christopher-dresser",
    predicate: "creation",
    object: "units/works/dresser-electroplated-tea-set",
    span: "L139",
    evidence: "产品的外形也是根据他在《装饰艺术》中所提及的顺应性理论设计而成",
    confidence: "medium",
    claim_scope: "inferred_attributive",
    note: "这一段的主体在句首已换成「他们」（詹姆斯·迪克森公司）——「1880年，他们生产出一套电镀茶具」，因此不能说源文写了「德雷瑟设计了这套茶具」。可据的只有末句：产品外形「根据他在《装饰艺术》中所提及的顺应性理论设计而成」，据此判 inferred_attributive，confidence 取 medium。这套茶具在图注 L135 另作「镀镍银茶具」，与正文「电镀茶具」并存。",
  },
  {
    id: "rel-starley-rover-safety-bicycle",
    subject: "units/persons/john-kemp-starley",
    predicate: "creation",
    object: "units/works/rover-safety-bicycle",
    span: "L147",
    evidence: "由约翰·肯普·斯塔里（John Kemp Starley, 1854—1901 年）设计的“漫游者”（the Rover）",
    confidence: "high",
    claim_scope: "direct",
    note: "「由……设计的『漫游者』」是明确署名结构，判 direct。推出方是斯塔里与萨顿公司（「在 1885 年推出『安全漫游者』自行车」），公司属制造与销售方，creation 的 subject 须为设计者，故不为公司建边。",
  },
  {
    id: "rel-wyatt-industrial-art",
    subject: "units/persons/matthew-digby-wyatt",
    predicate: "creation",
    object: "units/publications/industrial-art-of-the-nineteenth-century",
    span: "L197",
    evidence: "马修·迪格比·怀亚特（Matthew Digby Wyatt）的《十九世纪工业艺术》（The Industrial Art of the Nineteenth Century）是一个典型案例",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「怀亚特的《十九世纪工业艺术》」是纯所属格，无创作动词，判 inferred_attributive。同段写「20名艺术家组成的队伍在博览会上绘出展品」「怀亚特维持着整个生产流程的正常运转」，说明图版非他一人所作，20 位艺术家源文未具名、未立卡。",
  },
  {
    id: "rel-walker-woman-in-white-poster",
    subject: "units/persons/frederick-walker",
    predicate: "creation",
    object: "units/works/woman-in-white-poster",
    span: "L267",
    evidence: "沃克在这个领域的唯一贡献是为威尔基·柯林斯(Wilkie Collins)的《白衣女郎》(The Woman in White)改编剧绘制的宣传画(图9.09)",
    confidence: "high",
    claim_scope: "direct",
    note: "「为……改编剧绘制的宣传画」是明确署名结构，判 direct。本句同时排除了两件事：① 木刻雕版不是他刻的——「之后另有人制作了海报的木刻雕版」；② 剧本不是他写的——原著属柯林斯。本边只到海报。",
  },
  {
    id: "rel-millais-bubbles",
    subject: "units/persons/john-everett-millais",
    predicate: "creation",
    object: "units/works/bubbles-millais",
    span: "L269",
    evidence: "他们从约翰·埃弗雷特·米莱斯爵士（Sir John Everett Millais）那里购买了一幅内容感性的绘画《泡泡》（Bubbles）",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "源文的动词是「购买」——画是米莱斯的（「从米莱斯那里购买了一幅……绘画《泡泡》」），但句子陈述的是皮尔斯公司的购买行为，创作行为靠推断，判 inferred_attributive。购买方皮尔斯是 institution，commission 的 domain 只有 person，故不建委托边（见缺口登记）。",
  },
  {
    id: "rel-nicholson-rowntree-poster",
    subject: "units/persons/william-nicholson",
    predicate: "creation",
    object: "units/works/rowntree-cocoa-poster",
    span: "L273",
    evidence: "1895年贝格斯塔夫兄弟为朗特里可可公司（Rowntree Cocoa）设计的海报",
    confidence: "medium",
    claim_scope: "inferred_attributive",
    note: "源文以合作体「贝格斯塔夫兄弟」署名，未在该句点名尼古尔森，判断依据是同段前文「称自己为『贝格斯塔夫兄弟』（Beggarstaff Brothers）的两位学院派画家威廉·尼古尔森……和他的内弟詹姆斯·普莱德」——署名可解，但仍是合作体，判 inferred_attributive，confidence 取 medium。两条边（尼古尔森、普莱德）指向同一件作品，是两个作者，不是重复。",
  },
  {
    id: "rel-pryde-rowntree-poster",
    subject: "units/persons/james-pryde",
    predicate: "creation",
    object: "units/works/rowntree-cocoa-poster",
    span: "L273",
    evidence: "1895年贝格斯塔夫兄弟为朗特里可可公司（Rowntree Cocoa）设计的海报",
    confidence: "medium",
    claim_scope: "inferred_attributive",
    note: "与上一条同句、同署名。普莱德在内弟关系中是被指认的一方，署名同为合作体，判法同上。",
  },
  {
    id: "rel-starley-kinship",
    subject: "units/persons/john-kemp-starley",
    predicate: "kinship",
    object: "units/persons/john-starley",
    span: "L147",
    evidence: "他的叔叔约翰·斯塔里（John Starley，生卒年不详）是一位纺织机械制造商",
    confidence: "high",
    claim_scope: "direct",
    note: "「他的叔叔约翰·斯塔里」是直陈的亲缘称谓，两端卡齐（本章同批建卡），判 direct。方向按行文：主语约翰·肯普·斯塔里 → 对象约翰·斯塔里。kinship 的 reflexive=true，反向由 inverse 标签处理，不另建边。",
  },
  {
    id: "rel-nicholson-pryde-kinship",
    subject: "units/persons/william-nicholson",
    predicate: "kinship",
    object: "units/persons/james-pryde",
    span: "L273",
    evidence: "和他的内弟詹姆斯·普莱德（James Pryde, 1866—1941年）",
    confidence: "high",
    claim_scope: "direct",
    note: "「他的内弟詹姆斯·普莱德」是直陈姻亲称谓，主语承前指尼古尔森，判 direct。",
  },
];

const PREDICATE_GAP = [
  {
    id: "rel-cole-summerly-art-manufactures",
    subject: "units/persons/henry-cole",
    predicate: "creation",
    object: "units/institutions/summerly-art-manufactures",
    span: "L44",
    evidence: "1847年，科尔创建了英国最早的设计公司之一——萨默利艺术产品公司（Summerly's Art Manufactures）",
    note: "「科尔创建了……公司」是直陈的创办关系，主体明确；但对象是 institution，creation 的 range 只有 work/publication，16 条谓词中没有「创办机构」项。属谓词缺口（person→institution），与第 8 章「威治伍德建立伊特鲁里亚工厂」同一形态。",
  },
  {
    id: "rel-cole-south-kensington-museum",
    subject: "units/persons/henry-cole",
    predicate: "creation",
    object: "units/institutions/south-kensington-museum",
    span: "L95",
    evidence: "在那里，科尔建成了产品博物馆，1857年改称为南肯辛顿博物馆",
    note: "「科尔建成了产品博物馆」是直陈的建成关系；对象为 institution，creation 的 range 不含 institution，谓词表也无「建成/创建机构」项。缺口形态同上。另注：源文的「建成」所指是机构（博物馆）而非建筑，故未按 work 处理。",
  },
  {
    id: "rel-cole-department-of-science-and-art",
    subject: "units/persons/henry-cole",
    predicate: "creation",
    object: "units/institutions/department-of-science-and-art",
    span: "L95",
    evidence: "致力于组建一个新的实用艺术系，一年之 后改称为科学与艺术系",
    note: "「组建一个新的实用艺术系」是直陈的组建关系；对象为 institution，range 不符。注意该行「一年之 后」中间夹一空格（分栏断行残留），引文照录不改。",
  },
  {
    id: "rel-dyce-school-of-design",
    subject: "units/persons/william-dyce",
    predicate: "creation",
    object: "units/institutions/government-school-of-design",
    span: "L19",
    evidence: "威廉·戴斯（William Dyce, 1806—1864年）是一位著名教师和艺术家，他明确强调其位于伦敦的学校把重点放在装饰设计上",
    note: "源文只说他是一位教师、「其位于伦敦的学校」，是任职语义（person→institution），16 条谓词无「任职/任教」项。不建边，也不据「其学校」把学校认作他创办的——源文没有这样说。",
  },
  {
    id: "rel-mclan-female-school-of-design",
    subject: "units/persons/fanny-mclan",
    predicate: "creation",
    object: "units/institutions/female-school-of-design",
    span: "L21",
    evidence: "一所政府下设的女子设计学校于 1843 年在伦敦开学，校长是艺术家范尼·麦克兰（Fanny Mclan, 1814—1897 年）",
    note: "「校长是范尼·麦克兰」是任职语义，谓词表无「任职」项，登记缺口。同段「直到 1857 年疑似被迫离职之前，麦克兰一直担任校长职位」带「疑似」，是源文的不确定表述，只写入卡片 gaps。",
  },
  {
    id: "rel-redgrave-journal-editor",
    subject: "units/persons/richard-redgrave",
    predicate: "creation",
    object: "units/publications/design-and-manufactures-journal",
    span: "L69",
    evidence: "艺术家理查德·瑞德格瑞福作为杂志主编",
    note: "「作为杂志主编」是任职语义，谓词表无「主编/任职」项。他同时是《设计与制造学报》的作者之一（「普金和约翰·拉斯金等作者为……做出了贡献」），但源文未点名他写了哪一篇，投稿关系也无可指向的对象，故只登缺口、不建边。",
  },
  {
    id: "rel-semper-zurich-polytechnic",
    subject: "units/persons/gottfried-semper",
    predicate: "creation",
    object: "units/institutions/zurich-polytechnic",
    span: "L107",
    evidence: "并于1855年离开英国，到苏黎世联邦理工学院（Zurich Polytechnic）建筑学系任主任一职",
    note: "「任主任一职」是任职语义，谓词表无对应项。注意这不是「创办」——学院在他到任前已存在，源文写的是「任」，不能升格为 creation。",
  },
  {
    id: "rel-cole-employ-semper",
    subject: "units/persons/henry-cole",
    predicate: "creation",
    object: "units/persons/gottfried-semper",
    span: "L103",
    evidence: "科尔在世博会后接管艺术学校的行政权力，随即雇用了圈中好友森佩尔和欧文·琼斯（Owen Jones）等人做教师",
    note: "「雇用了……做教师」是雇佣关系（person→person），16 条谓词无「雇用/受雇」项，登记缺口。此条与上一条（森佩尔任苏黎世系主任）合起来说明：本章人物的职业关系密集，而谓词表缺的正是「任职/受雇」这一整类。",
  },
  {
    id: "rel-dunlop-pneumatic-tyre",
    subject: "units/persons/john-boyd-dunlop",
    predicate: "creation",
    object: "units/terms/pneumatic-tyre",
    span: "L147",
    evidence: "1888 年贝尔法斯特（Belfast）的 J. B. 邓禄普（J. B. Dunlop, 1840—1921 年）发明的充气轮胎",
    note: "「J. B. 邓禄普……发明的充气轮胎」是直陈的发明关系；但对象是 term（器类），creation 的 range 只有 work/publication。属谓词缺口（person→term），第 5—8 章已连续暴露同一缺口。",
  },
  {
    id: "rel-pugin-hardman-partnership",
    subject: "units/persons/pugin",
    predicate: "creation",
    object: "units/persons/john-hardman",
    span: "L63",
    evidence: "他与约翰·哈德曼（John Hardman）合伙开办了一家面向普通大众销售的金属工艺品加工厂",
    note: "「合伙开办」是合伙关系（person→person），16 条谓词无「合伙」项；且「开办了……工厂」的对象是 institution，两项都不成立。同句还写「与 J.G.克瑞斯（J.G.Crace）共同设计墙纸、纺织品和家具等产品」，对象是器类而非具名作品，故也不建 creation 边。",
  },
  {
    id: "rel-great-exhibition-crystal-palace",
    subject: "units/events/great-exhibition-1851",
    predicate: "creation",
    object: "units/works/crystal-palace",
    span: "L83",
    evidence: "博览会在一幢铁与玻璃制造的建筑中举行（图9.03）",
    note: "源文明写博览会「在一幢铁与玻璃制造的建筑中举行」，该建筑即水晶宫，属「事件→场所」语义。16 条谓词的 domain 均不含 event（creation/member_of/kinship/mentorship/commission/collection 全以 person 起头），登记为缺口。两端卡均在磁盘上，故不按端点缺失处理。",
  },
  {
    id: "rel-dixon-electroplating",
    subject: "units/institutions/james-dixon-and-sons",
    predicate: "creation",
    object: "units/procedures/electroplating",
    span: "L139",
    evidence: "这些公司都设有实验室，用来进行镀银工艺和合金材料生产的试验",
    note: "源文把工艺试验系于这些公司（「都设有实验室，用来进行……」），是「机构→工艺」语义；creation 的 subject 只有 person，range 也不含 procedure。谓词表另有 technique_of，但方向是「工艺→作品」，与本条相反，不得反用。",
  },
  {
    id: "rel-pears-bubbles",
    subject: "units/institutions/pears-soap",
    predicate: "commission",
    object: "units/works/bubbles-millais",
    span: "L269",
    evidence: "他们从约翰·埃弗雷特·米莱斯爵士（Sir John Everett Millais）那里购买了一幅内容感性的绘画《泡泡》（Bubbles）",
    note: "源文的动词是「购买」而非「委托」——买的是既有画作，不是定制，因此这连委托关系本身都不成立；退一步说，commission 的 domain 只有 person，皮尔斯是 institution，也无处安放。两重不成立，登记为缺口而不硬凑 commission，理由写在这里以备复核。",
  },
];

const BLOCKED = [
  {
    id: "rel-collins-woman-in-white",
    subject: "units/persons/wilkie-collins",
    predicate: "creation",
    object_text: "《白衣女郎》原著小说（未立卡）",
    span: "L267",
    evidence: "为威尔基·柯林斯(Wilkie Collins)的《白衣女郎》(The Woman in White)改编剧绘制的宣传画",
    blocked_by: ["missing_object_card"],
    note: "源文只以「威尔基·柯林斯的《白衣女郎》」表示所属，未写「柯林斯写了《白衣女郎》」；原著小说的 publication 卡未建（本章只为改编剧海报 woman-in-white-poster 立了 work 卡，二者不是同一对象）。按候选池语义登记为端点缺失，不建边。",
    unblock_action: "补建 units/publications/the-woman-in-white 后改建 creation 边，claim_scope 只能判 inferred_attributive（所属格，无创作动词）。注意不得把海报卡当原著端点——那会把「为改编剧绘制的宣传画」误挂成「小说」。",
  },
  {
    id: "rel-larson-chain-drive-bicycle",
    subject: "units/persons/j-j-larson",
    predicate: "creation",
    object_text: "第一辆链传动自行车（未立卡）",
    span: "L147",
    evidence: "第一辆连接前后轮的链传动自行车由另一位英国人 J. J. 拉尔森（J. J. Larson，生卒年不详）发明",
    blocked_by: ["missing_object_card"],
    note: "「由……拉尔森发明」是直陈的发明关系，主体卡已建；但对象是「第一辆链传动自行车」这一具体器物，本章未立卡（只立了器类 term `penny-farthing`，那是高轮车，不是这辆），故登记端点缺失。",
    unblock_action: "补建 units/works/chain-drive-bicycle 后改建 creation 边，claim_scope 判 direct。若改用 term 承接（把「链传动自行车」当器类），则跌回 person→term 的谓词缺口，不能建边。",
  },
  {
    id: "rel-john-starley-tricycle",
    subject: "units/persons/john-starley",
    predicate: "creation",
    object_text: "第一辆三轮车（未立卡）",
    span: "L147",
    evidence: "在 1876 年申请了第一辆三轮车的专利并投入生产",
    blocked_by: ["missing_object_card"],
    note: "源文写他「申请了第一辆三轮车的专利并投入生产」，创作／制造关系可成立，但对象「第一辆三轮车」未立卡。注意动词是「申请专利＋投入生产」，两者都不是「设计」，即使补建对象卡，claim_scope 也只能判 direct_with_generalization 或 inferred_attributive，不能判 direct。",
    unblock_action: "补建 units/works/first-tricycle 后改建，并在判读中记明「专利≠创作」这层偏差（本章不给它升格为 direct 的理由）。",
  },
];

const candidates = JSON.parse(readFileSync("knowledge/relations/_candidates.json", "utf8"));
const relations = JSON.parse(readFileSync("knowledge/relations/relations.json", "utf8"));
const reviewPath = "knowledge/relations/_reviews.jsonl";
const reviews = readFileSync(reviewPath, "utf8").split(/\r?\n/).filter(Boolean);

// 引文自检（fail-closed）：evidence 是手写的，最容易出现「读着像源文、实际源文没有」的句子。
// 建边前逐条回查：span 命中的行里，evidence 的每一段（按「……」切分）都必须逐字出现。
const lines9 = readFileSync(SOURCE_PATH, "utf8").split(/\r?\n/);
const quoteErrors = [];
for (const item of [...EDGES, ...PREDICATE_GAP, ...BLOCKED]) {
  const lineNums = [...String(item.span).matchAll(/L(\d+)/g)].map((m) => Number(m[1]));
  if (lineNums.length === 0) {
    quoteErrors.push(`${item.id}: span 里没有行号 -> ${item.span}`);
    continue;
  }
  const cited = lineNums.map((n) => lines9[n - 1] ?? "");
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

// 端点自检：正式边的两端必须真的在磁盘上，且 slug 不得是「本章没建、以为建了」的。
import { existsSync } from "node:fs";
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
if (endpointErrors.length) {
  console.error(`ENDPOINT ERRORS (${endpointErrors.length}):`);
  for (const error of endpointErrors) console.error(`- ${error}`);
  process.exit(1);
}

// 归一化已写入的判读：谓词缺口的 kds_status 必须记 evidence_insufficient，
// 缺口信息写在候选的 contract_status（第 7 章已按此归一，本章沿用，保证重跑即收敛）。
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
        // check_relations：verdict=unsupported 一律记 evidence_insufficient；
        // 「这是谓词缺口」这层信息写在候选的 contract_status，不写进 kds_status。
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
      subject: rel.subject,
      predicate_candidate: rel.predicate,
      object_text: rel.object_text,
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

const pending = candidates.candidates.filter((c) => c.status === "candidate_predicate_pending").length;
const unsupported = candidates.candidates.filter((c) => c.status === "unsupported").length;
const blocked = candidates.candidates.filter((c) => c.status === "blocked_endpoint").length;
const gaps = candidates.candidates.filter((c) => c.status === "unsupported" && c.contract_status === "predicate_gap").length;
candidates.generated = DATE;
candidates.note = `${relations.edges.length} 条 formal_kds；${pending} 条 candidate_predicate_pending（判读 verdict=pending）；${unsupported} 条 unsupported（判读 kds_status 多为 evidence_insufficient，其中 ${gaps} 条为 predicate_gap）；${blocked} 条 blocked_endpoint（谓词已登记、端点卡缺失，只登记不建边）。候选谓词登记在 predicates.candidates.yml，不是 KDS 44 条的一部分，不得计入 44，也不得用于 formal_kds 边。`;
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
    `candidates=${candidates.candidates.length} reviews=${reviews.length} pending=${pending} unsupported=${unsupported} blocked=${blocked} ` +
    `predicate_gap=${gaps}`,
);
