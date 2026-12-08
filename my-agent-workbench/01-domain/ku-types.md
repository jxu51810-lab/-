# 知识元类型与字段 — my-agent / Step 1

> 本文件由 `scripts/adapt_ku_types.py` 从源契约逐项解析生成，请勿手工改写数据行。
> 源根：`E:\知识库\COPYS\knowledge-distillation-workflow`

## 状态声明

- 本步骤只完成「知识元类型：内容与字段」的适配。
- **没有任何知识元实例**。类型目录为空，只有 `.gitkeep`。
- **没有采用任何源项目领域值**：Domain slug、A–E 维度、33 Theme、B.7 等仅作为「待剥离」记录，不是本系统当前值。
- **没有编造内容**：所有类型、字段、枚举、词表均来自下列源文件，并带出处。
- 领域相关的实际取值留空为 `pending_source`，等待第三步提供设计史章节后再定。

## 一、8 类知识元（KU）

| type | 目录 | 角色（taxonomy-registry） | 边界定义（taxonomy.md） |
|---|---|---|---|
| `person` | `persons/` | 自然人行动者 | 可被指认为个人的行动者（设计师/学者/艺术家/工程师/哲学家） |
| `institution` | `institutions/` | 组织实体（博物馆/图书馆/学校/报社/出版社） | 具有组织结构、制度目标的实体 |
| `place` | `places/` | 地理坐标点 | 地理坐标点或空间位置（遗迹/机构/城市/区域） |
| `work` | `works/` | 视觉/物质/设计对象 | 可被观看/分析/复制的视觉与物质对象 |
| `publication` | `publications/` | 书目身份文本 | 具有书目身份的文本出版物（专著/论文/宣言/报告） |
| `term` | `terms/` | 稳定术语/概念名称/设计原则 | 稳定术语、概念名称、设计原则、分类名称 |
| `procedure` | `procedures/` | 可操作知识/流程/工艺 | 可被执行/复用/传授的操作性知识（工艺/方法/流程） |
| `event` | `events/` | 单一历史发生项 | 特定时间/地点/参与者的历史发生项 |

机械事实源：`scripts/audit_repo.py` 的 `BASE_UNIT_TYPES` 与 `TYPE_DIR_MAP`（复数目录 → 单数 type）。

## 二、不是 KU 的对象（边界）

| 对象 | 归属 | 存储 / 出处 |
|---|---|---|
| Structure Nodes | `domains`、`dimensions`、`themes`、`topics` | `04-knowledge/structure/`；`01-domain/taxonomy-registry.md` §三、`scripts/audit_repo.py` STRUCTURE_DIRS |
| Cluster | discovery candidate，不是 structure node | `AGENTS.md` §三 第 18 条、`.agents/skills/01-intake/ingest/references/hierarchy-field.md` §一 |
| claim | Assertion & Evidence 层 | `04-knowledge/quality/claim-registry.yml`；`AGENTS.md` §二 |
| source / citation / evidence | Assertion & Evidence 层 | 内联 / JSON / Chicago 17th |

机械废弃目录（仅作兼容检测）：`concepts`、`techniques`、`cases`、`ideas`（`scripts/audit_repo.py` `DEPRECATED_DIRS`）。

## 三、Frontmatter 字段

### 3.1 机械必需字段（12 个，缺失即结构错误）

```yaml
title:
name_en:
type:
sources:
created:
updated:
confidence:
consensus:
source_count:
last_verified:
review_due:
version:
```

出处：`scripts/audit_repo.py` `REQUIRED_FIELDS`（第 67–80 行）；`.agents/skills/01-intake/ingest/references/knowledge-unit-field-contract.md` §一 与之逐项一致：✅ 一致。

### 3.2 推荐字段

`sub_type`、`tags`、`evidence_status` — 出处：`scripts/audit_repo.py` `RECOMMENDED_FIELDS`（第 82 行）、`.agents/skills/01-intake/ingest/references/knowledge-unit-field-contract.md` §一。

### 3.3 条件必需

