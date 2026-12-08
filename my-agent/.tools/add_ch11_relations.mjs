// 第 11 章关系层注入器（幂等，从 ch12 同纪律改写）。
// 只写 KDS 16 谓词能覆盖的边；创办/受雇/接管/机构创作/场馆设计等登记谓词缺口；
// 端点未立卡的创作/委托登记 blocked_endpoint，不硬凑边。
// 与 ch12 的差异：blocked 允许缺 object（object_text 单独登记，blocked_by 写 missing_object_card）。
// 所有 evidence 用 q() 从源文行内取，落盘前逐段回查；凭印象写错会当场拦下。
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const SOURCE_ID = "world-design-history-ch11";
const DATE = "2026-12-06";
const SOURCE_PATH = "sources/world-design-history-ch11/full.md";
const lines = readFileSync(SOURCE_PATH, "utf8").split(/\r?\n/);
function q(n, start, end = start) {
  const s = lines[n - 1] ?? "";
  const i = s.indexOf(start);
  if (i < 0) throw new Error(`q(L${n}) start not found: ${start}`);
  const j = s.indexOf(end, i);
  if (j < 0) throw new Error(`q(L${n}) end not found: ${end}`);
  return s.slice(i, Math.max(j + end.length, i + start.length));
}

const manifest = JSON.parse(readFileSync("knowledge/batch/ch11-manifest.json", "utf8"));
const kuName = new Map();
for (const card of manifest.cards) {
  const title = readFileSync(card.card, "utf8").match(/^title:\s*"([^"]+)"/m)?.[1] ?? card.slug;
  kuName.set(card.ku_id, title);
}
const titleCache = new Map();
const nameOf = (ku) => {
  if (kuName.has(ku)) return kuName.get(ku);
  if (!titleCache.has(ku)) {
    const path = `knowledge/${ku}.md`;
    titleCache.set(ku, existsSync(path) ? (readFileSync(path, "utf8").match(/^title:\s*"([^"]+)"/m)?.[1] ?? ku) : ku);
  }
  return titleCache.get(ku);
};

const EDGES = [
  {
    id: "rel-gustave-eiffel-eiffel-tower",
    subject: "units/persons/gustave-eiffel", predicate: "creation",
    object: "units/works/eiffel-tower", span: "L36",
    evidence: q(36, "由工程师亚历山大-古斯塔夫·埃菲尔", "构想的高耸铁塔"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "正文「由……埃菲尔构想的高耸铁塔」为所属格句式，判 inferred_attributive；图注（L42）同为「人名，作品名，年份」署名，与此互证。",
  },
  {
    id: "rel-ferdinand-dutert-galerie-des-machines-1889",
    subject: "units/persons/ferdinand-dutert", predicate: "creation",
    object: "units/works/galerie-des-machines-1889", span: "L36",
    evidence: q(36, "由建筑师费尔南德·杜特", "合作设计的巨大的机械馆"),
    confidence: "high", claim_scope: "direct",
    note: "「由建筑师费尔南德·杜特……和工程师维克多·康泰明……合作设计的巨大的机械馆」有限陈述，判 direct。",
  },
  {
    id: "rel-victor-contamin-galerie-des-machines-1889",
    subject: "units/persons/victor-contamin", predicate: "creation",
    object: "units/works/galerie-des-machines-1889", span: "L36",
    evidence: q(36, "和工程师维克多·康泰明", "合作设计的巨大的机械馆"),
    confidence: "high", claim_scope: "direct",
    note: "同上一句，康泰明以工程师身份并列署名，判 direct。",
  },
  {
    id: "rel-edouard-charton-magasin-pittoresque",
    subject: "units/persons/edouard-charton", predicate: "creation",
    object: "units/publications/magasin-pittoresque", span: "L64",
    evidence: q(64, "由艾多德·查顿", "创办"),
    confidence: "high", claim_scope: "direct",
    note: "「由艾多德·查顿……创办」是明确创办动词，对象为 publication，判 direct（同 ch12 托韦兹成立《新装饰艺术》先例）。",
  },
  {
    id: "rel-jean-gigoux-gil-blas",
    subject: "units/persons/jean-gigoux", predicate: "creation",
    object: "units/publications/gil-blas", span: "L68",
    evidence: q(68, "该书有让·吉吉斯", "所画的600幅插图"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「该书有……所画的600幅插图」为插图归属句式，判 inferred_attributive。",
  },
  {
    id: "rel-tony-johannot-don-quichotte-1836",
    subject: "units/persons/tony-johannot", predicate: "creation",
    object: "units/publications/don-quichotte-1836", span: "L68",
    evidence: q(68, "该书有托尼·约翰诺", "绘制的接近800幅插图"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「该书有……绘制的接近800幅插图」为插图归属句式，判 inferred_attributive；L70「为……所画海报」与图注（L78）同此署名，互证。",
  },
  {
    id: "rel-ernest-maindron-les-affiches-illustres",
    subject: "units/persons/ernest-maindron", predicate: "creation",
    object: "units/publications/les-affiches-illustres", span: "L86",
    evidence: q(86, "他出版了一部关于现代海报的书", "）"),
    confidence: "high", claim_scope: "direct",
    note: "「他出版了一部关于现代海报的书《插图海报》（Les Afches Illustrés）」是有限动词陈述；书名拼写 Afches 为源文 OCR 形照录，判 direct。",
  },
  {
    id: "rel-toulouse-lautrec-moulin-rouge-poster",
    subject: "units/persons/toulouse-lautrec", predicate: "creation",
    object: "units/works/moulin-rouge-poster", span: "L94",
    evidence: q(94, "劳特累克的第 一张海报", "所画的"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「劳特累克的第一张海报是1891年为《红磨坊》所画的」为判断句加归属结构，判 inferred_attributive；「第 一张」版面空格照录；图注（L100）署名互证。",
  },
  {
    id: "rel-theophile-alexandre-steinlen-guillot-brothers-milk-poster",
    subject: "units/persons/theophile-alexandre-steinlen", predicate: "creation",
    object: "units/works/guillot-brothers-milk-poster", span: "L104",
    evidence: q(104, "斯泰因勒经常让他", "消毒牛奶的海报上"),
    confidence: "high", claim_scope: "direct",
    note: "「把她画在1894年为吉略特兄弟公司消毒牛奶的海报上」是有限动词陈述，判 direct；「让他 的小女儿」版面空格照录；图注（L110）标 1895 年与正文 1894 年异，卡片 gaps 已登记，不取舍。",
  },
  {
    id: "rel-michael-thonet-thonet-chair-no-14",
    subject: "units/persons/michael-thonet", predicate: "creation",
    object: "units/works/thonet-chair-no-14", span: "L181",
    evidence: q(181, "图 11.08：迈克尔·索耐特，第 14 号椅", "1859 年"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "图注为「人名，作品名，年份」署名句式，判 inferred_attributive；正文（L186）「最能代表索耐特设计战略和哲学的是第14号椅」互证。",
  },
  {
    id: "rel-johann-poppe-kaiser-wilhelm-der-grosse",
    subject: "units/persons/johann-poppe", predicate: "creation",
    object: "units/works/kaiser-wilhelm-der-grosse", span: "L153",
    evidence: q(153, "由著名建筑师约翰·波佩", "所做的室内设计"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「由……波佩所做的室内设计」是所属格句式，判 inferred_attributive；设计对象是船的内部而非整船。",
  },
  {
    id: "rel-malling-hansen-skrivekugle",
    subject: "units/persons/malling-hansen", predicate: "creation",
    object: "units/works/skrivekugle", span: "L300",
    evidence: q(300, "由一位名为马林·汉森的牧师", "开发"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「由……开发的」为所属格句式，判 inferred_attributive；图注（L311）署名互证（汉森连写号异写照录）。",
  },
  {
    id: "rel-emilio-treves-lillustrazione-italiana",
    subject: "units/persons/emilio-treves", predicate: "creation",
    object: "units/publications/lillustrazione-italiana", span: "L276",
    evidence: q(276, "由艾米利·特乌斯", "1873年在米兰创办"),
    confidence: "high", claim_scope: "direct",
    note: "「由艾米利·特乌斯……1873年在米兰创办」是明确创办动词，判 direct。",
  },
  {
    id: "rel-ambroise-firmin-didot-didot-greek-typeface-1805",
    subject: "units/persons/ambroise-firmin-didot", predicate: "creation",
    object: "units/works/didot-greek-typeface-1805", span: "L392",
    evidence: q(392, "迪多特完成于1805年的", "字体在至少一个世纪里"),
    confidence: "high", claim_scope: "inferred_attributive",
    note: "「迪多特完成于1805年的字体」为所属格句式，判 inferred_attributive；图注（L410）署名互证。",
  },
  {
    id: "rel-josef-lobmeyr-1792-ludwig-lobmeyr-kinship",
    subject: "units/persons/josef-lobmeyr-1792", predicate: "kinship",
    object: "units/persons/ludwig-lobmeyr", span: "L199",
    evidence: q(199, "他和同样是设计师的儿子路德维格", "）"),
    confidence: "high", claim_scope: "direct",
    note: "「他和同样是设计师的儿子路德维格」是明确的父子关系，判 direct。",
  },
  {
    id: "rel-josef-lobmeyr-1792-josef-lobmeyr-1828-kinship",
    subject: "units/persons/josef-lobmeyr-1792", predicate: "kinship",
    object: "units/persons/josef-lobmeyr-1828", span: "L199",
    evidence: q(199, "罗伯麦的另一个儿子", "）"),
    confidence: "high", claim_scope: "direct",
    note: "「罗伯麦的另一个儿子，也是叫约瑟夫」是明确的父子关系，判 direct；同名父子以生年区分卡。",
  },
  {
    id: "rel-friedrich-krupp-alfred-krupp-kinship",
    subject: "units/persons/friedrich-krupp", predicate: "kinship",
    object: "units/persons/alfred-krupp", span: "L143",
    evidence: q(143, "在弗里德里克·克虏伯", "他的儿子阿尔弗雷德"),
    confidence: "high", claim_scope: "direct",
    note: "「弗里德里克·克虏伯去世之后，他的儿子阿尔弗雷德」是明确的父子关系，判 direct。",
  },
  {
    id: "rel-alfred-krupp-fritz-krupp-kinship",
    subject: "units/persons/alfred-krupp", predicate: "kinship",
    object: "units/persons/fritz-krupp", span: "L149",
    evidence: q(149, "这促使阿尔弗雷德的儿子弗里茨", "）"),
    confidence: "high", claim_scope: "direct",
    note: "「阿尔弗雷德的儿子弗里茨」是明确的父子关系，判 direct。",
  },
];

const PREDICATE_GAP = [
  { id: "gap-boileau-eiffel-bon-marche-interior", subject: "units/persons/louis-charles-boileau", predicate: "creation", object: "units/institutions/bon-marche", span: "L28", evidence: q(28, "是由著名建筑师路易斯－查尔斯·布洛瓦", "合作设计的"), note: "「用钢铁和玻璃构建起现代化室内的蓬马歇，是由……布洛瓦……与……埃菲尔……合作设计的」设计语义明确，但设计对象（蓬马歇的室内）未立 work 卡，库内端点只有机构卡，creation 的 range 只有 work|publication；布洛瓦与埃菲尔两条设计语义合并登记为一条缺口，不硬凑边。" },
  { id: "gap-michael-thonet-gebruder-thonet-founder", subject: "units/persons/michael-thonet", predicate: "founded", object: "units/institutions/gebruder-thonet", span: "L172", evidence: q(172, "下一年里，他创建了一家公司", "（Gebrüder Thonet）"), note: "「他创建了一家公司」对象是 institution，谓词表无机构类创办边，不建边。" },
  { id: "gap-josef-lobmeyr-1792-j-l-lobmeyr-founder", subject: "units/persons/josef-lobmeyr-1792", predicate: "founded", object: "units/institutions/j-l-lobmeyr", span: "L199", evidence: q(199, "由天才玻璃设计师约瑟夫·罗伯麦", "成立的玻璃制造厂"), note: "「由……于1823年成立的玻璃制造厂」创办对象是 institution，谓词缺口；不建边。" },
  { id: "gap-ignac-sustala-sustala-and-company-founder", subject: "units/persons/ignac-sustala", predicate: "founded", object: "units/institutions/sustala-and-company", span: "L236", evidence: q(236, "是由伊格奈克·苏斯塔拉", "在1850年创办"), note: "「由伊格奈克·苏斯塔拉……在1850年创办」创办对象是 institution，谓词缺口；不建边。" },
  { id: "gap-emil-ritter-von-skoda-skoda-works-founder", subject: "units/persons/emil-ritter-von-skoda", predicate: "founded", object: "units/institutions/skoda-works", span: "L226", evidence: q(226, "由艾米·瑞特·凡·斯柯达", "创办的工厂"), note: "「由……创办的工厂」为所属格创办句式，对象是 institution，谓词缺口；不建边。" },
  { id: "gap-ignacio-porro-ofcina-salmoiraghi-founder", subject: "units/persons/ignacio-porro", predicate: "founded", object: "units/institutions/ofcina-salmoiraghi", span: "L266", evidence: q(266, "它是由一位发明棱镜双筒望远镜的前军官伊格纳西奥·保罗", "约于1865年创建"), note: "「由……约于1865年创建」创办对象是 institution，谓词缺口；不建边。" },
  { id: "gap-werner-siemens-siemens-halske-cofounder", subject: "units/persons/werner-siemens", predicate: "founded", object: "units/institutions/siemens-halske", span: "L131", evidence: q(131, "工程师及创办人之一，维纳·西门子", "）"), note: "「工程师及创办人之一」为联名创办的成员身份，谓词表无对应项；不建边。" },
  { id: "gap-august-borsig-borsig-locomotive-works", subject: "units/persons/august-borsig", predicate: "founded", object: "units/institutions/borsig-locomotive-works", span: "L117", evidence: q(117, "最成功的企业之一是奥古斯都·博西格", "的机车厂"), note: "「奥古斯都·博西格的机车厂」仅所属格，创办/所有语义为反推，谓词表亦无对应项；只登记不建边。" },
  { id: "gap-angelo-salmoiraghi-ofcina-salmoiraghi-takeover", subject: "units/persons/angelo-salmoiraghi", predicate: "directed", object: "units/institutions/ofcina-salmoiraghi", span: "L266", evidence: q(266, "公司被他的一个学生安吉拉·萨马拉奇", "接管"), note: "「公司被……接管」为所有权/接管语义，谓词表无对应项；不建边。" },
  { id: "gap-alfred-krupp-kiel-shipyard-acquisition", subject: "units/persons/alfred-krupp", predicate: "acquired", object: "units/institutions/kiel-shipyard", span: "L149", evidence: q(149, "在1896年购买基尔造船厂", "）"), note: "「购买基尔造船厂」为收购语义，谓词表无对应项；不建边。" },
  { id: "gap-north-german-lloyd-kaiser-wilhelm-der-grosse-commission", subject: "units/institutions/north-german-lloyd", predicate: "commission", object: "units/works/kaiser-wilhelm-der-grosse", span: "L151", evidence: q(151, "促使北德国劳埃德公司向什切青（Stettin）的伏尔甘船厂（Vulcan Shipyards）预订了", "德国的第一艘大型远洋客轮"), note: "「预订」是明确委托动词，但委托方为 institution，commission 的 domain 只有 person（委托方为机构缺口）；不建边。" },
  { id: "gap-edouard-charton-tour-du-monde-publisher", subject: "units/persons/edouard-charton", predicate: "published", object: "units/publications/tour-du-monde", span: "L66", evidence: q(66, "艾多德·查顿", "开始出版"), note: "「开始出版《世界旅行》」出版语义谓词表无对应项（出版者→印本缺口）；创办《如画杂志》已按 creation 建 direct 边，出版行为另记。" },
  { id: "gap-hungarian-applied-arts-society-muveszi-ipar-founder", subject: "units/institutions/hungarian-applied-arts-society", predicate: "creation", object: "units/publications/muveszi-ipar", span: "L216", evidence: q(216, "在协会成立当年创办协会杂志", "）"), note: "「在协会成立当年创办协会杂志」创办方为 institution，creation 的 domain 只有 person；不建边。" },
  { id: "gap-rudolf-eitelberger-austrian-museum-architect-director", subject: "units/persons/rudolf-eitelberger", predicate: "designed", object: "units/institutions/austrian-museum-of-art-and-industry", span: "L195", evidence: q(195, "后者的建筑师是鲁道夫·埃特尔伯格", "他成为博物馆的最初负责人"), note: "「后者的建筑师是……」「他成为博物馆的最初负责人」建筑师与首任负责人民语义，谓词表无对应项；不建边。" },
  { id: "gap-teophilus-hansen-j-l-lobmeyr-employment", subject: "units/persons/teophilus-hansen", predicate: "employed_by", object: "units/institutions/j-l-lobmeyr", span: "L201", evidence: q(201, "在为公司工作的设计师中，有丹麦建筑师西奥菲勒斯·汉森", "）"), note: "「在为公司工作的设计师中」受雇语义谓词表无对应项（任职／受雇缺口）；不建边。" },
  { id: "gap-friedrich-von-schmidt-j-l-lobmeyr-employment", subject: "units/persons/friedrich-von-schmidt", predicate: "employed_by", object: "units/institutions/j-l-lobmeyr", span: "L201", evidence: q(201, "罗伯麦公司的其他设计师有建筑师弗里德里克·凡·施密特", "）"), note: "同上；「罗伯麦公司的其他设计师」为受雇归属，不建边。" },
  { id: "gap-josef-von-storck-j-l-lobmeyr-employment", subject: "units/persons/josef-von-storck", predicate: "employed_by", object: "units/institutions/j-l-lobmeyr", span: "L201", evidence: q(201, "约瑟夫·凡·施多尔克", "）"), note: "同上；施多尔克并列于「罗伯麦公司的其他设计师」句，不建边。" },
  { id: "gap-johann-poppe-north-german-lloyd-employment", subject: "units/persons/johann-poppe", predicate: "employed_by", object: "units/institutions/north-german-lloyd", span: "L153", evidence: q(153, "波佩是北部德国劳埃德远洋公司", "首席室内设计师"), note: "「波佩是……首席室内设计师」任职语义谓词表无对应项；不建边。" },
  { id: "gap-aleardo-terzi-officine-grafiche-ricordi-employment", subject: "units/persons/aleardo-terzi", predicate: "employed_by", object: "units/institutions/officine-grafiche-ricordi", span: "L280", evidence: q(280, "他最初是著名的米兰海报公司", "的海报设计师"), note: "「他最初是……的海报设计师」受雇语义谓词缺口；雇主卡复用 ch12 `officine-grafiche-ricordi`，不重建。" },
  { id: "gap-achille-beltrame-officine-grafiche-ricordi-employment", subject: "units/persons/achille-beltrame", predicate: "employed_by", object: "units/institutions/officine-grafiche-ricordi", span: "L282", evidence: q(282, "阿雷多·特兹一样", "做一名海报艺术家"), note: "「他同阿雷多·特兹一样，也曾在……公司做一名海报艺术家」受雇语义谓词缺口；不建边。" },
  { id: "gap-achille-beltrame-la-domenica-del-corriere-illustrator", subject: "units/persons/achille-beltrame", predicate: "illustrated", object: "units/publications/la-domenica-del-corriere", span: "L282", evidence: q(282, "主要是由画家阿奇·贝尔特拉姆", "绘制"), note: "「这些插图……主要是由画家阿奇·贝尔特拉姆绘制」插图作者→期刊语义谓词表无对应项；不建边。" },
  { id: "gap-skoda-works-skoda-machine-gun-1893-creation", subject: "units/institutions/skoda-works", predicate: "creation", object: "units/works/skoda-machine-gun-1893", span: "L226", evidence: q(226, "生产了一种给奥地利陆军的", "新型机枪"), note: "机构作创作者的 creation：谓词表 domain 只有 [person]（第 7—10 章同判），只记缺口不硬凑边；图注（L232）「斯柯达机枪，1893 年」互证。" },
  { id: "gap-sustala-and-company-prasident-car-creation", subject: "units/institutions/sustala-and-company", predicate: "creation", object: "units/works/prasident-car", span: "L236", evidence: q(236, "制造出", "的苏斯塔拉公司"), note: "「制造出『总裁』的苏斯塔拉公司」机构作创作者，creation 的 domain 不符；只记缺口不建边。" },
  { id: "gap-ansaldo-ansaldo-locomotive-1880-creation", subject: "units/institutions/ansaldo", predicate: "creation", object: "units/works/ansaldo-locomotive-1880", span: "L250", evidence: q(250, "桑佩多纳（Sampierdarena）的安萨尔多（Ansaldo）厂", "生产了大部分"), note: "「安萨尔多厂生产了大部分」机构作创作者，creation 的 domain 不符；只记缺口不建边；图注（L256）「安萨尔多火车头，1880 年」互证。" },
  { id: "gap-arabia-porcelain-factory-arabia-decorative-vase-1902-creation", subject: "units/institutions/arabia-porcelain-factory", predicate: "creation", object: "units/works/arabia-decorative-vase-1902", span: "L320", evidence: q(320, "阿拉比瓷器厂最终创造了自己的特色", "装饰花瓶"), note: "「阿拉比瓷器厂……系列化生产的……装饰花瓶」机构作创作者，creation 的 domain 不符；只记缺口不建边；图注（L328）「阿拉比陶瓷，陶花瓶，1902 年」互证。" },
  { id: "gap-martin-nyrop-nordic-exposition-hall-design", subject: "units/persons/martin-nyrop", predicate: "creation", object: "units/events/nordic-industrial-agricultural-art-exhibition-1888", span: "L298", evidence: q(298, "这次博览会的主场馆是由丹麦设计师马丁·厄若普", "年）设计"), note: "「主场馆是由……厄若普设计」对象是 event（场馆建筑未立卡），creation 的 range 只有 work/publication；两端卡均在磁盘上，故不按端点缺失处理，记谓词缺口。" },
  { id: "gap-johann-poppe-nordwestdeutsche-ausstellung-hall-design", subject: "units/persons/johann-poppe", predicate: "creation", object: "units/events/nordwestdeutsche-gewerbe-und-industrieausstellung-1890", span: "L153", evidence: q(153, "他还为1890年的西北德国贸易与工艺博览会", "设计了场馆建筑"), note: "「设计了场馆建筑」对象是 event，creation 的 range 不含 event（事件→场所类缺口）；不建边。" },
];

const BLOCKED = [
  { id: "blocked-kensavik-carved-pine-chair", subject_text: "拉斯·肯萨维可", predicate: "creation", object: "units/works/kensavik-carved-pine-chair-1900", span: "L294", evidence: q(294, "图 11.12：拉斯·肯萨维可，维京或龙风格雕绘松木椅", "1900 年"), note: "图注「拉斯·肯萨维可，维京或龙风格雕绘松木椅」署名归属清晰，但创作者未立 person 卡，端点缺失，只登记不建边。", blocked_by: ["missing_subject_card"], unblock_action: "待补肯萨维可 person 卡后再建 creation 边。" },
  { id: "blocked-emperor-ferdinand-banquet-table", subject: "units/persons/emperor-ferdinand", subject_text: "费迪南皇帝", predicate: "commission", object_text: "巨大的餐桌（1835 年，未立卡）", span: "L199", evidence: q(199, "1835年为费迪南皇帝", "生产了一个巨大的餐桌"), note: "「1835年为费迪南皇帝生产了一个巨大的餐桌」委托语义明确，但委托对象（餐桌）未立 work 卡，端点缺失，只登记不建边。", blocked_by: ["missing_object_card"], unblock_action: "待补餐桌 work 卡后再建 commission 边。" },
  { id: "blocked-franz-josef-coronation-service", subject: "units/persons/franz-josef", subject_text: "法兰茨·约瑟夫皇帝", predicate: "commission", object_text: "加冕典礼宴会服务（1848 年委托，未立卡）", span: "L199", evidence: q(199, "1848年得到了一份为法兰茨·约瑟夫", "设计加冕典礼宴会服务的委托"), note: "「得到了一份为……皇帝设计加冕典礼宴会服务的委托」委托语义明确，但委托对象未立卡，端点缺失，只登记不建边。", blocked_by: ["missing_object_card"], unblock_action: "待补加冕典礼宴会服务 work 卡后再建 commission 边。" },
  { id: "blocked-werner-siemens-generator", subject: "units/persons/werner-siemens", subject_text: "维纳·西门子", predicate: "creation", object_text: "发电机（1866 年发明，未立卡）", span: "L131", evidence: q(131, "维纳·西门子（Werner Siemens, 1816—1892年）发明了", "发电机"), note: "「维纳·西门子……发明了发电机」发明语义明确，但发电机未立卡，端点缺失，只登记不建边。", blocked_by: ["missing_object_card"], unblock_action: "待补发电机 work/procedure 卡后再建 creation 边。" },
  { id: "blocked-alexander-graham-bell-telephone", subject: "units/persons/alexander-graham-bell", subject_text: "亚历山大·格雷厄姆·贝尔", predicate: "creation", object_text: "电话机原型（未立卡）", span: "L131", evidence: q(131, "以亚历山大·格雷厄姆·贝尔", "发明的电话机原型"), note: "「以亚历山大·格雷厄姆·贝尔……发明的电话机原型为基础」发明语义明确，但电话机原型未立卡，端点缺失，只登记不建边。", blocked_by: ["missing_object_card"], unblock_action: "待补电话机 work 卡后再建 creation 边。" },
  { id: "blocked-zipernowsky-dery-blathy-transformer", subject_text: "齐博洛夫斯基、戴瑞与布莱希", predicate: "creation", object_text: "长距离配电变压器（约1885年发明，未立卡）", span: "L220", evidence: q(220, "与另外两位电器工程师米科萨·戴瑞", "齐博洛夫斯基发明了用于长距离配电的变压器"), note: "「齐博洛夫斯基发明了用于长距离配电的变压器」发明语义明确（三位工程师联名），但变压器未立卡，端点缺失，只登记不建边。", blocked_by: ["missing_object_card"], unblock_action: "待补变压器 work/procedure 卡后再为三位发明人分别建 creation 边。" },
  { id: "blocked-teophilus-hansen-parliament-hall", subject: "units/persons/teophilus-hansen", subject_text: "西奥菲勒斯·汉森", predicate: "creation", object_text: "奥地利议会大厅（环城大道，未立卡）", span: "L201", evidence: q(201, "他是位于环城大道上的奥地利议会大厅", "的设计师"), note: "「他是位于环城大道上的奥地利议会大厅的设计师」设计语义明确，但议会大厅未立卡，端点缺失，只登记不建边。", blocked_by: ["missing_object_card"], unblock_action: "待补议会大厅 work 卡后再建 creation 边。" },
  { id: "blocked-greek-founders-philiki-etaireia", subject_text: "一群希腊人", predicate: "creation", object: "units/institutions/philiki-etaireia", span: "L364", evidence: q(364, "该组织由一群希腊人", "创建"), note: "「该组织由一群希腊人创建」创办语义明确，但创办方是群体而非已立卡 person，端点缺失，只登记不建边（创办语义本身亦是谓词缺口，登记谓词以最接近的 creation 记）。", blocked_by: ["missing_subject_card"], unblock_action: "待补具体创办人 person 卡后再议创办边；机构类创办在谓词表中仍无对应项。" },
  { id: "blocked-milan-manufacturers-societa-incorragiamento", subject_text: "一群米兰制造商", predicate: "creation", object: "units/institutions/societa-incorragiamento-milano", span: "L262", evidence: q(262, "一群米兰制造商在1851年成立了", "）"), note: "「一群米兰制造商在1851年成立了……协会」创办语义明确，但创办方是群体而非已立卡 person，端点缺失，只登记不建边（创办语义本身亦是谓词缺口，登记谓词以最接近的 creation 记）。", blocked_by: ["missing_subject_card"], unblock_action: "待补具体创办人 person 卡后再议创办边；机构类创办在谓词表中仍无对应项。" },
];

// 引文自检：evidence 按「……」切片，逐片必须逐字出现在所引行内。
const quoteErrors = [];
for (const item of [...EDGES, ...PREDICATE_GAP, ...BLOCKED]) {
  const lineNums = [...String(item.span).matchAll(/L(\d+)/g)].map((m) => Number(m[1]));
  if (lineNums.length !== 1) { quoteErrors.push(`${item.id}: span 必须只命中一行`); continue; }
  const cited = lines[lineNums[0] - 1] ?? "";
  for (const segment of String(item.evidence).split("……")) {
    const text = segment.trim();
    if (text && !cited.includes(text)) quoteErrors.push(`${item.id}: 引文不在 ${item.span} -> ${text.slice(0, 60)}`);
  }
}
if (quoteErrors.length) {
  console.error(`QUOTE ERRORS (${quoteErrors.length}):`);
  for (const e of quoteErrors) console.error(`- ${e}`);
  process.exit(1);
}

// 端点自检：正式边与谓词缺口两端必须存在；blocked 至少一端缺失，出现的端点必须存在。
const endpointErrors = [];
for (const item of [...EDGES, ...PREDICATE_GAP]) {
  for (const key of ["subject", "object"]) {
    if (!existsSync(`knowledge/${item[key]}.md`)) endpointErrors.push(`${item.id}: ${key} 卡不存在 -> ${item[key]}`);
  }
}
for (const item of BLOCKED) {
  if (!item.subject && !item.subject_text) endpointErrors.push(`${item.id}: subject 与 subject_text 均缺`);
  if (!item.object && !item.object_text) endpointErrors.push(`${item.id}: object 与 object_text 均缺`);
  if (!Array.isArray(item.blocked_by) || !item.blocked_by.length) endpointErrors.push(`${item.id}: 缺 blocked_by`);
  const both = ["subject", "object"].every((key) => item[key] && existsSync(`knowledge/${item[key]}.md`));
  if (both) endpointErrors.push(`${item.id}: 两端端点卡都已存在，不得再挂 blocked（应改建边）`);
  for (const key of ["subject", "object"]) {
    if (item[key] && !existsSync(`knowledge/${item[key]}.md`)) endpointErrors.push(`${item.id}: ${key} 卡路径写了但不存在 -> ${item[key]}`);
  }
}
if (endpointErrors.length) {
  console.error(`ENDPOINT ERRORS (${endpointErrors.length}):`);
  for (const e of endpointErrors) console.error(`- ${e}`);
  process.exit(1);
}

const candidates = JSON.parse(readFileSync("knowledge/relations/_candidates.json", "utf8"));
const relations = JSON.parse(readFileSync("knowledge/relations/relations.json", "utf8"));
const reviewPath = "knowledge/relations/_reviews.jsonl";
const reviews = readFileSync(reviewPath, "utf8").split(/\r?\n/).filter(Boolean);
const haveCand = new Set(candidates.candidates.map((c) => c.id));
const haveEdge = new Set(relations.edges.map((e) => e.relation_id));
const haveReview = new Set(reviews.map((line) => JSON.parse(line).relation_id));
let addedEdges = 0, addedCands = 0;

for (const edge of EDGES) {
  if (!haveCand.has(edge.id)) {
    candidates.candidates.push({ id: edge.id, subject: edge.subject, predicate_candidate: edge.predicate, object: edge.object, source_id: SOURCE_ID, source_span: edge.span, evidence: edge.evidence, status: "formal_kds", contract_status: "kds_16", note: edge.note });
    addedCands++;
  }
  if (!haveEdge.has(edge.id)) {
    relations.edges.push({ relation_id: edge.id, subject: edge.subject, predicate: edge.predicate, object: edge.object, source_id: SOURCE_ID, source_span: edge.span, evidence: edge.evidence, confidence: edge.confidence, claim_scope: edge.claim_scope });
    addedEdges++;
  }
  if (!haveReview.has(edge.id)) {
    reviews.push(JSON.stringify({ relation_id: edge.id, predicate: edge.predicate, verdict: "supported", reviewed: true, review_method: "KDS_16_semantic_reading", contract: "kds-16", domain_range_ok: true, kds_status: "covered", claim_scope: edge.claim_scope, reason: `${edge.note}KDS ${edge.predicate} 的 domain/range 与本边两端卡类型相符。`, source_id: SOURCE_ID, source_span: edge.span }));
  }
}
for (const gap of PREDICATE_GAP) {
  if (!haveCand.has(gap.id)) { candidates.candidates.push({ id: gap.id, subject: gap.subject, predicate_candidate: gap.predicate, object: gap.object, source_id: SOURCE_ID, source_span: gap.span, evidence: gap.evidence, status: "unsupported", contract_status: "predicate_gap", note: gap.note }); addedCands++; }
  if (!haveReview.has(gap.id)) reviews.push(JSON.stringify({ relation_id: gap.id, predicate: gap.predicate, verdict: "unsupported", reviewed: true, review_method: "KDS_16_semantic_reading", contract: "kds-16", kds_status: "evidence_insufficient", domain_range_ok: false, claim_scope: "source_claim", reason: gap.note, source_id: SOURCE_ID, source_span: gap.span }));
}
for (const rel of BLOCKED) {
  if (!haveCand.has(rel.id)) {
    const cand = { id: rel.id, predicate_candidate: rel.predicate, source_id: SOURCE_ID, source_span: rel.span, evidence: rel.evidence, status: "blocked_endpoint", contract_status: "kds_16", blocked_by: rel.blocked_by, note: rel.note, unblock_action: rel.unblock_action };
    if (rel.subject) cand.subject = rel.subject; else cand.subject_text = rel.subject_text;
    if (rel.object) cand.object = rel.object; else cand.object_text = rel.object_text;
    candidates.candidates.push(cand); addedCands++;
  }
  if (!haveReview.has(rel.id)) reviews.push(JSON.stringify({ relation_id: rel.id, predicate: rel.predicate, verdict: "blocked", reviewed: true, review_method: "KDS_16_semantic_reading", contract: "kds-16", kds_status: "endpoint_missing", domain_range_ok: false, claim_scope: "source_claim", reason: rel.note, source_id: SOURCE_ID, source_span: rel.span }));
}

// 卡片关系段回写：只改本章受边/缺口影响的卡，口径由关系层派生。
const ch11Ku = new Set(manifest.cards.map((c) => c.ku_id));
const noteById = new Map(candidates.candidates.map((c) => [c.id, c.note]));
const byEndpoint = new Map();
const pushTo = (ku, item) => { if (!ch11Ku.has(ku)) return; if (!byEndpoint.has(ku)) byEndpoint.set(ku, []); byEndpoint.get(ku).push(item); };
for (const edge of relations.edges) {
  if (edge.source_id !== SOURCE_ID) continue;
  for (const [self, other, dir] of [[edge.subject, edge.object, "out"], [edge.object, edge.subject, "in"]]) {
    pushTo(self, { edge, other, dir });
  }
}
for (const gap of PREDICATE_GAP) for (const self of [gap.subject, gap.object]) pushTo(self, { gap });
for (const rel of BLOCKED) {
  if (rel.subject && ch11Ku.has(rel.subject)) pushTo(rel.subject, { blocked: rel });
  if (rel.object && ch11Ku.has(rel.object)) pushTo(rel.object, { blocked: rel });
}
const PRED_LABEL = { creation: "创作者", commission: "委托人", kinship: "亲缘" };
let rewritten = 0;
for (const card of manifest.cards) {
  const items = byEndpoint.get(card.ku_id) ?? [];
  if (!items.length) continue;
  const text = readFileSync(card.card, "utf8");
  const start = text.indexOf("## 关系");
  const end = text.indexOf("## 验证状态");
  if (start < 0 || end < 0 || end < start) throw new Error(`${card.slug}: 找不到关系段`);
  const out = [];
  for (const item of items) {
    if (item.edge) {
      const e = item.edge;
      const label = PRED_LABEL[e.predicate] ?? e.predicate;
      out.push(item.dir === "out"
        ? `- \`${e.predicate}\`（${label}）→ ${nameOf(item.other)}：${e.claim_scope}，${e.source_span}。${noteById.get(e.relation_id) ?? ""}`
        : `- ${nameOf(item.other)} → 本卡，\`${e.predicate}\`（${label}）：${e.claim_scope}，${e.source_span}。${noteById.get(e.relation_id) ?? ""}`);
    } else if (item.gap) {
      out.push(`- 未建边（谓词缺口 \`${item.gap.id}\`）：${item.gap.note}`);
    } else if (item.blocked) {
      out.push(`- 未建边（端点缺失 \`${item.blocked.id}\`）：${item.blocked.note}${item.blocked.unblock_action}`);
    }
  }
  const next = `${text.slice(0, start)}## 关系\n\n${out.join("\n")}\n\n${text.slice(end)}`;
  if (next !== text) { writeFileSync(card.card, next, "utf8"); rewritten++; }
}

const pending = candidates.candidates.filter((c) => c.status === "candidate_predicate_pending").length;
const unsupported = candidates.candidates.filter((c) => c.status === "unsupported").length;
const blockedCount = candidates.candidates.filter((c) => c.status === "blocked_endpoint").length;
const gapCount = candidates.candidates.filter((c) => c.status === "unsupported" && c.contract_status === "predicate_gap").length;
candidates.generated = DATE;
candidates.note = `${relations.edges.length} 条 formal_kds；${pending} 条 candidate_predicate_pending；${unsupported} 条 unsupported（其中 ${gapCount} 条 predicate_gap）；${blockedCount} 条 blocked_endpoint。`;
relations.generated = DATE;
relations.candidate_relations_pending = pending;
relations.evidence_insufficient_relations = unsupported;
relations.insufficient_by_reason = { evidence_insufficient: unsupported - gapCount, predicate_gap: gapCount };
writeFileSync("knowledge/relations/_candidates.json", `${JSON.stringify(candidates, null, 2)}\n`, "utf8");
writeFileSync("knowledge/relations/relations.json", `${JSON.stringify(relations, null, 2)}\n`, "utf8");
writeFileSync(reviewPath, `${reviews.join("\n")}\n`, "utf8");
console.log(`added_edges=${addedEdges} added_candidates=${addedCands} edges=${relations.edges.length} candidates=${candidates.candidates.length} reviews=${reviews.length} pending=${pending} unsupported=${unsupported} blocked=${blockedCount} predicate_gap=${gapCount} cards_rewritten=${rewritten}`);
