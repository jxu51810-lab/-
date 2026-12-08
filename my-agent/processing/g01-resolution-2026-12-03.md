# G-01 处置：16 条正式 + 6 条候选谓词 + 3 条证据不足（2026-12-03）

## 结论

**G-01 不能被“补全”，但可以不再阻塞关系层。**

- 权威 KDS 谓词表仍是 **16 条**；手册声明的 44 条中，**28 条没有权威文本**。
- 不把这 28 条凭推测补名，也不把本地重建的 44 条冒充 KDS 契约。
- 14 条关系候选重新分为三类：
  - **5 条 `formal_kds`**：只使用 KDS 16 条中已登记且 domain/range 匹配的谓词。
  - **6 条 `candidate_predicate` pending**：证据成立或可成立，但 KDS 16 没有对应谓词；按手册 §8.5 进入候选谓词池，**不转正式边、不计入 44**。
  - **3 条 `evidence_insufficient`**：即使补上谓词也不能成立，问题在证据或端点类型，不只是 G-01。

因此，关系层不再输出“9 条 unsupported 全被 G-01 卡住”的笼统结论；现在能区分“谓词缺口”与“证据不足”。

## 为什么不能补 28 条

本机与公开检索都没有原始 44 条清单：

1. `E:\本地知识库\KDS\01-rules\predicates.yml` 明确写 `predicate_count_declared_by_manual: 44`、`predicate_count_available: 16`，并注明手册只给出 `member_of` 一个具名谓词与 6 个语义类别。
2. `KDS/01-rules/_MISSING.md` 写明“缺的 28 条**不得凭推测补名**”。
3. 手册 `E:\本地知识库\知识蒸馏系统搭建手册.md` §7.1 只写“44 个正向谓词，见 `predicates.yml`”，正文没有清单。
4. 全盘搜索 `predicates*.yml` 只找到 KDS 16 条、my-agent 的三份副本与本地 44 条扩展；没有原始 44 条。
5. 公开检索“知识蒸馏系统搭建手册”“44 个正向谓词”没有命中；这是项目内部文档，不是公开规范。

所以，**28 条的状态是 `unavailable`，不是 `pending`**；不存在“再努力一下就能补出来”的诚实路径。

## 处置原则

1. **KDS 16 是唯一正式契约**：`formal_kds` 边只能用这 16 条。
2. **候选谓词池不是契约**：`predicates.candidates.yml` 只承载 6 条候选谓词，状态为 `candidate_status: pending_contract`；不得计入 44，不得用于 `formal_kds` 边。
3. **按手册 §8.5 设晋升门槛**：谓词缺口进候选关系池，攒够 ≥5 条或跨 3 来源再评估。当前 6 条同属 `book_world-design-history` 一个独立性组，未达跨 3 来源；且原始 44 条未提供，无法判断候选 ID 是否为已有谓词的别名。
4. **证据问题不混入谓词缺口**：对每条关系重新做证据判读；证据不足的 3 条不再标成 `blocked_g01`。

## 14 条逐条结果

| # | 关系 | 原谓词 | 结果 | 理由 |
|---|---|---|---|---|
| 1 | 奥杜韦文化—奥杜韦峡谷 | named_after | `formal_kds` | KDS 16，culture→place，L38 直接支持 |
| 2 | 路易斯·利基—奥杜韦文化 | discovered | `formal_kds` | KDS 16，person→culture，工具概括为文化，confidence low |
| 3 | 乌鲁克文化—奥贝德文化 | preceded_by | `formal_kds` | KDS 16，culture→culture，只作时间先后 |
| 4 | 二里岗文化—二里头文化 | preceded_by | `formal_kds` | KDS 16，culture→culture，只作时间先后 |
| 5 | 范铸法—二里头文化 | technique_of | `formal_kds` | KDS 16，procedure→culture，源文“极有可能”保留 probable |
| 6 | 鼎—范铸法 | made_with | `candidate_predicate` | KDS 16 无；L224 说范铸法，L230 只把鼎列为器型，属推断，confidence low |
| 7 | 阿希雷姆石棺—腓尼基字母 | bears_inscription_in | `candidate_predicate` | KDS 16 无；L119 图注与 L124 直接支持石棺承载铭文 |
| 8 | 图坦卡蒙王座—图坦卡蒙 | depicts | `evidence_insufficient` | L148 只说法老与王后，未具名图坦卡蒙；不能把泛称收口为具体人物 |
| 9 | 摩亨佐达罗—印度河流域文明 | part_of | `candidate_predicate` | KDS 16 无；L183/L191 支持城市属于文明/文化整体 |
| 10 | 哈拉帕文化—印度河流域文明 | part_of | `evidence_insufficient` | L183 只说哈拉帕文化发展出城市，未说它是印度河流域文明的一部分 |
| 11 | 纸莎草纸制作—埃及 | used_in | `candidate_predicate` | KDS 16 无；L136 支持该工艺在埃及使用 |
| 12 | 卡迭石之战—埃及 | involved | `evidence_insufficient` | L89 的参与者是“埃及人”，不是地点“埃及”；place 与事件参与者类型不匹配 |
| 13 | 阿希雷姆石棺—阿希雷姆 | owned_by | `candidate_predicate` | KDS 16 无；L119/L124 直接说“国王阿希雷姆的石棺” |
| 14 | 丰收者陶罐—米诺斯 | made_by_culture | `candidate_predicate` | KDS 16 无；L171 支持米诺斯工匠制作礼器、丰收者陶罐为例证 |