`verification_level`：`consensus != tentative` 时必须存在（`.agents/skills/01-intake/ingest/references/knowledge-unit-field-contract.md` §一；`scripts/audit_repo.py` `verification_schema` 检查）。

### 3.4 可选字段组（30 个）

`sub_type`、`tags`、`disambiguation`、`doc_id`、`name_original`、`language_original`、`script_original`、`name_latinized`、`name_ascii`、`name_zh`、`aliases`、`authority_sources`、`translation_status`、`translation_note`、`evidence_status`、`verification_level`、`verification_methods`、`primary_domain`、`secondary_domains`、`primary_dimension`、`secondary_dimensions`、`primary_theme`、`secondary_themes`、`role_in_theme`、`topic_memberships`、`hierarchy_scope_note`、`relations`、`weak_associations`、`related`、`conflicts`

规则（`knowledge-unit-field-contract.md` §二）：只在有真实内容时写入；不得用空占位制造「完整」；空数组仅在 schema 明确允许集合值时合法。`related` / `conflicts` 只作历史兼容。

### 3.5 受控枚举

| 字段 | 取值 | 出处 |
|---|---|---|
| `type` | `person` / `institution` / `place` / `work` / `publication` / `term` / `procedure` / `event` | `.agents/skills/01-intake/ingest/references/knowledge-unit-field-contract.md` §一 |
| `confidence` | `low` / `medium` / `high` | `scripts/audit_repo.py` VALID_CONFIDENCE（脚本机械校验） |
| `consensus` | `confirmed` / `disputed` / `tentative` | `scripts/audit_repo.py` VALID_CONSENSUS（脚本机械校验） |
| `evidence_status` | `unverified` / `source_backed` / `partially_verified` / `externally_verified` / `model_supported` | `.agents/skills/01-intake/ingest/references/knowledge-unit-field-contract.md` §二（文档声明，脚本未校验该枚举） |
| `verification_level` | `L1` / `L2` / `L3` / `L4` / `L5` / `L6` / `L7` | `.agents/skills/01-intake/ingest/references/knowledge-unit-field-contract.md` §二（文档声明） |

### 3.6 来源结构（sources）

`sources[]` 每条含 `citation` / `location` / `evidence_ref`（`doc_id`、`source_file`、`chapter_id`、`chunk_id`）；`source_count` 必须等于去重后实际绑定条目数；`evidence_ref.doc_id` 必须对应真实来源目录，`source_file` 只能写真实存在的仓库路径，无法精确定位时写 `source_file_status: needs_precise_source_file` 而非伪路径。出处：`.agents/skills/01-intake/ingest/references/knowledge-unit-field-contract.md` §三、`.agents/skills/01-intake/ingest/references/citation.md`。

## 四、类型专有内容字段（三套并列，不合并）

三份契约给出的字段**并不相同**。下表按出处分别列出，差异在 §4.2 单列。按 `AGENTS.md` §四 规则分发表，「KU 字段与存储」以 `knowledge-unit-field-contract.md` 为准。

### 4.1 各出处字段清单

