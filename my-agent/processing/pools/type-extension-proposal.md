# 类型扩展提案（2026-12-03）

## 现状

八类 `person / institution / place / work / publication / term / procedure / event` 无法在不强行归类的情况下承载：

- 腓尼基人（族群/文化）
- 夏朝、商朝、周朝（政治实体/王朝）

四项原先在 `pools/type-gaps.md`；用户选 B 后已复活建卡，当前 55 张卡。

## 方案 A：保持八类（保守）

- 不修改 schema、模板、校验器与测试。
- 四项继续留在缺口池，等更多章节或用户确认。
- 优点：契约稳定、测试不变、不会为单一语料扩类型。
- 缺点：王朝与族群在“城市、王朝与权力”Topic 中缺位，结构不完整。

## 方案 B：新增两个领域类型（推荐，但需确认）

建议只作为**本领域试点扩展**，不改写根目录手册的 15 类契约。

### `culture`（族群/文化）

字段建议：`name_original`、`term_zh`、`definition`、`scope_note`、`temporal_scope`、`geographic_scope`、`characteristics`、`examples`、`historical_context`、`distinctions`、`research_boundary`。

可复活：腓尼基人。

### `polity`（政治实体/王朝）

字段建议：`official_name`、`name_zh`、`polity_type`、`active_period`、`territory`、`institutions`、`rulers`、`functions`、`historical_context`、`conflicts`、`research_boundary`。

可复活：夏朝、商朝、周朝；夏朝须保留存在性争议。

### 需要同步的改动

1. `knowledge-types/knowledge-unit-schema.json` 增加两类与字段；
2. `create_knowledge_unit_template.py` 模板；
3. `type_candidates.test.mjs` 的“八类”断言改为十类；
4. `validate_type_candidates.mjs` 的类型枚举来自 schema，自动生效；
5. README、AGENTS、workflow 与两章评审的“八类”表述；
6. 证据字段映射与判读文件不变。

### 风险

- 这会改变“八类”契约，影响所有后续章节；
- 需要用户明确确认，不能由 Agent 自行扩类型；
- 若后续章节不需要这两类，可回退到方案 A。

## 当前决定

**用户选择 B，已实施（2026-12-03）：** schema、模板、测试与文档已同步为十类；腓尼基人（culture）、夏/商/周（polity）四项已复活建卡。当前 55 张卡、278 条证据/陈述。
