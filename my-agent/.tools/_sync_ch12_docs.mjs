// 第 12 章入库后：把全库规模数字从「第 10 章」同步到「第 12 章」。
// 纪律：每处替换都断言 old 恰好命中一次；宁可报错停手，也不静默漏改。
// 第 12 章的 Theme / Topic 名称从磁盘派生，不写死清单。
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DRY = process.argv.includes("--dry");
const read = (p) => fs.readFileSync(`${ROOT}/${p}`, "utf8");
const write = (p, s) => { if (!DRY) fs.writeFileSync(`${ROOT}/${p}`, s, "utf8"); };

function once(s, old, neu, tag) {
  const n = s.split(old).length - 1;
  if (n !== 1) {
    if (DRY) { console.log(`MISS(${n}) [${tag}] :: ${old.slice(0, 80)}`); return s; }
    throw new Error(`[${tag}] 期望命中 1 次，实际 ${n} 次 :: ${old.slice(0, 70)}`);
  }
  return s.replace(old, neu);
}
function lineStarts(lines, prefix, tag) {
  const i = lines.findIndex((l) => l.startsWith(prefix));
  if (i < 0) throw new Error(`[${tag}] 找不到以 ${prefix.slice(0, 30)} 开头的行`);
  return i;
}
function namedList(glob, prefix) {
  return fs.globSync(glob)
    .filter((p) => path.basename(p).startsWith(prefix))
    .sort()
    .map((p) => (fs.readFileSync(p, "utf8").match(/^title:\s*"([^"]+)"/m) || [])[1] || "?")
    .join(" / ");
}
const CH12_THEMES = namedList("knowledge/structure/themes/*.md", "ch12-");
const CH12_TOPICS = namedList("knowledge/structure/topics/*.md", "ch12-");
if (CH12_THEMES.split(" / ").length !== 4 || CH12_TOPICS.split(" / ").length !== 22) {
  throw new Error(`第 12 章 Theme/Topic 数不符：${CH12_THEMES.split(" / ").length} / ${CH12_TOPICS.split(" / ").length}`);
}

// ── README.md ────────────────────────────────────────────────
{
  const p = "README.md";
  let lines = read(p).split("\n");
  const i = lineStarts(lines, "此目录是独立的个人知识蒸馏系统", "README 规模段");
  lines[i] = "此目录是独立的个人知识蒸馏系统。本阶段建立知识元类型/字段适配流程，并用第 1–10 章与第 12 章完成候选测试与建卡。截至 2026-12-06 第 12 章入库：**1,415 张知识元卡**（ch1 9 / ch2 50 / ch3 48 / ch4 63 / ch5 74 / ch6 119 / ch7 147 / ch8 151 / ch9 120 / ch10 156 / ch12 478；第 11 章 A/B 两批 52 张规格已备但尚未 build，不计入；8 试点 + 批量 + 十章批次，10 类 —— person 501、term 243、publication 257、work 140、institution 142、place 46、culture 26、polity 23、event 19、procedure 18）、**6,469 条证据行**、**113 Topic / 36 Theme / 2 Dimension / 1 Domain**（成员关系 1,421，覆盖 1,415 张卡，142 张属史料层；6 张卡多归属；`check_structure` 强制每张卡至少进一个 Topic），以及 KDS 权威表 16 条（手册声明 44 条，28 条 `unavailable`，G-01 契约缺口仍在）；关系层为 **205 条候选 / 137 条 `formal_kds` 边**（`creation` 122、`commission` 5、`kinship` 3、`preceded_by` 2，其余 5 个谓词各 1；`claim_scope`：`inferred_attributive` 75、`direct` 51、`direct_with_generalization` 6、未标 5；按 `source_id` 分章计边——ch1 4、ch2 4、ch3 7、ch4 11、ch5 6、ch6 10、ch7 6、ch8 21、ch9 25、ch10 27、ch12 16，另 2026-12-04 按 CC-01 裁决 B 由内容字段转入 3 条），候选池按 `contract_status` 分为 151 条落在 KDS 16 谓词表内（其中 137 条已建正式边、14 条 `blocked_endpoint`）、38 条谓词缺口、10 条证据不足、6 条候选谓词 pending，0 逆边；137 条边触及 228 张卡，1,187 张无正式关系（83.9%）。第 3–12 章源为未校对 MinerU 版（第 5–12 章无 PDF、无页级映射，均记 `pages: null`），`sources/registry.yml` 已登记 ch3–ch16，尚缺 ch1 / ch2 登记（59 卡），原始 44 条清单缺失，外部核实仍待补。第 10 章正文覆盖率 83.7%（按汉字数，18,034 / 21,545），25 段未覆盖已逐行登记在 `processing/chapter-10-batch-2026-12-06.md`；第 12 章正文覆盖率 94.1%（按汉字数，34,994 / 37,173），17 段未覆盖登记在 `processing/chapter-12-batch-2026-12-06.md`。G-01 的处置见 `processing/g01-resolution-2026-12-03.md`。";
  let s = lines.join("\n");
  s = once(s, "`relations.json`（121 条 formal_kds）", "`relations.json`（137 条 formal_kds）", "README 关系层路径");
  s = once(s,
    "；规格分别在 `knowledge/batch/specs-ch4/` … `specs-ch10/`。第 10 章另见 `processing/chapter-10/` 与 `processing/chapter-10-batch-2026-12-06.md`。",
    "；规格分别在 `knowledge/batch/specs-ch4/` … `specs-ch10/`、`specs-ch12/`（25 批：A–P、R–Z，跳过 Q）。第 10 章另见 `processing/chapter-10/` 与 `processing/chapter-10-batch-2026-12-06.md`；第 12 章见 `processing/chapter-12/`、`processing/chapter-12-progress-2026-12-06.md` 与 `processing/chapter-12-batch-2026-12-06.md`。第 11、13–16 章源层已入库但尚未建卡。",
    "README 批次记录");
  s = once(s, "node .tools\\build_ch10_structure.mjs\n",
    "node .tools\\build_ch10_structure.mjs\nnode .tools\\_author_ch12_a.mjs … _author_ch12_z.mjs\nnode .tools\\build_ch12.mjs\nnode .tools\\build_ch12_candidates.mjs\nnode .tools\\add_ch12_relations.mjs\nnode .tools\\build_ch12_structure.mjs\n",
    "README 使用块 build");
  s = once(s, "node .tools\\check_source_ch10.mjs\n",
    "node .tools\\check_source_ch10.mjs\nnode .tools\\_check_fields.mjs ch12\nnode .tools\\_check_quotes.mjs ch12\nnode .tools\\check_source_ch12.mjs\n",
    "README 使用块 check");
  s = once(s, "`historical_context`（institution，第 10 章）。",
    "`historical_context`（institution，第 10 章）、`aliases`（event，第 12 章）、`aliases`（publication，第 12 章）、`historical_context`（publication，第 12 章）、`research_boundary`（institution/place/term，第 12 章）。第 12 章的四条都按类型限定，跨类型误用照样报错。",
    "README 字段扩展");
  s = once(s, "见 `add_ch10_cc01.mjs`。",
    "见 `add_ch10_cc01.mjs`。2026-12-06 第 12 章**内容层 0 个受监视字段**（建卡时即按裁决 B 处理，与第 9 章同），累计仍为 **109 条**，无新增实例。",
    "README CC-01");
  write(p, s);
  console.log("README.md OK");
}

// ── AGENTS.md ────────────────────────────────────────────────
{
  const p = "AGENTS.md";
  let lines = read(p).split("\n");
  const i = lineStarts(lines, "**当前规模（2026-12-06 第 10 章入库后）**", "AGENTS 规模段");
  lines[i] = "**当前规模（2026-12-06 第 12 章入库后）**：1,415 张知识元卡（ch1 9 / ch2 50 / ch3 48 / ch4 63 / ch5 74 / ch6 119 / ch7 147 / ch8 151 / ch9 120 / ch10 156 / ch12 478；第 11 章 A/B 批 52 张规格未 build，不计入），10 类 —— person 501、term 243、publication 257、work 140、institution 142、place 46、culture 26、polity 23、event 19、procedure 18；6,469 条证据行，全部单源 `source_backed`。结构为 113 Topic / 36 Theme / 2 Dimension / 1 Domain，成员关系 1,421（6 张卡多归属；第 12 章 478 张全部单归属），142 张属史料层，`check_structure` 强制每张卡至少进一个 Topic。关系层 205 条候选、137 条 `formal_kds` 边（`creation` 122、`commission` 5、`kinship` 3、`preceded_by` 2，其余 5 个谓词各 1；`claim_scope`：`inferred_attributive` 75、`direct` 51、`direct_with_generalization` 6、未标 5），候选池另有 38 条谓词缺口、10 条证据不足、6 条候选谓词 pending、14 条 `blocked_endpoint`，0 逆边；137 条边只触及 228 张卡，1,187 张无正式关系（83.9%）。第 12 章带进 16 条正式边（`creation` 14、`commission` 1、`kinship` 1）与 30 条候选，另 CC-01 无新增实例（内容层 0 个受监视字段，累计仍 109 条）。";
  let s = lines.join("\n");
  s = once(s, "所有信号和候选默认待人工裁决。",
    "所有信号和候选默认待人工裁决。第 10、12 章已建卡；第 11、13–16 章源层（源文、page-map、source-record、registry、check_source）齐备但尚未建卡。",
    "AGENTS 处理阶段");
  s = once(s, "`sources/registry.yml` 已登记 ch3–ch10，ch1 与 ch2 尚未登记（59 卡）",
    "`sources/registry.yml` 已登记 ch3–ch16，ch1 与 ch2 尚未登记（59 卡）", "AGENTS registry");
  s = once(s, "与 `chapter-10-batch-2026-12-06.md`。",
    "、`chapter-10-batch-2026-12-06.md` 与 `chapter-12-batch-2026-12-06.md`。", "AGENTS 批次记录");
  write(p, s);
  console.log("AGENTS.md OK");
}

// ── knowledge/README.md ──────────────────────────────────────
{
  const p = "knowledge/README.md";
  let lines = read(p).split("\n");
  const iCh10 = lineStarts(lines, "- 2026-12-06 第 10 章入库 156 张卡", "knowledge/README ch10 条目");
  lines.splice(iCh10 + 1, 0,
    "- 2026-12-06 第 12 章入库 478 张卡（见 `processing/chapter-12/`、`knowledge/batch/specs-ch12/` 的 25 批 A–P / R–Z）：person 190、publication 107、institution 52、work 51、term 32、place 21、event 12、culture 8、polity 3、procedure 2。全库合计 **1,415 张、10 类**：person 501、term 243、publication 257、work 140、institution 142、place 46、culture 26、polity 23、event 19、procedure 18。第 12 章源为 `sources/world-design-history-ch12/full.md`（952 行 / 70,514 字，SHA-256 `43E5EE91…`），`provided_transcription_unreviewed`，**无 PDF、无页级映射**（`pages: null`）。本章是「国际全景」，15 个国家／地区各自成段；**无统一术语的新艺术命名**、德国出版物设计与奥地利分离派各自成组，故按「地区＋分析问题」切 22 个 Topic（21 历史 + 1 史料）。史料层 60 张 `source_publication` 卡按国家分节摘自 L678—L952，多条书目跨两行切裂（题名一行、出版地／出版方／年份另起一行），引文只取单行、跨行拼合写进 `gaps`，不代补；最后一条网络资料只有 URL 与访问日期，照录不代补。本章内容层 0 个 CC-01 受监视字段，创作者／委托人语义一律在关系层。正文覆盖率 94.1%（按汉字数，34,994 / 37,173），17 段未覆盖逐行登记在 `processing/chapter-12-batch-2026-12-06.md`。");
  let s = lines.join("\n");
  s = once(s, "），现共 **90 张**。", "），第 12 章另补 52 张，现共 **142 张**。", "knowledge/README institution");
  s = once(s, "`_reviews.jsonl` 141 条", "`_reviews.jsonl` 205 条", "knowledge/README 判读数");
  s = once(s, "**175 条候选、121 条 `formal_kds`**", "**205 条候选、137 条 `formal_kds`**", "knowledge/README 候选数");
  s = once(s, "2 条 `blocked_endpoint`（威廉·达西、黑塞大公爵两位委托人未立卡）；",
    "2 条 `blocked_endpoint`（威廉·达西、黑塞大公爵两位委托人未立卡）；第 12 章新增 30 条候选：16 条转正式边（`creation` 14、`commission` 1、`kinship` 1）、9 条判谓词缺口、5 条留档未建边；候选池按 `contract_status` 计为 151 条 `kds_16`（137 已建边 + 14 条 `blocked_endpoint`）、38 条 `predicate_gap`、10 条 `evidence_insufficient`、6 条 `candidate_predicate`，0 逆边；",
    "knowledge/README 关系层");
  s = once(s, "**91 Topic / 32 Theme / 2 Dimension / 1 Domain**；覆盖第 1–10 章 937 卡（855 张历史对象 + 82 张史料层），成员总数 943（6 张卡多归属，第 10 章 156 张全部单归属，故成员数 943 ≠ 卡数 937）。",
    "**113 Topic / 36 Theme / 2 Dimension / 1 Domain**；覆盖第 1–10 章与第 12 章 1,415 卡（1,273 张历史对象 + 142 张史料层），成员总数 1,421（6 张卡多归属，第 10、12 章全部单归属，故成员数 1,421 ≠ 卡数 1,415）。",
    "knowledge/README 结构规模");
  s = once(s, "索引由 `.tools/build_structure_index.mjs` 从 `structure/*.md` 派生，不再手改。",
    "第 12 章新建 4 个 Theme（" + CH12_THEMES + "）与 22 个 Topic（21 历史 + 1 史料），另把 60 张史料层卡并入 `theme-source-apparatus` 的第 8 个 Topic；第 11 章尚未建卡，故 Chapter 号从 ch10 跳到 ch12 是进度而非分期。索引由 `.tools/build_structure_index.mjs` 从 `structure/*.md` 派生，不再手改。",
    "knowledge/README 结构 ch12");
  s = once(s, "（937 卡，按类型计数）", "（1,415 卡，按类型计数）", "knowledge/README 索引");
  write(p, s);
  console.log("knowledge/README.md OK");
}

// ── knowledge/structure/README.md ────────────────────────────
{
  const p = "knowledge/structure/README.md";
  let s = read(p);
  s = once(s, "# 知识结构（2026-12-06 更新，第 10 章入库后）",
    "# 知识结构（2026-12-06 更新，第 12 章入库后）", "structure/README 标题");
  s = once(s, "本目录是第 1–10 章 937 张知识元卡的语义涌现结果",
    "本目录是第 1–10 章与第 12 章 1,415 张知识元卡的语义涌现结果", "structure/README 首段");
  s = once(s, "- **Theme**：28 个 ——",
    "- **Theme**：36 个 ——（下列名称清单是截至第 10 章的历史快照；第 12 章新增 4 个见本节末的补记）", "structure/README Theme 标题");
  s = once(s, "- **Topic**：81 个（去重；Theme 侧引用 83 次，2 个 Topic 同时挂两个 Theme）——",
    "- **Topic**：113 个（去重；Theme 侧引用 115 次，2 个 Topic 同时挂两个 Theme）——（下列按章清单截至第 10 章；第 12 章 22 个见本节末的补记）", "structure/README Topic 标题");
  s = once(s, "- **KU**：937 张卡片，见 `knowledge/units/`",
    "- **KU**：1,415 张卡片，见 `knowledge/units/`\n  - 第 12 章新增 4 个 Theme：" + CH12_THEMES + "\n  - 第 12 章新增 22 个 Topic：" + CH12_TOPICS,
    "structure/README KU 行与补记");
  s = once(s, "（7 + 9 + 14 + 12 + 13 + 13 + 13 + 10 = 91）指**去重后的 Topic 数**；Theme 侧的引用数是 93，",
    "（7 + 9 + 14 + 12 + 13 + 13 + 13 + 10 + 22 = 113）指**去重后的 Topic 数**；Theme 侧的引用数是 115，",
    "structure/README 注意行");
  s = once(s, "| Theme | 32 |\n| Topic | 91（去重；Theme 侧引用 93 次） |\n| 成员关系 | 943（覆盖 937 张卡；6 张卡多归属、2 个 Topic 跨 Theme，多出 6 条） |",
    "| Theme | 36 |\n| Topic | 113（去重；Theme 侧引用 115 次） |\n| 成员关系 | 1,421（覆盖 1,415 张卡；6 张卡多归属、2 个 Topic 跨 Theme，多出 6 条） |",
    "structure/README 层级表");
  s = once(s, "| 技术—符号—制度 | 31 | 84 | 855 | 861 |\n| 史料与收藏 | 1 | 7 | 82 | 82 |",
    "| 技术—符号—制度 | 35 | 105 | 1,273 | 1,279 |\n| 史料与收藏 | 1 | 8 | 142 | 142 |",
    "structure/README 拆分表");
  s = once(s, "- **技术—符号—制度**（31 Theme / 84 Topic / 855 卡）",
    "- **技术—符号—制度**（35 Theme / 105 Topic / 1,273 卡）", "structure/README 轴1");
  s = once(s, "**三十一个 Theme 并列，不排序、不互证。**",
    "**三十五个 Theme 并列，不排序、不互证。**", "structure/README 轴1 结句");
  s = once(s, "- **史料与收藏**（1 Theme / 7 Topic / 82 卡）",
    "- **史料与收藏**（1 Theme / 8 Topic / 142 卡）", "structure/README 轴2");
  s = once(s, "第 10 章 16 张并入第 7 个。**第 6 章在这一轴上是 0 卡**",
    "第 10 章 16 张并入第 7 个，第 12 章 60 张并入第 8 个（本章体量最大的一批史料层，按国家再分节）。**第 6 章在这一轴上是 0 卡，第 11 章尚未建卡**",
    "structure/README 轴2 明细");
  s = once(s, "- 第 3—10 章共八章已纳入本结构，但八章源文均未逐页校对；第 5—10 章为 MinerU 转写，**均无页级映射**（六章的 `page-map.json` 都记 `line_map_status: unavailable_in_mineru_markdown`，且均记 `pages: null`）。",
    "- 第 3—10 章与第 12 章共九章已纳入本结构，但九章源文均未逐页校对；第 5—10、12 章为 MinerU 转写，**均无页级映射**（七章的 `page-map.json` 都记 `line_map_status: unavailable_in_mineru_markdown`，且均记 `pages: null`）。第 11、13—16 章源层已入库但尚未建卡。",
    "structure/README 边界1");
  s = once(s, "- 夏、商、周现以 `polity` 试点类型承载",
    "- 第 12 章另有五处边界：① 15 个国家／地区多数只有一小节，土耳其与美国两节尤其简略，本库只按源文所给建卡，不据通史补人补物；② 德国「出版物设计和印刷」段内 L348、L358 两个德文排字书影一级标题只作版式证据，不作事实来源；③ 书目段多条跨两行切裂，引文只取单行，跨行拼合写进 `gaps`；④ 本章无 PDF、无页级映射（`pages: null`）；⑤ 正文覆盖率按汉字数计 94.1%（34,994 / 37,173 字），未覆盖 17 段见 `processing/chapter-12-batch-2026-12-06.md`。\n- 夏、商、周现以 `polity` 试点类型承载",
    "structure/README 边界 ch12");
  write(p, s);
  console.log("knowledge/structure/README.md OK");
}

console.log("ALL CH12 DOC SYNC DONE" + (DRY ? " (DRY RUN)" : ""));