| type | A. knowledge-unit-field-contract §五 | B. body-template §三 `## 核心内容` | C. taxonomy.md 类型示例 |
|---|---|---|---|
| `person` | `birth_death`、`nationality`、`occupation`、`contribution_scope`、`representative_works`、`associated_institutions` | `name_original`、`language_original`、`name_zh`、`birth_death`、`occupation`、`nationality`、`contribution_scope`、`representative_works`、`authority_sources` | `sub_type`、`name_en`、`birth_death`、`nationality`、`period`、`domain`、`major_contributions`、`key_works`、`key_publications`、`influences`、`influenced_by` |
| `institution` | `official_name`、`institution_type`、`location`、`active_period`、`parent_institution`、`collections` | `official_name`、`institution_type`、`location`、`active_period`、`parent_institution`、`collections`、`publishing_roles` | `sub_type`、`name_en`、`name_original`、`language_original`、`name_zh`、`location`、`period_active`、`associated_persons`、`associated_works`、`associated_publications` |
| `place` | `modern_name`、`historical_names`、`coordinates`、`spatial_scope`、`administrative_context`、`related_events` | `modern_name`、`historical_names`、`coordinates`、`spatial_scope`、`administrative_context`、`related_events` | `sub_type`、`name_en`、`location_coords`、`period_active`、`associated_persons`、`associated_cases`、`academic_significance` |
| `work` | `title_original`、`creator`、`year`、`medium`、`format`、`collection`、`image_assets`、`visual_features` | `title_original`、`creator`、`year`、`medium`、`format`、`collection`、`image_assets`、`visual_features` | `name_en`、`creator`、`date`、`material_medium`、`dimensions`、`current_location`、`cultural_context`、`academic_significance`、`design_analysis` |
| `publication` | `title_original`、`author`、`publication_year`、`publisher`、`doi`、`isbn`、`worldcat`、`archive_url`、`edition` | `title_original`、`author`、`publication_year`、`publisher`、`doi`、`isbn`、`worldcat`、`archive_url`、`edition` | `sub_type`、`name_en`、`author`、`year`、`publisher`、`language`、`doi`、`isbn`、`journal`、`volume_issue`、`pages`、`core_arguments`、`methodology`、`key_concepts_introduced`、`impact`、`citation_count`、`related_ku`、`apa_citation`、`chicago_citation` |
| `term` | `term_original`、`term_zh`、`definition`、`scope_note`、`broader_terms`、`narrower_terms`、`related_terms` | `term_original`、`term_zh`、`definition`、`scope_note`、`broader_terms`、`narrower_terms`、`related_terms`、`academic_translation_status` | `sub_type`、`name_en`、`term_original`、`term_original_language`、`term_zh`、`academic_translation_status`、`proposed_by`、`definition`、`domain`、`related_terms` |
| `procedure` | `action_name`、`steps`、`inputs`、`outputs`、`constraints`、`example_works`、`historical_context` | `action_name`、`steps`、`inputs`、`outputs`、`constraints`、`example_works`、`historical_context` | `sub_type`、`name_en`、`period_developed`、`developed_by`、`materials_used`、`process_steps`、`significance`、`predecessor_procedures`、`successor_procedures` |
| `event` | `date`、`location`、`participants`、`cause`、`result`、`associated_works`、`source_basis` | `date`、`location`、`participants`、`cause`、`result`、`associated_works`、`source_basis` | `sub_type`、`name_en`、`date_range`、`location`、`key_participants`、`cause`、`process`、`outcome` |

这些是**语义建构提示，不是全库统一必需字段**：只有来源支持时才写入，缺失属于内容债务，不是机械结构故障（`.agents/skills/01-intake/ingest/references/knowledge-unit-field-contract.md` §五）。

### 4.2 自动检出的字段差异

| type | 仅 A 有 | 仅 B 有 | 仅 C 有 | 三者共有 |
|---|---|---|---|---|
| `person` | `associated_institutions` | `authority_sources`、`language_original`、`name_original`、`name_zh` | `domain`、`influenced_by`、`influences`、`key_publications`、`key_works`、`major_contributions`、`name_en`、`period`、`sub_type` | `birth_death`、`nationality` |
| `institution` | — | `publishing_roles` | `associated_persons`、`associated_publications`、`associated_works`、`language_original`、`name_en`、`name_original`、`name_zh`、`period_active`、`sub_type` | `location` |
| `place` | — | — | `academic_significance`、`associated_cases`、`associated_persons`、`location_coords`、`name_en`、`period_active`、`sub_type` | — |
| `work` | — | — | `academic_significance`、`cultural_context`、`current_location`、`date`、`design_analysis`、`dimensions`、`material_medium`、`name_en` | `creator` |
| `publication` | — | — | `apa_citation`、`chicago_citation`、`citation_count`、`core_arguments`、`impact`、`journal`、`key_concepts_introduced`、`language`、`methodology`、`name_en`、`pages`、`related_ku`、`sub_type`、`volume_issue`、`year` | `author`、`doi`、`isbn`、`publisher` |
| `term` | — | — | `domain`、`name_en`、`proposed_by`、`sub_type`、`term_original_language` | `definition`、`related_terms`、`term_original`、`term_zh` |
| `procedure` | — | — | `developed_by`、`materials_used`、`name_en`、`period_developed`、`predecessor_procedures`、`process_steps`、`significance`、`sub_type`、`successor_procedures` | — |
| `event` | — | — | `date_range`、`key_participants`、`name_en`、`outcome`、`process`、`sub_type` | `cause`、`location` |

