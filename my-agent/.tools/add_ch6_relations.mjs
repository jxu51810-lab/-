// 第 6 章关系层注入器（幂等）。
// 10 条 creation 正式边 + 1 条 commission 正式边 + 5 条非正式候选（证据不足 / 端点缺失）。
// 判读纪律沿用第 4、5 章：
//   - creation 的 domain 只有 person，range 只有 work/publication；procedure、term 不在 range 内，
//     所以「发明者→工艺/字体」一类关系一律不建边，只登记为谓词缺口；
//   - 「出版」不是「创作」，克伯格 → 《纽伦堡纪事》不建 creation；
//   - 源文没有委托动词时，comission 一律判 inferred_attributive 或证据不足，不写作确证。
import { readFileSync, writeFileSync } from "node:fs";

const SOURCE_ID = "world-design-history-ch6";
const DATE = "2026-12-05";

const EDGES = [
  {
    id: "rel-alberti-on-the-art-of-building",
    subject: "units/persons/leon-battista-alberti",
    predicate: "creation",
    object: "units/publications/alberti-on-the-art-of-building",
    span: "L42",
    evidence: "阿尔贝蒂在他的著作《论建筑艺术》（On the Art of Building，其逝世后于公元1485年出版）中提出，建筑师的目的是通过一种和谐的空间结构展现出建筑的形式。",
    confidence: "high",
    claim_scope: "direct",
    note: "「他的著作《论建筑艺术》」为直接归属。",
  },
  {
    id: "rel-verrocchio-lamp",
    subject: "units/persons/andrea-del-verrocchio",
    predicate: "creation",
    object: "units/works/verrocchio-lamp",
    span: "L54",
    evidence: "梅蒂奇家族是佛罗伦萨的主要艺术赞助人，他们还有一件更为重要的委托任务，即1468年为领主宫的一个小教堂制造铜质灯台（图6.01）。",
    confidence: "medium",
    claim_scope: "inferred_attributive",
    note: "源文**没有**「韦罗基奥制造」的直述句：L54 的委托句主语是梅蒂奇家族，灯台只是该段所列韦罗基奥工坊承接诸项委托之一，且 L56 讲的是「制造灯台所运用的多种技巧」而不点人名。归属靠段落主语推定，故判 inferred_attributive、confidence medium，不写成确证。",
  },
  {
    id: "rel-cellini-salt-cellar",
    subject: "units/persons/benvenuto-cellini",
    predicate: "creation",
    object: "units/works/cellini-salt-cellar",
    span: "L122",
    evidence: "1540年，塞里尼抵达法国时，他随身带了一只原为红衣主教伊波利托·艾斯特（Ippolito d'Este）设计盐罐的陶土模具，他在1540到1543年间为国王完成了这件黄金珐琅质地的作品（彩图12）。",
    confidence: "high",
    claim_scope: "direct",
    note: "「他」承前句的塞里尼，属直接归属。注意源文另有一层：盐罐的**陶土模具**原为红衣主教伊波利托·艾斯特设计——那是模具的设计归属，不是这件金盐罐的创作归属，本边不据此改写，卡片 description 已保留该层。",
  },
  {
    id: "rel-francis-commission-salt-cellar",
    subject: "units/persons/francis-i",
    predicate: "commission",
    object: "units/works/cellini-salt-cellar",
    span: "L122",
    evidence: "弗朗西斯还赞助了意大利金匠本韦努托·塞里尼（Benvenuto Cellini, 1500—1571年）的一间大型工坊。",
    confidence: "medium",
    claim_scope: "inferred_attributive",
    note: "commission 的成立靠两处拼接：L120 定「1515年到1547年的法国统治者弗朗西斯一世」，L122 说弗朗西斯「赞助了……塞里尼的一间大型工坊」，同段又说塞里尼「在1540到1543年间**为国王**完成了这件……作品」。源文**无**委托动词，「为国王完成」是服务对象而非委托指令，故判 inferred_attributive、confidence medium。**这是本章最值得复核的一条推断**：若日后补入王室账簿或委托文书，应改判 direct 并同时改 confidence。",
  },
  {
    id: "rel-schedel-nuremberg-chronicle",
    subject: "units/persons/hartmann-schedel",
    predicate: "creation",
    object: "units/works/nuremberg-chronicle",
    span: "L207",
    evidence: "1493年出版的《纽伦堡纪事》（Liber Chronicarium）是哈特曼·斯科德（Hartmann Schedel）对从创世纪开始的世界历史的宏伟叙述。",
    confidence: "high",
    claim_scope: "direct",
    note: "「是哈特曼·斯科德的……叙述」为直接归属。",
  },
  {
    id: "rel-durer-underweysung",
    subject: "units/persons/albrecht-durer",
    predicate: "creation",
    object: "units/publications/durer-underweysung",
    span: "L318",
    evidence: "丢勒还是一位理论家，他在早期的几本讨论比例和对称性的书籍，如1515年的《度量的艺术，圆规和尺子》（Underweysung der Messung mit dem Zirckel und Richtscheyt）中，提出了一个将罗马字母限制在一个方形框中的造字体系",
    confidence: "high",
    claim_scope: "direct",
    note: "「他在……书籍，如1515年的《度量的艺术……》中，提出了……体系」——作者与著作同句直陈，判 direct。",
  },
  {
    id: "rel-holbein-dance-of-death",
    subject: "units/persons/hans-holbein",
    predicate: "creation",
    object: "units/works/dance-of-death",
    span: "L333",
    evidence: "然而，霍尔拜因作为插画师对于公众的影响更大，特别是其《死亡之舞》（Dance of Death）系列以及《旧约全书》（Old Testament）中的作品。",
    confidence: "medium",
    claim_scope: "inferred_attributive",
    note: "源文用「其《死亡之舞》系列」表所属，未用「创作」「绘制」等动词；「其」的指代在句内明确（霍尔拜因），但所属≠创作，故判 inferred_attributive、confidence medium。同一句提到的《旧约全书》插图未立卡，不建边。",
  },
  {
    id: "rel-gherardo-psalter-hymnal",
    subject: "units/persons/gherardo-del-fora",
    predicate: "creation",
    object: "units/works/psalter-hymnal",
    span: "L341",
    evidence: "后者在1480年前后为梅蒂奇家族创作了《韵文圣诗》（Psalter-Hymnal，彩图15）。",
    confidence: "high",
    claim_scope: "direct",
    note: "「后者」承前句的弗拉（Gherardo di Giovanni del Fora），动词「创作了」直陈，判 direct。委托方梅蒂奇家族未立卡，commission 未建。",
  },
  {
    id: "rel-tory-champ-fleury",
    subject: "units/persons/geoffroy-tory",
    predicate: "creation",
    object: "units/publications/champ-fleury",
    span: "L462",
    evidence: "1529年，托里完成了一件重要的字体创作——《鲜花遍野》（Champ Fleury）",
    confidence: "high",
    claim_scope: "direct",
    note: "「托里完成了……《鲜花遍野》」为直接归属。",
  },
  {
    id: "rel-orban-great-turkish-bombard",
    subject: "units/persons/orban",
    predicate: "creation",
    object: "units/works/great-turkish-bombard",
    span: "L694",
    evidence: "奥班制造的这门炮和其他较小的大炮帮助穆罕默德攻破了君但丁堡的城墙，并最终埋葬了拜占庭帝国。",
    confidence: "high",
    claim_scope: "direct",
    note: "「奥班制造的这门炮」为直接归属（「这门炮」回指上段的「大土耳其射石炮」）。",
  },
];

