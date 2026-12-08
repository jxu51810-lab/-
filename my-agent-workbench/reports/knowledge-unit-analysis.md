# 知识元（Knowledge Unit）分析 — my-agent

> **性质**：分析文档，**不是权威契约**。类型、字段、枚举的权威仍是 `config/ku-types.json` 与 `01-domain/ku-types.md`；源契约权威是 `E:\知识库\COPYS\knowledge-distillation-workflow`。
> **分析日期**：2026-12-01
> **事实源**（本次逐份复读，均为只读）：`AGENTS.md`、`01-domain/taxonomy-registry.md`、`01-domain/domain-registry.md`、`.agents/guards/state-honesty.md`、`ingest/SKILL.md`、`ingest/references/` 下 `distillation-system-contract.md`、`knowledge-unit-field-contract.md`、`taxonomy.md`、`body-template.md`、`hierarchy-field.md`、`relation-types.md`、`citation.md`、`scripts/audit_repo.py`、以及 Step 1 的 `config/ku-types.json`。
> **硬约束**：本报告 0 个知识元实例、0 个编造字段值、0 个领域取值；不把源项目「信息可视化史」的示例字符串当作 my-agent 的数据。

---

## 0. 先说结论：现在「具体的知识元」有 0 个

`04-knowledge/units/` 下只有 8 个空目录（各含一个 `.gitkeep`），`config/ku-types.json` 的 `knowledge_unit_instances` 为 `[]`。

因此本次能分析的**不是任何一条真实知识元条目**，而是「一个具体知识元在源系统契约里被如何定义、如何判定、由什么构成、经什么路径才能合法产生」。这是唯一不违反「不编造」的做法。

如果你指的是「从《世界设计史》章节里分析出具体知识元」：那需要第三步提供章节正文。当前没有 `02-sources/` 真实来源，也没有 candidate ledger / decision / evidence，任何填充了人物、作品、年代、概念的「示例 KU」都会是编造。

---

## 1. 位置：KU 是「材料」，不是「问题」

三层架构（`AGENTS.md` §二）：

```text
Layer 3  Structure Nodes      domain / dimension / theme / topic   04-knowledge/structure/
Layer 2a Knowledge Units      person / institution / place / work /
                              publication / term / procedure / event 04-knowledge/units/
Layer 2b Assertion & Evidence claim / source / citation / evidence   04-knowledge/quality/
```

五级主干（`hierarchy-field.md` §一、`AGENTS.md` §三 第 18 条）：

```text
Domain -> Dimension -> Theme -> Topic -> KU
```

- KU 是 **Level 5 原子知识材料**，处在主干最底层；它自己不提出问题，而是通过多对多的 `topic_memberships` 给 Level 4 的 Topic 供材料，且**同一个 KU 可以用不同 role 支持多个 Topic**（`hierarchy-field.md` §一、§二）。
- 判断边界的原话：**「能自然容纳多个 knowledge unit 的对象属于 structure node」**（`AGENTS.md` §二；`taxonomy-registry.md` §三第 35 行）。这条是 8 类 KU 与外部对象的分水岭。
- `claim` 属于断言层，**不是** KU 类型；`Cluster` 是 discovery candidate，不写入 `structure/`，也不自动晋升层级（`AGENTS.md` §二、§三 第 18 条）。

---

## 2. 判定边界：什么算 KU，什么不算

| 待判定对象 | 归属 | 依据 |
|---|---|---|
| 能容纳多个 KU 的对象 | structure node（domain / dimension / theme / topic） | `AGENTS.md` §二；`taxonomy-registry.md` §三 |
| 「A 关于 B 说了什么」 | claim → `quality/claim-registry.yml` | `AGENTS.md` §二；`taxonomy.md` §文件命名规范 claim 段 |
| 大型历史过程 / 运动谱系 / 案例组 | topic / theme / cluster，**不是** event | `taxonomy.md` §文件命名规范 event 段第 45 行 |
| 「是什么」（概念、类别、原则、分类名） | `term` | `taxonomy.md` §文件命名规范 term 段第 32–33 行 |
| 「怎么做」（可执行 / 可复用 / 可传授） | `procedure` | 同上；`body-template.md` §三 procedure 段 |
| Cluster（案例组 / 作品组 / 机构组） | discovery candidate，只保留发现信号 | `distillation-system-contract.md` §四 cluster 行；`hierarchy-field.md` §一 |
| 旧 `ideas` / `concepts` / `techniques` / `cases` | 已废弃目录，禁止恢复或新建 | `AGENTS.md` §二；`audit_repo.py` `DEPRECATED_DIRS` |