### 4.3 sub_type 受控词表（taxonomy.md 各类型示例）

| type | sub_type 取值 |
|---|---|
| `person` | `designer` / `scholar` / `artist` / `engineer` / `architect` / `philosopher` / `explorer` / `other` |
| `institution` | `museum` / `library` / `archive` / `school` / `university` / `publisher` / `newspaper` / `research_institute` / `government_agency` / `other` |
| `term` | `concept_name` / `design_principle` / `theoretical_framework` / `methodology` / `classification` / `other` |
| `procedure` | `manufacturing` / `design_method` / `process` / `workflow` / `analytical_method` / `other` |
| `event` | `historical_occurrence` / `movement` / `exhibition` / `discovery` / `experiment` / `other` |
| `publication` | `monograph` / `journal_article` / `manifesto` / `report` / `textbook` / `edited_volume` |
| `place` | `archaeological_site` / `design_institution` / `city` / `geographical_region` / `museum` / `school` |

## 五、命名与文件

- 目录：数字前缀 + kebab-case（`01-domain/naming-conventions.md` §一）；KU 文件 `{slug}.md`，禁止在文件名显式加 type 标签、禁止中文文件名、禁止空格与特殊字符。
- 命名规则与禁忌原文（`taxonomy.md` §文件命名规范）：

  - 1. 禁止使用 doc-id 前缀
  - ❌ 2019-rendgen-charles-joseph-minard.md
  - ✅ charles-joseph-minard.md
  - 2. 禁止在 publications 目录使用 -publication 后缀
  - ❌ hooke-micrographia-publication.md
  - ✅ hooke-micrographia.md
  - 3. 禁止使用中文拼音
  - ❌ zhongguo.md、RendgenSandra.md
  - 4. 禁止使用空格（用短横线 - 代替）
  - ❌ Charles Joseph Minard.md
  - ✅ charles-joseph-minard.md
  - 5. 禁止使用特殊字符（只允许 a-z、0-9、连字符 -）
  - ❌ 亚伯拉罕·林肯.md、data-vis.md
  - 6. 禁止 type 值使用复数形式
  - ❌ type: persons / works / techniques
  - ✅ type: person / work / procedure
  - 7. 禁止在 works 目录的文件名中包含 -work/-product 后缀
  - 8. 禁止在 procedures 目录的文件名中包含 -procedure/-method 后缀
  - 9. 禁止在 places 目录的文件名中包含 -place/-location 后缀
  - ✅ minard-napoleon-march-1869.md
  - ✅ nightingale-rose-diagram-1858.md
  - ✅ cholera-epidemics-coverage-1849-1854.md
  - ✅ graphic-method.md（无具体年代）
  - ✅ forma-urbis-romae.md（古代作品无确切日期）

- 每类 KU 只有一组起止 `---` frontmatter，UTF-8；字段顺序 身份 → 分类 → 来源 → 层级 → relation → 生命周期 → 验证（`.agents/skills/01-intake/ingest/references/knowledge-unit-field-contract.md` §六）。

## 六、正文结构（body-template v4.0）

最小必需章节：6 项。首节为 `## 描述` **或** `## 定义`（二选一，§一 原文为「或」，不是两者并列必需），其余为 `## 核心内容`、`## 在层级体系中的位置`、`## 相关知识元`、`## 验证状态`、`## 参考文献`。

允许出现的章节标题全集（7 个，由 §一 全部反引号标题解析得到，**不是**并列必需清单）：`## 描述`、`## 定义`、`## 核心内容`、`## 在层级体系中的位置`、`## 相关知识元`、`## 验证状态`、`## 参考文献`。

