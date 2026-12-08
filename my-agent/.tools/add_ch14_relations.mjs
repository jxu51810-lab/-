// 第 14 章关系层注入：正式边 / 谓词缺口 / 端点缺失，幂等。
// 纪律：q() 双锚点取引文并逐段回查（verify 输出前逐段 includes）；
// 端点自检：正式边两端必须存在；blocked 的 object 必须存在、subject_text 必填。
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const SOURCE = "sources/world-design-history-ch14/full.md";
const lines = readFileSync(SOURCE, "utf8").split(/\r?\n/);
function q(n, start, end) {
  const s = lines[n - 1] ?? "";
  const i = s.indexOf(start);
  if (i < 0) throw new Error(`q(L${n}) start not found: ${start}`);
  const j = s.indexOf(end, i + start.length);
  if (j < 0) throw new Error(`q(L${n}) end not found: ${end}`);
  return s.slice(i, j + end.length);
}
const SRC = "world-design-history-ch14";
const PRED_LABEL = { creation: "创办／创作", kinship: "亲缘", mentorship: "师承", commission: "委托", preceded_by: "先于" };

// 正式边：[id部分, subject, object, predicate, span, claim_scope, evidence(逐字), note]
const E = [
  ["rm-wanzer-wanzer-lamp", "units/persons/rm-wanzer", "units/works/wanzer-lamp", "creation", "L55", "direct", q(55, "他创制了一种灯具，名为万纳灯", "足以用于烹调和照明"), "「他创制」直陈。"],
  ["rm-wanzer-wanzer-sewing-machine", "units/persons/rm-wanzer", "units/works/wanzer-sewing-machine", "creation", "L55", "inferred_attributive", q(55, "公司已生产出一百多万台自主型号的缝纫机，名为小万纳", "该型缝纫机于1862年投入生产"), "公司型号，归属格判 inferred。"],
  ["james-evans-cree-syllabic-hymn-book", "units/persons/james-evans", "units/publications/cree-syllabic-hymn-book", "creation", "L86", "direct", q(86, "它由卫理公会派牧师詹姆斯·埃文斯", "于 1841 年印刷出版"), "「由…印刷出版」直陈。"],
  ["john-allanson-anglo-american-magazine", "units/persons/john-allanson", "units/publications/anglo-american-magazine", "creation", "L90", "direct", q(90, "1852年，阿伦森办了两种画报", "它们是《英美杂志》"), "「阿伦森办了」直陈。"],
  ["frederick-brigden-sr-toronto-engraving-company", "units/persons/frederick-brigden-sr", "units/institutions/toronto-engraving-company", "creation", "L90", "direct", q(90, "于1877年在那里建立了多伦多刻版公司", "公司雇用了许多当地艺术家"), "「建立了」直陈。"],
  ["georges-edouard-desbarats-canadian-illustrated-news", "units/persons/georges-edouard-desbarats", "units/publications/canadian-illustrated-news", "creation", "L106", "direct", q(106, "于1869年将网版插图引入他的杂志《加拿大新闻画报》", "杂志的总部设在蒙特利尔"), "「他的杂志」＋引入直陈。"],
  ["william-leggo-canadian-illustrated-news", "units/persons/william-leggo", "units/publications/canadian-illustrated-news", "creation", "L106", "inferred_attributive", q(106, "与刻版师威廉·莱戈（William Leggo, 1830—1915年）合作，于1869年将网版插图引入", "《加拿大新闻画报》"), "合作格句式判 inferred。"],
  ["georges-edouard-desbarats-l-opinion-publique", "units/persons/georges-edouard-desbarats", "units/publications/l-opinion-publique", "creation", "L106", "inferred_attributive", q(106, "在1871年，德巴拉茨开始出版《加拿大新闻画报》的法国版本《民意》", "杂志"), "「开始出版」判 inferred。"],
  ["john-bengough-grip", "units/persons/john-bengough", "units/publications/grip", "creation", "L118", "direct", q(118, "由漫画家约翰·本戈（John Bengough, 1851—1923年）创立", "《格里普》在1873年至1894年之间出版"), "「由…创立」直陈。"],
  ["anson-mckim-a-mckim-company", "units/persons/anson-mckim", "units/institutions/a-mckim-company", "creation", "L102", "direct", q(102, "这促使安森·麦基姆", "创建了加拿大第一个广告代理公司"), "「创建了」直陈。"],
  ["charles-troedel-troedel-and-co", "units/persons/charles-troedel", "units/institutions/troedel-and-co", "creation", "L299", "direct", q(299, "1863年，他创立了自己的企业，称为绰德尔有限公司", "1910年后更名为绰德尔和库珀公司"), "「他创立」直陈。"],
  ["james-crossen-cobourg-car-works", "units/persons/james-crossen", "units/institutions/cobourg-car-works", "creation", "L33", "inferred_attributive", q(33, "克罗森的新企业——科堡车辆厂", "已日渐成为加拿大最大型的木质客运 和货运车厢的生产商了"), "「克罗森的新企业」所属格判 inferred。"],
  ["canadian-cycle-and-motor-company-russell-motor-car-company", "units/institutions/canadian-cycle-and-motor-company", "units/institutions/russell-motor-car-company", "creation", "L53", "direct", q(53, "1904年，公司开办了设在多伦多的罗素汽车公司", "并一直生产自己的汽车"), "「公司开办」直陈（机构创办）。"],
  ["frederick-york-wolseley-wolseley-shearing-machine-co", "units/persons/frederick-york-wolseley", "units/institutions/wolseley-shearing-machine-co", "creation", "L189", "direct", q(189, "1889年，他将企业迁往英国伯明翰，那里建立起沃尔斯利剪毛机有限公司", "剪毛机一直是在墨尔本的车间里生产的"), "「建立起」直陈。"],
  ["john-ridley-wheat-stripper", "units/persons/john-ridley", "units/works/wheat-stripper", "creation", "L175", "inferred_attributive", q(175, "和约翰·里德利（John Ridley, 1806—1887年）。里德利的模型获得了官方的认可", "这种马拉的机器首度展示于1843年"), "独立构想者之一，判 inferred。"],
  ["ap-mccormick-coolgardie-safe", "units/persons/ap-mccormick", "units/works/coolgardie-safe", "creation", "L177", "inferred_attributive", q(177, "它由A.P.麦考密克", "首度展示于1892年"), "展示者归属格判 inferred。"],
  ["john-furphy-furphy-water-cart", "units/persons/john-furphy", "units/works/furphy-water-cart", "creation", "L202", "direct", q(202, "它由经验丰富的车匠约翰·弗菲", "发明于 19 世纪 80 年代"), "「由…发明」直陈。"],
  ["hv-mckay-sunshine-harvester", "units/persons/hv-mckay", "units/persons/hv-mckay", null, null, null, null, null], // 占位删除
  ["melbourne-arts-crafts-group-arts-and-crafts-journal-melbourne", "units/institutions/melbourne-arts-crafts-group", "units/publications/arts-and-crafts-journal-melbourne", "creation", "L220", "direct", q(220, "在1895年，他们创建了一份名为《工艺美术》", "它一直持续到1898年"), "「他们创建」直陈。"],
  ["lucien-henry-australian-art-essay-henry", "units/persons/lucien-henry", "units/works/australian-art-essay-henry", "creation", "L250", "direct", q(250, "在作于1888年的文章《澳大利亚艺术》", "中，亨利品鉴了各种本土植物"), "「作于」直陈。"],
  ["livingston-hopkins-little-boy-from-manly", "units/persons/livingston-hopkins", "units/works/little-boy-from-manly", "creation", "L288", "direct", q(288, "《来自曼利的小男孩》（Little Boy from Manly）是他的作品之一", "这张画是联邦建立后年轻的澳大利亚民族的象征"), "「他的作品」直陈。"],
  ["jf-archibald-the-bulletin", "units/persons/jf-archibald", "units/publications/the-bulletin", "creation", "L286", "direct", q(286, "这家悉尼期刊是由两名新闻记者在1880年创建的，他们是J.F.阿奇博尔德", "和约翰·海恩斯"), "「由…创建」直陈。"],
  ["john-haynes-the-bulletin", "units/persons/john-haynes", "units/publications/the-bulletin", "creation", "L286", "direct", q(286, "这家悉尼期刊是由两名新闻记者在1880年创建的，他们是J.F.阿奇博尔德", "和约翰·海恩斯"), "「由…创建」直陈。"],
  ["blamire-young-oak-tea-poster", "units/persons/blamire-young", "units/works/oak-tea-poster", "creation", "L305", "direct", q(305, "他第一幅引起关注的作品是为栎树茶公司所作的海报", "它描绘了一对上层社会的夫妇"), "「他第一幅…作品」直陈。"],
  ["robert-coupland-harding-hardings-nz-almanac", "units/persons/robert-coupland-harding", "units/publications/hardings-nz-almanac", "creation", "L383", "direct", q(383, "1880年，他开始出版《哈丁新西兰年鉴》", "在书中示范了印刷的艺术"), "「他开始出版」直陈。"],
  ["robert-coupland-harding-typo-monthly", "units/persons/robert-coupland-harding", "units/publications/typo-monthly", "creation", "L385", "direct", q(385, "这就是《排字工：月报和文学评论》", "于1887年开始出版"), "哈丁创办（前文主语承接）判 direct。"],
  ["william-davidson-nz-refrigerated-meat-export", "units/persons/william-davidson", "units/procedures/nz-refrigerated-meat-export", "creation", "L338", "inferred_attributive", q(338, "加拿大人威廉·戴维森", "是这项事业的先驱"), "「先驱」判 inferred。"],
  ["arthur-dewhurst-riley-manual-technical-education-act", "units/persons/arthur-dewhurst-riley", "units/events/manual-technical-education-act", "creation", "L373", "inferred_attributive", q(373, "他的观念促进了1900年手工和技术教育法案的创立", "这项法案将更多的资源划拨给职业教育"), "「促进了…创立」判 inferred。"],
  ["norman-lindsay-lionel-lindsay", "units/persons/norman-lindsay", "units/persons/lionel-lindsay", "kinship", "L307", "direct", q(307, "诺尔曼·林赛（Norman Lindsay, 1879—1969年）以及他的哥哥莱昂内尔", "1874—1961年"), "「他的哥哥」直陈。"],
  ["ruby-lind-will-dyson", "units/persons/ruby-lind", "units/persons/will-dyson", "kinship", "L272", "direct", q(272, "但嫁给了威尔·戴森的画家和自由插画家鲁比·琳达·内·林赛", "还是为包括《牛虻》"), "「嫁给了」直陈（婚姻）。"],
  ["lucien-henry-lucien-dechaineaux", "units/persons/lucien-henry", "units/persons/lucien-dechaineaux", "mentorship", "L250", "direct", q(250, "他的影响通过他的学生们得以扩大，他们在毕业后相继成为装饰艺术家或教师。其中一个是吕西安·迪尚尼约", "他任教于塔斯马尼亚的朗塞斯顿技术学院"), "「他的学生…其中一个是」直陈。"],
  ["joseph-augustine-clarke-lewis-jarvis-harvey", "units/persons/joseph-augustine-clarke", "units/persons/lewis-jarvis-harvey", "mentorship", "L256", "direct", q(256, "他的一位名叫刘易斯·贾维斯·哈维", "学生后来在这所学校任教"), "「他的一位…学生」直陈。"],
  ["william-cornelius-van-horne-william-notman-and-son", "units/persons/william-cornelius-van-horne", "units/institutions/william-notman-and-son", "commission", "L132", "inferred_attributive", q(132, "范·霍恩也委托了蒙特利尔的一家摄影公司，威廉·诺特曼父子公司", "去拍摄西部草原以及穿越落基山脉的铁路线的建设场面"), "「委托了」直陈，判 inferred（委托契约细节无）→ 保守 direct？取 inferred。"],
];