**最关键的一条身份规则**：`type` 是对象类别，**不是唯一性依据**；「同一现实对象不得因类型标签差异重复建档」（`knowledge-unit-field-contract.md` §四）。也就是说，一个具体知识元的唯一性由**现实对象 + 名称/权威来源消歧**决定，不靠 `type`、不靠文件名、不靠目录。`name_en` 必须优先取自原始来源或可审查权威来源，不得只根据 slug 静默推断（同节）。

---

## 3. 8 类的语义轴（逐类分析）

按「本体类型」可分三组：

| 组 | 类型 | 共同特征 |
|---|---|---|
| A 具名实体（5 类） | `person` `institution` `place` `work` `publication` | 有可指认的名称 / 书目 / 空间身份，是「一个东西」 |
| B 抽象与操作（2 类） | `term` `procedure` | 不是实体，是概念或可复用操作 |
| C 时间性发生（1 类） | `event` | 一次性的、带时间地点参与者的发生项 |

逐类判据与最易混淆对象：

| type | 它回答的问题 | 成为该类的判据（`taxonomy.md` §类型总览 / `taxonomy-registry.md` §二） | 最易混淆 | 字段契约专有字段数 |
|---|---|---|---|---|
| `person` | 谁 | 可被指认为**个人**的行动者（设计师/学者/艺术家/工程师/哲学家） | `institution`（组织）；其作品应另建 `work`/`publication` | 6 |
| `institution` | 哪个组织 | 具有**组织结构、制度目标**的实体 | `place`（地理坐标点）；同一栋建筑按「组织」还是「坐标点」判定 | 6 |
| `place` | 在哪 | **地理坐标点或空间位置**（遗迹/机构/城市/区域） | `institution`；上级地点（已有 london 不得再建 london-city） | 6 |
| `work` | 哪个可视对象 | **可被观看/分析/复制**的视觉与物质对象 | `publication`（有书目身份的文本）；`work` 需带年份后缀 | 8 |
| `publication` | 哪本书/哪篇文章 | 具有**书目身份**的文本出版物（专著/论文/宣言/报告） | `work`；文件名禁止 `-publication` 等冗余后缀 | 9 |
| `term` | 这个术语是什么意思 | 稳定术语、概念名称、设计原则、分类名称 | `procedure`（怎么做）、`claim`（谁说了什么） | 7 |
| `procedure` | 怎么做 | 可被**执行/复用/传授**的操作性知识（工艺/方法/流程） | `term`（抽象类别名归 term）；命名优先 gerund 动作形式 | 7 |
| `event` | 发生了什么（一次） | **特定时间/地点/参与者**的单一历史发生项 | `topic`/`theme`/`cluster`（大型过程、谱系、案例组） | 7 |

三套类型专有字段（`knowledge-unit-field-contract.md` §五 / `body-template.md` §三 / `taxonomy.md` §各类型）**互不一致**，Step 1 已按出处并列保留并自动算出逐类差异，未做人工合并。按 `AGENTS.md` §四 规则分发表，「KU 字段与存储」以 `knowledge-unit-field-contract.md` 为准；上表最后一列取的就是这一套。

`sub_type` 是每类内部的受控词表（7 类有词表；`work` 在 `taxonomy.md` 示例中未给 `sub_type`），`role_in_theme` / `topic_memberships[].role` 另有一套 13 值的层级角色词表——二者不是同一个东西。

---

## 4. 一个具体 KU 的解剖（契约层，非实例）

### 4.1 物理形态

`04-knowledge/units/<复数目录>/<slug>.md`，UTF-8，**只有一组**起止 `---` frontmatter，之后是 Markdown 正文，不残留第二段 YAML（`knowledge-unit-field-contract.md` §六）。目录名复数、`type` 值单数，二者由 `audit_repo.py TYPE_DIR_MAP` 机械绑定。