`## 相关知识元` 只是兼容展示；正式关系以 `relation-index.yml` 与 frontmatter `relations` 镜像为准。易错清单 6 条见 `.agents/skills/01-intake/ingest/references/body-template.md` §四。

## 七、层级字段（值为 pending_source）

字段：`primary_domain`、`secondary_domains`、`primary_dimension`、`secondary_dimensions`、`primary_theme`、`secondary_themes`、`role_in_theme`、`topic_memberships`、`hierarchy_scope_note`（`.agents/skills/01-intake/ingest/references/hierarchy-field.md` §二）。

`role_in_theme` 与 `topic_memberships[].role` 共用受控词表（13 值）：`term_anchor`、`representative_work`、`key_person`、`key_institution`、`geographical_context`、`source_publication`、`procedure`、`evidence_event`、`historical_context`、`counterexample`、`boundary_case`、`supporting_source`、`contested_claim`。

⚠️ 上述字段的**实际取值依赖真实领域定义与来源**，本步骤不填：`primary_domain` / `primary_dimension` / `primary_theme` / `topic_memberships` 全部保持 `pending_source`。源契约示例中的 `information-visualization-history-and-theory`、`B`、`B.7` 属源项目遗留，已列入 §九。

## 八、关系、状态与引用

- 关系受控类型 67 个、legacy generic 6 个、inverse 映射 56 条，机器事实源：`.agents/skills/01-intake/ingest/references/relation-types.yml`；字段契约：`.agents/skills/01-intake/ingest/references/relation-types.md`。完整清单见 `config/ku-types.json`。
- 状态诚实标记：`needs_evidence`、`weak_inference`、`source_backed_only`、`external_not_found`、`model_supported`、`unresolved`、`deferred`、`tentative`（`.agents/guards/state-honesty.md` §一）。
- 新建 KU 不得直接写 `confirmed` / `externally_verified`；推荐初始状态 `confidence: medium`、`consensus: tentative`、`evidence_status: source_backed`（`.agents/skills/01-intake/ingest/references/knowledge-unit-field-contract.md` §七）。
- 引用：默认 Chicago 17th；`sources.citation` 用简化 note 格式（`citation.md`）。

## 九、源项目遗留（待剥离，非本系统当前值）

以下字符串来自 COPYS 的「信息可视化史」实例，脚本已在源文件中定位。它们只作为剥离清单保留，绝不写入任何当前字段值：

| 标记 | 文件 | 行 |
|---|---|---|
| `信息可视化史与信息图表史` | `01-domain/index.md` | 7 |
| `信息可视化史与信息图表史` | `01-domain/workflow-overrides.md` | 3 |
| `信息可视化的历史与理论` | `01-domain/domain-registry.md` | 3 |
| `信息可视化的历史与理论` | `01-domain/domain-registry.md` | 40 |
| `信息可视化的历史与理论` | `01-domain/workflow-overrides.md` | 9 |
| `information-visualization-history-and-theory` | `01-domain/domain-registry.md` | 40 |
| `information-visualization-history-and-theory` | `.agents/skills/01-intake/ingest/references/hierarchy-field.md` | 20 |
| `information-visualization-history-and-theory` | `.agents/skills/01-intake/ingest/references/hierarchy-field.md` | 55 |
| `A–E 五维度` | `01-domain/taxonomy-registry.md` | 31 |
| `A-E 五维度` | `.agents/skills/01-intake/ingest/references/distillation-system-contract.md` | 23 |
| `33 个稳定 Theme` | `.agents/skills/01-intake/ingest/references/distillation-system-contract.md` | 23 |
| `1,285` | `01-domain/dimension-registry.md` | 7 |
| `1,285` | `01-domain/dimension-registry.md` | 48 |
| `1,285` | `01-domain/dimension-registry.md` | 58 |
| `v7.1` | `01-domain/index.md` | 10 |
| `B.7` | `.agents/skills/01-intake/ingest/references/hierarchy-field.md` | 24 |
| `B.7` | `.agents/skills/01-intake/ingest/references/hierarchy-field.md` | 32 |
| `B.7` | `.agents/skills/01-intake/ingest/references/hierarchy-field.md` | 45 |
| `B.7` | `.agents/skills/01-intake/ingest/references/hierarchy-field.md` | 57 |
| `C:\Users\001\.cache` | `01-domain/index.md` | 45 |