// 谓词缺口（登记 contract_status=predicate_gap，不建边）
const GAPS = [
  ["james-goode-toronto-foundry-loc", "units/persons/james-goode", null, "creation", "L31", q(31, "第一台加拿大火车机车于1853年建造于杰姆斯·古德", "的多伦多铸铁厂"), "「杰姆斯·古德的多伦多铸铁厂」所属格；铸铁厂无卡。", "铸铁厂（object）无卡。"],
  ["great-western-railway-robinson-brake", "units/persons/w-a-robinson", null, "creation", "L31", q(31, "该系统由当时车间主管W.A.罗宾逊", "设计"), "刹车系统无作品卡。", "作品（object）无卡。"],
  ["leslie-brothers-rotary-snowplow", "units/institutions/leslie-brothers", "units/terms/rotary-snowplow", "creation", "L37", q(37, "但安大略的莱斯利兄弟公司要造出CPR可以拿去测试的工作模型", "还得要经过几个周期"), "工作模型≠雪犁本体，判缺口。", "谓词证据不足。"],
  ["massey-harris-merge", "units/institutions/massey-company", "units/institutions/massey-harris", "creation", "L47", q(47, "1891年，梅西公司与其主要竞争对手哈里斯公司合并，建立起梅西-哈里斯公司", "这两家公司掌控了加拿大农用机具产业的大半"), "合并＝KDS 16 谓词外（无 merger 谓词）。", "谓词缺口：合并/联合。"],
  ["henry-ruttan-ac", "units/persons/henry-ruttan", null, "creation", "L35", q(35, "亨利·拉坦（Henry Ruttan, 1792—1871年）为火车车厢设计了早期的空调系统", "他利用传统的水箱和散热器冷却空气"), "空调系统无作品卡。", "作品（object）无卡。"],
  ["smiths-stump-jump-plough", "units/works/stump-jump-plough", null, "creation", "L200", q(200, "垦荒犁，它由理查德（Richard, 1837—1919年）和克拉伦斯·史密斯", "于1876年首次向公众展示并引入市场"), "两位发明者未立卡（「理查德」全名源文未给）。", "person（object）无卡。"],
  ["harrison-ice-machine", "units/persons/james-harrison", null, "creation", "L187", q(187, "哈里森早期的冷冻设备实验产生了一种制冰机", "这位澳大利亚发明家是在英国获得产品专利的"), "制冰机无作品卡。", "作品（object）无卡。"],
  ["bull-ridley-stripper", "units/persons/john-ridley", "units/works/wheat-stripper", "creation", "L173", q(173, "它是几个人独立构想出来的，包括约翰·拉索尔·布尔（John Wrathall Bull, 1804—", " "), "布尔无卡（跨行切裂）。", "person（object）无卡。"],
  ["lucien-henry-town-hall-window", "units/persons/lucien-henry", null, "creation", "L321", q(321, "她出现在吕西安·亨利（Lucien Henry）在1888年设计的悉尼市政厅的彩色玻璃窗上", ""), "彩窗无作品卡。", "作品（object）无卡。"],
  ["samuel-thomas-gill-banknote", "units/persons/samuel-thomas-gill", null, "creation", "L309", q(309, "澳大拉西亚殖民银行委托他做纸币设计", "用它的素描刻版而成"), "银行无卡＋纸币无作品卡；兼 commission。", "institution／work（object）无卡。"],
  ["frederick-york-wolseley-shearing-machine", "units/persons/frederick-york-wolseley", null, "creation", "L189", q(189, "他们发明了一种机械羊毛剪", "使工人能够剪得更快"), "机械羊毛剪无作品卡。", "作品（object）无卡。"],
  ["harry-gill-south-australian-school", "units/persons/harry-gill", "units/institutions/south-australian-school-of-art", "creation", "L252", q(252, "1882年，哈里·吉尔", "担任院长"), "任职＝受雇/任职谓词缺口。", "谓词缺口：任职。"],
  ["bernard-hall-ngv", "units/persons/bernard-hall", null, "creation", "L222", q(222, "维多利亚国家美术馆总监伯纳德·霍尔", "基于讨论将一种实用美术课程引入国家美术馆各下属学校"), "任职谓词缺口；美术馆无卡。", "谓词缺口：任职。"],
  ["w-d-blatchly-tlc", "units/persons/w-d-blatchly", "units/institutions/toronto-lithographing-company", "creation", "L104", q(104, "包括首席插画师W.D.布罗切", "他的战争场面的绘画以石版画的形式流传各地"), "受雇/供职谓词缺口。", "谓词缺口：任职。"],
  ["jd-kelly-tlc", "units/persons/jd-kelly", "units/institutions/toronto-lithographing-company", "creation", "L104", q(104, "其他为公司工作的艺术家包括威廉·本戈", "J.D.凯利"), "受雇谓词缺口。", "谓词缺口：任职。"],
  ["cw-jefferys-tlc", "units/persons/cw-jefferys", "units/institutions/toronto-lithographing-company", "creation", "L104", q(104, "其他为公司工作的艺术家包括威廉·本戈", "C.W.杰弗里斯"), "受雇谓词缺口。", "谓词缺口：任职。"],
  ["jeh-mcdonald-tlc", "units/persons/jeh-mcdonald", "units/institutions/toronto-lithographing-company", "creation", "L104", q(104, "其他为公司工作的艺术家包括威廉·本戈", "J.E.H.麦 克唐纳"), "受雇谓词缺口。", "谓词缺口：任职。"],
  ["livingston-hopkins-bulletin", "units/persons/livingston-hopkins", "units/publications/the-bulletin", "creation", "L288", q(288, "作为《公报》的首席画家", "他专事几种内陆人的漫画形象"), "受雇谓词缺口。", "谓词缺口：任职。"],
  ["thomas-carrington-illustrated-australian-news", "units/persons/thomas-carrington", "units/publications/illustrated-australian-news", "creation", "L268", q(268, "但他也为《澳大利亚新闻画报》", "画插图"), "「为…画插图」＝投稿关系，无对应谓词。", "谓词缺口：投稿/供稿。"],
  ["norman-lindsay-police-posters", "units/persons/norman-lindsay", null, "creation", "L307", q(307, "他们的海报中有两张是给维多利亚警察部队做的，设计者都是诺尔曼·林赛和莱昂内尔·林赛", "其中一张名为“招之即来”"), "警察海报无作品卡。", "作品（object）无卡。"],
  ["george-ham-cpr-propaganda", "units/persons/george-ham", null, "creation", "L134", q(134, "汉姆后来建立了CPR的宣传部", "其职能为策划和实施促销计划"), "宣传部无机构卡。", "institution（object）无卡。"],
  ["thomas-brydone-davidson-employment", "units/persons/william-davidson", "units/persons/thomas-brydone", "creation", "L338", q(338, "戴维森有一 个名叫托马斯·布赖登", "的雇员"), "雇佣＝谓词缺口。", "谓词缺口：受雇。"],
  ["cpr-commission-ships", "units/institutions/canadian-pacific-railway", null, "commission", "L29", q(29, "该铁路公司决定建造三艘客货两用船，并将项目交给苏格兰造船厂", "它们比加拿大船厂在使用新的钢架结构技术方面条件更加成熟"), "苏格兰造船厂无卡。", "institution（object）无卡。"],
  ["george-lambert-australian-journal-cover", "units/persons/george-lambert", "units/publications/australian-journal", "creation", "L272", q(272, "乔治·兰伯特（George Lambert, 1873—1930年）曾经画了一幅红白相间的封面", "上面有一个骑马的裸体男子"), "封面无作品卡，判缺口。", "作品（object）无卡。"],
];

