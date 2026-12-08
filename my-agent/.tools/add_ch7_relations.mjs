// 第 7 章关系层注入器（幂等）。
// 6 条正式边（5 条 creation + 1 条 commission）+ 5 条非正式候选（证据不足 / 端点缺失）。
// 判读纪律沿用第 4、5、6 章：
//   - creation 的 domain 只有 person，range 只有 work/publication；procedure、term 不在 range 内，
//     所以「发明者/创造者→字体、文字系统、工艺」一类关系一律不建边，只登记为谓词缺口
//     （本章 3 例：世宗→谚文、米尔·阿里→纳斯赫体、卡斯隆→卡斯隆体，后一例已在卡内记录、不入候选池）；
//   - 「出版/印制/刊行」不是「创作」，出版者→印本不建边（第 6 章已登记同一缺口，本章 4 例重复出现）；
//   - 源文没有委托动词时，commission 一律判 inferred_attributive，不写作确证。
import { readFileSync, writeFileSync } from "node:fs";

const SOURCE_ID = "world-design-history-ch7";
const DATE = "2026-12-05";

const EDGES = [
  {
    id: "rel-sahagun-historia-general",
    subject: "units/persons/bernardino-de-sahagun",
    predicate: "creation",
    object: "units/works/historia-general-de-nueva-espana",
    span: "L94",
    evidence:
      "方济会修士贝尔纳迪奥·德·萨哈贡（Bernardino de Sahagun, 1499—1590 年）花费了 45 年整理原生墨西哥文化，最终写成《新西班牙风物通志》（La Historia General de las Cosas de Nueva España）。",
    confidence: "high",
    claim_scope: "direct",
    note: "「最终写成《新西班牙风物通志》」是直陈的写作动词，作者与书名同句，判 direct。",
  },
  {
    id: "rel-guaman-poma-nueva-coronica",
    subject: "units/persons/felipe-guaman-poma",
    predicate: "creation",
    object: "units/works/nueva-coronica-y-buen-gobierno",
    span: "L162",
    evidence:
      "他的著作《新历史与好政府》持有不同观点……作者用西班牙语创作了1,200页的散文，一些章节还使用了印加的盖丘亚语（Quechua）。",
    confidence: "high",
    claim_scope: "direct_with_generalization",
    note: "两处同段、指代无歧义：前句「他的著作《新历史与好政府》」表所属，后句「作者用西班牙语创作了1,200页的散文」，「作者」承本段主语古阿曼·波马。但「创作了……散文」的对象是书稿正文而非「该书」这个物件，属由正文推广到整部著作，故 scope 记 direct_with_generalization，不记 direct。",
  },
  {
    id: "rel-molina-vocabulario",
    subject: "units/persons/alonso-de-molina",
    predicate: "creation",
    object: "units/publications/vocabulario-lengua-castellana-mexicano",
    span: "L168",
    evidence:
      "期间值得一提的是阿隆索·德·莫利纳（Alonso de Molina）1571 年的《西墨双语词典》（Vocabulario en Lengua Castellana y Mexicano）",
    confidence: "medium",
    claim_scope: "inferred_attributive",
    note: "源文以「莫利纳 1571 年的《西墨双语词典》」表所属，无「著/编/撰」等创作动词，也没有「他的著作」这类明确的所有格。沿用第 6 章霍尔拜因《死亡之舞》的判法：所属≠创作，判 inferred_attributive、confidence medium。同一句里埃斯皮诺萨与该书的关系是「处理书中标题首字母」，属印制加工，不并入本边。",
  },
  {
    id: "rel-franklin-join-or-die",
    subject: "units/persons/benjamin-franklin",
    predicate: "creation",
    object: "units/works/join-or-die",
    span: "L371",
    evidence: "他还以政治漫画《加入或灭亡》（Join or Die）而闻名。他在1754年创作了此漫画，并将其刊载于《宾夕法尼亚公报》上。",
    confidence: "high",
    claim_scope: "direct",
    note: "「他在1754年创作了此漫画」为直陈创作动词，「此漫画」回指前句的《加入或灭亡》，判 direct。",
  },
  {
    id: "rel-li-yu-xianqing-ouji",
    subject: "units/persons/li-yu",
    predicate: "creation",
    object: "units/publications/xianqing-ouji",
    span: "L460",
    evidence: "在作品《闲情偶寄》中，他对室内装饰表达了自己的看法。",
    confidence: "high",
    claim_scope: "inferred_attributive",
    note: "「在作品《闲情偶寄》中」只表所属，无「著/写」动词，故 scope 按句法判 inferred_attributive。confidence 仍取 high：L462 的译者注「原文出自李渔《闲情偶寄·器玩部》，参见李渔著《闲情偶寄》，浙江古籍出版社，2000年，第194页」是源文自带的书目确证，作者关系无实质疑问——scope 记的是句法强度，confidence 记的是可信度，两者不合并。",
  },
  {
    id: "rel-shah-jahan-taj-mahal",
    subject: "units/persons/shah-jahan",
    predicate: "commission",
    object: "units/works/taj-mahal",
    span: "L394",
    evidence: "沙贾汗对精巧奢侈事物的兴趣也在泰姬陵（图7.14）上有着鲜明体现，这座宏伟的陵墓是他于1632至1648年间为其第三任妻子修建的。",
    confidence: "medium",
    claim_scope: "inferred_attributive",
    note: "commission 的成立靠两点拼接：主语承前句的沙贾汗，「为他……修建的」＋「为其第三任妻子」指明建造者与受益人。源文**无**「委托/下令/敕建」动词，「修建」的主体是君王本人——中国史语境里君王「修建」通常即「命人营造」，但这是语义外推，不是源文明说，故判 inferred_attributive、confidence medium。**这是本章最值得复核的一条推断**：若补入莫卧儿宫廷账簿或敕令，应改判 direct 并同时改 confidence。另记源文自身的不一致：正文说「1632至1648年间」，图注 L400 记「1632—1653 年」，两说并列保留，不改字、不择一。",
  },
];

