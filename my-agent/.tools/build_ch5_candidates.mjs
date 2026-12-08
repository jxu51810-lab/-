// 从已写好的 ch5 批量规格派生 type-candidates.json。
// 存在的理由：候选清单与定稿卡片是同一批对象的两种视图；手工维护两份必然漂移
// （ch3/ch4 都出现过「候选数与卡片数不一致」）。这里让候选清单从规格派生，
// 并逐条回算 section / line span / anchor，锚点取该卡首条引文（已在 build_ch5 逐字校验）。
import { readFileSync, writeFileSync, globSync } from "node:fs";
import { createHash } from "node:crypto";

const SOURCE = "sources/world-design-history-ch5/full.md";
const text = readFileSync(SOURCE, "utf8");
const lines = text.split(/\r?\n/);
const headings = lines
  .map((line, index) => ({ text: line.trim(), line: index + 1 }))
  .filter(({ text }) => /^##\s/.test(text));

const sectionOf = (lineNo) => {
  const found = [...headings].reverse().find((h) => h.line <= lineNo);
  return found ? found.text : "";
};

const cards = globSync("knowledge/batch/specs-ch5/*.json")
  .sort()
  .flatMap((file) => JSON.parse(readFileSync(file, "utf8")).cards);

const seen = new Set();
const candidates = cards.map((card) => {
  if (seen.has(card.candidate_id)) throw new Error(`duplicate candidate_id ${card.candidate_id}`);
  seen.add(card.candidate_id);
  const lineNums = card.fields.map((f) => Number(f.span.match(/L(\d+)/)[1]));
  const lineStart = Math.min(...lineNums);
  const lineEnd = Math.max(...lineNums);
  const anchor = card.fields[0].quote;
  if (anchor.length > 120) throw new Error(`${card.slug}: anchor longer than 120 chars`);
  return {
    id: card.candidate_id,
    label: card.title,
    type_candidate: card.type,
    status: "approved_for_drafting",
    field_candidates: card.fields.map((f) => f.name),
    evidence: [
      {
        section: sectionOf(lineStart),
        line_start: lineStart,
        line_end: lineEnd,
        anchor,
      },
    ],
    decision_note: card.sentence_summary,
    drafted_card: `knowledge/units/${card.type}s/${card.slug}.md`,
  };
});

const manifest = {
  manifest_version: 1,
  source_path: "../../sources/world-design-history-ch5/full.md",
  source_sha256: createHash("sha256").update(text, "utf8").digest("hex").toUpperCase(),
  source_line_count: lines.length,
  note: "本清单由 .tools/build_ch5_candidates.mjs 从 knowledge/batch/specs-ch5/*.json 派生；section 按最近的上位 ## 标题回算，anchor 取该卡首条引文（build_ch5 已逐字校验）。",
  candidates,
};
writeFileSync("processing/chapter-5/type-candidates.json", `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`candidates=${candidates.length} sha=${manifest.source_sha256.slice(0, 8)} lines=${lines.length}`);
