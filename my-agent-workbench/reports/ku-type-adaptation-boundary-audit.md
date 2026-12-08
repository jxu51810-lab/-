# 自动化适配知识元类型 · 边界审查与发现

> **文档性质**：审查报告，**不是权威契约**。权威仍是 `config/ku-types.json`（Step 1）、
> `02-sources/<doc-id>/source-registry.json`（来源登记）与 E 盘 COPYS 源契约。
> 审查对象：`scripts/adapt_ku_types.py`、`scripts/verify_ku_types.py`、`config/ku-types.json`、
> `01-domain/ku-types.md`、`reports/ku-type-adaptation.json`、`reports/verification.json`。
> 审查日期：2026-12-01 ｜ 基线：Step 1 复验 **35/35 PASS**（本轮未重跑、未改变）
> 机器证据：`reports/adaptation-boundary-audit.json`（由 `scripts/audit_adaptation_boundary.py` 只读生成，可复跑、确定性）
>
> **本轮只审查与记录**：未修复、未重跑 `adapt_ku_types.py`、未改动任何已验收权威文件、
> 未生成任何知识元实例。修复需单独授权（见 §五）。

---

## 〇、一句话结论

Step 1 的真实能力边界是「**机械契约层的只读转录 + 差异登记**」，既不是「领域适配」，也不是「语义验收」。
它的 35/35 复验只证明「配置与解析器自洽」——因为复验直接 import 生成脚本的解析器，构成**自证循环**；
隔离实验机器证明：把解析器故意改错后，同一套复验仍然 PASS。

本轮共 **11 条发现（10 条确凿、2 条 critical、1 条边界声明）**，其中 3 处已经污染/丢失了
**已验收配置**里的具体数据（表头伪数据、institution 定义截断、taxonomy 侧废弃映射丢失），
而 35 项复验**一项都没有覆盖它们**。

---

## 一、六维边界框架

| 维度 | 边界问题 | 发现 | 结论 |
|---|---|---|---|
| **输入** | 读了多少、实际解析了多少 | F-06 | 21 份是「读取清单」，只 11 份被结构化解析；provenance 是文件级哈希，非条目级出处 |
| **解析** | 正则/章节切分在哪里静默降级 | F-05 | `###` 三级标题 + 表头过滤枚举 → 静默丢数据 / 混入表头伪数据 |
| **语义** | 「自动化」的真实占比、结论是否机器核验 | F-03、F-04 | 大量手写常量与文案；4 条「自动检出」中 1 条是无条件硬编码，且含事实错误 |
| **权威** | 12 必需字段 / 8 类的适用范围 | F-07、F-09 | 是 COPYS/INFO-KU 谱系的**局部契约**，不是知识元普遍定义；「适配」实为「转录」 |
| **验证** | 35/35 到底验了什么 | F-01、F-02、F-11 | 25 项自证循环、5 项独立外部校验、2 项部分依赖；11 个顶层键 / 36 条路径从未触及 |
| **不变量** | 权威配置能否无损复跑 | F-08 | 不能：`datetime.now()` 使每次重跑都改写已验收配置 |
| 出处 | source 字符串与权威链的保真度 | F-10 | 权威链是手写改写；条目级 source 字符串未校验 |

---

## 二、审查方法与可核验性

1. **全程只读**：E 盘 21 份源契约与 my-agent 6 个文件只读；不写源目录、不写 `config/ku-types.json`、
   不写 `01-domain/ku-types.md`、不写 `04-knowledge/units/`。
2. **不重跑 adapt**：因 F-08，重跑会改写权威配置时间戳。审查脚本从不调用 `adapt_ku_types.main()`。
3. **AST 静态分析**：解析两个脚本的语法树，机器确认 import 关系、`compare` 调用、
   `config[...]`/`config.get()` 引用路径、`inconsistencies.append` 是否位于 `if` 内、模块级手写常量。
4. **源文档逐字回查**：把配置里的值拿回 E 盘源文件按行号比对（taxonomy.md L127–137、
   taxonomy-registry.md §二/§五、AGENTS.md L74/L109–117、body-template.md §一）。
