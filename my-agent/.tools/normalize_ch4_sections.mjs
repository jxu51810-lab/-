// 第 4 章候选清单的 section 规范化（一次性）。
// 背景：第 4 章的 section 写成了描述性字符串（如「第4章，中世纪欧洲，手工艺与科技，城镇与入侵段落」），
// 而 scripts/validate_type_candidates.mjs 要求它等于该行最近的上位 `##` 标题原文。
// 因此第 4 章此前无法接入 tests/type_candidates.test.mjs（一接入即 63 条全红）。
// 处理：section 改为标题原文；原描述性文字不丢弃，移入 section_note。
import { readFileSync, writeFileSync } from "node:fs";

const SOURCE = "sources/world-design-history-ch4/full.md";
const lines = readFileSync(SOURCE, "utf8").split(/\r?\n/);
const headings = lines
  .map((line, index) => ({ text: line.trim(), line: index + 1 }))
  .filter(({ text }) => /^##\s/.test(text));
const sectionOf = (lineNo) => [...headings].reverse().find((h) => h.line <= lineNo)?.text ?? "";

const path = "processing/chapter-4/type-candidates.json";
const manifest = JSON.parse(readFileSync(path, "utf8"));
let changed = 0;
for (const candidate of manifest.candidates) {
  for (const evidence of candidate.evidence) {
    const expected = sectionOf(evidence.line_start);
    if (evidence.section !== expected) {
      evidence.section_note = evidence.section;
      evidence.section = expected;
      changed += 1;
    }
  }
}
writeFileSync(path, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`normalized ${changed} ch4 evidence sections`);
