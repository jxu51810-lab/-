// 第 5 章关系层注入器（幂等）。
// 只追加：6 条 creation 正式边 + 2 条证据不足候选；已存在的 id 跳过。
import { readFileSync, writeFileSync } from "node:fs";

const EDGES = [
  {
    relation_id: "rel-shen-kuo-mengxi-bitan",
    subject: "units/persons/shen-kuo",
    predicate: "creation",
    object: "units/publications/mengxi-bitan",
    source_span: "L93",
    evidence: "宋代的科学家和官员沈括（1031—1095年）在其1088年出版的《梦溪笔谈》手稿中记载了毕昇在1045年左右发明的活字印刷术。",
    confidence: "high",
    claim_scope: "direct",
    note: "原文直述沈括「在其1088年出版的《梦溪笔谈》手稿中」记载，作者与文本的归属明确，判 direct。",
  },
  {
    relation_id: "rel-huang-tingjian-lianpo-linxiangru",
    subject: "units/persons/huang-tingjian",
    predicate: "creation",
    object: "units/works/lianpo-linxiangru",
    source_span: "L100",
    evidence: "他的主要作品是《廉颇蔺相如列传》（1095年），卷轴近60英尺长，有近1,200个文字。",
    confidence: "high",
    claim_scope: "direct",
    note: "原文以「他的主要作品」直述归属，判 direct；作品内容与政治解读另在卡片分列。",
  },
  {
    relation_id: "rel-murasaki-tale-of-genji",
    subject: "units/persons/murasaki-shikibu",
    predicate: "creation",
    object: "units/publications/tale-of-genji",
    source_span: "L133",
    evidence: "藤原紫式部的长篇小说《源氏物语》（The Tale of Genji）。",
    confidence: "high",
    claim_scope: "direct",
    note: "「藤原紫式部的长篇小说」为直接归属。",
  },
  {
    relation_id: "rel-sei-shonagon-pillow-book",
    subject: "units/persons/sei-shonagon",
    predicate: "creation",
    object: "units/publications/pillow-book",
    source_span: "L133",
    evidence: "清少纳言（Sei Shonagon）的宫廷生活回忆录《枕草子》（The Pillow Book）。",
    confidence: "high",
    claim_scope: "direct",
    note: "「清少纳言的……回忆录」为直接归属。",
  },
  {
    relation_id: "rel-zhang-xu-gushi-sitie",
    subject: "units/persons/zhang-xu",
    predicate: "creation",
    object: "units/works/gushi-sitie",
    source_span: "L91",
    evidence: "这在其据传是他的书法作品《古诗四帖》中表现得十分明显。",
    confidence: "low",
    claim_scope: "inferred_attributive",
    note: "原文用「据传」，属传称归属；判 inferred_attributive，不写成确证。若日后据鉴藏著录改写，须同时改本卡与卡片 instance_boundary。",
  },
  {
    relation_id: "rel-ledderose-ten-thousand-things",
    subject: "units/persons/lothar-ledderose",
    predicate: "creation",
    object: "units/publications/ten-thousand-things",
    source_span: "L252",
    evidence: "我对中国的模块化生产的阐述来源于雷德侯教授（Lothar Ledderose）的《一万件中国艺术品：模具与大批量生产》。",
    confidence: "high",
    claim_scope: "direct",
    note: "据 CC-01 裁决 B，作者不进内容层字段，只进关系层；源文明说该书出自雷德侯，判 direct。",
  },
];

const UNSUPPORTED = [
  {
    relation_id: "rel-qin-terracotta",
    subject: "units/persons/qin-shi-huang",
    predicate: "commission",
    object: "units/works/terracotta-army",
    source_span: "L19",
    evidence: "中国第一个皇帝秦始皇于公元前221年统一中国，这时中国已经可以熟练地运用大规模的技术生产陶俑。西安帝陵的发现就证明了这个事实。",
    note: "源文只说陶俑出于「西安帝陵」，未出现委托、命令、营建等动词，也未把制作指令系于秦始皇本人。帝陵归属为语境推定，不足支撑 commission，判 evidence_insufficient；若日后补入陵墓营建的独立来源，可重判。",
  },
  {
    relation_id: "rel-shotoku-dharani",
    subject: "units/persons/shotoku-tenno",
    predicate: "commission",
    object: "units/works/printed-dharani",
    source_span: "L113",
    evidence: "孝谦（Shotuku）天皇于764年命令将这种卷轴放于木塔之中，分发到全日本的寺庙中供奉。",
    note: "「命令」的对象是「将卷轴放于木塔」与分发，不是制作；雕造主体在源文中缺位（只说范本为经文微型卷轴）。放置与分发不等于委托，判 evidence_insufficient。",
  },
];

