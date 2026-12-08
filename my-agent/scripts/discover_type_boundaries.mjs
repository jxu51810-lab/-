#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const KNOWLEDGE_ROOT = resolve(ROOT, "..");
const SCHEMA_PATH = resolve(ROOT, "knowledge-types", "knowledge-unit-schema.json");

const RULES = [
  {
    id: "named-latin-alias",
    pattern: /([\u3400-\u9fff]{1,16})[（(]([^）)]*[A-Za-z][^）)]*)[）)]/u,
    hypotheses: ["person", "term", "place", "work", "publication"],
    fieldHints: {
      person: ["name_original", "aliases"],
      term: ["term_original", "definition", "scope_note"],
      place: ["modern_name", "spatial_scope"],
      work: ["title_original", "instance_boundary"],
      publication: ["title_original", "bibliographic_boundary"],
    },
    rationale: "中外文名称并列只能发现候选名称，无法单独判定对象类型。",
  },
  {
    id: "institution-cue",
    pattern: /(?:博物馆|图书馆|大学|学院|研究所|出版社|国家公园|档案馆)/u,
    hypotheses: ["institution"],
    fieldHints: { institution: ["official_name", "institution_type", "location"] },
    rationale: "组织类词语命中；须确认其指组织而非地点、建筑或引用中的文字。",
    boundaryFlags: ["institution-vs-place"],
  },
  {
    id: "place-cue",
    pattern: /(?:峡谷|洞穴|高原|河流|湖区|山脉|地区|省|城市|岛|遗址|村庄|大陆)/u,
    hypotheses: ["place"],
    fieldHints: { place: ["modern_name", "place_type", "spatial_scope"] },
    rationale: "空间实体提示词命中；须区分具体地理实体和泛指区域。",
  },
  {
    id: "captioned-object",
    pattern: /(?:图\s*\d|图版|器物|手斧|陶罐|雕像|绘画|岩画|石刻|作品)/u,
    hypotheses: ["work", "term"],
    fieldHints: {
      work: ["title_original", "material_medium", "image_assets", "instance_boundary"],
      term: ["term_original", "definition", "examples"],
    },
    rationale: "可能是单件作品/器物，也可能只是对象类别或图像描述。",
    boundaryFlags: ["work-vs-term"],
  },
  {
    id: "method-cue",
    pattern: /(?:技术|工序|制作方法|工艺|步骤|打磨|抛光|切削|制造过程)/u,
    hypotheses: ["procedure", "term"],
    fieldHints: {
      procedure: ["action_name", "process_steps", "operating_mechanism", "constraints"],
      term: ["term_original", "definition", "scope_note"],
    },
    rationale: "方法/技术词语命中；只有实际操作过程才能支持 procedure，单有名称可能只是 term。",
    boundaryFlags: ["procedure-vs-term"],
  },
  {
    id: "event-or-transition-cue",
    pattern: /(?:转变|迁徙|战争|起源|出现|消失|传播|发展|形成|兴起|衰落)/u,
    hypotheses: ["event", "term"],
    fieldHints: {
      event: ["date_range", "process", "result", "outcome_boundary"],
      term: ["term_original", "definition", "historical_context"],
    },
    rationale: "发生或变化用语命中；须判断是否有可界定的单一事件，还是长期过程/概念。",
    boundaryFlags: ["event-vs-process"],
  },
  {
    id: "named-period-or-classification",
    pattern: /(?:时代|时期|文化|模式|分类|体系|类型|阶段|主义|理论|学说)/u,
    hypotheses: ["term"],
    fieldHints: { term: ["definition", "scope_note", "distinctions", "historical_context"] },
    rationale: "时期、文化或分类概念提示词命中；需核对定义、适用范围和不同用法。",
    boundaryFlags: ["term-scope"],
  },
  {
    id: "person-role-cue",
    pattern: /(?:考古学家|设计师|艺术家|研究者|学者|作者|建筑师|发明者|考古学家)[^。！？；]{0,40}/u,
    hypotheses: ["person"],
    fieldHints: { person: ["name_original", "occupation", "major_contributions", "research_boundary"] },
    rationale: "人物角色语境命中；须确认实体身份并保留原文对其贡献的限定。",
    boundaryFlags: ["mention-vs-person-record"],
  },
  {
    id: "publication-cue",
    pattern: /(?:《[^》]{2,80}》|ISBN|DOI|出版社|第[一二三四五六七八九十\d]+版|,\s*(?:19|20)\d{2}\.)/u,
    hypotheses: ["publication"],
    fieldHints: { publication: ["title_original", "author", "publication_year", "edition"] },
    rationale: "题名或书目格式提示；引用出现不等于读过或验证过出版物内容。",
    boundaryFlags: ["publication-mention-vs-source"],
  },
  {
    id: "collective-vs-organization",
    pattern: /(?:社群|族群|狩猎者和采集者|人群|群体|部落)/u,
    hypotheses: ["institution"],
    fieldHints: { institution: ["institution_type", "functions", "geographic_boundary"] },
    rationale: "集体/群体语境被发现，但社会群体不必然是正式组织。",
    boundaryFlags: ["collective-vs-organization"],
  },
  {
    id: "structure-or-claim-boundary",
    pattern: /(?:研究议题|研究问题|核心论点|论点|主张|证据|层级结构)/u,
    hypotheses: [],
    fieldHints: {},
    rationale: "文本可能谈研究问题、断言、证据或结构层级；这些不属于八类知识元的自动类型候选。",
    boundaryFlags: ["ku-vs-structure-or-claim"],
  },
];

