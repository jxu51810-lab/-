import { readFileSync, writeFileSync } from "node:fs";
const COUNTS = { 17: 40, 18: 29, 19: 10, 20: 14, 21: 21, 22: 18, 23: 18, 24: 43, 25: 50, 26: 22, 27: 35, 28: 37, 29: 40, 30: 39 };
const p = "tests/type_candidates.test.mjs";
let t = readFileSync(p, "utf8");
const anchor = "      expectedCandidates: 111,\n    },";
if (!t.includes(anchor)) throw new Error("anchor missing");
let block = anchor;
for (const [n, count] of Object.entries(COUNTS)) {
  block += `\n    {
      name: "chapter-${n}",
      path: resolve(TEST_DIR, "../processing/chapter-${n}/type-candidates.json"),
      // ${count} 条候选，与 knowledge/batch/ch${n}-manifest.json 逐条对应
      // （由 .tools/build_ch${n}_candidates.mjs 从 specs-ch${n}/fast-import.json 派生；
      //   本轮为「一步插入」机械导入：每张卡对应源文一个小节，${count} 张）
      expectedCandidates: ${count},
    },`;
}
t = t.replace(anchor, block);
writeFileSync(p, t, "utf8");
console.log("test entries added for ch17—ch30");
