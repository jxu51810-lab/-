// 第 10 章入库后：把全库规模数字从「第 9 章」同步到「第 10 章」。
// 纪律：每处替换都断言 old 恰好命中一次；宁可报错停手，也不静默漏改。
import fs from "node:fs";

const ROOT = process.cwd();
const DRY = process.argv.includes("--dry");
const read = (p) => fs.readFileSync(`${ROOT}/${p}`, "utf8");
const write = (p, s) => { if (!DRY) fs.writeFileSync(`${ROOT}/${p}`, s, "utf8"); };

function once(s, old, neu, tag) {
  const n = s.split(old).length - 1;
  if (n !== 1) {
    if (DRY) { console.log(`MISS(${n}) [${tag}] :: ${old.slice(0, 70)}`); return s; }
    throw new Error(`[${tag}] 期望命中 1 次，实际 ${n} 次 :: ${old.slice(0, 60)}`);
  }
  return s.replace(old, neu);
}
function lineStarts(lines, prefix, tag) {
  const i = lines.findIndex((l) => l.startsWith(prefix));
  if (i < 0) throw new Error(`[${tag}] 找不到以 ${prefix.slice(0, 30)} 开头的行`);
  return i;
}

// ── README.md ────────────────────────────────────────────────
{
  const p = "README.md";
  let lines = read(p).split("\n");
  const i = lineStarts(lines, "此目录是独立的个人知识蒸馏系统", "README 规模段");
  lines[i] = [
    "此目录是独立的个人知识蒸馏系统。本阶段建立知识元类型/字段适配流程，并用第 1–10 章完成候选测试与建卡。截至 2026-12-06 第 10 章入库：**937 张知识元卡**（ch1 9 / ch2 50 / ch3 48 / ch4 63 / ch5 74 / ch6 119 / ch7 147 / ch8 151 / ch9 120 / ch10 156；8 试点 + 批量 + 九章批次，10 类 —— person 311、term 211、publication 150、institution 90、work 89、place 25、polity 20、culture 18、procedure 16、event 7）、**3,761 条证据行**、**91 Topic / 32 Theme / 2 Dimension / 1 Domain**（成员关系 943，覆盖 937 张卡，82 张属史料层；6 张卡多归属；`check_structure` 强制每张卡至少进一个 Topic），以及 KDS 权威表 16 条（手册声明 44 条，28 条 `unavailable`，G-01 契约缺口仍在）；关系层为 **175 条候选 / 121 条 `formal_kds` 边**（`creation` 108、`commission` 4、`preceded_by` 2、`kinship` 2，其余 5 个谓词各 1；`claim_scope`：`inferred_attributive` 66、`direct` 44、`direct_with_generalization` 6、未标 5；分章加边——第 4 章 11、第 5 章 8、第 6 章 15、第 7 章 11、第 8 章 21、第 9 章 25、第 10 章 27，另 2026-12-04 按 CC-01 裁决 B 由内容字段转入 3 条），余 6 条候选谓词 pending、39 条证据不足、9 条 `blocked_endpoint`、0 逆边；121 条边触及 201 张卡，736 张无正式关系（78.5%）。第 3–10 章源为未校对 MinerU 版（第 5–10 章无 PDF、无页级映射，均记 `pages: null`），`sources/registry.yml` 已登记 ch3–ch10，尚缺 ch1 / ch2 登记（59 卡），原始 44 条清单缺失，外部核实仍待补。第 10 章正文覆盖率 83.7%（按汉字数，18,034 / 21,545），25 段未覆盖已逐行登记在 `processing/chapter-10-batch-2026-12-06.md`。G-01 的处置见 `processing/g01-resolution-2026-12-03.md`。",
  ][0];
  const iCc01 = lineStarts(lines, "当前登记项见 [CC-01]", "README CC-01");
  lines[iCc01] = "当前登记项见 [CC-01](processing/contract-conflict-2026-12-04.md)（2026-12-04 已按 B 裁决，状态 resolved；2026-12-05 第 7 章增补 19 条、第 8 章增补 33 条，累计 75 条：`edge_built` 44、`absent_recorded` 4、`endpoint_missing` 27；第 9 章因建卡时即按裁决 B 处理，内容层 0 个受监视字段，无需搬运）；2026-12-06 第 10 章增补 34 条，累计 **109 条**：`edge_built` 70、`absent_recorded` 4、`endpoint_missing` 32、`predicate_gap` 3。`predicate_gap` 是本轮新加的第四种归宿，用于「语义确属关系层、但谓词表装不下」的实例，见 `add_ch10_cc01.mjs`。";
  let s = lines.join("\n");
  s = once(s, "；规格分别在 `knowledge/batch/specs-ch4/` … `specs-ch9/`。", "；规格分别在 `knowledge/batch/specs-ch4/` … `specs-ch10/`。第 10 章另见 `processing/chapter-10/` 与 `processing/chapter-10-batch-2026-12-06.md`。", "README 批次记录");
  s = once(s, "node .tools\\build_ch9_structure.mjs\n", "node .tools\\build_ch9_structure.mjs\nnode .tools\\build_ch10.mjs\nnode .tools\\build_ch10_candidates.mjs\nnode .tools\\add_ch10_relations.mjs\nnode .tools\\add_ch10_cc01.mjs\nnode .tools\\build_ch10_structure.mjs\n", "README 使用块 build");
  s = once(s, "node .tools\\_check_quotes.mjs ch9\n", "node .tools\\_check_quotes.mjs ch9\nnode .tools\\_check_fields.mjs ch10\nnode .tools\\_check_quotes.mjs ch10\nnode .tools\\check_source_ch10.mjs\n", "README 使用块 check");
  s = once(s, "`critiques`（person，第 9 章）、`aliases`（institution，第 9 章）。", "`critiques`（person，第 9 章）、`aliases`（institution，第 9 章）、`historical_context`（institution，第 10 章）。", "README 字段扩展");
  write(p, s);
  console.log("README.md OK");
}