const UNSUPPORTED = [
  {
    id: "rel-koberger-nuremberg-chronicle",
    subject: "units/persons/anton-koberger",
    predicate: "creation",
    object: "units/works/nuremberg-chronicle",
    span: "L207",
    evidence: "其出版商是位于纽伦堡的安东·克伯格（Anton Koberger，约1440/1445—1513年）公司，它是15世纪至16世纪最大的印刷商。",
    note: "源文关系是「出版商」，不是「创作者」。KDS 的 creation 是创作者—作品，语料里也从未把印工写成作者（对照第 5 章沈括→《梦溪笔谈》：源文明说「在其……手稿中记载」才建 creation）。16 条谓词中无「出版/印制」项，属谓词缺口，判证据不足，不建边。",
  },
  {
    id: "rel-medici-commission-verrocchio-lamp",
    subject_text: "梅蒂奇家族（佛罗伦萨的艺术赞助人，非具名个人）",
    predicate: "commission",
    object: "units/works/verrocchio-lamp",
    span: "L54",
    evidence: "梅蒂奇家族是佛罗伦萨的主要艺术赞助人，他们还有一件更为重要的委托任务，即1468年为领主宫的一个小教堂制造铜质灯台（图6.01）。",
    blocked: true,
    blocked_by: ["missing_subject_card", "subject_not_a_person"],
    note: "源文确有「委托任务」字样，且对象是具体器物（领主宫小教堂的铜灯台），是本章唯一带委托语义、对象也明确的句子。但委托主体写作「梅蒂奇家族」，是赞助人家族而非具名个人；同一行的洛伦佐·德·梅蒂奇只与三角旗、横幅相关，不能顶替家族承接到灯台上——那正是第 4 章已拒绝过的「泛称收口为具名」推断。commission 的 domain 只有 person，故按 KDS 候选关系池语义登记为端点缺失，不建边。",
    unblock_action: "两条路：① 契约层允许为「赞助人家族」建 person 之外的卡并改 commission 的 domain（同 ch2「一些富人」的未决问题）；② 补入指明洛伦佐·德·梅蒂奇本人下令制作的独立来源，则主体端点成立，可改建边。对象端点 units/works/verrocchio-lamp 已存在。",
  },
  {
    id: "rel-luther-ninety-five-theses",
    subject: "units/persons/martin-luther",
    predicate: "creation",
    object: "units/publications/ninety-five-theses",
    span: "L187",
    evidence: "1517年，他把《九十五条论纲》钉在了维滕贝格教堂的大门上",
    note: "源文用「钉上」描述张贴动作，未说撰写。「张贴」不是创作；撰写关系若成立也须另找句子。判证据不足，不建边。",
  },
  {
    id: "rel-gutenberg-gutenberg-bible",
    subject: "units/persons/johann-gutenberg",
    predicate: "creation",
    object: "units/works/gutenberg-bible",
    span: "L193",
    evidence: "并使其于1455年问世",
    note: "源文把成书归于福斯特与舍弗的合伙公司，不归于古腾堡本人（见 L193 前后段与两卡的 relations_note）。书虽以古腾堡为名，本库不据书名建边，判证据不足。",
  },
  {
    id: "rel-muteferrika-order-of-states",
    subject: "units/persons/ibrahim-muteferrika",
    predicate: "creation",
    object_text: "《国家的秩序》（穆特菲卡自著，未立卡）",
    span: "L737",
    evidence: "自己的一本书",
    blocked: true,
    blocked_by: ["missing_object_card"],
    note: "源文提到穆特菲卡呈给苏丹的请愿书与「自己的一本书」（《国家的秩序》），作者关系可成立，但该书**未立卡**；按候选池语义登记为端点缺失，不建边。主体端点 units/persons/ibrahim-muteferrika 已存在。",
    unblock_action: "补建 units/publications/order-of-states 后可直接改建 creation 边，claim_scope 判 direct（源文「自己的一本书」）。",
  },
];

