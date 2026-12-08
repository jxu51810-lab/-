import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, globSync } from "node:fs";
import { dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { validateManifest, validateManifestData } from "../scripts/validate_type_candidates.mjs";

const TEST_DIR = resolve(fileURLToPath(new URL(".", import.meta.url)));
const ROOT = resolve(TEST_DIR, "..");
const schema = JSON.parse(readFileSync(resolve(ROOT, "knowledge-types/knowledge-unit-schema.json"), "utf8"));

const MANIFESTS = [
  {
    name: "chapter-1",
    path: resolve(TEST_DIR, "../processing/chapter-1/type-candidates.json"),
    // 2026-12-07 用户补交第 1 章源文后重导：小节级机械导入 7 条候选
    // （原 12 条候选所依赖的 specs-ch1 已不在盘，其源文此前亦未登记，故按新源文重导）
    expectedCandidates: 7,
  },
  {
    name: "chapter-2",
    path: resolve(TEST_DIR, "../processing/chapter-2/type-candidates.json"),
    // 2026-12-07 用户补交第 2 章源文后重导：小节级机械导入 14 条候选
    // （原 54 条候选所依赖的 specs-ch2 已不在盘，其源文此前亦未登记，故按新源文重导）
    expectedCandidates: 14,
  },
  {
    name: "chapter-3",
    path: resolve(TEST_DIR, "../processing/chapter-3/type-candidates.json"),
    expectedCandidates: 48,
  },
  {
    name: "chapter-4",
    path: resolve(TEST_DIR, "../processing/chapter-4/type-candidates.json"),
    // 63 条候选；source_path 于 2026-12-04 由 "sources/..." 修正为 "../../sources/..."，
    // 原写法使 validate_manifest 从 processing/chapter-4/ 解析而报 ENOENT，故此前未接入本测试。
    expectedCandidates: 63,
  },
  {
    name: "chapter-5",
    path: resolve(TEST_DIR, "../processing/chapter-5/type-candidates.json"),
    // 74 条候选，与 knowledge/batch/ch5-manifest.json 逐条对应
    // （由 .tools/build_ch5_candidates.mjs 从 specs-ch5 派生）
    expectedCandidates: 74,
  },
  {
    name: "chapter-6",
    path: resolve(TEST_DIR, "../processing/chapter-6/type-candidates.json"),
    // 119 条候选，与 knowledge/batch/ch6-manifest.json 逐条对应
    // （由 .tools/build_ch6_candidates.mjs 从 specs-ch6 派生）
    expectedCandidates: 119,
  },
  {
    name: "chapter-7",
    path: resolve(TEST_DIR, "../processing/chapter-7/type-candidates.json"),
    // 147 条候选，与 knowledge/batch/ch7-manifest.json 逐条对应
    // （由 .tools/build_ch7_candidates.mjs 从 specs-ch7 派生；
    //   本章另声明 non_section_headings —— L103 `## 11070` 是书影页码假标题）
    expectedCandidates: 147,
  },
  {
    name: "chapter-8",
    path: resolve(TEST_DIR, "../processing/chapter-8/type-candidates.json"),
    // 151 条候选，与 knowledge/batch/ch8-manifest.json 逐条对应
    // （由 .tools/build_ch8_candidates.mjs 从 specs-ch8 派生；
    //   本章 non_section_headings 多达 46 条 —— 卡斯隆 1734 年样张书影 43 条 + 演讲广告 3 条，
    //   是全库假标题最多的一章，evidence.section 一律按 REAL_SECTIONS 回算）
    expectedCandidates: 151,
  },
  {
    name: "chapter-9",
    path: resolve(TEST_DIR, "../processing/chapter-9/type-candidates.json"),
    // 120 条候选，与 knowledge/batch/ch9-manifest.json 逐条对应
    // （由 .tools/build_ch9_candidates.mjs 从 specs-ch9 派生；
    //   本章 `##` 共 18 条 = 16 真小节 + 2 条书影排字（L214 OUR ADDRESS.、L236 汉堡大火报道），
    //   另有唯一一级标题 L201 `# THE ILLUSTRATED` 同属《伦敦新闻画报》头版书影；
    //   L470「论文」是无 `#` 的纯文本行，故论文类条目（L477）的 section 落到「## 著作章节」）
    expectedCandidates: 120,
  },
  {
    name: "chapter-10",
    path: resolve(TEST_DIR, "../processing/chapter-10/type-candidates.json"),
    // 156 条候选，与 knowledge/batch/ch10-manifest.json 逐条对应
    // （由 .tools/build_ch10_candidates.mjs 从 specs-ch10 派生；
    //   本章与第 6—9 章相反：16 条 `##` 全部是真小节，non_section_headings 为空；
    //   假标题落在 `#` 层——L330《闪亮平原》章首、L361《丹弗圣经》创世记开篇，
    //   两条记在 specimen_page_headings 并做逐字反向校验）
    expectedCandidates: 156,
  },
  {
    name: "chapter-11",
    path: resolve(TEST_DIR, "../processing/chapter-11/type-candidates.json"),
    // 222 条候选，与 knowledge/batch/ch11-manifest.json 逐条对应
    // （由 .tools/build_ch11_candidates.mjs 从 specs-ch11 的 9 批规格 A—I 派生；
    //   本章 27 条 `##` 全为真小节（无重名），non_section_headings 为空；
    //   假标题落在 `#` 层——L341 爱立信公司电报地址页，记在 specimen_page_headings）
    expectedCandidates: 222,
  },
  {
    name: "chapter-12",
    path: resolve(TEST_DIR, "../processing/chapter-12/type-candidates.json"),
    // 478 条候选，与 knowledge/batch/ch12-manifest.json 逐条对应
    // （由 .tools/build_ch12_candidates.mjs 从 specs-ch12 的 25 批规格派生；批次字母
    //   A—P、R—Z 跳过 Q，避免与 I/O 混淆）
    // 本章 22 条 `##` 全为真小节，non_section_headings 为空；假标题落在 `#` 层，2 条
    // 书影排字记在 specimen_page_headings，与第 10 章同一处置。
    expectedCandidates: 478,
  },
  {
    name: "chapter-13",
    path: resolve(TEST_DIR, "../processing/chapter-13/type-candidates.json"),
    // 425 条候选，与 knowledge/batch/ch13-manifest.json 逐条对应
    // （由 .tools/build_ch13_candidates.mjs 从 specs-ch13 的 15 批规格 A–O 派生；
    //   斯蒂克利 ch12/ch13 异 slug 同人归一后为 425）
    // 本章 h2=30 中 3 条为假标题（L763「## harestane」书影 OCR 与李维斯两处书影
    // 「## No. 219」「## 380 报纸」），记在 non_section_headings；h1 层两条书影题名
    // 记在 source-record 的 h1_texts 并做逐字反向校验。
    expectedCandidates: 425,
  },
  {
    name: "chapter-14",
    path: resolve(TEST_DIR, "../processing/chapter-14/type-candidates.json"),
    // 252 条候选，与 knowledge/batch/ch14-manifest.json 逐条对应
    // （由 .tools/build_ch14_candidates.mjs 从 specs-ch14 的 6 批规格 A–E+P 派生；
    //   P 批为书目自动解析 54 条，作者一律不立卡）
    // 本章 h2=23 中 6 条为书目分组标题；h1 层 3 条书影假标题（L389/L405/L407）
    // 记在 source-record 的 non-section 登记并做逐字反向校验。
    expectedCandidates: 252,
  },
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
    },
    {
      name: "chapter-36",
      path: resolve(TEST_DIR, "../processing/chapter-36/type-candidates.json"),
      // 21 条候选，与 knowledge/batch/ch36-manifest.json 逐条对应（小节级机械导入）
      expectedCandidates: 21,
    },
    {
      name: "chapter-35",
      path: resolve(TEST_DIR, "../processing/chapter-35/type-candidates.json"),
      // 25 条候选，与 knowledge/batch/ch35-manifest.json 逐条对应（小节级机械导入）
      expectedCandidates: 25,
    },
    {
      name: "chapter-34",
      path: resolve(TEST_DIR, "../processing/chapter-34/type-candidates.json"),
      // 20 条候选，与 knowledge/batch/ch34-manifest.json 逐条对应（小节级机械导入）
      expectedCandidates: 20,
    },
    {
      name: "chapter-33",
      path: resolve(TEST_DIR, "../processing/chapter-33/type-candidates.json"),
      // 24 条候选，与 knowledge/batch/ch33-manifest.json 逐条对应（小节级机械导入）
      expectedCandidates: 24,
    },
    {
      name: "chapter-32",
      path: resolve(TEST_DIR, "../processing/chapter-32/type-candidates.json"),
      // 54 条候选，与 knowledge/batch/ch32-manifest.json 逐条对应（小节级机械导入）
      expectedCandidates: 54,
    },
    {
      name: "chapter-31",
      path: resolve(TEST_DIR, "../processing/chapter-31/type-candidates.json"),
      // 37 条候选，与 knowledge/batch/ch31-manifest.json 逐条对应（小节级机械导入）
      expectedCandidates: 37,
    },
    {
      name: "chapter-17",
      path: resolve(TEST_DIR, "../processing/chapter-17/type-candidates.json"),
      // 40 条候选，与 knowledge/batch/ch17-manifest.json 逐条对应
      // （由 .tools/build_ch17_candidates.mjs 从 specs-ch17/fast-import.json 派生；
      //   本轮为「一步插入」机械导入：每张卡对应源文一个小节，40 张）
      expectedCandidates: 40,
    },
    {
      name: "chapter-18",
      path: resolve(TEST_DIR, "../processing/chapter-18/type-candidates.json"),
      // 29 条候选，与 knowledge/batch/ch18-manifest.json 逐条对应
      // （由 .tools/build_ch18_candidates.mjs 从 specs-ch18/fast-import.json 派生；
      //   本轮为「一步插入」机械导入：每张卡对应源文一个小节，29 张）
      expectedCandidates: 29,
    },
    {
      name: "chapter-19",
      path: resolve(TEST_DIR, "../processing/chapter-19/type-candidates.json"),
      // 10 条候选，与 knowledge/batch/ch19-manifest.json 逐条对应
      // （由 .tools/build_ch19_candidates.mjs 从 specs-ch19/fast-import.json 派生；
      //   本轮为「一步插入」机械导入：每张卡对应源文一个小节，10 张）
      expectedCandidates: 10,
    },
    {
      name: "chapter-20",
      path: resolve(TEST_DIR, "../processing/chapter-20/type-candidates.json"),
      // 14 条候选，与 knowledge/batch/ch20-manifest.json 逐条对应
      // （由 .tools/build_ch20_candidates.mjs 从 specs-ch20/fast-import.json 派生；
      //   本轮为「一步插入」机械导入：每张卡对应源文一个小节，14 张）
      expectedCandidates: 14,
    },
    {
      name: "chapter-21",
      path: resolve(TEST_DIR, "../processing/chapter-21/type-candidates.json"),
      // 21 条候选，与 knowledge/batch/ch21-manifest.json 逐条对应
      // （由 .tools/build_ch21_candidates.mjs 从 specs-ch21/fast-import.json 派生；
      //   本轮为「一步插入」机械导入：每张卡对应源文一个小节，21 张）
      expectedCandidates: 21,
    },
    {
      name: "chapter-22",
      path: resolve(TEST_DIR, "../processing/chapter-22/type-candidates.json"),
      // 18 条候选，与 knowledge/batch/ch22-manifest.json 逐条对应
      // （由 .tools/build_ch22_candidates.mjs 从 specs-ch22/fast-import.json 派生；
      //   本轮为「一步插入」机械导入：每张卡对应源文一个小节，18 张）
      expectedCandidates: 18,
    },
    {
      name: "chapter-23",
      path: resolve(TEST_DIR, "../processing/chapter-23/type-candidates.json"),
      // 18 条候选，与 knowledge/batch/ch23-manifest.json 逐条对应
      // （由 .tools/build_ch23_candidates.mjs 从 specs-ch23/fast-import.json 派生；
      //   本轮为「一步插入」机械导入：每张卡对应源文一个小节，18 张）
      expectedCandidates: 18,
    },
    {
      name: "chapter-24",
      path: resolve(TEST_DIR, "../processing/chapter-24/type-candidates.json"),
      // 43 条候选，与 knowledge/batch/ch24-manifest.json 逐条对应
      // （由 .tools/build_ch24_candidates.mjs 从 specs-ch24/fast-import.json 派生；
      //   本轮为「一步插入」机械导入：每张卡对应源文一个小节，43 张）
      expectedCandidates: 43,
    },
    {
      name: "chapter-25",
      path: resolve(TEST_DIR, "../processing/chapter-25/type-candidates.json"),
      // 50 条候选，与 knowledge/batch/ch25-manifest.json 逐条对应
      // （由 .tools/build_ch25_candidates.mjs 从 specs-ch25/fast-import.json 派生；
      //   本轮为「一步插入」机械导入：每张卡对应源文一个小节，50 张）
      expectedCandidates: 50,
    },
    {
      name: "chapter-26",
      path: resolve(TEST_DIR, "../processing/chapter-26/type-candidates.json"),
      // 22 条候选，与 knowledge/batch/ch26-manifest.json 逐条对应
      // （由 .tools/build_ch26_candidates.mjs 从 specs-ch26/fast-import.json 派生；
      //   本轮为「一步插入」机械导入：每张卡对应源文一个小节，22 张）
      expectedCandidates: 22,
    },
    {
      name: "chapter-27",
      path: resolve(TEST_DIR, "../processing/chapter-27/type-candidates.json"),
      // 35 条候选，与 knowledge/batch/ch27-manifest.json 逐条对应
      // （由 .tools/build_ch27_candidates.mjs 从 specs-ch27/fast-import.json 派生；
      //   本轮为「一步插入」机械导入：每张卡对应源文一个小节，35 张）
      expectedCandidates: 35,
    },
    {
      name: "chapter-28",
      path: resolve(TEST_DIR, "../processing/chapter-28/type-candidates.json"),
      // 37 条候选，与 knowledge/batch/ch28-manifest.json 逐条对应
      // （由 .tools/build_ch28_candidates.mjs 从 specs-ch28/fast-import.json 派生；
      //   本轮为「一步插入」机械导入：每张卡对应源文一个小节，37 张）
      expectedCandidates: 37,
    },
    {
      name: "chapter-29",
      path: resolve(TEST_DIR, "../processing/chapter-29/type-candidates.json"),
      // 40 条候选，与 knowledge/batch/ch29-manifest.json 逐条对应
      // （由 .tools/build_ch29_candidates.mjs 从 specs-ch29/fast-import.json 派生；
      //   本轮为「一步插入」机械导入：每张卡对应源文一个小节，40 张）
      expectedCandidates: 40,
    },
    {
      name: "chapter-30",
      path: resolve(TEST_DIR, "../processing/chapter-30/type-candidates.json"),
      // 39 条候选，与 knowledge/batch/ch30-manifest.json 逐条对应
      // （由 .tools/build_ch30_candidates.mjs 从 specs-ch30/fast-import.json 派生；
      //   本轮为「一步插入」机械导入：每张卡对应源文一个小节，39 张）
      expectedCandidates: 39,
    },
];

