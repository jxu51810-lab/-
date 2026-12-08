# my-agent：知识元类型阶段

此目录是独立的个人知识蒸馏系统。本阶段建立知识元类型/字段适配流程，并用第 1–13 章完成候选测试与建卡。截至 2026-12-07 第 13 章入库：**2,062 张知识元卡**（ch1 9 / ch2 50 / ch3 48 / ch4 63 / ch5 74 / ch6 119 / ch7 147 / ch8 151 / ch9 120 / ch10 156 / ch11 222 / ch12 478 / ch13 425；8 试点 + 批量 + 十三章批次，10 类 —— person 739、term 264、publication 433、work 205、institution 264、place 50、culture 27、polity 24、event 38、procedure 18）、**8,788 条证据行**、**134 Topic / 44 Theme / 2 Dimension / 1 Domain**（成员关系 2,068，覆盖 2,062 张卡，242 张属史料层；6 张卡多归属；`check_structure` 强制每张卡至少进一个 Topic），以及 KDS 权威表 16 条（手册声明 44 条，28 条 `unavailable`，G-01 契约缺口仍在）；关系层为 **343 条候选 / 205 条 `formal_kds` 边**（`creation` 181、`kinship` 10、`commission` 5、`mentorship` 3、`preceded_by` 2，其余 4 个谓词各 1；`claim_scope`：`inferred_attributive` 108、`direct` 86、`direct_with_generalization` 6、未标 5；按 `source_id` 分章计边——ch1 4、ch2 4、ch3 7、ch4 11、ch5 6、ch6 10、ch7 6、ch8 21、ch9 25、ch10 27、ch11 18、ch12 16、ch13 50，另 2026-12-04 按 CC-01 裁决 B 由内容字段转入 3 条、2026-12-07 第 13 章 CC-01 搬入 10 条），候选池按 `contract_status` 分为 232 条落在 KDS 16 谓词表内（其中 205 条已建正式边、27 条 `blocked_endpoint`）、95 条谓词缺口、10 条证据不足、6 条候选谓词 pending，0 逆边；205 条边触及 341 张卡，1,721 张无正式关系（83.5%）。第 3–13 章源为未校对 MinerU 版（第 5–13 章无 PDF、无页级映射，均记 `pages: null`），`sources/registry.yml` 已登记 ch3–ch16，尚缺 ch1 / ch2 登记（59 卡），原始 44 条清单缺失，外部核实仍待补。第 10 章正文覆盖率 83.7%（按汉字数，18,034 / 21,545），25 段未覆盖已逐行登记在 `processing/chapter-10-batch-2026-12-06.md`；第 11 章正文覆盖率 88.2%（按汉字数，21,039 / 23,864），22 行未覆盖登记在 `processing/chapter-11-batch-2026-12-06.md`；第 12 章正文覆盖率 94.1%（按汉字数，34,994 / 37,173），17 段未覆盖登记在 `processing/chapter-12-batch-2026-12-06.md`；第 13 章正文覆盖率 84.3%（按汉字数，37,504 / 44,500），43 行未覆盖登记在 `processing/chapter-13-batch-2026-12-07.md`。G-01 的处置见 `processing/g01-resolution-2026-12-03.md`。

## 当前范围