5. **隔离实验**（F-11）：在 `tempfile.TemporaryDirectory()` 里放一份被篡改 1 行的解析器副本，
   用 `importlib` 加载，生成配置再复验；临时目录随上下文销毁，不写项目文件。
6. **确定性**：报告用固定 `as_of`，不含运行时钟；两次运行 SHA-256 一致（已验证 `DETERMINISTIC`）。
7. **审查脚本自身的三处口径失真已先行修正**（保持「零失真」纪律）：
   ① 最初把 box-drawing 前缀 `├──` 里的 `──` 当分隔符，导致假的 definition mismatch `''`；
   ② 漏算 `config.get("...")` 形式的引用，夸大了覆盖缺口；
   ③ 把整体 dict 比较（如 `directory_map`）的 12 个子键误判为「未覆盖」。
   修正后 `uncovered_path_count` 由 48 → **36**，`definition_mismatches` 由 `['']` → **['institution']**。

---

## 三、发现清单

### 🔴 F-01 · 验证边界 · critical · 自证循环

`verify_ku_types.py` **L24–29** `from adapt_ku_types import (... extract ...)`，L53 `data = extract(source_root)`。
35 项中 **23 个 `compare()` + 2 个同源断言 = 25 项**，左右两侧分别是同一解析器的上次输出（配置）
与本次输出（data）。PASS 只证明「配置与解析器自洽」，**不证明解析正确、不证明手写常量与源文档相符、
不证明出处字符串真实**。

需诚实区分：另有 **5 项真正独立的外部校验**（源契约 sha256、0 KU 实例、8 个类型目录、
`.gitkeep` 计数、`knowledge_unit_instances == []`），以及 **2 项部分依赖**
（`no-domain-leak` 用的 `SOURCE_DOMAIN_MARKERS` 也是从 adapt import 的手写列表；
`inconsistencies >= 4` 只查数量不查内容）。不应一概算作自证，也不应一概算作有效验收。

**历史实证**：上一轮「分析具体的知识元」时发现 `body-template.md §一` 是 6 项、首节二选一，
而当时配置为 7 个并列必需章节——**33/33 PASS 的配置是错的**，由人工读源文档发现；修正后 35/35 仍 PASS。
同一框架下，错与对都能通过。

### 🔴 F-11 · 验证边界 · critical · 隔离实验（机器证明）

| 项 | 值 |
|---|---|
| 注入 | `body_min_section_count = len(body_lines) + 1`（模拟解析错误） |
| 源文档 §一 编号清单实测正确值 | **6** |
| 被篡改解析器产出 | **7** |
| 同一解析器复验产出 | **7** |
| verify 式比较 `7 == 7` | **PASS** |
| 值实际是否错误 | **是** |

结论：**复验无法区分「解析器正确」与「解析器与配置一起错」**。实验全程在临时目录，仅只读访问 E 盘契约。

### 🟠 F-02 · 验证边界 · high · 覆盖缺口

35 项复验**从未触及 11 个顶层键、36 条顶层/二级键路径**。未覆盖顶层键：
`authority_chain` / `empty_quality_tables` / `generated_at_utc` / `guarantees` /
`mechanical_authority` / `migration_map_actual_state` / `naming` / `schema_version` /
`source_root` / `status` / `step`。

更关键的是 `compare("unit type set", [u["type"] for u in config["unit_types"]], ...)`
（verify L57）**只比较 type 名**，`unit_types[].role_registry`、`definition_taxonomy`、`directory`
与全部 `*_source` 字段均未比对。`sub_type_vocab`、`naming.rules_excerpt`、
`body_template.sections`、`hierarchy.fields`、`initial_status`、
`deprecated_type_mapping_*` 与所有 `source` 字符串同样在复验之外。
统计口径已扣除 `config.get()` 引用与整体 dict 比较，未夸大缺口（完整清单见 JSON evidence）。

### 🟠 F-03 · 语义边界 · high · 「自动化」的真实占比

`adapt_ku_types.py` docstring **L4–5** 声称 *"Every emitted value is parsed from an actual source
file and carries a provenance record"*，但模块级手写常量至少包括：
`CONTRACT_FILES`(21)、`SOURCE_DOMAIN_MARKERS`(11)、`TYPE_HEADING_MAP`(8)、
`ROLE_TITLES`(8)、`DEFINITIONS`(8)、`REF`；4 条不一致的 detail/resolution/sources 全是手写文案；
`render_markdown` 与 `build_config` 里大量规则/状态/pending 文案是静态字符串。