const UNSUPPORTED = [
  {
    id: "rel-akbar-hamzanama",
    subject: "units/persons/akbar",
    predicate: "commission",
    object: "units/works/hamzanama",
    span: "L392",
    evidence: "在这间工坊里，最雄心勃勃的作品可能就是插图手抄本《艾穆孜纳玛》（Hamzanama）",
    note: "源文确有「他为画师们修建了画室」与「在这间工坊里，最雄心勃勃的作品可能就是插图手抄本《艾穆孜纳玛》」两处，但① 两句之间没有把作品归到阿克巴名下的语法链（前句说的是画室，后句说的是工坊里的作品）；② 「可能就是」是源文自己的模糊限定；③ 全段无委托动词。commission 的 domain/range 虽相符（person→work），证据不足，判 unsupported，不建边。",
  },
  {
    id: "rel-sen-rikyu-chojiro",
    subject: "units/persons/sen-rikyu",
    predicate: "commission",
    object_text: "乐烧茶碗（器类，未立单件作品卡）",
    span: "L492",
    evidence: "千利休还请了制瓦师朝次郎（Chojiro, 1516—约1592年）制作了特殊的手造茶碗。",
    blocked: true,
    blocked_by: ["missing_object_card"],
    note: "委托语义在源文是明确的（「千利休还请了制瓦师朝次郎……制作了特殊的手造茶碗」，「请了……制作」是委托动词），commission 的 domain 是 person、range 是 work/publication，主体端点 units/persons/sen-rikyu 成立；但对象是「茶碗」这一器类而非具名单件作品，本批未为任何一只茶碗立 work 卡，对象端点缺失，故登记为 blocked_endpoint、不建边。这与第 6 章「穆特菲卡→《国家的秩序》」同一处理方式。",
    unblock_action: "为某只具名乐烧茶碗（如「利休七种」中的具体器名）立 units/works/<slug>.md 后可直接改建 commission 边，claim_scope 判 direct（源文「请了……制作」）。若始终只有器类，则须先讨论契约层是否允许 range 含 term——那属契约变更，不在本批处理。",
  },
  {
    id: "rel-koetsu-ise-monogatari",
    subject: "units/persons/honami-koetsu",
    predicate: "creation",
    object: "units/works/ise-monogatari",
    span: "L509",
    evidence: "他们的书籍根据印刷所在地命名，即京都的左贺区（Saga）……如《伊势物语》（Ise monogatari，图7.19）。",
    note: "源文说光悦、素庵二人的书籍「根据印刷所在地命名」，图注 L530 也把他们写成《伊势物语》1608 年版的署名人（「图7.19：本阿弥光悦、角仓素庵，《伊势物语》，1608年。」）——但那都是刊行/制作归属。《伊势物语》是平安朝古典文本，二人是其刊印者而非作者；同段还说光悦「很可能是以书法技艺制作印刷雕版，并负责书籍的艺术指导」，角色写得比作者更具体。creation 是创作者—作品，故判 unsupported，不建边；刊行关系属谓词缺口（16 条无「出版/印制」）。",
  },
  {
    id: "rel-sejong-hangul",
    subject: "units/persons/sejong-the-great",
    predicate: "creation",
    object: "units/terms/hangul",
    span: "L545",
    evidence: "1418年至1450年间的统治者世宗大王（Sejong the Great）召集了一众学者研究书写文字的简化。1446年，他推广了一种被称为“朝鲜语字母表书写符”（Hangul）的拼音字母。",
    contract_status: "predicate_gap",
    kds_status: "predicate_gap",
    note: "双重不成立，故判 unsupported：① 证据层——源文用语是「召集了一众学者研究书写文字的简化」与「他推广了……拼音字母」，既未说「创制」也未把发明归给他一人，「召集研究＋推广」不等于创作；② 契约层——对象是文字系统，本库归 term，而 creation 的 range 只有 work/publication。kds_status / contract_status 都记 predicate_gap，并在 note 里点明证据层同样不足，不以缺口掩盖证据问题。已登记进 G-01 谓词缺口表。",
  },
  {
    id: "rel-mir-ali-nastaliq",
    subject: "units/persons/mir-ali",
    predicate: "creation",
    object: "units/terms/nastaliq",
    span: "L392",
    evidence: "人们有时会将他与纳斯塔利字体（nastaliq script）的传奇创造者米尔·阿里（Mir Ali，出生年不详—1446年）并称",
    contract_status: "predicate_gap",
    kds_status: "predicate_gap",
    note: "源文写「纳斯塔利字体……的传奇创造者米尔·阿里」，创造者身份是直陈的；但对象是字体（term），creation 的 range 不含 term，属谓词缺口。kds_status / contract_status 均记 predicate_gap。另注：「人们有时会将他与……并称」是并称句，本边取的是其中对米尔·阿里的定语，不涉及阿克什米尔的师承（该判断见 muhammad-husain-al-kashmiri 卡 relations_note）。",
  },
];