- 以 `../知识元分析/INFO-KU/知识元内容与字段详细说明.md` 为字段依据，采用其中的八类：`person`、`institution`、`place`、`work`、`publication`、`term`、`procedure`、`event`；并在 2026-12-03 按用户确认新增 `culture`（文化/族群）与 `polity`（政治实体/王朝）两个领域试点类型。
- `knowledge-types/knowledge-unit-schema.json` 是生成器读取的机器可读字段索引。
- 每类字段是内容提示，不代表所有字段必填；只填写有来源支持且适用的内容。不能因模板未列某项，就删除已有事实或证据。
- 生成器只创建标明“空白模板”的 Markdown 文件，不会从章节、模型记忆或示例中补写知识事实。
- 章节分析先以显式启发式规则发现命名实体、地点/机构线索、器物图注、制作方法、过程、书目及 KU 外对象线索；每条输出保留原文锚点、类型/字段假设与触发理由，性质仅为待审提示。
- 发现器不判断事实真假，不宣称覆盖完整性，不自动生成知识元事实，也不写入正式知识库。
- 两章的首轮适配记录见 `processing/chapter-1-prehistory-type-review.md` 与 `processing/chapter-2-early-civilizations-type-review.md`；类型候选由 `scripts/validate_type_candidates.mjs` 校验，发现报告由 `scripts/discover_type_boundaries.mjs` 生成。
- 本阶段不采用 `PNP-KU` 的九类体系，也不导入其示例知识元。
- 2026-12-03 建卡批次见 `processing/pilot-2026-12-03.md` 与 `processing/batch-2026-12-03.md`；卡片与证据在 `knowledge/`，批量规格在 `knowledge/batch/specs/`。
- 关系层见 `knowledge/relations/`：`predicates.yml`（KDS 16 条权威；28 条 `unavailable`，G-01 契约缺口）、`predicates.candidates.yml`（6 条候选谓词，不计入 44）、`kds-type-map.yml`、`_reviews.jsonl`、`relations.json`（137 条 formal_kds）；结构见 `knowledge/structure/`，说明见 `processing/structure-2026-12-03.md`。
- 各章批次记录：第 3 章 `processing/chapter-3/`，第 4 章 `processing/chapter-4/` 与 `processing/chapter-4-batch-2026-12-04.md`，第 5 章 `processing/chapter-5/` 与 `processing/chapter-5-batch-2026-12-04.md`，第 6 章 `processing/chapter-6/` 与 `processing/chapter-6-batch-2026-12-05.md`，第 7 章 `processing/chapter-7/` 与 `processing/chapter-7-batch-2026-12-05.md`，第 8 章 `processing/chapter-8/` 与 `processing/chapter-8-batch-2026-12-05.md`，第 9 章 `processing/chapter-9/` 与 `processing/chapter-9-batch-2026-12-05.md`；规格分别在 `knowledge/batch/specs-ch4/` … `specs-ch10/`、`specs-ch12/`（25 批：A–P、R–Z，跳过 Q）。第 10 章另见 `processing/chapter-10/` 与 `processing/chapter-10-batch-2026-12-06.md`；第 12 章见 `processing/chapter-12/`、`processing/chapter-12-progress-2026-12-06.md` 与 `processing/chapter-12-batch-2026-12-06.md`；第 13 章见 `processing/chapter-13/`、`knowledge/batch/specs-ch13/`（15 批 A–O）与 `processing/chapter-13-batch-2026-12-07.md`。第 14–16 章源层已入库但尚未建卡。
- 全程运行摘要见 `processing/run-report-2026-12-03.md`。

## 使用

在此目录运行：