const BOUNDARY_DESCRIPTIONS = {
  "institution-vs-place": "机构、建筑和地理地点可能混指，不要仅凭地名词归类。",
  "work-vs-term": "图示/器物可能是单件作品，也可能只是类别、通用器型或图片说明。",
  "procedure-vs-term": "技术名称本身不足以形成规程；需有可归属的操作、机制或步骤证据。",
  "event-vs-process": "长期、跨地区转变不应自动建成单一 event。",
  "term-scope": "时期、文化、分类方案的边界可能有地域差异或学术争议。",
  "mention-vs-person-record": "人物被提及不等于有足够身份与生平证据建立人物记录。",
  "publication-mention-vs-source": "参考文献或书名提及不等于本章采用它作为已阅读的直接证据。",
  "collective-vs-organization": "群体、族群或社群不必然构成可按 institution 建档的组织。",
  "ku-vs-structure-or-claim": "研究问题、论点、证据或层级结构可能属于 KU 之外的对象，不应强塞进八类。",
  "thin-evidence": "文本命中只证明词语存在，不证明候选对象身份、事实或知识元边界成立。",
};

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function excerpt(line) {
  const compact = line.trim().replace(/\s+/gu, " ");
  return compact.length <= 180 ? compact : `${compact.slice(0, 177)}...`;
}