const BLOCKED = [];

// —— 端点存在性自检 ——
const E2 = E.filter((r) => r[3]); // 去掉占位
for (const [id, s, o, p, span, scope, ev, note] of E2) {
  if (!existsSync("knowledge/" + s + ".md")) throw new Error(`subject 缺卡: ${s} (${id})`);
  if (!existsSync("knowledge/" + o + ".md")) throw new Error(`object 缺卡: ${o} (${id})`);
}

const relPath = "knowledge/relations/relations.json";
const rel = JSON.parse(readFileSync(relPath, "utf8"));
const candPath = "knowledge/relations/_candidates.json";
const cand = JSON.parse(readFileSync(candPath, "utf8"));

let addedEdges = 0, addedCand = 0;
const touched = new Set();
const relLinesToWrite = [];

for (const [key, s, o, p, span, scope, ev, note] of E2) {
  const id = `rel-${key}`;
  if (rel.edges.find((e) => e.relation_id === id)) continue;
  const n = Number(span.slice(1));
  if (!lines[n - 1].includes(ev)) throw new Error(`引文回查失败 ${id}: ${ev}`);
  rel.edges.push({
    relation_id: id, subject: s, predicate: p, object: o,
    source_id: SRC, source_span: span, evidence: ev,
    confidence: scope === "direct" ? "high" : "medium", claim_scope: scope,
  });
  addedEdges++;
  touched.add(s); touched.add(o);
  if (!cand.candidates.find((c) => c.id === id)) {
    cand.candidates.push({
      id, subject: s, predicate_candidate: p, object: o,
      source_id: SRC, source_span: span, evidence: ev,
      status: "formal_kds", contract_status: "kds_16",
      note: note || "",
    });
    addedCand++;
  }
}