const candidates = JSON.parse(readFileSync("knowledge/relations/_candidates.json", "utf8"));
const relations = JSON.parse(readFileSync("knowledge/relations/relations.json", "utf8"));
const reviewPath = "knowledge/relations/_reviews.jsonl";
const reviews = readFileSync(reviewPath, "utf8").split(/\r?\n/).filter(Boolean);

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
      contract_status: rel.blocked ? "kds_16" : "evidence_insufficient",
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
        kds_status: rel.blocked ? "endpoint_missing" : "evidence_insufficient",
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
candidates.note = `${relations.edges.length} 条 formal_kds；${pending} 条 candidate_predicate_pending（判读 verdict=pending）；${unsupported} 条 unsupported（判读 kds_status=evidence_insufficient）；${blocked} 条 blocked_endpoint（谓词已登记、端点卡缺失，只登记不建边）。候选谓词登记在 predicates.candidates.yml，不是 KDS 44 条的一部分，不得计入 44，也不得用于 formal_kds 边。`;
relations.generated = DATE;
relations.candidate_relations_pending = pending;
relations.evidence_insufficient_relations = unsupported;

writeFileSync("knowledge/relations/_candidates.json", `${JSON.stringify(candidates, null, 2)}\n`, "utf8");
writeFileSync("knowledge/relations/relations.json", `${JSON.stringify(relations, null, 2)}\n`, "utf8");
writeFileSync(reviewPath, `${reviews.join("\n")}\n`, "utf8");
console.log(
  `added_edges=${addedEdges} added_candidates=${addedCands} edges=${relations.edges.length} ` +
    `candidates=${candidates.candidates.length} reviews=${reviews.length} pending=${pending} unsupported=${unsupported} blocked=${blocked}`,
);
