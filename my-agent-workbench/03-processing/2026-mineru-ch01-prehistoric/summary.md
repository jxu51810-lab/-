# 2026-mineru-ch01-prehistoric · compact-v4 处理包摘要

- 生成时间：2026-12-01T20:27:10+08:00
- 生成脚本：`scripts/build_processing_package.py`（可复跑，输出确定性）
- 契约依据：`ingest SKILL.md` v4.3、`distillation-system-contract.md` v2.1、`work-package-contract.md` v1.0、`state-honesty.md` v1.1、`knowledge-unit-field-contract.md` v2.0
- 来源：`02-sources/2026-mineru-ch01-prehistoric/original.md`（只读快照，与 E 盘原件逐字节一致）

## 一、覆盖（机械）

| 项目 | 值 |
|---|---|
| source blocks | 43 |
| 已读 blocks | 43 |
| unread blocks | 0 |
| 无候选复核的 blocks | 0 |
| 行覆盖 | 145/145（100%，逐行无缺口） |
| semantic units（初稿） | 15 |
| candidates（观察到的提及） | 73 |

**机械覆盖闭合 ≠ 语义验收**。本包 `status` 为 `blocked`，不含 `semantic_acceptance`。

## 二、门禁：未闭合，工作流在此如实停下

- R3 全部候选 knowledge_match=undetermined、state=candidate、decision=pending；Agent 未完成名称/翻译/类型/合并/重复/矛盾裁决，undetermined 不得写回。
- R4 semantic_acceptance 未产生（无 Agent 复读状态、来源版本、遗漏数与验收边界），status 不得为 completed。
- R5 Domain / Dimension / Theme / Topic 仍为 pending_source（Step 1 README §七），层级字段不可填。
- R6 本包只完成 Register + Read-and-map + 机械候选召回；Semantic Unit 初稿与候选均待语义验收。

### 已闭合门禁项（不计入阻断）

- R1 【2026-12-03 已闭合】来源质检：QF-01/02/03/04 已回 PDF 原件逐处核对。QF-01/02/03 为同页跨栏丢段（原判跨页），已给出逐字补文；QF-04 为 p9 四区块换栏导致的错序，已重建阅读顺序，原 open_question（『•参考文献』归属）已裁决为章末参考文献节总标题（含『文献综述』『著作』两个子节）。证据：02-sources/2026-mineru-ch01-prehistoric/pdf-reconciliation.json
- R2 【2026-12-03 已闭合】图片与图注核验：QF-05 的 6 个外链图片全部取回（HTTP 200 / image/jpeg）并入库 02-sources/2026-mineru-ch01-prehistoric/external-assets/；5 张与 PDF 内嵌插图逐一对应（灰度 MAD 6.76–18.58，次优候选 ≥44.18），第 1 张为章首页整版渲染块（与 p1 深色内容区裁剪 MAD=1.55，非独立插图）。QF-06 的 5 条图注与 5 条版权行按 PDF p5–p8 坐标逐条配对，L49 孤立版权行按坐标归属图1.02；图注文本 2 条逐字一致、3 条差异经原图目视裁定（1 条快照转写错『Kunrure』，书原文为『Kunnure』；2 条 PDF 文本层错、快照正确）。证据：02-sources/2026-mineru-ch01-prehistoric/image-reconciliation.json。遗留约束：图注—版权—图片的行跨度关联仍须在 Semantic Unit 阶段显式登记。

## 三、本包决策

- apply：0（没有任何 `approved` 候选，没有任何写回）
- no_delta：0
- deferred / blocked：73 个候选全部保持 `candidate/pending`
- 新增/合并 KU 类型：0（8 类集合未变；`config/ku-types.json` 未被本脚本改动）
- 知识元实例产出：0（`04-knowledge/units/**` 仍只有 `.gitkeep`）

## 四、未解决项

- 取得 6 个图片的本地资产或原件截图，完成图版核验。
- 由 Agent 完成候选消歧：书名/作者/出版年、异文（`Historyof` vs `History of`）、同一对象的类型与命名，之后才能决定是否需要新增/合并 KU 类型。
- 提供 Domain / Dimension / Theme / Topic 的真实定义（Step 3 输入清单）。

## 五、边界声明

本包是**运行状态工件，不是知识裁决**（`state-honesty.md` §四）。`candidate-ledger.jsonl` 记录的是原文提及的召回，不是知识元、不是事实核验结果；`semantic-units.jsonl` 是 Agent 语义阅读初稿，不代表已通过 `semantic_acceptance`。脚本未替代语义阅读，也未为满足文件清单制造空工件。

`02-sources/` 只追加、未改写；E 盘知识库全程只读。