const PRIMARY_MANIFEST_PATH = MANIFESTS[0].path;
const manifest = JSON.parse(readFileSync(PRIMARY_MANIFEST_PATH, "utf8"));
const sourcePath = resolve(dirname(PRIMARY_MANIFEST_PATH), manifest.source_path);
const sourceText = readFileSync(sourcePath, "utf8");

for (const entry of MANIFESTS) {
  test(`${entry.name} candidate manifest matches source, types, fields, and evidence anchors`, () => {
    const result = validateManifest(entry.path);
    assert.deepEqual(result.errors, []);
    assert.equal(result.candidateCount, entry.expectedCandidates);
  });
}

// 上面那张表按章写死了候选数（作为回归钉），写死的东西一旦漏登记就会静默不测：
// 新加的章只要落一份 processing/chapter-N/type-candidates.json，就必须同时进表。
test("every chapter candidate manifest on disk is covered by the table above", () => {
  const onDisk = globSync("processing/chapter-*/type-candidates.json", { cwd: ROOT })
    .map((p) => p.replaceAll("\\", "/"))
    .sort();
  // 表里存的是绝对路径，这里统一折回相对 ROOT 再比，避免盘符大小写与分隔符差异
  const covered = MANIFESTS.map((m) => relative(ROOT, m.path).replaceAll("\\", "/")).sort();
  assert.deepEqual(onDisk, covered);
});

