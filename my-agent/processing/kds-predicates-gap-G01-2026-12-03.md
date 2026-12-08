# KDS 44 谓词缺口（G-01）与 KDS 16 重做（2026-12-03）

> **2026-12-03 后续处置**：G-01 从“阻塞关系层”转为“契约缺口登记”。当前为 **5 条 `formal_kds` + 6 条 `candidate_predicate` pending + 3 条 `evidence_insufficient`**；6 条候选谓词见 `predicates.candidates.yml`，**不计入 44、不转正式边**。详见 [g01-resolution-2026-12-03.md](g01-resolution-2026-12-03.md)。

## 发现

本机存在原始 KDS：

- `E:\本地知识库\KDS\01-rules\predicates.yml`
- `E:\本地知识库\KDS\01-rules\_MISSING.md`
- `E:\本地知识库\KDS\04-processing\reports\handbook-run-report.md`

原始文件明确写着：

- `predicate_count_declared_by_manual: 44`
- `predicate_count_available: 16`
- 分层：A 手册具名 1 条（`member_of`）、B 手册语义类别 5 条、C 来源驱动 10 条
- 缺口 **G-01 契约缺口仍在**：手册声称 44 条，但 44 条清单未随手册提供
- `_MISSING.md`：“缺的 28 条**不得凭推测补名**”
- `validate.py`：未列入 `predicates.yml` 的谓词 → error

## 结论

**无法诚实补完整 KDS 的 44 条谓词。** 缺的 28 条没有权威文本；按 KDS 自身规则，推测补名会把错误写进“唯一机器事实源”。

因此：

1. `knowledge/relations/predicates.yml` 已恢复为 **KDS 原始 16 条**（从 `KDS/01-rules/predicates.yml` 复制）。
2. `knowledge/relations/predicates.kds.yml` 保留同一份 KDS 16 条副本，供对照。
3. `knowledge/relations/predicates.domain-extension.yml` 保留我们此前建的 44 条，但状态改为 `provisional_domain_extension`，**不是 KDS 契约**。
4. 已按 KDS 16 条重做：`relations.json` 为 **5 条 `formal_kds`**；另有 6 条候选谓词 pending、3 条证据不足，0 条 `blocked_g01`；`kds-type-map.yml` 把 5 个考古文化卡映射为 `culture` 以通过 domain/range。
5. 本地 44 条不再用于正式边，只保留为历史扩展文件。

## KDS 覆盖核对

`check_relations.mjs` 结果：

```text
kds_predicates=16 candidate_predicates=6 relation_candidates=14 reviews=14
supported=5 pending=6 unsupported=3 formal_edges=5 inverse_edges=0
kds_status covered=5 candidate_predicate=6 evidence_insufficient=3
relation-check: OK (KDS 16 formal + 6 candidate predicates; no candidate promoted to formal)
```

5 条 `formal_kds`：

| 关系 | 谓语 | domain/range |
|---|---|---|
| 奥杜韦文化—奥杜韦峡谷 | named_after | culture → place |
| 路易斯·利基—奥杜韦文化 | discovered | person → culture |
| 乌鲁克文化—奥贝德文化 | preceded_by | culture → culture |
| 二里岗文化—二里头文化 | preceded_by | culture → culture |
| 范铸法—二里头文化 | technique_of | procedure → culture |

6 条候选谓词 pending：`bears_inscription_in`、`part_of`、`used_in`、`owned_by`、`made_with`、`made_by_culture`；KDS 16 未登记，按 §8.5 进入候选池，不计入 44，不转正式边。另有 3 条证据不足：`depicts`（图坦卡蒙王座）、`part_of`（哈拉帕—印度河流域）、`involved`（卡迭石—埃及）。

## 可选的补救路径

1. **向手册作者索取原始 44 条清单**：这是唯一能让 44 条成为权威契约的方式。
2. **已按 KDS 16 条重做**：通过 `kds-type-map.yml` 把 5 个考古文化卡映射为 `culture`，得到 5 条 `formal_kds`；6 条谓词缺口进入候选谓词池 pending，3 条证据不足单独登记。
3. **本地 44 条扩展**：仅保留为历史文件，不再用于正式边。

## 当前不要把本地 44 条当 KDS 44 条

- 本地 44 条是语义重建，不是原文件。
- KDS 只承认 16 条；未登记的 28 条不得凭推测补名。
- 任何“已完成 44 谓词契约”的表述都应改为“KDS 16 条权威 + 6 条候选谓词（不计入 44）+ 28 条不可得”。