// 谓词缺口候选登记（幂等）
for (const [key, s, o, p, span, ev, note, gapReason] of GAPS) {
  const id = `rel-${key}`;
  if (cand.candidates.find((c) => c.id === id)) continue;
  const n = Number(span.slice(1));
  if (!lines[n - 1].includes(ev)) throw new Error(`缺口引文回查失败 ${id}: ${ev}`);
  cand.candidates.push({
    id, subject: s, predicate_candidate: p, object: o || undefined,
    source_id: SRC, source_span: span, evidence: ev,
    status: "unsupported", contract_status: "predicate_gap",
    note: `${note}；${gapReason}`,
  });
  addedCand++;
  if (o) touched.add(o);
}

for (const [key, s, sText, span, ev, note] of BLOCKED) {
  const id = `rel-${key}`;
  if (cand.candidates.find((c) => c.id === id)) continue;
  const n = Number(span.slice(1));
  if (!lines[n - 1].includes(ev)) throw new Error(`blocked 引文回查失败 ${id}`);
  cand.candidates.push({
    id, subject: s, subject_text: sText, predicate_candidate: "creation",
    source_id: SRC, source_span: span, evidence: ev,
    status: "unsupported", contract_status: "blocked_endpoint",
    note, gapReason: "blocked_endpoint",
  });
  addedCand++;
}