test("validator rejects evidence anchors not present at their cited location", () => {
  const changed = structuredClone(manifest);
  changed.candidates[0].evidence[0].anchor = "invented anchor";
  const errors = validateManifestData(changed, sourceText, schema);
  assert.ok(errors.some((error) => error.includes("anchor does not occur")));
});

test("validator rejects a type-specific field assigned to the wrong type", () => {
  const changed = structuredClone(manifest);
  changed.candidates[0].field_candidates = ["birth_death"];
  const errors = validateManifestData(changed, sourceText, schema);
  assert.ok(errors.some((error) => error.includes("not registered for term")));
});

test("validator rejects source drift", () => {
  const errors = validateManifestData(manifest, `${sourceText}\nchanged`, schema);
  assert.ok(errors.some((error) => error.includes("SHA-256 mismatch")));
  assert.ok(errors.some((error) => error.includes("line count mismatch")));
});

// non_section_headings 是「书影页码被 OCR 识成 ## 标题」的声明式出口。
// 它同时是危险项：声明错一个字符，就等于悄悄关掉 section 守卫，所以两条都要测。
// 这两条必须用第 7 章自己的源文，用 chapter-1 的源文测不出「声明生效」这件事。
const CH7_MANIFEST_PATH = resolve(TEST_DIR, "../processing/chapter-7/type-candidates.json");
const ch7Manifest = JSON.parse(readFileSync(CH7_MANIFEST_PATH, "utf8"));
const ch7SourceText = readFileSync(
  resolve(dirname(CH7_MANIFEST_PATH), ch7Manifest.source_path),
  "utf8",
);