function findHeading(lines, lineNumber) {
  for (let index = lineNumber - 1; index >= 0; index -= 1) {
    const value = lines[index].trim();
    if (/^##\s/u.test(value)) return value;
  }
  return null;
}

function candidateCoverage(candidates, lineNumber) {
  return candidates
    .filter((candidate) =>
      (candidate.evidence ?? []).some(
        (evidence) => evidence.line_start <= lineNumber && lineNumber <= evidence.line_end,
      ),
    )
    .map((candidate) => candidate.id);
}

export function discoverBoundaries(sourceText, schema, candidates = []) {
  const lines = sourceText.split(/\r?\n/u);
  const signals = [];
  for (let index = 0; index < lines.length; index += 1) {
    const text = lines[index];
    if (!text.trim()) continue;
    for (const rule of RULES) {
      const match = rule.pattern.exec(text);
      if (!match) continue;
      const anchor = match[0].trim();
      const boundaryFlags = [...new Set([...(rule.boundaryFlags ?? []), "thin-evidence"])];
      const fieldHypotheses = Object.fromEntries(
        Object.entries(rule.fieldHints ?? {}).map(([type, fields]) => {
          const registered = new Set([
            ...(schema.types[type]?.fields ?? []),
            ...(schema.types[type]?.conditional_or_legacy_fields ?? []),
          ]);
          return [type, fields.filter((field) => registered.has(field))];
        }),
      );
      signals.push({
        id: `${rule.id}-L${index + 1}`,
        rule_id: rule.id,
        line: index + 1,
        section: findHeading(lines, index + 1),
        anchor: anchor.slice(0, 120),
        excerpt: excerpt(text),
        type_hypotheses: rule.hypotheses.map((type) => ({
          type,
          rationale: rule.rationale,
        })),
        field_hypotheses: fieldHypotheses,
        boundary_flags: boundaryFlags.map((code) => ({
          code,
          description: BOUNDARY_DESCRIPTIONS[code],
        })),
        candidate_ids_at_location: candidateCoverage(candidates, index + 1),
        status: rule.hypotheses.length ? "discovery_signal_only" : "boundary_review_only",
      });
    }
  }
  return {
    source_line_count: lines.length,
    signals,
    summary: {
      signal_count: signals.length,
      uncovered_signal_count: signals.filter(
        (signal) => signal.candidate_ids_at_location.length === 0,
      ).length,
      boundary_flag_counts: Object.fromEntries(
        Object.keys(BOUNDARY_DESCRIPTIONS).map((code) => [
          code,
          signals.filter((signal) => signal.boundary_flags.some((flag) => flag.code === code)).length,
        ]),
      ),
    },
  };
}

export function createDiscoveryReport(sourcePath, sourceText, schema, candidates = []) {
  const discovered = discoverBoundaries(sourceText, schema, candidates);
  return {
    report_version: 1,
    source_path: relative(KNOWLEDGE_ROOT, sourcePath).replaceAll("\\", "/"),
    source_sha256: createHash("sha256").update(sourceText, "utf8").digest("hex").toUpperCase(),
    ...discovered,
    policy: {
      interpretation: "Heuristic discovery signals are not validated entities, facts, or knowledge-unit records.",
      automation_boundary: "The script reports matching text, rule rationale, type hypotheses, and boundary flags only.",
      human_review_required: true,
    },
  };
}

function parseArgs(argv) {
  const args = { force: false };
  for (let index = 0; index < argv.length; index += 1) {
    const item = argv[index];
    if (item === "--candidates" || item === "--output") {
      const value = argv[index + 1];
      if (!value) throw new Error(`${item} requires a path`);
      args[item.slice(2)] = resolve(value);
      index += 1;
    } else if (item === "--force") {
      args.force = true;
    } else if (item.startsWith("-")) {
      throw new Error(`Unknown option: ${item}`);
    } else if (!args.source) {
      args.source = resolve(item);
    } else {
      throw new Error(`Unexpected argument: ${item}`);
    }
  }
  if (!args.source) throw new Error("A source Markdown path is required");
  if (!args.output) throw new Error("--output is required");
  return args;
}

function main() {
  try {
    const args = parseArgs(process.argv.slice(2));
    const sourceText = readFileSync(args.source, "utf8");
    const schema = readJson(SCHEMA_PATH);
    const candidates = args.candidates ? readJson(args.candidates).candidates : [];
    const report = createDiscoveryReport(args.source, sourceText, schema, candidates);
    try {
      readFileSync(args.output);
      if (!args.force) throw new Error(`Output exists (pass --force to replace): ${args.output}`);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    writeFileSync(args.output, `${JSON.stringify(report, null, 2)}\n`, {
      encoding: "utf8",
      flag: args.force ? "w" : "wx",
    });
    console.log(
      `Discovered ${report.summary.signal_count} heuristic signals; ` +
        `${report.summary.uncovered_signal_count} are outside current candidate evidence locations.`,
    );
    console.log(`Human review required. Report: ${args.output}`);
  } catch (error) {
    console.error(`ERROR: ${error.message}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