### 4.2 Frontmatter 的 7 个语义组

字段推荐顺序为「身份 → 分类 → 来源 → 层级 → relation → 生命周期 → 验证」（`knowledge-unit-field-contract.md` §六）：

| 组 | 字段 | 状态 |
|---|---|---|
| 身份 | `title`、`name_en`、`type` | 前 3 项属 12 必需 |
| 分类 | `sub_type`、`tags`、`disambiguation`、`aliases` 等 | 推荐 / 可选 |
| 来源 | `sources`、`source_count` | **两项都是 12 必需** |
| 层级 | `primary_domain` … `hierarchy_scope_note`（9 个） | 可选，但当前值全部 `pending_source` |
| relation | `relations`、`weak_associations` | 可选；正式关系另有 `relation-index.yml` 投影 |
| 生命周期 | `created`、`updated`、`version`、`last_verified`、`review_due` | 全部属 12 必需 |
| 验证 | `confidence`、`consensus`、`evidence_status`、`verification_level` | 前 2 项属 12 必需 |

**一个值得注意的设计**：12 个机械必需字段里包含 `name_en` 与 `sources`。也就是说「有可审查的名称」和「有来源绑定」是**结构必需**，不是可选装饰——一个没有来源的 `.md` 在这个体系里根本不构成合法 KU。`source_count` 必须等于去重后实际绑定的条目数，且 `evidence_ref.source_file` 只能写真实存在的仓库路径；无法精确定位时写 `source_file_status: needs_precise_source_file`，**不得写伪路径**（`knowledge-unit-field-contract.md` §三、`citation.md`）。

### 4.3 正文最小结构

`body-template.md` §一 是 **6 项编号清单**，第 1 项原文为「`## 描述` **或** `## 定义`」——二选一，不是并列：

1. `## 描述` **或** `## 定义`（`term` 类型模板用 `## 定义`，`procedure`/`event` 模板用 `## 描述`）
2. `## 核心内容`
3. `## 在层级体系中的位置`
4. `## 相关知识元`（兼容展示，不是正式关系权威）
5. `## 验证状态`
6. `## 参考文献`

由 §一 所有反引号标题解析出的**允许标题全集是 7 个**（描述、定义、核心内容、在层级体系中的位置、相关知识元、验证状态、参考文献），但它不是 7 个并列必需章节。详见 §7.1 的本次修正。

### 4.4 状态诚实

新建 KU **不得**直接写 `confirmed` / `externally_verified`；推荐初始状态 `confidence: medium`、`consensus: tentative`、`evidence_status: source_backed`（`knowledge-unit-field-contract.md` §七）。证据不足时保留 8 个不确定标记之一：`needs_evidence`、`weak_inference`、`source_backed_only`、`external_not_found`、`model_supported`、`unresolved`、`deferred`、`tentative`（`state-honesty.md` §一）。明确禁止把「脚本检查通过」「没人反对」「有 QID / Wikipedia 页面」解释为知识成立（`state-honesty.md` §二）。

### 4.5 关系

67 个受控关系类型 + 6 个 legacy generic（禁止新增）+ 56 条 inverse 映射，机器事实源是 `relation-types.yml`。每条 `relations[]` 必须满足：`relation_type` 在受控 schema 内、source/target 存在且方向语义成立、`evidence_ref` / `claim_id` / 明确的 `needs_evidence` 至少有一个（**不得仅凭共享标签、年代、同章或正文链接升格为正式关系**）。`weak_associations` 对 `related` 有排除优先级，不进入正式 relation index（`relation-types.md` §二、§四）。

### 4.6 字段槽位图（声明：这不是实例）

