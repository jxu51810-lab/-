# KDS 16 谓词关系重做（2026-12-03）

> **更正**：本报告最初把本地重建的 44 条当作契约。后发现本机 `KDS/01-rules/predicates.yml` 明确写着：手册声明 44 条，实际可用 **16** 条，缺口 **G-01 未解除**，缺的 28 条**不得凭推测补名**。
> 现已按 KDS 16 条重做；本地 44 条降为 `predicates.domain-extension.yml` 历史扩展，不再用于正式边。
>
> **2026-12-03 后续处置**：G-01 不再以“9 条 unsupported”笼统处理。现为 **5 条 `formal_kds` + 6 条 `candidate_predicate` pending + 3 条 `evidence_insufficient`**；6 条候选谓词见 `predicates.candidates.yml`，不计入 44，不转正式边。详见 [g01-resolution-2026-12-03.md](g01-resolution-2026-12-03.md)。

## 契约与类型映射

- `knowledge/relations/predicates.yml`：KDS 原始 **16 条**。
- `knowledge/relations/kds-type-map.yml`：把 5 个考古文化卡从 my-agent `term` 映射为 KDS `culture`（oldowan、ubaid、uruk、erligang、erlitou），只用于 domain/range 核对。
- 正式边仅使用 KDS 16 条；未登记谓词只能进入候选池，不得建正式边。

## 5 条 `formal_kds`

| 关系 | 谓语 | domain/range | confidence |
|---|---|---|---|
| 奥杜韦文化—奥杜韦峡谷 | named_after | culture → place | medium |
| 路易斯·利基—奥杜韦文化 | discovered | person → culture | low（工具概括为文化） |
| 乌鲁克文化—奥贝德文化 | preceded_by | culture → culture | medium |
| 二里岗文化—二里头文化 | preceded_by | culture → culture | medium |
| 范铸法—二里头文化 | technique_of | procedure → culture | low（probable） |

## 6 条候选谓词 pending

KDS 16 未登记对应谓词；按手册 §8.5 进入候选谓词池，不转正式边，不计入 44：

- 阿希雷姆石棺—腓尼基字母（`bears_inscription_in`）
- 摩亨佐达罗—印度河流域文明（`part_of`）
- 纸莎草纸制作—埃及（`used_in`）
- 阿希雷姆石棺—阿希雷姆（`owned_by`）
- 鼎—范铸法（`made_with`）
- 丰收者陶罐—米诺斯（`made_by_culture`）

## 3 条证据不足

问题不只在谓词缺口；即使补上谓词也不能成立：

- 图坦卡蒙王座—图坦卡蒙（`depicts`）：L148 只说法老与王后，未具名图坦卡蒙。
- 哈拉帕文化—印度河流域文明（`part_of`）：L183 未说哈拉帕文化是印度河流域文明的一部分。
- 卡迭石之战—埃及（`involved`）：L89 的参与者是“埃及人”，不是地点“埃及”。

## 逆边

`relations_inverse.json` 为空。KDS 的 `precedes`、`discovered_by`、`name_source_of`、`uses_technique` 只是 `inverse_label`，未登记为可建边谓词；不生成独立逆边。

## 卡片回写

`render_relations.mjs` 把 5 条正式边、6 条候选谓词 pending、3 条证据不足候选分别回写到 22 张相关卡；卡片关系区分“正式关系（KDS 16）”“候选谓词（未转正）”“关系候选（证据不足，未建边）”三段。

## 检查

```text
kds_predicates=16 candidate_predicates=6 relation_candidates=14 reviews=14
supported=5 pending=6 unsupported=3 formal_edges=5 inverse_edges=0
kds_status covered=5 candidate_predicate=6 evidence_insufficient=3
relation-check: OK (KDS 16 formal + 6 candidate predicates; no candidate promoted to formal)
```

## 限制

1. KDS 原始 44 条清单缺失；本报告不能声称“44 谓词契约已完成”。
2. 5 条 `formal_kds` 仍为单源，不等于外部核实。
3. 6 条候选谓词不是“KDS 44 条成员”，只是 §8.5 候选池；不计入 44，不转正式边。3 条证据不足不是“事实为假”，而是当前来源不足以支撑该关系；补证或换端点后可重审。
4. 类型映射只用于 KDS domain/range；卡片仍为 my-agent 的 `term`，不是 `culture`。
