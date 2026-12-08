# 知识元类型与字段适配流程

## 目标与边界

将用户提供的章节转成“待裁决的知识元类型/字段候选”，而不是自动写成知识元。发现器以透明规则扫描文本并报告可能遗漏的类型/边界信号；Agent 负责理解上下文；验证器只检查候选结构和来源锚点。任何脚本输出都不证明来源说法正确。

## 流程

1. **登记来源**：保留用户文件原位；记录路径、SHA-256、行数和章节标题。不要因提取异常而改写来源。
2. **检查可读性**：标记截断、OCR 破损、图表/图注缺失、章节书目信息缺失。受影响的候选保留 `review_required`。
3. **语义识别候选**：从全文上下文识别对象，而非只从专名或关键词匹配。记录原文名称、候选类型、章节内行范围和短锚点。
4. **选择现有类型**：
   - `person`：具体自然人；物种/群体分类不是人物。
   - `institution`：可识别的组织；馆藏地、建筑地址和地理区域另行判断。
   - `place`：地理实体或有边界的空间。
   - `work`：有独立身份的作品、器物或设计对象；一般器物类别先按 `term` 审查。
   - `publication`：可识别的书目对象；只在参考文献列出不表示已经读过全文。
   - `term`：概念、时期、考古文化、分类方案或物种名称等概念性对象。
   - `procedure`：来源实际描述的可重复操作或制作方法；单有技术名称不足以补齐步骤。
   - `event`：有可说明边界的发生过程；长期转变、理论和趋势不得自动当作单一事件。
   - `culture`：族群/文化；共享实践、语言、地域与身份边界（2026-12-03 领域试点类型）。
   - `polity`：政治实体/王朝；统治实体、存续、领土、制度与争议（2026-12-03 领域试点类型）。
5. **字段映射**：只选择现有类型的适用字段。候选字段是“下一步应检查什么”，不是该字段已经有值。一个字段未在章节出现时不得由常识填补。
6. **字段提案**：现有字段无法表达重复出现的语义需求时，写入章节级 `field_proposals`，附证据和理由；不直接修改全局字段清单。更多章节复现并经用户确认后，才考虑提升为通用字段。
7. **自动边界发现**：运行 `node scripts/discover_type_boundaries.mjs <source> --candidates <manifest> --output <report>`。它按显式文本规则发现名称、类型词、图注、变化过程和书目线索；每条信号提供行号、短文本、类型/字段假设、边界警告及当前候选覆盖情况。
8. **边界差异复核**：发现信号可能是误报，也可能是候选遗漏。`uncovered_signal_count` 只表示没有现有候选证据行覆盖，不等于缺少知识元；反之，有候选覆盖也不表示候选正确。`boundary_review_only` 表示检测到可能属于 KU 外的论点、证据或层级对象，不强行指派现有类型之一。逐条审查歧义、漏检和边界情况。
9. **结构验证**：运行 `node scripts/validate_type_candidates.mjs <manifest>`。它校验类型枚举、字段归属、来源哈希、行数、章节与锚点；不做事实核查、外部验证或知识元写回。
10. **人工裁决**：用户或后续明确授权的语义审查确认候选是否建档。未裁决项保留在候选队列，不生成最终卡片、关系或层级。

## 候选清单状态

- `review_required`：类型、身份、边界、OCR 或证据尚需判断。
- `approved_for_drafting`：仅表示可以进入知识元起草，不等于事实已验证或记录已发布。
- `rejected`：记录排除理由，避免同一来源重复提出相同候选。

2026-12-03 两轮裁决、补覆盖及类型扩展后，第 1 章清单为 7 项 `approved_for_drafting`、2 项 `review_required`、1 项 `rejected`；第 2 章为 48 项 `approved_for_drafting`、3 项 `review_required`、1 项 `rejected`（共 52 项）。`approved_for_drafting` 仍不等于已验证或已发布。

## 自动化通过标准

- 发现规则只生成 `discovery_signal_only` 或无类型假设的 `boundary_review_only`，不输出自动确认/建档状态，也不自动创建类型。
- 每条信号保留触发规则、实际原文锚点、行号、类型假设、理由和边界提示；不能只给无解释的分类分数。
- `field_hypotheses` 仅列出接下来可检查的字段，不是字段值，也不表示字段已适用或成为必填。
- 论点、研究问题、证据和层级等 KU 外边界命中时，输出空类型假设并进入 `boundary_review_only`；不得硬塞入现有类型。
- 发现报告与来源哈希绑定；来源变化必须重跑发现并重新审查候选。
- 未覆盖信号只进入人工复核队列，不自动升级为知识元，也不据此计算召回率或通过率。
- 每个候选使用已登记类型之一；领域试点类型见 schema 的 `domain_extensions`；未知类型只能报告缺口，不可自动创建类型。
- 每个候选有至少一个有效来源行锚点，锚点文本确实存在于该行范围。
- `field_candidates` 只能引用相应类型已登记的字段；新字段只能放在 `field_proposals`。
- 来源哈希或行数变化时，验证失败并要求重新定位，不能沿用旧锚点。
- 验证器不产生知识正文、事实值、引用、关系或“已确认”状态。

## 当前两章运行命令

```powershell
node scripts\validate_type_candidates.mjs processing\chapter-1\type-candidates.json
node scripts\discover_type_boundaries.mjs ..\MinerU_markdown_5第1章史前时代_2127739786100846592.md --candidates processing\chapter-1\type-candidates.json --output processing\chapter-1\type-discovery.json --force
node scripts\validate_type_candidates.mjs processing\chapter-2\type-candidates.json
node scripts\discover_type_boundaries.mjs ..\MinerU_markdown_6第2章早期文明_2127740409940889600.md --candidates processing\chapter-2\type-candidates.json --output processing\chapter-2\type-discovery.json --force
node --test tests\type_candidates.test.mjs tests\type_boundary_discovery.test.mjs
```
