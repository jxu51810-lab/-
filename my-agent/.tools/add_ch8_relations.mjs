// 第 8 章关系层注入器（幂等）。
// 21 条正式边（全部 creation）+ 9 条谓词缺口登记（不建边）。
//
// 本章的特殊性：33 条「创作者/作者」在内容层被 CC-01 挡住（创作者只进关系层），
// 所以本章的 creation 边不是「顺手补几条」，而是这些字段唯一合法的新家。
// 因此每条边的 note 都要写清两件事：① 源文用的是哪个动词（著/发表/发表宣传册/绘制/推出/设计），
// ② 该动词算不算「创作」——「所属≠创作」「发表≠创作」「推出≠创作」都要判 inferred_attributive。
//
// 谓词缺口的 9 例延续第 5–7 章的同一形态：发明者→term/procedure、建立者→institution。
// creation 的 domain 只有 person，range 只有 work/publication；term / procedure / institution 不在 range 内。
import { readFileSync, writeFileSync } from "node:fs";

const SOURCE_ID = "world-design-history-ch8";
const DATE = "2026-12-05";
const SOURCE_PATH = "sources/world-design-history-ch8/full.md";

const EDGES = [
  {
    id: "rel-smith-wealth-of-nations",
    subject: "units/persons/adam-smith",
    predicate: "creation",
    object: "units/publications/wealth-of-nations",
    span: "L26",
    evidence: "1776年，亚当·斯密（Adam Smith）在其开创性的政治经济学著作《国富论》（The Wealth of Nations）中称赞自由市场是资本主义这一新经济体系的核心。",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "源文用「在其开创性的政治经济学著作《国富论》中」，是所属格而非「著/写」动词。沿用第 7 章莫利纳《西墨双语词典》的判法：所属≠创作，判 inferred_attributive；confidence 取 high，因为「其……著作」的指代没有任何歧义。",
  },
  {
    id: "rel-trevithick-catch-me-who-can",
    subject: "units/persons/richard-trevithick",
    predicate: "creation",
    object: "units/works/catch-me-who-can",
    span: "L32",
    evidence: "1808 年，特里维西克设计了一种改进型引擎，即曾在伦敦展示的“谁能抓住我号”（the Catch-Me-Who-Can）",
    confidence: "high",
    claim_scope: "direct",
    note: "「设计了一种改进型引擎，即……『谁能抓住我号』」——「设计」是创作动词，「即」把引擎与展名等同起来，主语承前句的特里维西克，判 direct。注意该作品是展出用的实验车，不是商品机车。",
  },
  {
    id: "rel-stephenson-rocket",
    subject: "units/persons/george-stephenson",
    predicate: "creation",
    object: "units/works/rocket",
    span: "L42",
    evidence: "1829年，他和儿子罗伯特（Robert）一起推出了新式机车“火箭号”（Rocket），并以每小时36英里的速度赢得了这条线路的竞争。",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "源文用「推出了」，是发布/投产语义，不是「设计/制造」。按「推出≠创作」判 inferred_attributive。另记两件事：① 源文写作「他和儿子罗伯特一起」——是父子合作，本库只有乔治的卡，罗伯特的端点缺失，故只建单人边，合作者一事写在此处而不另立边；② 本章 L30 又说「特里维西克和史蒂芬孙……他们发明了第一台铁路机车」，与其说是「火箭号」的创作归属，不如说是对一代人的总称，不并入本边。",
  },
  {
    id: "rel-chippendale-gentlemans-director",
    subject: "units/persons/thomas-chippendale",
    predicate: "creation",
    object: "units/publications/gentleman-and-cabinet-makers-director",
    span: "L91",
    evidence: "1754年，他发表了著名的宣传册《绅士与木匠指导》（Gentleman and Cabinet-Maker's Director），向公众介绍了数百件风格各异的本土家具。",
    confidence: "medium",
    claim_scope: "inferred_attributive",
    note: "源文用「发表了」——发表属出版行为，与「创作」不是同一件事（第 6、7 章已登记「出版者→印本」谓词缺口）。但同一段又说「其本人也并不负责所有设计工作」，说明该册的图样有他人参与。故按「发表≠创作」判 inferred_attributive，confidence 只取 medium，不因书名与他同名就升格。",
  },
  {
    id: "rel-flaxman-dancing-hours",
    subject: "units/persons/john-flaxman",
    predicate: "creation",
    object: "units/works/dancing-hours",
    span: "L124",
    evidence: "如在其《舞蹈时刻》（Dancing Hours，图8.06）中所展示的，弗拉克斯曼的浮雕品是基于他临摹的希腊花瓶绘画以及古典题材的古代绘画。",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「在其《舞蹈时刻》中」＋「弗拉克斯曼的浮雕品」，两处所属格指向同一人，无创作动词，判 inferred_attributive。该句同时说明其设计来源（临摹希腊花瓶绘画），已写入卡片的 design_analysis，不重复计入关系层。",
  },
  {
    id: "rel-bewick-quadrupeds",
    subject: "units/persons/thomas-bewick",
    predicate: "creation",
    object: "units/publications/general-history-of-quadrupeds",
    span: "L415",
    evidence: "他在1790年出版发行了自己的巨著《四足动物通史》（A General History of Quadrupeds）",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「出版发行了自己的巨著」——「自己的」是明确的所有格，但动词是「出版发行」而非「著」，按「出版≠创作」判 inferred_attributive。",
  },
  {
    id: "rel-bewick-british-birds",
    subject: "units/persons/thomas-bewick",
    predicate: "creation",
    object: "units/publications/history-of-british-birds",
    span: "L415",
    evidence: "并分别在1797年和1804年出版了两卷《英国鸟类史》（History of British Birds）",
    confidence: "medium",
    claim_scope: "inferred_attributive",
    note: "与上一条同句、同一主语（「他」），但这一处连「自己的」都没有，只有「出版了」。confidence 因此降一档取 medium。注意 L415 行首是版权行「版权信息：Beinecke Rare Book and Manuscript Library, Yale University」，正文主语「本人是一名观鸟爱好者」被印在图注之后，行内切裂已登记在 source-record。",
  },
  {
    id: "rel-cruikshank-warren-ad",
    subject: "units/persons/george-cruikshank",
    predicate: "creation",
    object: "units/works/warren-shoe-polish-advertisement",
    span: "L438",
    evidence: "插画师乔治·克鲁克山（George Cruikshank, 1792—1878年）绘制了这则广告。",
    confidence: "high",
    claim_scope: "direct",
    note: "「绘制了这则广告」是直陈的创作动词，「这则广告」回指本图，判 direct。**取文时的坑**：L438 行首被版权行「版权信息：Courtesy The Newberry Library, Chicago, ruggles_24_01」挤掉了一个「查」字，原文应为「……为查尔斯·狄更斯（Charles Dickens）小说画插图闻名的插画师」，故引文不能从「为查尔斯」起，只能从「插画师」起。",
  },
  {
    id: "rel-hogarth-rakes-progress",
    subject: "units/persons/william-hogarth",
    predicate: "creation",
    object: "units/works/rakes-progress",
    span: "L442",
    evidence: "英国版画家威廉·荷加斯（William Hogarth, 1697—1764年）是当时商店传单印刷雕刻工中的佼佼者之一，他的代表作是系列组画和讽刺版画《浪子回头》（A Rake's Progress，完成于1732—1735年间）。",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「他的代表作是……《浪子回头》」是所属格，无创作动词，判 inferred_attributive。该句先以「英国版画家」点明身份，故本边主体无歧义。",
  },
  {
    id: "rel-playfair-commercial-atlas",
    subject: "units/persons/william-playfair",
    predicate: "creation",
    object: "units/publications/commercial-and-political-atlas",
    span: "L532",
    evidence: "他在1786年出版的里程碑式作品《商业与政治图解》（Commercial and Political Atlas）中应用了称之为“线性算法”（lineal arithmetic）的柱形统计图",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「他在1786年出版的里程碑式作品《商业与政治图解》」——有「他」＋「作品」，属所属格；动词仍是「出版」，判 inferred_attributive。",
  },
  {
    id: "rel-playfair-statistical-breviary",
    subject: "units/persons/william-playfair",
    predicate: "creation",
    object: "units/publications/statistical-breviary",
    span: "L541",
    evidence: "他在1801年的《统计学摘要》（Statistical Breviary）中将其应用于展现土耳其帝国1789年前在亚洲、欧洲和非洲的领土比例",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「他在1801年的《统计学摘要》中」——只有时间状语与所有格，无动词，判 inferred_attributive。此句是饼状图首次应用的出处。",
  },
  {
    id: "rel-cugnot-steam-tricycle",
    subject: "units/persons/nicolas-joseph-cugnot",
    predicate: "creation",
    object: "units/works/cugnot-steam-tricycle",
    span: "L588",
    evidence: "尼古拉斯·约瑟夫·古诺（Nicolas-Joseph Cugnot, 1725—1804 年）是一位法国军事工程师，他制造了被认为是第一辆真正机动车的蒸汽三轮车（图 8.15）。",
    confidence: "high",
    claim_scope: "direct",
    note: "「他制造了……蒸汽三轮车」是直陈的制造动词，判 direct。注意「被认为是第一辆真正机动车」是源文的评价（且带「被认为」），属学术判断而非事实断言，已写入卡片的 academic_significance，不写进本边 evidence。",
  },
  {
    id: "rel-fournier-manuel-typographique",
    subject: "units/persons/pierre-simon-fournier",
    predicate: "creation",
    object: "units/publications/manuel-typographique-fournier",
    span: "L610",
    evidence: "其巅峰代表作是1764年出版的《排版指南》（Manuel Typographique，图8",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「其巅峰代表作是……《排版指南》」——所属格＋「代表作」，无创作动词，判 inferred_attributive。引文止于「图8」是因为源文在该处被图号切断（图注接在下一行），不是漏字。",
  },
  {
    id: "rel-bodoni-manuale",
    subject: "units/persons/giambattista-bodoni",
    predicate: "creation",
    object: "units/publications/bodoni-manuale-tipografico",
    span: "L659",
    evidence: "博多尼的遗孀和员工在其去世后于1818年将其遗作以两卷本形式出版，命名为《排版指南》（图8.18），和之前法国富尼尔·勒·热纳的出版物同名以表敬意。",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「其遗作」是所属格；出版者是遗孀与员工，不是博多尼本人，故本边的对象是「他留下的稿子」，不是「1818 年那个印本」——这层区别写在这里，避免把出版行为误挂到他名下。另注：他与富尼尔·勒·热纳的同名是「以表敬意」的主动选择，不是巧合，已写入卡片的 related_ku。",
  },
  {
    id: "rel-pimenov-guriev-service",
    subject: "units/persons/nikolai-pimenov",
    predicate: "creation",
    object: "units/works/guriev-service",
    span: "L676",
    evidence: "皮姆诺夫创造了一整套十分正式的西餐具，并由帝国总理府总理正式将其命名为古里耶夫西餐具（Guriev service）。",
    confidence: "high",
    claim_scope: "direct",
    note: "「创造了一整套……西餐具」是直陈创作动词，判 direct。**本句是全库少见的「创作与命名分属两人」**：创造者是皮姆诺夫，命名者是帝国总理府总理——命名行为不构成创作，故不并入本边，也不另建 named_after 边（命名者无卡）。",
  },
  {
    id: "rel-peter-vedomosti",
    subject: "units/persons/peter-the-great",
    predicate: "creation",
    object: "units/publications/vedomosti",
    span: "L693",
    evidence: "彼得大帝在1703年创建并编辑了第一份不配插图的俄文报纸《新闻》（Vedomosti）。",
    confidence: "high",
    claim_scope: "direct",
    note: "「创建并编辑了……报纸」是直陈创作动词（且是双重角色），判 direct。同段还说「这份报纸由1533年成立的国立莫斯科印刷厂（Moscow Print Yard）印制出版」——印制者是机构，属「出版者→印本」谓词缺口，不并入本边。",
  },
  {
    id: "rel-colt-colt-revolver",
    subject: "units/persons/samuel-colt",
    predicate: "creation",
    object: "units/works/colt-revolver",
    span: "L735",
    evidence: "武器制造商萨缪尔·柯尔特（Samuel Colt, 1814—1862年）继续对通用零部件生产系统进行改良。他的产品是一种左轮手枪，其弹药转轮在击发后自动旋转（图8.21）。",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「他的产品是一种左轮手枪」是所属格，无创作动词，判 inferred_attributive。图注 L725「图 8.21：萨缪尔·柯尔特，左轮手枪，1840 年」是同一种归属的图注形式，不另立边。",
  },
  {
    id: "rel-fulton-clermont",
    subject: "units/persons/robert-fulton",
    predicate: "creation",
    object: "units/works/clermont",
    span: "L763",
    evidence: "图 8.23：罗伯特·富尔顿，“克莱蒙特号”，蒸汽轮船，约 1807 年。",
    confidence: "medium",
    claim_scope: "inferred_attributive",
    note: "**本边只有图注可依**：正文 L757 只说「成功设计出第一艘商用蒸汽轮船」，未点船号；把「富尔顿」与「克莱蒙特号」连起来的是这条图注的并列署名。图注署名是博物馆式归属，按 inferred_attributive 判，confidence 取 medium——不是怀疑归属，而是证据形态弱（图注而非正文陈述）。",
  },
  {
    id: "rel-adam-syon-house",
    subject: "units/persons/robert-adam",
    predicate: "creation",
    object: "units/works/syon-house",
    span: "L74",
    evidence: "作为新晋富人阶层室内装饰设计师，亚当操刀了如塞昂宫（Syon House）和奥斯特利庄园（Osterley Park）的项目。",
    confidence: "medium",
    claim_scope: "inferred_attributive",
    note: "「亚当操刀了……的项目」——「操刀」是口语化的主持/主导，不是「设计/建造」这类可核动词；且原句把身份限定为「室内装饰设计师」，故他能被归属的是室内装饰，不是建筑本体。判 inferred_attributive、confidence medium。本句一个字段值拆成两条边（塞昂宫、奥斯特利庄园），CC-01 登记用 relation_ids。",
  },
  {
    id: "rel-adam-osterley-park",
    subject: "units/persons/robert-adam",
    predicate: "creation",
    object: "units/works/osterley-park",
    span: "L74",
    evidence: "作为新晋富人阶层室内装饰设计师，亚当操刀了如塞昂宫（Syon House）和奥斯特利庄园（Osterley Park）的项目。",
    confidence: "medium",
    claim_scope: "inferred_attributive",
    note: "与 rel-adam-syon-house 同句同判，见该边说明。",
  },
  {
    id: "rel-armytage-social-history",
    subject: "units/persons/armytage",
    predicate: "creation",
    object: "units/publications/armytage-social-history-of-engineering",
    span: "L810",
    evidence: "此时期科技进步的大量资料参阅了W.H.G.阿米蒂奇（W. H. G. Armytage）的简洁却信息量极丰富的《工程社会史》（A Social History of Engineering）一书中科技史和工程史部分",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「阿米蒂奇的……《工程社会史》」是所属格，无创作动词，判 inferred_attributive。阿米蒂奇的卡建在第 7 章（同一作者跨章复用），本边不重复建卡。",
  },
];