const candidates = JSON.parse(readFileSync("knowledge/relations/_candidates.json", "utf8"));
const relations = JSON.parse(readFileSync("knowledge/relations/relations.json", "utf8"));
const reviewPath = "knowledge/relations/_reviews.jsonl";
const reviews = readFileSync(reviewPath, "utf8").split(/\r?\n/).filter(Boolean);

// 引文自检（fail-closed）：本脚本里的 evidence 是手写的，最容易出现「凭印象写一句源文里没有的话」。
// 建边前先逐条回查：source_span 命中的行里，evidence 的每一段（按「……」切分）都必须逐字出现。
// 2026-12-05 首轮就靠这条拦下 3 条：把「他请瓦工长次郎制作茶碗」「世宗大王主持创制了谚文」之类
// 读着像源文、实际源文并无其字的句子写了进去。
const ch7Lines = readFileSync("sources/world-design-history-ch7/full.md", "utf8").split(/\r?\n/);
const quoteErrors = [];
for (const item of [...EDGES, ...UNSUPPORTED]) {
  const lineNums = [...String(item.span).matchAll(/L(\d+)/g)].map((m) => Number(m[1]));
  if (lineNums.length === 0) {
    quoteErrors.push(`${item.id}: span 里没有行号 -> ${item.span}`);
    continue;
  }
  const cited = lineNums.map((n) => ch7Lines[n - 1] ?? "");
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
        reason: `${edge.note}KDS ${edge.predicate} 允许 person→work/publication；本边两端卡类型相符。`,
        source_id: SOURCE_ID,
        source_span: edge.span,
      }),
    );
  }
}

for (const rel of UNSUPPORTED) {
  if (!haveCand.has(rel.id)) {
    const record = {
      id: rel.id,
      source_id: SOURCE_ID,
      source_span: rel.span,
      evidence: rel.evidence,
      predicate_candidate: rel.predicate,
      status: rel.blocked ? "blocked_endpoint" : "unsupported",
      contract_status: rel.blocked ? "kds_16" : rel.contract_status ?? "evidence_insufficient",
      note: rel.note,
    };
    // 端点缺失的一侧用 *_text 记名，另一侧照常给 ku（check_relations 在 blocked 时允许缺一侧）
    if (rel.subject) record.subject = rel.subject;
    if (rel.object) record.object = rel.object;
    if (rel.subject_text) record.subject_text = rel.subject_text;
    if (rel.object_text) record.object_text = rel.object_text;
    if (rel.blocked) {
      record.blocked_by = rel.blocked_by;
      record.unblock_action = rel.unblock_action;
    }
    candidates.candidates.push(record);
    addedCands += 1;
  }
  if (!haveReview.has(rel.id)) {
    reviews.push(
      JSON.stringify({
        relation_id: rel.id,
        predicate: rel.predicate,
        verdict: rel.blocked ? "blocked" : "unsupported",
        reviewed: true,
        review_method: "KDS_16_semantic_reading",
        contract: "kds-16",
        kds_status: rel.blocked ? "endpoint_missing" : rel.kds_status ?? "evidence_insufficient",
        domain_range_ok: rel.blocked ? null : true,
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
candidates.note = `${relations.edges.length} 条 formal_kds；${pending} 条 candidate_predicate_pending（判读 verdict=pending）；${unsupported} 条 unsupported（判读 kds_status 多为 evidence_insufficient，其中 2 条为 predicate_gap）；${blocked} 条 blocked_endpoint（谓词已登记、端点卡缺失，只登记不建边）。候选谓词登记在 predicates.candidates.yml，不是 KDS 44 条的一部分，不得计入 44，也不得用于 formal_kds 边。`;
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