## 十、源系统内部不一致（如实保留，未替其抹平）

### structure-node-count

- 现象：taxonomy.md 类型总览写 Structure Nodes（5 类，含 Cluster）；taxonomy-registry.md 写 4 类；audit_repo.py STRUCTURE_DIRS 为 4 类；AGENTS.md 第 74 条明确 Cluster 不是 structure node。
- 出处：`.agents/skills/01-intake/ingest/references/taxonomy.md §类型总览`、`01-domain/taxonomy-registry.md §三`、`scripts/audit_repo.py STRUCTURE_DIRS`、`AGENTS.md §三 第 18 条`
- 本步骤处理：按 AGENTS.md 与机械审计采用 4 类；不替源系统改写 taxonomy.md。

### empty-migration-map

- 现象：taxonomy-migration-map.json 实际为 status=not_initialized / total_entries=0 / entries=[]，但 taxonomy-registry.md 与 taxonomy.md 均声称『完整映射见该文件』。
- 出处：`06-runtime/governance/taxonomy-migration-map.json`、`01-domain/taxonomy-registry.md §五`、`.agents/skills/01-intake/ingest/references/taxonomy.md §废弃类型映射`
- 本步骤处理：如实记录为空；本次不生成任何映射条目，留待有真实迁移需求时再建。

### type-specific-field-naming

- 现象：三份契约的类型专有字段并不完全一致（如 active_period / period_active、coordinates / location_coords、date / date_range）。
- 出处：`.agents/skills/01-intake/ingest/references/knowledge-unit-field-contract.md §五`、`.agents/skills/01-intake/ingest/references/body-template.md §三`、`.agents/skills/01-intake/ingest/references/taxonomy.md §各类型`
- 本步骤处理：三套并列保留并标注差异；按 AGENTS.md 规则分发表，字段与存储以 knowledge-unit-field-contract.md 为准。

### authority-chain-tension

- 现象：AGENTS.md §五 执行优先级把 01-domain/taxonomy-registry.md 排第 2、references/*.md 排第 8；但 §四 规则分发表把『KU 字段与存储』指向 knowledge-unit-field-contract.md、把『taxonomy』指向 taxonomy.md。
- 出处：`AGENTS.md §四 规则分发表`、`AGENTS.md §五 执行优先级`
- 本步骤处理：按主题分工理解（类型体系 / 字段存储各有权威），此处不替源系统裁决。

## 十一、权威链

```text
AGENTS.md
  -> 01-domain/taxonomy-registry.md        (类型体系 / 生命周期)
  -> 01-domain/workflow-overrides.md       (领域覆盖；源项目专属，待重写)
  -> 01-domain/naming-conventions.md       (命名)
  -> .agents/guards/                      (状态诚实 / 风险)
  -> scripts/agent_guard.py               (确定性阻断)
  -> 对应 SKILL.md                        (ingest v4.3 等)
  -> references/*.md                     (字段与存储 / taxonomy / body / hierarchy / relation)
  -> README.md
```

机械上真正生效的字段校验：`scripts/audit_repo.py`（`REQUIRED_FIELDS`、枚举、`type` 与目录一致性）。

## 十二、待第三步输入（现在不填）

- 领域名称与边界（Domain）
- 分析维度与代码（Dimension / Theme / Topic）
- 《世界设计史》章节正文（作为 `02-sources/` 真实来源）
- 由来源语义阅读产生的候选，才决定是否需要新增/合并 KU 类型

在此之前，`config/ku-types.json` 中所有领域相关值均为 `pending_source`，类型集合锁定为上述 8 类。