// 谓词缺口：语义在源文是清楚的，但 16 条 KDS 谓词里没有对应项，只登记不建边。
const PREDICATE_GAP = [
  {
    id: "rel-hargreaves-spinning-jenny",
    subject: "units/persons/james-hargreaves",
    predicate: "creation",
    object: "units/terms/spinning-jenny",
    span: "L22",
    evidence: "首先是詹姆斯·哈格里夫斯（James Hargreave, 1720—1778年）1764年发明的珍妮纺纱机",
    note: "源文「1764年发明的珍妮纺纱机」是直陈的发明关系，语义毫无疑义；不成立的是契约层——对象是器类（term），而 creation 的 range 只有 work/publication。属谓词缺口，与第 5–7 章「发明者→term」同一形态。",
  },
  {
    id: "rel-arkwright-water-frame",
    subject: "units/persons/richard-arkwright",
    predicate: "creation",
    object: "units/terms/water-frame",
    span: "L22",
    evidence: "理查德·阿克莱特（Richard Arkwright, 1732—1792年）发明的依靠水力驱动的水力纺纱机更为高效",
    note: "同一句里源文先说「阿克莱特……发明的水力纺纱机」，紧接又说「据推测，阿克莱特很可能不是纺织机械的发明人，但从应用推广上来说他是最成功的」——**源文自相矛盾**。两说并列保留：既不改字，也不因此删掉该句。除谓词缺口（person→term）外，本条还因证据内部冲突而不宜建边。",
  },
  {
    id: "rel-whitney-cotton-gin",
    subject: "units/persons/eli-whitney",
    predicate: "creation",
    object: "units/terms/cotton-gin",
    span: "L717",
    evidence: "惠特尼轧棉机发明于1793年",
    note: "「惠特尼轧棉机发明于1793年」以冠名称谓表归属，语义清楚；object 是 term，creation 的 range 不含 term，属谓词缺口。另注：L717 还说「在发明轧棉机后，惠特尼申请了专利」，专利记录是同义的第三方旁证，但同样受 range 限制。",
  },
  {
    id: "rel-stanhope-stanhope-press",
    subject: "units/persons/charles-stanhope",
    predicate: "creation",
    object: "units/terms/stanhope-press",
    span: "L547",
    evidence: "直到1799年查尔斯·斯坦霍普勋爵（Lord Charles Stanhope, 1753—1816年）才对印刷机设计做出重大改良，即用铸铁零件来制造印刷机",
    note: "源文用「做出重大改良」——是改良不是创作，16 条谓词里既无「改良」也无「发明」；且对象是器类（term）。双重不成立，判谓词缺口（并记 evidence 层面的动词偏差）。",
  },
  {
    id: "rel-koenig-steam-cylinder-press",
    subject: "units/persons/friedrich-koenig",
    predicate: "creation",
    object: "units/terms/steam-cylinder-press",
    span: "L549",
    evidence: "德国印刷匠弗雷德里希·康尼格（Friedrich Koenig, 1774—1833年）发明的蒸汽滚筒印刷机在印刷速度上取得了重大突破",
    note: "「康尼格……发明的蒸汽滚筒印刷机」是直陈发明关系，谓词语义清楚；不成立的是 range（person→term）。属谓词缺口。",
  },
  {
    id: "rel-senefelder-lithography",
    subject: "units/persons/alois-senefelder",
    predicate: "creation",
    object: "units/procedures/lithography",
    span: "L553",
    evidence: "德国演员、剧作家阿罗斯·塞尼菲尔德（Alois Senefelder, 1771—1834年）大约在1796年发明了这项技术",
    note: "「发明了这项技术」——「这项技术」回指前句的平版印刷，是直陈的发明关系；但对象是 procedure，creation 的 range 只有 work/publication，属谓词缺口（person→procedure），与第 5、6 章的「发明者→工艺」同一形态。",
  },
  {
    id: "rel-mccormick-grain-reaper",
    subject: "units/persons/cyrus-mccormick",
    predicate: "creation",
    object: "units/terms/grain-reaper",
    span: "L739",
    evidence: "赛勒斯·麦克尔米克（Cyrus McCormicj, 1809—1884年）都分别于1833年和1834年独立生产了相互竞争的收割机产品",
    note: "源文用「独立生产」而不是「发明」——生产≠创作，动词层面本就不足；对象又是器类（term），range 也不符。双重不成立，判谓词缺口，并在此记明动词偏差，不以缺口掩盖证据问题。",
  },
  {
    id: "rel-watt-steam-engine",
    subject: "units/persons/james-watt",
    predicate: "creation",
    object: "units/terms/steam-engine",
    span: "L20",
    evidence: "之后经詹姆斯·瓦特（1736—1819年）改良成为一种性能更好的机器",
    note: "源文写「经瓦特改良成为」——改良不是创作，16 条谓词无「改良/改进」项；对象是 term，range 亦不符。本条正是「谓词缺口表缺『改良』一项」的典型例：瓦特在本书里的角色是改进者而非发明者，不能硬套 creation。",
  },
  {
    id: "rel-wedgwood-etruria",
    subject: "units/persons/josiah-wedgwood",
    predicate: "creation",
    object: "units/institutions/etruria",
    span: "L122",
    evidence: "威治伍德在斯塔福德郡建立伊特鲁里亚工厂（Etruria）",
    note: "「建立伊特鲁里亚工厂」——建立者是清楚的；但对象是 institution，creation 的 range 不含 institution，16 条谓词里也没有「建立/创办」项。属谓词缺口（person→institution）。",
  },
];

