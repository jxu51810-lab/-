# 2026-mineru-ch02-early-civilizations · compact-v4 处理包摘要

- 生成时间：2026-12-01T20:44:00+08:00
- 生成脚本：`scripts/build_processing_package.py`（可复跑，输出确定性）
- 契约依据：`ingest SKILL.md` v4.3、`distillation-system-contract.md` v2.1、`work-package-contract.md` v1.0、`state-honesty.md` v1.1、`knowledge-unit-field-contract.md` v2.0
- 来源：`02-sources/2026-mineru-ch02-early-civilizations/original.md`（只读快照，与 E 盘原件逐字节一致）

## 一、覆盖（机械）

| 项目 | 值 |
|---|---|
| source blocks | 87 |
| 已读 blocks | 87 |
| unread blocks | 0 |
| 无候选复核的 blocks | 0 |
| 行覆盖 | 368/368（100%，逐行无缺口） |
| semantic units（初稿） | 28 |
| candidates（观察到的提及） | 332 |

**机械覆盖闭合 ≠ 语义验收**。本包 `status` 为 `blocked`，不含 `semantic_acceptance`。

## 二、门禁：未闭合，工作流在此如实停下

- R3 QF-03：14 个 h2 中 5 个不带「·」前缀，『## 中国汉字』层级归属未裁决；QF-07 重复孤立 accessed 行、QF-08 译名与拼写异文（莎拉·艾兰/艾伦、Consice/Concise）均未消歧。
- R4 全部候选 knowledge_match=undetermined、state=candidate、decision=pending；Agent 未完成名称/翻译/类型/合并/重复/矛盾裁决，undetermined 不得写回。
- R5 semantic_acceptance 未产生（无 Agent 复读状态、来源版本、遗漏数与验收边界），status 不得为 completed。
- R6 Domain / Dimension / Theme / Topic 仍为 pending_source（Step 1 README §七），层级字段不可填。
- R7 L270 存在原文显式跨章回指『正如第一章所提到的那样』；跨章共指线索只登记、未裁决，不建立 relation。
- R8 本包只完成 Register + Read-and-map + 机械候选召回；Semantic Unit 初稿与候选均待语义验收。

### 已闭合门禁项（不计入阻断）

- R1 【2026-12-03 已闭合】来源质检：QF-01 的 5 处断句（L11/41/113/171/272）与 QF-02 的 2 处书目断行（L290/354），共 7 处已全部回 PDF 原件核对。仅 L11 为真实丢段（已补文 67 字符）；L41/L113/L171/L272/L290/L354 为图文混排、页脚、跨栏/跨页导致的物理断行，文字完整、阅读顺序正确，重分类为 layout_wrap_no_loss，不计为来源缺陷。证据：02-sources/2026-mineru-ch02-early-civilizations/pdf-reconciliation.json
- R2 【2026-12-03 已闭合】图片与图注核验：QF-04 的 11 个外链图片全部取回（HTTP 200 / image/jpeg）并入库 02-sources/2026-mineru-ch02-early-civilizations/external-assets/；11 张与 PDF 内嵌插图一一对应（灰度 MAD 6.78–33.07，次优候选 ≥47.29，无一对撞）。QF-05/QF-06 的三处版面问题按坐标定位：图2.05 图注（L98）位于图片（L108）之前，归属按原件 p7 确定；图2.06 图注与版权（L119）按原件 p8 拆为两段；L113→L122 正文切断属排版切断、文字完整。图注文本 11 条比对：7 条逐字一致、4 条差异经原图目视裁定，快照均正确（PDF 文本层将 2.03 的 2350 误作 235、2.08 的 2500 误作 250、2.11 误作 2.H）。证据：02-sources/2026-mineru-ch02-early-civilizations/image-reconciliation.json。遗留约束：图注—版权—图片的行跨度关联仍须在 Semantic Unit 阶段显式登记。

## 三、本包决策

- apply：0（没有任何 `approved` 候选，没有任何写回）
- no_delta：0
- deferred / blocked：332 个候选全部保持 `candidate/pending`
- 新增/合并 KU 类型：0（8 类集合未变；`config/ku-types.json` 未被本脚本改动）
- 知识元实例产出：0（`04-knowledge/units/**` 仍只有 `.gitkeep`）

## 四、未解决项

- 取得 11 个图片的本地资产或原件截图，完成图版核验；并明确彩图 2 / 彩图 3 是否纳入本轮证据范围。
- 由 Agent 完成候选消歧：莎拉·艾兰 / 莎拉·艾伦（同一 Sarah Allan）、Furniture: A Consice / Concise History、瓮棺（Umfield）、重复孤立 accessed 行，以及跨章共指（绳文人 ↔ S1 绳文文化 / Jomon、两章共现的同一批书目）。
- 提供 Domain / Dimension / Theme / Topic 的真实定义（Step 3 输入清单）。

## 五、边界声明

本包是**运行状态工件，不是知识裁决**（`state-honesty.md` §四）。`candidate-ledger.jsonl` 记录的是原文提及的召回，不是知识元、不是事实核验结果；`semantic-units.jsonl` 是 Agent 语义阅读初稿，不代表已通过 `semantic_acceptance`。脚本未替代语义阅读，也未为满足文件清单制造空工件。

`02-sources/` 只追加、未改写；E 盘知识库全程只读。
