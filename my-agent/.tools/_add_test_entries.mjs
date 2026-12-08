import { readFileSync, writeFileSync } from "node:fs";
let t = readFileSync("tests/type_candidates.test.mjs", "utf8");
const anchor = "    expectedCandidates: 252,\n  },";
if (!t.includes(anchor)) throw new Error("anchor not found");
const add = anchor + `
    {
      name: "chapter-15",
      path: resolve(TEST_DIR, "../processing/chapter-15/type-candidates.json"),
      // 155 条候选，与 knowledge/batch/ch15-manifest.json 逐条对应
      // （由 .tools/build_ch15_candidates.mjs 从 specs-ch15 的 4 批规格 A/B/C/P 派生；
      //   P 批为书目自动解析 36 条，作者一律不立卡）
      // 本章 h1 层 1 条书影假标题（L53）记在 source-record 并做逐字反向校验。
      expectedCandidates: 155,
    },
    {
      name: "chapter-16",
      path: resolve(TEST_DIR, "../processing/chapter-16/type-candidates.json"),
      // 111 条候选，与 knowledge/batch/ch16-manifest.json 逐条对应
      // （由 .tools/build_ch16_candidates.mjs 从 specs-ch16 的 3 批规格 A/B/P 派生；
      //   P 批为书目显式配置 27 条，作者一律不立卡）
      // 本章 h1 层 2 条（L4 章题 + L47 书影假标题）记在 source-record 并做逐字反向校验。
      expectedCandidates: 111,
    },`;
t = t.replace(anchor, add);
writeFileSync("tests/type_candidates.test.mjs", t, "utf8");
console.log("test entries added");