const candidates = JSON.parse(readFileSync("knowledge/relations/_candidates.json", "utf8"));
const relations = JSON.parse(readFileSync("knowledge/relations/relations.json", "utf8"));
const reviewPath = "knowledge/relations/_reviews.jsonl";
const reviews = readFileSync(reviewPath, "utf8").split(/\r?\n/).filter(Boolean);

const haveCand = new Set(candidates.candidates.map((c) => c.id));
const haveEdge = new Set(relations.edges.map((e) => e.relation_id));
const haveReview = new Set(reviews.map((line) => JSON.parse(line).relation_id));

let added = 0;
for (const edge of EDGES) {
  if (!haveCand.has(edge.relation_id)) {
    candidates.candidates.push({
      id: edge.relation_id,
      subject: edge.subject,
      predicate_candidate: edge.predicate,
      object: edge.object,
      source_id: "world-design-history-ch5",
      source_span: edge.source_span,
      evidence: edge.evidence,
      status: "formal_kds",
      contract_status: "kds_16",
      note: edge.note,
    });
    added += 1;
  }
  if (!haveEdge.has(edge.relation_id)) {
    relations.edges.push({
      relation_id: edge.relation_id,
      subject: edge.subject,
      predicate: edge.predicate,
      object: edge.object,
      source_id: "world-design-history-ch5",
      source_span: edge.source_span,
      evidence: edge.evidence,
      confidence: edge.confidence,
      claim_scope: edge.claim_scope,
    });
  }
  if (!haveReview.has(edge.relation_id)) {
    reviews.push(
      JSON.stringify({
        relation_id: edge.relation_id,
        predicate: edge.predicate,
        verdict: "supported",
        reviewed: true,
        review_method: "KDS_16_semantic_reading",
        contract: "kds-16",
        domain_range_ok: true,
        kds_status: "covered",
        claim_scope: edge.claim_scope,
        reason: `${edge.note}KDS creation 允许 person→work/publication；两端卡类型相符。`,
        source_id: "world-design-history-ch5",
        source_span: edge.source_span,
      }),
    );
  }
}

for (const rel of UNSUPPORTED) {
  if (!haveCand.has(rel.relation_id)) {
    candidates.candidates.push({
      id: rel.relation_id,
      subject: rel.subject,
      predicate_candidate: rel.predicate,
      object: rel.object,
      source_id: "world-design-history-ch5",
      source_span: rel.source_span,
      evidence: rel.evidence,
      status: "unsupported",
      contract_status: "evidence_insufficient",
      note: rel.note,
    });
    added += 1;
  }
  if (!haveReview.has(rel.relation_id)) {
    reviews.push(
      JSON.stringify({
        relation_id: rel.relation_id,
        predicate: rel.predicate,
        verdict: "unsupported",
        reviewed: true,
        review_method: "KDS_16_semantic_reading",
        contract: "kds-16",
        domain_range_ok: true,
        kds_status: "evidence_insufficient",
        reason: rel.note,
        source_id: "world-design-history-ch5",
        source_span: rel.source_span,
      }),
    );
  }
}

const pending = candidates.candidates.filter((c) => c.status === "candidate_predicate_pending").length;
const unsupported = candidates.candidates.filter((c) => c.status === "unsupported").length;
candidates.generated = "2026-12-04";
candidates.note = `${relations.edges.length} 条 formal_kds；${pending} 条 candidate_predicate_pending（判读 verdict=pending）；${unsupported} 条 unsupported（判读 kds_status=evidence_insufficient）；1 条 blocked_endpoint（谓词已登记、端点卡缺失，只登记不建边）。候选谓词登记在 predicates.candidates.yml，不是 KDS 44 条的一部分，不得计入 44，也不得用于 formal_kds 边。`;
relations.generated = "2026-12-04";
relations.candidate_relations_pending = pending;
relations.evidence_insufficient_relations = unsupported;

writeFileSync("knowledge/relations/_candidates.json", `${JSON.stringify(candidates, null, 2)}\n`, "utf8");
writeFileSync("knowledge/relations/relations.json", `${JSON.stringify(relations, null, 2)}\n`, "utf8");
writeFileSync(reviewPath, `${reviews.join("\n")}\n`, "utf8");
console.log(`added_candidates=${added} edges=${relations.edges.length} candidates=${candidates.candidates.length} reviews=${reviews.length}`);