**实测失真**：把 `DEFINITIONS` 与 taxonomy.md **L130–137** 逐字比对，**7/8 一致，
`institution` 不一致** —— 源文是「具有组织结构、制度目标的实体（博物馆/图书馆/学校/报社）」，
配置写成「具有组织结构、制度目标的实体」，漏掉括号举例。35 项复验完全检测不到。

另有**死代码**：L283–285 从 `taxonomy-registry.md §二` 解析出的 `registry_roles` 从未被读取，
实际输出用的是手写 `ROLE_TITLES`（该 8 条与源表格逐字一致，但出处标注与实际来源不符）。

> 结论：Step 1 是「机械契约只读转录 + Agent 手工语义登记」的**混合体**，不是纯自动化。

### 🟠 F-04 · 语义边界 · high · 「自动检出的不一致」不实

AST 实测 `inconsistencies.append` 共 4 处（L431 / L441 / L452 / L461），其中 **L461
`authority-chain-tension` 不在任何 `if` 内**，是无条件 append 的硬编码结论；其余 3 条由条件触发。
4 条 detail 里的具体断言从未机器核验。

**实测事实错误**：`structure-node-count` 的 detail 写「AGENTS.md **第 74 条**明确 Cluster 不是
structure node」，但 AGENTS.md **L74 实际是「18. 层级主轴……Cluster 是……不是 structure node」**，
即**第 18 条，74 是行号**；而同一条记录的 `sources` 又写「AGENTS.md §三 **第 18 条**」——
**内部自相矛盾**。

> 「脚本自动检出 4 处不一致」应改述为「脚本记录 4 处（3 条条件触发 + 1 条人工登记）」。

### 🟠 F-05 · 解析边界 · high · 表头污染 + 静默丢数据

| 项 | 配置 | 源文档 |
|---|---|---|
| `deprecated_type_mapping_registry` | **7 条**，首条 `{"old": "旧 type", "new": "新 type \| 迁移日期"}` | §五 表头 L51 + **6 条**真实数据 L53–58 |
| `deprecated_type_mapping_taxonomy` | **`[]`** | taxonomy.md L148 `### 废弃类型映射`，**4 条**数据 L154–157 |

根因两条：① `table_rows()` L208 的表头过滤枚举不含「旧 type」，**表头被当成数据**；
② taxonomy.md 该节是 **`###` 三级标题**，而 `section()` 只按 `##` 切分 → 静默返回空
（机器验证 `h2_section_finds_deprecated_mapping: false`）。

**后果**：上一轮发现的「两份废弃类型映射表内容不一致」，在已验收配置里只剩 registry 一侧
（且首条是伪数据），taxonomy 侧证据**整个丢失**；而 F-02 证明这两个字段从未被复验覆盖。
F-01 → F-02 → F-05 构成闭环：解析器错、复验不覆盖、污染进入并留在权威配置中。
（同类问题上一轮在「命名禁忌是 `###` 标题」上已修过一次，但未推广到本节。）

### 🟡 F-06 · 输入边界 · medium · 21 份 ≠ 21 份解析

21 份 `CONTRACT_FILES` 中只有 **11 份**被结构化解析，`AGENTS.md`、`01-domain/index.md`、
`domain/dimension-registry.md`、`workflow-overrides.md`、`naming-conventions.md`、
`ingest/SKILL.md`、`distillation-system-contract.md`、`relation-types.md`、`citation.md`
共 **10 份**只参与哈希登记与领域标记全文 grep。

`provenance` 是**文件级** sha256 清单，不是条目级出处；配置里 `§一`、`第 67–80 行` 等
`source` 字符串是手写、未校验。因此 `guarantees` 末条「every item carries a source provenance
record」在粒度上不成立。

### 🟠 F-07 · 权威边界 · high · 12 必需字段是局部契约

机器重算 `reports/real-ku-stats.json`：