test("non_section_headings lets a page-number pseudo-heading be skipped", () => {
  const changed = structuredClone(ch7Manifest);
  const target = changed.candidates.find((c) => c.id === "felipe-guaman-poma-person");
  assert.ok(target, "chapter-7 must still contain the felipe-guaman-poma candidate");
  // 该卡的证据行 L162 落在 `## 11070` 之后、L164 之前，正是假标题的辖区
  assert.equal(target.evidence[0].line_start, 162);
  assert.equal(target.evidence[0].section, "## 土著人的手稿和手抄本");

  const declared = validateManifestData(changed, ch7SourceText, schema);
  assert.deepEqual(
    declared.filter((e) => e.startsWith("candidate[") && e.includes("section")),
    [],
  );

  const undeclared = structuredClone(changed);
  delete undeclared.non_section_headings;
  const errors = validateManifestData(undeclared, ch7SourceText, schema);
  assert.ok(errors.some((e) => e.includes("section does not match")));
});

test("non_section_headings rejects a heading that is not in the source verbatim", () => {
  const changed = structuredClone(ch7Manifest);
  changed.non_section_headings = ["## 11071"];
  const errors = validateManifestData(changed, ch7SourceText, schema);
  assert.ok(errors.some((error) => error.includes("does not occur in the source")));
});