```powershell
python scripts\create_knowledge_unit_template.py --list-types
python scripts\create_knowledge_unit_template.py person --output drafts\person-template.md
python -m unittest discover -s tests -v
node scripts\validate_type_candidates.mjs processing\chapter-1\type-candidates.json
node scripts\discover_type_boundaries.mjs ..\MinerU_markdown_5第1章史前时代_2127739786100846592.md --candidates processing\chapter-1\type-candidates.json --output processing\chapter-1\type-discovery.json --force
node scripts\validate_type_candidates.mjs processing\chapter-2\type-candidates.json
node scripts\discover_type_boundaries.mjs ..\MinerU_markdown_6第2章早期文明_2127740409940889600.md --candidates processing\chapter-2\type-candidates.json --output processing\chapter-2\type-discovery.json --force
node --test tests\type_candidates.test.mjs tests\type_boundary_discovery.test.mjs tests\check_guards.test.mjs
node .tools\build_batch.mjs
node .tools\build_ch4.mjs
node .tools\build_ch5.mjs
node .tools\build_ch5_candidates.mjs
node .tools\build_ch5_structure.mjs
node .tools\build_ch6.mjs
node .tools\build_ch6_candidates.mjs
node .tools\build_ch6_structure.mjs
node .tools\build_ch7.mjs
node .tools\build_ch7_candidates.mjs
node .tools\build_ch7_structure.mjs
node .tools\build_ch8.mjs
node .tools\build_ch8_candidates.mjs
node .tools\build_ch8_structure.mjs
node .tools\build_ch9.mjs
node .tools\build_ch9_candidates.mjs
node .tools\add_ch9_relations.mjs
node .tools\build_ch9_structure.mjs
node .tools\build_ch10.mjs
node .tools\build_ch10_candidates.mjs
node .tools\add_ch10_relations.mjs
node .tools\add_ch10_cc01.mjs
node .tools\build_ch10_structure.mjs
node .tools\_author_ch13_a.mjs … _author_ch13_o.mjs
node .tools\build_ch13.mjs
node .tools\build_ch13_candidates.mjs
node .tools\add_ch13_relations.mjs
node .tools\build_ch13_structure.mjs
node .tools\_check_quotes.mjs ch6
node .tools\_check_quotes.mjs ch7
node .tools\_check_fields.mjs ch7
node .tools\_check_fields.mjs ch9
node .tools\_check_quotes.mjs ch9
node .tools\_check_fields.mjs ch10
node .tools\_check_quotes.mjs ch10
node .tools\check_source_ch10.mjs
node .tools\_check_fields.mjs ch13
node .tools\_check_quotes.mjs ch13
node .tools\check_source_ch13.mjs
node .tools\add_ch5_relations.mjs
node .tools\add_ch6_relations.mjs
node .tools\add_ch7_relations.mjs
node .tools\add_ch7_cc01.mjs
node .tools\merge_reviews.mjs
node .tools\check_pilot.mjs
node .tools\check_status.mjs
node .tools\check_coverage.mjs
node .tools\check_contract_conflicts.mjs
node --test tests\check_guards.test.mjs
node .tools\summarize_cards.mjs
node .tools\check_relations.mjs
node .tools\build_structure_index.mjs
node .tools\check_structure.mjs
node .tools\link_candidates.mjs
node .tools\build_index.mjs
node .tools\check_source_ch4.mjs
node .tools\check_source_ch5.mjs
node .tools\check_source_ch6.mjs
node .tools\check_source_ch7.mjs
node .tools\check_source_ch8.mjs
node .tools\check_source_ch9.mjs
python scripts\build_knowledge_graph.py
python scripts\render_knowledge_graph.py
python scripts\render_knowledge_force.py
python scripts\build_knowledge_graph_combined.py
```

输出路径已存在时，生成器会拒绝覆盖；确需覆盖时显式传入 `--force`。

## 检查各自保证什么（2026-12-04 加固）

前三个共用 `.tools/_inventory.mjs` 做「登记表 → 磁盘」反查，任一侧缺失即报错：

| 检查 | 只管一件事 | 会失败的条件（举例） |
|---|---|---|
| `check_coverage.mjs` | 清单与磁盘是否一致 | 登记了但文件不在；文件在但未登记；manifest 的 `count` 与实际条数不符 |
| `check_pilot.mjs` | 卡片 / 证据 / 判读三元组完整 | 证据指向不存在的卡；卡没有证据行；引文不在源文该行；判读引用不存在 |
| `check_status.mjs` | 派生状态是否与证据吻合 | 声明与派生不符；有判读但证据 0 行；卡片已删而判读仍在 |
| `check_contract_conflicts.mjs` | 契约冲突登记表是否与现实一致 | 新出现未登记的内容层关系字段；登记值与磁盘不符；引文不在所引行；已裁决但缺裁决人 |

底数为 0（`knowledge/units` 无卡、证据 0 行、判读 0 条）一律判失败，不再出现「0 张卡也 OK」。
`tests/check_guards.test.mjs` 在临时沙盒里删卡、清空目录、删证据表、加未登记字段，确认这些检查确实会红。