| 真实成稿 | 12 必需字段覆盖 | 缺失 | frontmatter 字段并集 |
|---|---|---|---|
| INFO-KU（8 张，与 COPYS 同源） | **12/12** | — | 49 |
| PNP-KU（18 张，同谱系另一路线） | **6/12** | `confidence` / `consensus` / `source_count` / `last_verified` / `review_due` / `version` | 9 |

结论：**「12 个机械必需字段」是 COPYS/INFO-KU 谱系的局部机械契约，不是知识元的普遍定义**。
把它当作「知识元类型适配的普适成果」属于权威越界；4 个悬置决策两章后仍未拍板正源于此。

### 🟡 F-08 · 不变量边界 · medium · 权威配置不可无损复跑

`build_config` **L749** 用 `datetime.now(timezone.utc)`，运行报告复用同一时间戳；
`verify_ku_types.py` L143 的 `checked_at_utc` 同样每次变（只改报告文件）。
因此重跑 `adapt_ku_types.py` 必然改写 `config/ku-types.json` 与 `ku-type-adaptation.json`。

**本轮因此全程未重跑 adapt**，已验收权威文件哈希与时间戳零改动
（`generated_at_utc` 仍为 `2026-12-01T12:14:55.488581+00:00`）。
对比：Step 2/3 已改用 `config/package-profiles.json` 的固定 `as-of` 保证确定性。

### 🟡 F-10 · 出处边界 · medium · 权威链是手写改写

`config.authority_chain` 与 AGENTS.md §五（L109–117）比对：第 7/8 项由
`SKILL.md` / `references/*.md` 泛化为 `**/` glob；第 6/9 项删去了反引号外的说明文字。
该字段无 `source`、无复验覆盖。`guarantees` 的「逐项出处」承诺与文件级 provenance 粒度不符。

### 🔵 F-09 · 范围声明（非缺陷）

`status = "adapted_from_source_contracts__domain_values_pending"`，但 8 类 / 12 字段 / 67 关系
**全部照搬源项目（信息可视化史）契约**，未对《世界设计史》做任何语义判定；
领域值全部 `pending_source`，`knowledge_unit_instances = []`。

**Step 1 的真实边界 = 机械契约层的只读转录 + 差异登记**；不含领域适配、类型裁决、语义验收。
真正的适配（8 类是否适用、`family`/`archive`、双语、关系外置、验证字段必填性）被显式推迟到 Step 3；
两章真实来源、405 条候选全 `undetermined`、两包 `blocked` 之后，4 个悬置决策**仍未拍板、8 类锁定**。
后续各轮一直在此边界内工作，没有越界造 KU——本轮审查不改变这一点。

---

## 四、三条最硬的结论

1. **35/35 PASS 不是正确性证明**。F-01（共用解析器）+ F-11（隔离实验）+ 历史实证
   （33/33 时配置是错的）三重证据闭环。真正独立有效的只有 5 项外部校验。
2. **未覆盖区域已经产生真实后果**。F-02 的 36 条未触及路径里，F-03（institution 定义截断）、
   F-05（表头伪数据 + taxonomy 侧映射丢失）已经落在**已验收配置**中，且从未被任何检查发现。
3. **「适配」二字超出了系统实际做到的事**。F-07 + F-09：转录的是某个已验收系统的局部契约，
   领域适配仍在 Step 3 之后。这与「不编造」纪律并不矛盾——恰恰是因为纪律守住了边界，
   才没有在 Step 1 造出设计史专属类型与假字段值。

---

## 五、修复建议（**需单独授权，本轮未执行**）

| 优先级 | 动作 | 影响 |
|---|---|---|
| P0 | 让 `verify_ku_types.py` 与 `adapt_ku_types.py` **解耦**（独立解析器，或至少对手写常量、出处字符串、源文档行号做逐字回查）；把 25 项自证检查与 5 项独立外部校验**分开报告** | 改动复验脚本；35/35 的语义需重新定义 |
| P1 | 修 F-03/F-04/F-05 的具体失真：`institution` 定义、「第 74 条」→「第 18 条（L74）」、表头过滤、`###` 章节解析、taxonomy 侧废弃映射 | **会改动 `config/ku-types.json` 与 `01-domain/ku-types.md`** |
| P2 | 把 36 条未触及路径纳入复验；`SOURCE_DOMAIN_MARKERS` 外置并标注「非穷尽」（当前 11 个标记 → 20 命中，不是领域遗留总量） | 配置结构扩展 |
| P3 | 用固定 `as-of` 取代 `datetime.now()`（对齐 Step 2/3），否则任何修复重跑都会改动权威配置 | 改 `build_config` / 运行报告 |