writeFileSync(relPath, JSON.stringify(rel, null, 2) + "\n", "utf8");
writeFileSync(candPath, JSON.stringify(cand, null, 2) + "\n", "utf8");

// 卡片「## 关系」段回写（幂等：以无标记基线行为准）
let rewritten = 0;
for (const slugPath of touched) {
  const p = "knowledge/" + slugPath + ".md";
  if (!existsSync(p)) continue;
  let text = readFileSync(p, "utf8");
  const start = text.indexOf("## 关系");
  const end = text.indexOf("## 验证状态");
  if (start < 0 || end < 0 || end < start) continue;
  const mine = E2.filter((r) => r[1] === slugPath || r[2] === slugPath).map(([key, s, o, pre, span, scope, ev, note]) => {
    const dir = s === slugPath ? "→" : "←";
    const other = s === slugPath ? o : s;
    return `${dir} \`${other}\`（${PRED_LABEL[pre]}，${scope}，L${span.slice(1)}）`;
  });
  if (!mine.length) continue;
  const lines2 = text.slice(start, end).split("\n");
  const hasAll = mine.every((m) => lines2.some((l) => l.trim() === m.trim()));
  if (hasAll) continue;
  const relSec = lines2.filter((l) => l.trim() && !l.startsWith("## ") && !mine.includes(l.trim()));
  const newSec = ["## 关系", "", ...relSec.filter((l) => !l.includes("无正式关系候选")), ...mine, ""].join("\n");
  text = text.slice(0, start) + newSec + "\n" + text.slice(end);
  writeFileSync(p, text, "utf8");
  rewritten++;
}

console.log(`added_edges=${addedEdges} added_candidates=${addedCand} edges=${rel.edges.length} candidates=${cand.candidates.length} cards_rewritten=${rewritten}`);