// ── AGENTS.md ────────────────────────────────────────────────
{
  const p = "AGENTS.md";
  let lines = read(p).split("\n");
  const i = lineStarts(lines, "**当前规模（2026-12-05 第 9 章入库后）**", "AGENTS 规模段");
  lines[i] = "**当前规模（2026-12-06 第 10 章入库后）**：937 张知识元卡（ch1 9 / ch2 50 / ch3 48 / ch4 63 / ch5 74 / ch6 119 / ch7 147 / ch8 151 / ch9 120 / ch10 156），10 类 —— person 311、term 211、publication 150、institution 90、work 89、place 25、polity 20、culture 18、procedure 16、event 7；3,761 条证据行，全部单源 `source_backed`。结构为 91 Topic / 32 Theme / 2 Dimension / 1 Domain，成员关系 943（6 张卡多归属；第 10 章 156 张全部单归属），82 张属史料层，`check_structure` 强制每张卡至少进一个 Topic。关系层 175 条候选、121 条 `formal_kds` 边（`creation` 108、`commission` 4、`preceded_by` 2、`kinship` 2，其余 5 个谓词各 1；`claim_scope`：`inferred_attributive` 66、`direct` 44、`direct_with_generalization` 6、未标 5），余 6 条候选谓词 pending、39 条证据不足、9 条 `blocked_endpoint`，0 逆边；121 条边只触及 201 张卡，736 张无正式关系（78.5%）。第 10 章带进 27 条正式边（其中 10 条复用前九章已建的端点卡），另登记 5 条 `unsupported`、2 条 `blocked_endpoint`。";
  let s = lines.join("\n");
  s = once(s, "`sources/registry.yml` 已登记 ch3 / ch4 / ch5 / ch6 / ch7 / ch8 / ch9，ch1 与 ch2 尚未登记（59 卡）", "`sources/registry.yml` 已登记 ch3–ch10，ch1 与 ch2 尚未登记（59 卡）", "AGENTS registry");
  s = once(s, "与 `chapter-9-batch-2026-12-05.md`。", "、`chapter-9-batch-2026-12-05.md` 与 `chapter-10-batch-2026-12-06.md`。", "AGENTS 批次记录");
  write(p, s);
  console.log("AGENTS.md OK");
}