`check_contract_conflicts.mjs` 在存在未裁决冲突时报 **OPEN** 而非 OK：未裁决时不得显示通过。
当前登记项见 [CC-01](processing/contract-conflict-2026-12-04.md)（2026-12-04 已按 B 裁决，状态 resolved；2026-12-05 第 7 章增补 19 条、第 8 章增补 33 条，累计 75 条：`edge_built` 44、`absent_recorded` 4、`endpoint_missing` 27；第 9 章因建卡时即按裁决 B 处理，内容层 0 个受监视字段，无需搬运）；2026-12-06 第 10 章增补 34 条，累计 **109 条**：`edge_built` 70、`absent_recorded` 4、`endpoint_missing` 32、`predicate_gap` 3。`predicate_gap` 是本轮新加的第四种归宿，用于「语义确属关系层、但谓词表装不下」的实例，见 `add_ch10_cc01.mjs`。2026-12-06 第 12 章**内容层 0 个受监视字段**（建卡时即按裁决 B 处理，与第 9 章同）；2026-12-07 第 13 章建卡后经反查发现 87 张 publication 卡带有 `author` 字段（77 张元层书目卡按 ch12 先例删行、作者信息本就在逐字引文里；10 张内容层卡按裁决 B 搬关系层，9 张建 `creation` 边 10 条、1 张判 `absent_recorded`），累计 **119 条**：`edge_built` 79、`absent_recorded` 5、`endpoint_missing` 32、`predicate_gap` 3。

## 本仓对 INFO-KU schema 的局部覆盖（CC-01，2026-12-04）

`knowledge-types/knowledge-unit-schema.json` 是上游字段索引，**本仓不改动它**；但本仓对其中一类字段加了更严的本地规则：

> **创作者、委托人、收藏——只进关系层，不进内容层。**

- 被覆盖的字段：`work.creator`、`work.commissioner`、`work.collection`、`publication.author`、`institution.collections`、`work.designer`（第 8 章纳入——它本属创作者语义）。
- **按类型限定的字段扩展**（登记在 `knowledge-types/knowledge-unit-schema.json` 的 `field_extensions`，闸口仍按类型放行，跨类型误用照样报错）：`technical_specification`（term/work，第 8 章）、`business_practice`（person/institution，第 8 章）、`products`（institution，第 8 章）、`critiques`（person，第 9 章）、`aliases`（institution，第 9 章）、`historical_context`（institution，第 10 章）、`aliases`（event，第 12 章）、`aliases`（publication，第 12 章）、`historical_context`（publication，第 12 章）、`research_boundary`（institution/place/term，第 12 章）。第 12 章的四条都按类型限定，跨类型误用照样报错。加名不是「放宽闸口」：每一条都写明为何现有字段装不下、误用的后果是什么。
- **边界**：约束的是**结构化字段**。正文叙述（一句话摘要、概述、`original_quote`）中出现作者名属转述原文，允许保留；但不得作为归属的唯一依据——归属以关系层边 + 判读记录为准。
- 依据：同一断言同时存在于「有判读门禁的一侧」和「无判读门禁的一侧」时，只有前者可被审计；内容层的对应关系从未过 9 列证据判读。
- schema 仍然允许这些字段——若上游生成器据此产出，本仓的 `check_contract_conflicts.mjs` 会报错而不是静默接受。
- 该裁决的执行记录与 13 条实例去向见 `processing/contract-conflicts.json` 的 `resolution` / `disposition` / `post_conditions`。
- 冲突另一方（《知识蒸馏系统搭建手册》§5.1 L303）只被采纳这一条**层级排他**条款，不代表本仓切换到手册的类型体系；本仓类型仍是八类 + culture/polity 试点。

候选清单不是知识元记录。任何知识元创建、层级/关系判定和领域规则定稿都必须等候选审核及更完整来源支持。