```yaml
# 仅为槽位示意；全部占位，不写入磁盘。
# 此刻 04-knowledge/units/ 下没有任何 .md 文件。
---
title: <pending_source>
name_en: <pending_source>
type: <pending_source: 8 类之一，须由真实来源判定>
sources: <pending_source>
created: <pending_source>
updated: <pending_source>
confidence: <pending_source>
consensus: <pending_source>
source_count: <pending_source>
last_verified: <pending_source>
review_due: <pending_source>
version: <pending_source>
---

## 描述
<pending_source>

## 核心内容
<pending_source>

## 在层级体系中的位置
<pending_source>

## 相关知识元
<pending_source>

## 验证状态
<pending_source>

## 参考文献
<pending_source>
```

注意：`primary_domain` 等层级字段**没有出现**在这张槽位图里——它们是可选字段，且本步骤取值全部 `pending_source`；按 §二 规则「不得用空占位制造完整」，有真实内容才写。

---

## 5. 一个 KU 是怎么合法产生的

对象链（`distillation-system-contract.md` §一）：

```text
Source Signal -> Source Block -> Semantic Unit -> Candidate
  -> Existing-knowledge screening -> Typed Write-back
  -> KU / Claim / Relation / Evidence / Structure
```

`ingest v4.3` 五步（`ingest/SKILL.md`）：Register → Read and map → Build semantic units → Build and decide candidates → Typed write-back and closeout。

关键门禁：

- 每个候选先检索现有 KU / claim / relation / 权威索引，`payload.knowledge_match` 记录 `novel` / `existing_target` / `potential_duplicate` / `potential_conflict` / `undetermined`；**`undetermined` 不得直接写回**，`potential_conflict` 路由 reconcile。
- `approved` ≠ `applied`；无变化必须记录 `no_delta`；正式写回要能反查 candidate、decision、evidence 与 apply 结果。
- source block 覆盖率 100%、未读块 0、每个 block 有候选或明确的 `no_candidate_reason`。
- **机械校验通过不等于语义覆盖已被接受**（`ingest/SKILL.md` §门禁；`distillation-system-contract.md` §六）。
- 禁止：用正则 / 切块器 / LLM 摘要替代完整语义阅读；把 structure node 或 claim 建成 KU；为满足文件清单制造空工件（`distillation-system-contract.md` §五）。

**这条链路给出的是机械理由，不只是纪律**：没有 Source Block 就没有 Semantic Unit，没有 Candidate 与筛查就没有 `approved`，没有 `approved` 就没有 Typed Write-back，也就没有合法 KU。所以在第三步之前，任何「具体知识元」都无处可来。

---

## 6. 为什么现在不能给出具体知识元

| 缺口 | 当前状态 |
|---|---|
| 真实来源 | `02-sources/` 无内容；Step 3 才给《世界设计史》章节 |
| 覆盖证明 / 候选账本 | 无 source-map / semantic-units / candidate-ledger |
| 领域定义 | `primary_domain` / `primary_dimension` / `primary_theme` / `topic_memberships` 全部 `pending_source` |
| 类型集合 | 锁定为 8 类；新增或合并只能由「摄入、查询、审查中的反复结构性需求」驱动，且须证明现有类型无法表达（`taxonomy-registry.md` §一第 2、3 条） |
| 实例 | 0 |

也就是说，**类型可以先适配，实例不能先造**——这正是 Step 1 与 Step 3 的分工。

---

## 7. 本次分析发现并处理的问题

### 7.1 已修正：Step 1 的一处表述失真（我方产出）

- **现象**：`body-template.md` §一 是 6 项编号清单，第 1 项为「`## 描述` 或 `## 定义`」；Step 1 的 `adapt_ku_types.py` 用反引号提取该行时把两个标题都展开，导致 `body_template.sections` 变成 7 个**并列必需**章节，`01-domain/ku-types.md` §六 也写成「至少包含 7 个」。
- **修正**：`scripts/adapt_ku_types.py` 新增 `body_first_alternatives` 与 `body_min_section_count`；`config/ku-types.json` 的 `body_template` 增加 `minimum_section_count: 6`、`first_section_rule: "one_of"`、`first_section_alternatives` 与说明；人读文档 §六 改为「最小必需 6 项，首节二选一；允许标题全集 7 个，非并列必需」。
- **复验**：`scripts/verify_ku_types.py` 新增 2 项校验，重跑 **35/35 PASS**（原 33 项）；21 份源契约 SHA-256 未变；KU 实例仍为 0。