// ── knowledge/README.md ──────────────────────────────────────
{
  const p = "knowledge/README.md";
  let lines = read(p).split("\n");
  const iCh9 = lineStarts(lines, "- 2026-12-05 第 9 章入库 120 张卡", "knowledge/README ch9 条目");
  lines.splice(iCh9 + 1, 0,
    "- 2026-12-06 第 10 章入库 156 张卡（见 `processing/chapter-10/` 与 `knowledge/batch/specs-ch10/`）：person 64、publication 37、institution 28、work 13、term 9、event 3、place 2。全库合计 **937 张、10 类**：person 311、term 211、publication 150、institution 90、work 89、place 25、polity 20、culture 18、procedure 16、event 7。第 10 章源为 `sources/world-design-history-ch10/full.md`（624 行 / 45,314 字，SHA-256 `95AEF8D6…`），`provided_transcription_unreviewed`，**无 PDF、无页级映射**（`pages: null`）。该章**无 culture／polity／procedure 卡**：三种类型在源文中均未独立成段；place 仅 2 张（莫顿修道院、奇平·坎普登），其余地点均为叙事背景。史料层 16 张 `source_publication` 卡全部按「不立现代学者人物卡、不写 `author` 字段」的纪律写入。正文覆盖率 83.7%（按汉字数，18,034 / 21,545），25 段未覆盖逐行登记在 `processing/chapter-10-batch-2026-12-06.md`。");
  let s = lines.join("\n");
  s = once(s, "**141 条候选、94 条 `formal_kds`**", "**175 条候选、121 条 `formal_kds`**", "knowledge/README 候选数");
  s = once(s, "余 6 条 `candidate_predicate` pending、34 条 `unsupported`（其中 24 条为谓词缺口）、7 条 `blocked_endpoint`，0 逆边；", "余 6 条 `candidate_predicate` pending、39 条 `unsupported`、9 条 `blocked_endpoint`，0 逆边；第 10 章新增 34 条候选：27 条转正式边（`creation` 为主，含跨章复用端点 10 条）、5 条 `unsupported`、2 条 `blocked_endpoint`（威廉·达西、黑塞大公爵两位委托人未立卡）；", "knowledge/README 关系层");
  s = once(s, "**81 Topic / 28 Theme / 2 Dimension / 1 Domain**；覆盖第 1–9 章 781 卡（715 张历史对象 + 66 张史料层），成员总数 787（5 张卡多归属，多出 6 条，故成员数 787 ≠ 卡数 781）。", "**91 Topic / 32 Theme / 2 Dimension / 1 Domain**；覆盖第 1–10 章 937 卡（855 张历史对象 + 82 张史料层），成员总数 943（6 张卡多归属，第 10 章 156 张全部单归属，故成员数 943 ≠ 卡数 937）。第 10 章新建 4 个 Theme（手工艺理想：理论、行会与商行 / 书籍与私人出版运动 / 唯美主义与新的美学 / 艺术与手工艺的跨国扩散）与 10 个 Topic，另把 16 张史料层卡并入 `theme-source-apparatus` 的第 7 个 Topic。", "knowledge/README 结构");
  s = once(s, "（781 卡，按类型计数）", "（937 卡，按类型计数）", "knowledge/README 索引");
  s = once(s, "第 8、9 章各补 10、23 张（雷利公司、阿姆斯特朗、明顿、女子设计学校、南肯辛顿博物馆等），现共 **62 张**。", "第 8、9、10 章各补 10、23、28 张（雷利公司、阿姆斯特朗、明顿、女子设计学校、南肯辛顿博物馆、艺术工作者协会、利伯提公司、中央工艺美术学校、德意志制造联盟等），现共 **90 张**。", "knowledge/README institution");
  write(p, s);
  console.log("knowledge/README.md OK");
}