> **重要**：P1–P3 属于「已验收权威配置变更」。修复后需重跑 `verify_ku_types.py`、
> 确认 Step 2/3 的 71/71 门禁与 S1/S2 冻结哈希不受影响，并重新出具验收清单。
> 本轮按「审查与发现」的指令范围，**只记录、不修复**。

---

## 六、与前面各轮的关系

| 轮次 | 对 Step 1 边界的意义 |
|---|---|
| Step 1 类型适配 | 划定边界：只读转录、领域值 pending、0 实例 |
| 「分析具体的知识元」 | 人工发现 body-template 失真 → **印证 F-01**（复验没发现，人发现的） |
| 真实成稿分析（INFO/PNP） | 12 必需字段覆盖率 8/8 vs 6/12 → **F-07**；「描述/定义互斥」独立印证上一轮的正文修正 |
| S1 摄入前端 / S2 多章化 | 405 候选全 undetermined、两包 blocked、8 类锁定、4 决策未拍板 → **F-09**；Step 1 配置始终未动 |

**结论**：后续轮次均在 Step 1 划定的边界内推进，未越界生成知识元；本轮审查不改变这一事实，
只是把边界本身与边界内的失真如实摊开。

---

## 七、✅ / ⚠️ 验收清单

- ✅ 全程只读 E 盘知识库；21 份源契约与 6 个 my-agent 文件哈希已登记，未改动
- ✅ **未重跑 `adapt_ku_types.py`**；`config/ku-types.json`、`01-domain/ku-types.md` 零改动，
  `generated_at_utc` 未变；`04-knowledge/units/**` 仍 **0** 个实例
- ✅ 11 条发现逐条带机器证据（AST 行号 / 源文档行号 / 逐字比对 / 隔离实验），
  报告 `reports/adaptation-boundary-audit.json` 可复跑且两次运行 SHA-256 一致
- ✅ 审查脚本自身的 3 处口径失真已修正并公开记录，未把夸大数字留在结论里
- ✅ 35/35 PASS 基线未变；Step 2/3 的 71/71 门禁与两章冻结哈希未被触碰
- ✅ 明确区分「确凿发现」与「边界声明」；未替源系统裁决 4 处不一致，未拍板 4 个悬置决策
- ⚠️ **3 处失真已进入已验收配置**（institution 定义截断、表头伪数据、taxonomy 侧映射丢失），本轮只记录未修
- ⚠️ 35/35 的语义需重新表述：25 项自证 + 5 项独立外部 + 2 项部分依赖，11 顶层键 / 36 路径未覆盖
- ⚠️ 修复需用户单独授权；P1–P3 会改动已验收权威配置，且受 F-08（不可无损复跑）制约
- ⚠️ `SOURCE_DOMAIN_MARKERS` 只有 11 个手写标记，「20 处领域遗留命中」不是穷尽扫描
- ⚠️ 本轮未复制 Skills / Hook，仍不能跑完整自动工作流；本审查也不构成语义验收

---

## 八、交付物与复跑命令

| 文件 | 作用 |
|---|---|
| `reports/ku-type-adaptation-boundary-audit.md` | 本文件（审查报告，非权威契约） |
| `reports/adaptation-boundary-audit.json` | 11 条发现的机器证据与统计（确定性） |
| `scripts/audit_adaptation_boundary.py` | 只读审查脚本（AST + 源文档回查 + 隔离实验） |

```bash
# 在 my-agent/ 下
python -X utf8 -B scripts/audit_adaptation_boundary.py     # 只读，可复跑，输出确定性
python -X utf8 -B scripts/verify_ku_types.py               # 35/35 PASS（基线，未变）
python -X utf8 -B scripts/verify_processing_package.py     # 71/71 PASS（未触碰）
```