const candidates = JSON.parse(readFileSync("knowledge/relations/_candidates.json", "utf8"));
const relations = JSON.parse(readFileSync("knowledge/relations/relations.json", "utf8"));
const reviewPath = "knowledge/relations/_reviews.jsonl";
const reviews = readFileSync(reviewPath, "utf8").split(/\r?\n/).filter(Boolean);

// 引文自检（fail-closed）：evidence 是手写的，最容易出现「凭印象写一句源文里没有的话」。
// 建边前逐条回查：span 命中的行里，evidence 的每一段（按「……」切分）都必须逐字出现。
// 第 7 章首轮靠这条拦下 3 条，本章沿用且不许关掉。
const lines8 = readFileSync(SOURCE_PATH, "utf8").split(/\r?\n/);
const quoteErrors = [];
for (const item of [...EDGES, ...PREDICATE_GAP]) {
  const lineNums = [...String(item.span).matchAll(/L(\d+)/g)].map((m) => Number(m[1]));
  if (lineNums.length === 0) {
    quoteErrors.push(`${item.id}: span 里没有行号 -> ${item.span}`);
    continue;
  }
  const cited = lineNums.map((n) => lines8[n - 1] ?? "");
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

// 归一化已写入的判读：早期版本把谓词缺口的 kds_status 写成了 predicate_gap，
// 与 check_relations 的规则冲突。这里就地改正，保证重跑即收敛。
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
const k8 = new Set(candidates.candidates.filter((c) => c.source_id === SOURCE_ID).map((c) => c.id));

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
        reason: `${edge.note}KDS ${edge.predicate} 允许 person→work/publication；本边两端卡类型相符。`,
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
    k8.add(rel.id);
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
        // check_relations 的规则：verdict=unsupported 的判读，kds_status 一律记 evidence_insufficient；
        // 「这是谓词缺口」这层信息写进候选记录的 contract_status，不写进 kds_status（第 7 章已按此归一）。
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

const pending = candidates.candidates.filter((c) => c.status === "candidate_predicate_pending").length;
const unsupported = candidates.candidates.filter((c) => c.status === "unsupported").length;
const blocked = candidates.candidates.filter((c) => c.status === "blocked_endpoint").length;
candidates.generated = DATE;
candidates.note = `${relations.edges.length} 条 formal_kds；${pending} 条 candidate_predicate_pending（判读 verdict=pending）；${unsupported} 条 unsupported（判读 kds_status 多为 evidence_insufficient，其中 ${candidates.candidates.filter((c) => c.status === "unsupported" && c.contract_status === "predicate_gap").length} 条为 predicate_gap）；${blocked} 条 blocked_endpoint（谓词已登记、端点卡缺失，只登记不建边）。候选谓词登记在 predicates.candidates.yml，不是 KDS 44 条的一部分，不得计入 44，也不得用于 formal_kds 边。`;
relations.generated = DATE;
relations.candidate_relations_pending = pending;
relations.evidence_insufficient_relations = unsupported;
relations.insufficient_by_reason = {
  evidence_insufficient: candidates.candidates.filter(
    (c) => c.status === "unsupported" && (c.contract_status ?? "evidence_insufficient") === "evidence_insufficient",
  ).length,
  predicate_gap: candidates.candidates.filter((c) => c.status === "unsupported" && c.contract_status === "predicate_gap").length,
};

writeFileSync("knowledge/relations/_candidates.json", `${JSON.stringify(candidates, null, 2)}\n`, "utf8");
writeFileSync("knowledge/relations/relations.json", `${JSON.stringify(relations, null, 2)}\n`, "utf8");
writeFileSync(reviewPath, `${reviews.join("\n")}\n`, "utf8");
console.log(
  `added_edges=${addedEdges} added_candidates=${addedCands} edges=${relations.edges.length} ` +
    `candidates=${candidates.candidates.length} reviews=${reviews.length} pending=${pending} unsupported=${unsupported} blocked=${blocked} ` +
    `predicate_gap=${relations.insufficient_by_reason.predicate_gap}`,
);
