# 知识蒸馏系统运行总报告（2026-12-03）

## 运行范围

- 来源：`MinerU_markdown_5第1章史前时代_2127739786100846592.md`（SHA-256 `8256B655…54EB9`，145 行）与 `MinerU_markdown_6第2章早期文明_2127740409940889600.md`（SHA-256 `74F0D1A9…8496`，368 行）。
- 第 3 章：用户提供 MinerU 版 `sources/world-design-history-ch3/full.md`（SHA-256 `ABEC0051…D62A`，253 行），已入库登记并生成 169 条启发式信号；已建 48 卡，仍待逐页校对。
- 系统：`my-agent` 八类知识元适配流程 + `culture`/`polity` 两个领域试点类型。
- 未处理：第 3 章逐页校对与建卡、第 4 章及以后、原书页面核对、外部来源核验。

## 流程与结果

| 阶段 | 结果 |
|---|---|
| 候选发现 | 62 项：55 批准 / 5 pending / 2 驳回 |
| 覆盖补齐 | 乌鲁克文化、陶轮、犁、二里岗文化、哈拉帕文化批准；类型扩展后商朝以 polity 复活 |
| 建卡 | 103 张：8 试点 + 47 批量 + 48 第3章 |
| 证据 | 475 条 9 列证据行；475 条陈述判读，全部 `supported` |
| 状态派生 | 103 张全部 `source_backed`；confidence medium 75 / low 28 |
| 冲突 | 2 张：阿希雷姆石棺、苏美尔圆柱印章 |
| 关系 | KDS 16 条权威（28 条 `unavailable`，G-01 契约缺口）；5 条 `formal_kds`、6 条候选谓词 pending、3 条证据不足、0 逆边 |
| 结构 | 6 Topic / 2 Theme / 1 Dimension / 1 Domain |
| 呈现 | `knowledge/_index.json`（103 卡） |
| 候选链接 | 103 个批准候选写入 `drafted_card` |
| 第 3 章转写 | 用户提供 MinerU 版 14 页 / 253 行 / 14,462 字，已登记；5 处显见 OCR 已修；未逐页校对；旧 pypdf 版另存 |
| 第 3 章发现 | 169 条启发式信号；48 条候选 `approved_for_drafting` |
| 第 3 章建卡 | 48 张卡 / 197 条证据与陈述；全部 `supported`，未校对 |
| 外部核实 | 3 项检索级试点；`last_verified` 未升级 |

## 检查

```text
check_pilot: 103 cards / 475 evidence / 475 claims -> OK
check_status: 103 cards / 475 claims -> OK (source_backed cap)
check_coverage: approved=103 pilot=8 batch=47 ch3=48 covered=103 -> OK
check_relations: KDS 16 + 6 candidate predicates; 5 supported / 6 pending / 3 unsupported; 5 formal edges -> OK
check_structure: 6 topics / 2 themes / 1 dimension / 1 domain -> OK
Node tests: 11/11
Python tests: 4/4
```

## 已知边界

1. **KDS 44 条不可补**：原 `KDS/01-rules/predicates.yml` 仅 16 条，28 条 `unavailable`，G-01 禁止推测补名；已按 KDS 16 重做为 5 条 `formal_kds`，6 条候选谓词 pending（不计入 44），3 条证据不足；均不等同于外部核实。详见 [g01-resolution-2026-12-03.md](g01-resolution-2026-12-03.md)。
2. **类型扩展已落地**：新增 `culture`/`polity` 两个领域试点类型；腓尼基人、夏朝、商朝、周朝已复活建卡。夏朝存在性与商朝“第一个朝代”仍保留为争议/学者判断。
3. **单源限制**：所有卡来自同一部书的三章，状态封顶 `source_backed`，不能声称独立印证。
4. **低置信度**：28 张 `low`，主要是单条提及的人物、事件与图版器类。
5. **未做外部核实**：`last_verified: 未核`；原书页面、馆藏号、书目版本均未核。
6. **结构为试验性**：6/2/1/1 覆盖第 1–3 章 103 卡（成员关系 105 次），但仍不是最终领域分类。
7. **term 英文名为译名**：批量 term 卡已标 `translation_status: provisional`，未逐条核实。
8. **第 3 章未逐页校对**：48 张卡基于用户提供的 MinerU 版 `full.md`，`transcription_status: provided_transcription_unreviewed`；标题年代、页码混入、图3.04 年代、Gundestrup、流体动力装置 5 处已修，书目断句、图版与页级定位仍待核对。

## 报告索引

- 候选裁决：[adjudication-2026-12-03.md](adjudication-2026-12-03.md)
- 试点建卡：[pilot-2026-12-03.md](pilot-2026-12-03.md)
- 批量建卡：[batch-2026-12-03.md](batch-2026-12-03.md)
- 第 3 章建卡：[chapter-3-batch-2026-12-03.md](chapter-3-batch-2026-12-03.md)
- 第 3 章转写与发现：[transcription-review.md](chapter-3/transcription-review.md)、[discovery-summary.md](chapter-3/discovery-summary.md)
- 关系与结构：[structure-2026-12-03.md](structure-2026-12-03.md)
- G-01 处置：[g01-resolution-2026-12-03.md](g01-resolution-2026-12-03.md)
- 两章类型适配：[chapter-1-prehistory-type-review.md](chapter-1-prehistory-type-review.md)、[chapter-2-early-civilizations-type-review.md](chapter-2-early-civilizations-type-review.md)

## 当前结论

系统已在第 1、2 章跑通“候选 → 裁决 → 建卡 → 9 列证据 → 语义判读 → 状态派生 → 关系候选 → 结构 → 索引”的完整链路；第 3 章已按同一链路建 48 卡，并纳入 6 Topic 结构；但源文仍未逐页校对。正式关系层与最终领域分类仍受契约与用户决策限制。

## 2026-12-04 增补：CC-01 裁决 B 执行结果

- **裁决**：创作者 / 委托人 / 收藏只进关系层，内容层不再保留结构化关系字段（方案 B）。详见 [contract-conflict-2026-12-04.md](contract-conflict-2026-12-04.md)。
- **内容层**：13 张卡删除 `creator` / `author` / `collection` 共 13 行；非关系信息（图注版权、出土地）已迁至 `image_assets` / `instance_boundary`。
- **关系层**：新增 7 条 `creation` 边（希罗 5、菲隆 1、波留克列特斯 1），全部 supported 判读；其中 5 条原引文以代词「他」起句，已上延至同段主语，判为 `inferred_attributive`。正式边 5 → **12**。
- **连通性**：有边卡片 8 → **18**；孤立卡 95（92.2%）→ **85（82.5%）**；密度 0.049 → 0.117。`creation` 从 0 条变为使用最多的谓词（7 条）。
- **机械保障**：`check_relations.mjs` 的边数由候选池派生（原写死 `!== 5`）；`check_contract_conflicts.mjs` 增加「resolved 后字段再现即报错」与 `disposition` 三态校验。`tests/check_guards.test.mjs` 10 项通过（含 3 项针对本次裁决）。
- **复验**：六个检查全绿；node 21/21、python 4/4。
