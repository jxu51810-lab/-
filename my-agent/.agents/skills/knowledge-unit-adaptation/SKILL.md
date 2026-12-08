---
name: knowledge-unit-adaptation
kind: leaf
triggers:
  - 知识元类型
  - 知识元字段
  - 生成知识元模板
  - 分析章节知识元
  - 知识元边界审查
  - 发现知识元候选
description: >
  从用户提供的章节提出带证据锚点的知识元类型与字段候选，并验证候选结构；不自动生成或发布知识事实。
---

# 知识元类型与字段适配

## 触发

用户要求查看知识元类型、字段、分析章节中的知识元候选，或为某个已知类型生成空白模板时使用。

## 权威输入

- 机器可读字段索引：`knowledge-types/knowledge-unit-schema.json`
- 字段原始依据：`../知识元分析/INFO-KU/知识元内容与字段详细说明.md`

## 执行规则

1. 只处理已登记的类型：`person`、`institution`、`place`、`work`、`publication`、`term`、`procedure`、`event`，以及 2026-12-03 用户确认的领域试点类型 `culture`、`polity`。
2. 生成模板时调用 `scripts/create_knowledge_unit_template.py`，不得从来源示例复制具体事实、引用或关系。
3. 处理章节时，先记录来源文件、SHA-256、章节标题及提取缺口；候选须包含对应行范围和原文中可定位的短锚点。
4. 用章节语境判断候选：具体自然人可提议 `person`；物种、时期、文化分类和概念优先审查 `term`，不能因名称像人就归为 `person`；特定作品/遗物与一般器物类别须区分；制作技术只有在来源描述操作时才提议 `procedure`；`event` 需要有边界的发生过程。
5. 不把字段提示当作必填清单。对每个候选只建议当前材料能支持审查的字段；不将字段建议填成事实值。
6. 调用 `node scripts/validate_type_candidates.mjs <manifest>` 检查允许类型、该类型字段、来源指纹和行锚点。脚本校验结构，不裁定语义真伪。
7. 新字段先记作领域/章节级提案，不直接改变全局类型契约；只有重复证据和用户确认后才晋升。
8. 未知类型、类型边界不清、来源截断或出处缺失时标为 `review_required` 并说明原因，不猜测、不自动写入。
9. 不自动把 `PNP-KU` 的 `family`、`archive` 纳入本类型集；不覆盖现有文件。
10. 调用 `node scripts/discover_type_boundaries.mjs <source> --candidates <manifest> --output <report>` 发现漏列的边界信号。规则命中仅是待审文本线索，必须保留行号/锚点和规则理由。
11. 检查候选覆盖不足和边界警告；发现器可能误报或漏报，不以其数量声称覆盖率，也不自动把未覆盖信号转成知识元。
12. `field_hypotheses` 只提示需要检查的字段；`boundary_review_only` 用于可能属于 claim、evidence 或 structure node 的内容，保持空类型假设，不得强制归入现有类型。