## 6 条候选谓词

| 谓词 | domain → range | 实例 | 状态 |
|---|---|---|---|
| `bears_inscription_in` | work → term | 阿希雷姆石棺—腓尼基字母 | `pending_contract` |
| `part_of` | place/term/work/event/institution/culture/polity → term/place/institution/event | 摩亨佐达罗—印度河流域文明 | `pending_contract` |
| `used_in` | procedure → place/culture/polity | 纸莎草纸制作—埃及 | `pending_contract` |
| `owned_by` | work/publication → person/institution/culture | 阿希雷姆石棺—阿希雷姆 | `pending_contract` |
| `made_with` | work/term → procedure | 鼎—范铸法 | `pending_contract` |
| `made_by_culture` | work → culture/term | 丰收者陶罐—米诺斯 | `pending_contract` |

这 6 条不是 KDS 44 条中的成员，不得计入 44；只有拿到原始 `predicates.yml` 后，才能判断它们是已有谓词的别名、应合并，还是应新增。

## 3 条证据不足

| 关系 | 为什么不是“只缺谓词” |
|---|---|
| 图坦卡蒙王座—图坦卡蒙 | 源文只说法老与王后，没有具名；`depicts` 即使存在也不能把泛称“法老”收口为图坦卡蒙 |
| 哈拉帕文化—印度河流域文明 | 源文只说哈拉帕文化发展出城市，没有说它是印度河流域文明的一部分；`part_of` 的整体—部分语义未建立 |
| 卡迭石之战—埃及 | 源文参与者是“埃及人”，不是地点“埃及”；事件参与者应为政治体/人群，place 端点类型不匹配 |

## G-01 的状态

- **契约缺口仍在**：28 条不可得，`predicate_count_available: 16`。
- **阻塞已解除**：关系层不再要求“44 条齐全”才能继续；6 条谓词缺口进入候选池，3 条证据问题单独登记。
- **不能声称“44 条已完成”**：任何“44 谓词契约完成”的表述都应改为“KDS 16 条权威 + 6 条候选谓词（不计入 44）+ 28 条不可得”。

## 文件变更

- 新增 `knowledge/relations/predicates.candidates.yml`：6 条候选谓词及晋升门槛。
- 更新 `knowledge/relations/_candidates.json`：14 条候选分为 `formal_kds` / `candidate_predicate_pending` / `unsupported`。
- 更新 `knowledge/relations/_reviews.jsonl`：5 supported、6 pending、3 unsupported；`kds_status` 为 covered / candidate_predicate / evidence_insufficient。
- 更新 `knowledge/relations/relations.json`：仍只含 5 条 `formal_kds`；新增候选谓词注册表指针与计数。
- 更新 `.tools/check_relations.mjs`：同时校验 KDS 16、6 条候选谓词、domain/range、候选不得进入正式边。
- 更新 `.tools/render_relations.mjs`：卡片关系区分别渲染正式边、候选谓词、证据不足候选。
- 更新 `.tools/annotate_kds_status.mjs`：保留 `candidate_predicate` / `evidence_insufficient` 语义结论，不再统一改成 `blocked_g01`。

## 检查

```text
kds_predicates=16 candidate_predicates=6 relation_candidates=14 reviews=14 supported=5 pending=6 unsupported=3 formal_edges=5 inverse_edges=0
kds_status covered=5 candidate_predicate=6 evidence_insufficient=3
relation-check: OK (KDS 16 formal + 6 candidate predicates; no candidate promoted to formal)
```

## 后续唯一能真正补全 44 条的路径

1. 取得手册作者提供的原始 `predicates.yml`（44 条完整清单）。
2. 用原始 ID 逐条比对 6 条候选谓词：已有同义项则合并；语义不同则改名或保持候选。
3. 按 §8.5 检查是否达到“≥5 条或跨 3 来源”；达到后再评估转正。
4. 转正后仍需逐条关系判读，不能因谓词存在就自动建边。