### 7.2 仅记录、未回写：分析阶段新发现的源契约问题

以下 3 条是本次深读新发现的，**只记在本报告**，未写入 `config/ku-types.json` 的 `source_system_inconsistencies`（该数组由脚本自动检测生成，Step 1 已验收的 4 条保持冻结；若要纳入，需先扩展脚本检测规则再重跑复验）：

1. **Theme / Topic 层级与定义在 `taxonomy.md` 中被写反**：`taxonomy.md` §类型总览 第 143–144 行把 `Topic` 写成「稳定议题（对应 hierarchy L3）」、`Theme` 写成「跨材料涌现主题」；而 `hierarchy-field.md` §一、`AGENTS.md` §三 第 18 条明确规定 `Theme` 是 Level 3 稳定问题群、`Topic` 是 Level 4 可研究问题。这比 Step 1 已记录的「5 类 vs 4 类 Structure Nodes」更实质：不只是数量，是层级语义对调。
2. **`taxonomy.md` 内部关于 `sources` 自相矛盾**：§地点 第 327 行注「places 的 yaml block 内仍保留 sources 字段」，而 §通用规则 1 第 333 行写「`## 核心内容` 中的 yaml block 不包含 sources 字段（sources 在 frontmatter 声明）」；后者也与 `knowledge-unit-field-contract.md` §一（`sources` 为 frontmatter 必需字段）、§六（正文不残留第二段 YAML）一致。
3. **两份废弃类型映射表内容不一致**：`taxonomy.md` §废弃类型映射 与 `taxonomy-registry.md` §五 的「新 type」列不同（前者给 `concept → term 或 claim`，后者只给 `term`；后者另有 `theme`、`conflict` 两行），且两份文档都声称「完整映射见 `taxonomy-migration-map.json`」——而该文件实际为 `total_entries: 0`（Step 1 已记录为 `empty-migration-map`）。

另有两处**表述张力**（非硬矛盾，供后续适配时注意）：`taxonomy.md` §作品 要求 `work` 的 `## 核心内容` 用粗体键值对列表而非 yaml code block，但 §通用规则 1 以「yaml block」统称；`taxonomy.md` §地点/§著作 示例字段（如 `citation_count`、`apa_citation`）来自源项目实例，不能当作 my-agent 的字段要求。

---

## 8. 与后续步骤的衔接

- **Step 2**：仍待你定义。本次只做分析，未改动 8 类类型集合、未新增字段、未引入领域值。
- **Step 3 输入清单**：① 领域名称与边界；② Dimension / Theme / Topic 代码；③《世界设计史》章节正文（作为 `02-sources/` 真实来源）；④ 由来源语义阅读产生的候选，再决定是否新增/合并 KU 类型。
- **复验命令**（在 `my-agent/` 下）：`python -X utf8 -B scripts/verify_ku_types.py`

---

## ✅ / ⚠️ 验收清单

- ✅ 分析全部基于只读源契约与 Step 1 生成物，逐项带出处；未修改 E 盘知识库
- ✅ 明确「具体知识元实例 = 0」，未生成任何填充了事实值的示例 KU
- ✅ 8 类按语义轴分组、逐类给出判据与易混对象；边界判定（structure node / claim / cluster / 废弃类型）完整
- ✅ frontmatter 7 组、正文 6 项、来源绑定、状态诚实、关系、命名与生成链路均已展开
- ✅ 修正 Step 1 的「6 项写成 7 项并列」失真，复验 35/35 PASS，21 份源契约哈希未变
- ✅ 新发现 3 处源契约问题如实记录，未替源系统抹平，也未擅自回写已验收配置
- ⚠️ 层级字段、领域值、示例 slug 仍全部 `pending_source`，须等第三步真实章节
- ⚠️ 新发现的 3 处不一致尚未纳入 `config/ku-types.json`；如需纳入，需扩展脚本检测规则并复验
- ⚠️ 本系统目前仍只有类型层，未复制 Skills / Hook / 客户端适配，不能跑完整 ingest 工作流
- ⚠️ 源项目「信息可视化史」的示例字符串仅作规则说明，绝不作为 my-agent 的当前值
