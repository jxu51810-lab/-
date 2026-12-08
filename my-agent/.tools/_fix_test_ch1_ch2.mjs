import { readFileSync, writeFileSync } from "node:fs";
const p = "tests/type_candidates.test.mjs";
let t = readFileSync(p, "utf8");
const before = t;
t = t.replace(
  `    // 10 条原始候选 + 2026-12-04 补建的 2 张作者端点卡（Hugh Honour / John Fleming）
    expectedCandidates: 12,`,
  `    // 2026-12-07 用户补交第 1 章源文后重导：小节级机械导入 7 条候选
    // （原 12 条候选所依赖的 specs-ch1 已不在盘，其源文此前亦未登记，故按新源文重导）
    expectedCandidates: 7,`,
);
t = t.replace(
  `    // 52 条原始候选 + 2026-12-04 补建的 1 张机构端点卡（The Metropolitan Museum of Art）
    // + 同日的 publication 卡《死亡之书》（commission 候选的对象端点）
    expectedCandidates: 54,`,
  `    // 2026-12-07 用户补交第 2 章源文后重导：小节级机械导入 14 条候选
    // （原 54 条候选所依赖的 specs-ch2 已不在盘，其源文此前亦未登记，故按新源文重导）
    expectedCandidates: 14,`,
);
if (t === before) throw new Error("no replacement made");
writeFileSync(p, t, "utf8");
console.log("test expectations updated for ch1/ch2");