// ── knowledge/structure/README.md ────────────────────────────
{
  const p = "knowledge/structure/README.md";
  let s = read(p);
  s = once(s, "# 知识结构（2026-12-05 更新，第 9 章入库后）", "# 知识结构（2026-12-06 更新，第 10 章入库后）", "structure/README 标题");
  s = once(s, "本目录是第 1–9 章 781 张知识元卡的语义涌现结果", "本目录是第 1–10 章 937 张知识元卡的语义涌现结果", "structure/README 首段");
  s = once(s, "| Theme | 28 |\n| Topic | 81（去重；Theme 侧引用 83 次） |\n| 成员关系 | 787（覆盖 781 张卡；5 张卡多归属、2 个 Topic 跨 Theme，多出 6 条） |", "| Theme | 32 |\n| Topic | 91（去重；Theme 侧引用 93 次） |\n| 成员关系 | 943（覆盖 937 张卡；6 张卡多归属、2 个 Topic 跨 Theme，多出 6 条） |", "structure/README 层级表");
  s = once(s, "| 技术—符号—制度 | 27 | 75 | 715 | 721 |\n| 史料与收藏 | 1 | 6 | 66 | 66 |", "| 技术—符号—制度 | 31 | 84 | 855 | 861 |\n| 史料与收藏 | 1 | 7 | 82 | 82 |", "structure/README 拆分表");
  s = once(s, "- **技术—符号—制度**（27 Theme / 75 Topic / 715 卡）", "- **技术—符号—制度**（31 Theme / 84 Topic / 855 卡）", "structure/README 轴1");
  s = once(s, "**二十七个 Theme 并列，不排序、不互证。**", "**三十一个 Theme 并列，不排序、不互证。**", "structure/README 轴1 结句");
  s = once(s, "- **史料与收藏**（1 Theme / 6 Topic / 66 卡）", "- **史料与收藏**（1 Theme / 7 Topic / 82 卡）", "structure/README 轴2");
  s = once(s, "第 9 章 20 张并入第 6 个。", "第 9 章 20 张并入第 6 个，第 10 章 16 张并入第 7 个。", "structure/README 轴2 明细");
  s = once(s, "- 第 3—9 章共七章已纳入本结构，但七章源文均未逐页校对；第 5、6、7、8、9 章为 MinerU 转写，**均无页级映射**（五章的 `page-map.json` 都记 `line_map_status: unavailable_in_mineru_markdown`，第 6、7、8、9 章另有 `pages: null`）。", "- 第 3—10 章共八章已纳入本结构，但八章源文均未逐页校对；第 5—10 章为 MinerU 转写，**均无页级映射**（六章的 `page-map.json` 都记 `line_map_status: unavailable_in_mineru_markdown`，且均记 `pages: null`）。", "structure/README 边界1");
  write(p, s);
  console.log("knowledge/structure/README.md OK");
}

// ── Domain ───────────────────────────────────────────────────
{
  const p = "knowledge/structure/domains/early-design-civilization.md";
  let s = read(p);
  s = once(s, "本 Domain 覆盖第 1—9 章已建卡的全部 781 个对象（715 张历史对象卡 + 66 张史料层卡）", "本 Domain 覆盖第 1—10 章已建卡的全部 937 个对象（855 张历史对象卡 + 82 张史料层卡）", "Domain 覆盖段");
  s = once(s, "**第 5、6、7、8、9 章的加入同样没有把本 Domain 变成时间序列**：二十七个历史 Theme 并列", "**第 5—10 章的加入同样没有把本 Domain 变成时间序列**：三十一个历史 Theme 并列", "Domain Theme 数");
  write(p, s);
  console.log("Domain OK");
}

// ── build_ch10.mjs 注释 ──────────────────────────────────────
{
  const p = ".tools/build_ch10.mjs";
  let s = read(p);
  s = once(s, "# 证据行级判读（第9章批量 2026-12-06）", "# 证据行级判读（第10章批量 2026-12-06）", "build_ch10 注释");
  write(p, s);
  console.log("build_ch10.mjs OK");
}

console.log("ALL DOC SYNC DONE");
