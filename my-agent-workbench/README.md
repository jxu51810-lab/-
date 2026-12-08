# my-agent — 个人知识蒸馏系统

> **2026-12-03 迁移说明｜COPYS 契约路线工作副本**
> 本目录是 `D:\+++\2026-12-01-19-51-15\my-agent\` 的完整工作副本（迁入时 **49/49 文件 SHA-256 逐字节一致**）。
> **注意区分**：`E:\本地知识库\my-agent\` 是另一条**独立路线**（INFO-KU 八类 + 逐对象候选 + 边界发现器，已推进到第 2 章、46 项候选），
> 方法与本目录不同、不可混用。本目录承载的是 COPYS 契约路线（类型转录 + compact-v4 摄入前端 + 边界/差距审查）。
> 两条路线同缺手册 7 类，谁为主线仍待「验收标准是否 = 手册」这一裁决。
> 源资料根**仍写作旧 `E:\知识库\`**——它与新 `E:\本地知识库\` 内容逐字节相同、只读保留，
> 因此脚本默认值与历史报告中的绝对路径**故意未改动**：改它们会破坏 S1/S2 冻结哈希、
> 篡改历史报告、并使 `config/ku-types.json` 哈希与审查登记不符。
> 迁移后复验：**35/35 + 71/71 PASS**，仅 `reports/verification.json` 与
> `reports/workflow-verification.json` 两个运行产物按设计被刷新；配置 / 来源登记 / 处理包 / 脚本零改动。
> 如需彻底把路径切到 `E:\本地知识库\`，须单独授权并同步重算冻结哈希。

以 `E:\知识库\COPYS\knowledge-distillation-workflow`（v5.3.0 空工作流模板）为事实来源，
逐步搭建属于自己的知识蒸馏系统。

**当前进度：Step 1（知识元类型适配）+ Step 2（契约对齐的来源摄入前端）+ Step 3 多章接入，均已完成到各自当前边界。**

Step 3 已接入 **2 个真实来源**：第 1 章「史前时代」(S1) 与第 2 章「早期文明」(S2)。
本轮把摄入前端改造为**多章可追加 + 跨章共指观察**；两个处理包都跑到门禁处如实停下
（`status=blocked`、405 条候选全 `undetermined`、0 写回、0 知识元实例）。
**S1 包 5 个文件逐字节未变**，门禁复验 **71/71 PASS**。详见 `reports/workflow-adjustment-ch02.md`。

> **2026-12-03 补充｜R1 来源质检门禁已闭合**：两章 12 处文本类缺陷点已逐处回 PDF 原件核对
> （`reports/r1-closure.md`）。仅 **3 处**为真实丢字并已从原件逐字补文（第 1 章 QF-01 / QF-02、第 2 章 L11）；
> 其余 **9 处**为双栏排版、插图占位、页脚插入造成的物理断行，文字完整，重分类为 `layout_wrap_no_loss`。
> 第 1 章 `QF-04` 的 open_question（『•参考文献』归属）已裁决为章末参考文献节总标题。
> 两包已重建为 v2：`manifest.block_reason` 移除 R1、新增 `closed_gate_items`；
> `source-map` / `semantic-units` / `candidate-ledger` 三件字节未变；
> v1 哈希保留在 `config/package-profiles.json` 的 `revision_history[v1]`。
> 复验仍 **71/71 PASS**，`status` 仍为 `blocked`（R2–R6 / R8 未动）。

> **2026-12-01 补充｜Step 1 边界审查**：已完成对「自动化适配知识元类型」本身的边界审查
> （`reports/ku-type-adaptation-boundary-audit.md`）：**11 条发现（10 确凿 / 2 critical）**，
> 核心是复验与生成共用解析器（自证循环）、35/35 只证「配置与解析器自洽」、
> 3 处失真已进入已验收配置但从未被复验覆盖。本轮**只记录未修复**，权威文件零改动、0 实例。

> **2026-12-01 补充｜老师手册标尺自查**：已按《知识蒸馏系统搭建手册》回头自查前四步
> （`reports/manual-gap-audit.md`）：手册是 **15 类 / 14 元数据 / 44 谓词 / 9 列证据** 的 KDS，
> §15 示例即《世界设计史》第 17 章；而前四步以 COPYS / INFO-KU 的 **8 类** 为事实源。
> **34 项核查：missing 20 / conflict 6 / partial 7 / aligned 1**；两套 my-agent 同缺 7 类；
> 悬置 4 轮的决策点其实手册早已明文裁决。本轮**只记录不修复**，权威文件零改动、0 实例。

---

## 一、本步骤做了什么

把 COPYS 中「知识元类型及其字段」这一层，从**源契约文件**自动解析、生成到本项目：
8 类 KU、frontmatter 字段与枚举、类型专有字段、命名与正文结构、层级/关系/状态词表，
以及源系统中无法回避的不一致项，全部逐项带出处。

关键数字（均由脚本运行得出，见 `reports/ku-type-adaptation.json`）：

| 项目 | 数量 | 事实源 |
|---|---|---|
| 源契约文件（只读） | 21 | `reports/*.json` provenance |
| KU 类型 / 空类型目录 | 8 | `scripts/audit_repo.py` `BASE_UNIT_TYPES` |
| 机械必需字段 | 12 | `scripts/audit_repo.py` `REQUIRED_FIELDS` |
| 推荐字段 | 3 | 同上 `RECOMMENDED_FIELDS` |
| 可选字段 | 30 | `knowledge-unit-field-contract.md` §二 |
| 条件必需 | 1 | `verification_level`（`consensus != tentative`） |
| 受控关系类型 / legacy / inverse | 67 / 6 / 56 | `relation-types.yml` |
| role 词表 / 状态诚实标记 | 13 / 8 | `hierarchy-field.md` §四、`state-honesty.md` §一 |
| 源系统不一致 | 4 | 脚本自动检出 |
| 源项目领域遗留命中 | 20 | 脚本按行定位 |
| **知识元实例** | **0** | `04-knowledge/units/**` 只有 `.gitkeep` |

### Step 2 补充（2026-12-01）：摄入前端

在类型层之外，新增 **COPYS `compact-v4` 契约对齐的来源摄入前端**，并用第一个真实来源跑通：

| 项目 | 数量 | 说明 |
|---|---|---|
| 登记来源 | 1 | `02-sources/2026-mineru-ch01-prehistoric/`（只读快照 + 登记 + 阅读观察） |
| source blocks | 43 | 逐行覆盖 1–145，`unread=0`、无缺口 |
| semantic units（初稿） | 15 | 12 条带 `loss_note`，`acceptance=pending` |
| candidates | 73 | 全部 `undetermined / candidate / pending` |
| 知识元实例 / 写回 / 类型变更 | **0 / 0 / 0** | `manifest.status=blocked` |
| 门禁复验 | 32/32 PASS | 当时的单包复验（现已升级为多章 71/71） |

### Step 3 补充（2026-12-01）：多章可追加 + 跨章观察

第 2 章 L270 有原文显式回指「正如第一章所提到的那样」，触发摄入前端从单章硬编码改造为多章引擎：

| | 调整前 | 调整后 |
|---|---|---|
| 构建 / 复验引擎 | 硬编码单章 | `config/package-profiles.json` 按章外置；`--all` / `--doc-id` |
| 已登记来源 / 处理包 | 1 / 1 | **2 / 2** |
| 跨章能力 | 无 | `analyze_cross_chapter.py` 只读观察层 |
| 「不覆盖」保证 | 约定 | **机器保证**：两章处理包哈希冻结、逐文件比对 |
| 门禁复验 | 32/32 | **71/71 PASS**（每章 31 + 全局 9） |

| 指标 | S1 | S2 |
|---|---|---|
| 行数 / blocks / 行覆盖 | 145 / 43 / 100% | **368 / 87 / 100%** |
| semantic units（初稿） | 15 | **28** |
| candidates | 73 | **332** |
| 质检缺陷 | 7 | **8** |
| `status` / applied / KU | `blocked` / 0 / 0 | `blocked` / 0 / 0 |

跨章观察层登记：1 条显式回指、4 个逐字相同的跨章字符串、2 条跨章子串重叠、
6 组 Agent 标记的待裁决对；全部 `knowledge_match=undetermined`、`not_a_duplicate_decision=true`、
0 relation、0 写回。完整说明见 `reports/workflow-adjustment-ch02.md`。

关键机制不变：**机械覆盖 100% ≠ 语义验收**。405 条候选引文由 fail-closed 闸门逐字校验
（不匹配则整体中止、不产出工件）；工作流因**外链图片未核验、Agent 裁决未做**而在门禁处停下
（原「断句/乱序」一项已于 2026-12-03 闭合，见 `reports/r1-closure.md`）。

## 二、「不编造」是怎么保证的

1. **不手写数据**：`config/ku-types.json` 与 `01-domain/ku-types.md` 的数据行全部由
   `scripts/adapt_ku_types.py` 从源文件解析生成；源根只读，脚本内还有断言拒绝写入源目录。
   每章的门禁文案/未解决项由 Agent 语义阅读后**显式登记**在 `config/package-profiles.json`，
   引擎只做校验、结构化与 hash，不生成语义文案。
2. **不填假值**：领域相关值一律 `pending_source`。Domain slug、A–E 维度、33 Theme、
   `B.7`、`1,285 KU`、`v7.1`、源机器 Python 绝对路径等，只作为「待剥离」清单记录，
   绝不作为本系统当前值（校验项会检测泄漏）。两章的 `citation`、书名/作者/出版年/页码仍 `pending_source`——
   S2 的 12 条较完整书目是**作者引用的他人著作**，不是本书出版信息。
3. **不造实例**：`04-knowledge/units/` 下 8 个目录只有 `.gitkeep`，没有任何 `.md` 知识元。
4. **不抹平矛盾**：源契约互相冲突的地方按原样并列保留（见下）；两章缺陷编号各自独立，不合并。
5. **不覆盖已有包**：S1 5 文件哈希冻结并逐文件复验；S2 首版哈希冻结；`02-sources/` 只追加。
6. **可复验**：`verify_ku_types.py` 重新解析源契约比对 35 项；`verify_processing_package.py`
   遍历全部章做 71 项核对。当前 **35/35 + 71/71 PASS**。
   > ⚠️ 边界审查结论（`reports/ku-type-adaptation-boundary-audit.md` F-01/F-02/F-11）：
   > `verify_ku_types.py` 直接 import `adapt_ku_types.extract()`，35 项中 **25 项是同源自洽检查、
   > 5 项是独立外部校验、2 项部分依赖**；**11 个顶层键 / 36 条键路径从未被触及**。
   > 因此 35/35 PASS **不等于**解析正确、出处真实或语义验收；隔离实验已机器证明「解析器改错后复验仍 PASS」。

## 三、目录

```
my-agent/
├─ README.md                              本文件
├─ 01-domain/ku-types.md                  Step 1 人读权威（脚本生成，未改）
├─ config/ku-types.json                   Step 1 机读权威（脚本生成，未改）
├─ config/package-profiles.json           每章语义文案 / 切分规则 / 冻结哈希
├─ scripts/adapt_ku_types.py              Step 1 只读解析源契约
├─ scripts/verify_ku_types.py             Step 1 复验：35 项一致性 + 零假数据 + 源哈希
├─ scripts/analyze_real_ku.py            真实卡片统计（历史）
├─ scripts/build_processing_package.py    多章构建 compact-v4（可复跑、确定性）
├─ scripts/verify_processing_package.py   多章门禁复验（71/71 PASS）
├─ scripts/analyze_cross_chapter.py      只读跨章共指观察（非裁决）
├─ scripts/audit_adaptation_boundary.py   Step 1 边界审查（只读、确定性）
├─ scripts/audit_manual_gap.py            手册标尺自查（只读、不 import 其他脚本）
├─ reports/ku-type-adaptation-boundary-audit.md      Step 1 边界审查报告
├─ reports/adaptation-boundary-audit.json            11 条发现的机器证据
├─ reports/manual-gap-audit.md                      老师手册前四步缺漏自查（主报告）
├─ reports/manual-gap-audit.json                    34 项核查的机器证据
├─ 02-sources/2026-mineru-ch01-prehistoric/          S1（未改动）
│   ├─ original.md / source-registry.json / agent-reading-notes.json
├─ 02-sources/2026-mineru-ch02-early-civilizations/  S2（本轮新增）
│   ├─ original.md / source-registry.json / agent-reading-notes.json
├─ 03-processing/<doc-id>/                两个 compact-v4 包（各 5 类工件）
├─ reports/                               适配、复验、分析、两轮工作流调整、跨章观察
└─ 04-knowledge/units/<8 dirs>/.gitkeep  仍 0 个知识元实例
```

后续章节按 `<doc-id>` 逐个追加到 `02-sources/` 与 `03-processing/`，不覆盖已有包。
每新增一章 = 追加一条 profile + `02-sources/<doc-id>/` 三件套。
目录编号沿用模板约定（`01-domain` / `02-sources` / `03-processing` / `04-knowledge`）。
**仍未复制** COPYS 的 Skills、Hook 或页面文案，本系统不能跑完整自动工作流。

## 四、运行与复验

```bash
# Step 1 类型层
python -X utf8 -B scripts/adapt_ku_types.py
python -X utf8 -B scripts/verify_ku_types.py            # 35/35 PASS

# Step 2 / 3 摄入前端（多章）
python -X utf8 -B scripts/build_processing_package.py --all       # 或 --doc-id <doc-id>
python -X utf8 -B scripts/analyze_cross_chapter.py
python -X utf8 -B scripts/verify_processing_package.py             # 71/71 PASS

# Step 1 边界审查（只读，不重跑 adapt，输出确定性）
python -X utf8 -B scripts/audit_adaptation_boundary.py

# 老师手册标尺自查（只读、确定性，标尺与被测对象分离）
python -X utf8 -B scripts/audit_manual_gap.py
```

源根默认 `E:\知识库\COPYS\knowledge-distillation-workflow`，可用 `--source <path>` 覆盖。
`build_processing_package.py` 的时间戳按章取 profile 中的固定 `as-of`，两次运行输出逐字节一致（已验证）。
脚本仅依赖 Python 标准库（3.10+），不联网、不写 `02-sources/`、不改 `config/ku-types.json`、
不生成 `__pycache__`；E 盘知识库全程只读。

## 五、源系统内部不一致（如实保留，未替其裁决）

| 编号 | 现象 | 本步骤处理 |
|---|---|---|
| structure-node-count | `taxonomy.md` 写 Structure Nodes 5 类（含 Cluster）；`taxonomy-registry.md` 写 4 类；`audit_repo.py` `STRUCTURE_DIRS` 为 4 类；`AGENTS.md` 明确 Cluster 不是 structure node | 按 AGENTS.md + 机械审计采用 4 类，不改源文档 |
| empty-migration-map | `taxonomy-migration-map.json` 实际是 `status: not_initialized / total_entries: 0`，但两份文档都写「完整映射见该文件」 | 如实记为空，不生成任何映射条目 |
| type-specific-field-naming | 三份契约的类型专有字段不一致：`active_period` / `period_active`、`coordinates` / `location_coords`、`date` / `date_range` 等 | 三套并列 + 自动列出差异；字段与存储按 `AGENTS.md` §四 以 `knowledge-unit-field-contract.md` 为准 |
| authority-chain-tension | `AGENTS.md` §五 优先级把 `01-domain/taxonomy-registry.md` 排第 2、`references/*.md` 排第 8；但 §四 规则分发表把「KU 字段与存储」指向 `knowledge-unit-field-contract.md` | 按主题分工理解，不替源系统裁决 |

## 六、现在没有、也不该有的东西

- ❌ 任何知识元实例、claim、relation、跨章去重结论
- ❌ 任何「设计史」的 Domain / Dimension / Theme / Topic 定义或示例 KU
- ❌ 任何编造的字段值、示例 slug、伪造的 `source_file` 路径或 Chicago 条目
- ❌ 把模板网页/健康分数/历史验收状态当作已完成研究

`E:\知识库\COPYS` 是**空工作流模板**：`04-knowledge/quality/claim-registry.yml` 与
`relation-index.yml` 都是 `[]`，图谱数据为空。本系统继承了它的类型与字段契约，没有继承它的知识。

## 七、后续步骤衔接

- **Step 1**：已完成，8 类 KU 与 12 必需字段锁定；`verify_ku_types.py` 35/35 PASS。
- **Step 2**：已落地为「契约对齐的来源摄入前端」（解释见 `reports/workflow-adjustment.md §一`）。
  若你原本对 Step 2 另有定义，可整体覆盖摄入层，不影响 Step 1 类型权威。
- **Step 3**：已接入 S1 + S2 两章，摄入前端改造为多章并新增跨章观察层
  （`reports/workflow-adjustment-ch02.md`）。两包均在门禁处停下。要推进到写回仍需：
  1. 用 `5第1章史前时代.pdf` / `6第2章早期文明.pdf` 补齐两章共 10 处断句与乱序、核对图注错位
  2. 17 个外链图片的本地资产或图版核验结论，并明确彩图 2/3 是否纳入证据范围
  3. Agent 完成候选语义裁决（消歧 / 命名 / 类型 / 异文 / **跨章共指**）→ 产出 `approved` 候选
  4. 领域名称与纳入排除边界（Domain）、分析维度与稳定代码（Dimension / Theme / Topic）
  5. 由候选与更多章节证据决定是否新增/合并 KU 类型；**在此之前 8 类锁定**

## 八、✅ / ⚠️ 验收清单（Step 1）

- ✅ 8 类 KU 及目录映射，来自机械权威 `audit_repo.py`
- ✅ 12 必需 / 3 推荐 / 30 可选 / 1 条件必需字段，逐项带出处
- ✅ 5 组受控枚举，且区分「脚本机械校验」与「仅文档声明」
- ✅ 三套类型专有字段并列保留，差异自动计算，未人工抹平
- ✅ 命名、正文结构、层级 role 词表、关系词表、状态诚实标记均来自源文件
- ✅ 0 个知识元实例；8 个类型目录只有 `.gitkeep`
- ✅ 源目录 21 个文件哈希未变（只读），复验 35/35 PASS
- ⚠️ 领域相关值全部 `pending_source`，需第三步真实章节才能定
- ⚠️ 源系统 4 处内部不一致未裁决，已显式记录
- ⚠️ 未复制 Skills / Hook / 客户端适配，本系统尚不可执行完整工作流
- ⚠️ `knowledge-distillation-workflow.zip` 在源目录中缺失（不影响本步骤，本步骤直接读解压目录）

## 九、✅ / ⚠️ 验收清单（Step 2，S1 单包）

- ✅ 摄入前端按 COPYS `compact-v4` 落地，候选 envelope / coverage / 指纹字段名全部来自源契约
- ✅ S1 只读登记，快照与 E 盘原件 `cmp` 逐字节一致；E 盘全程只读、原件哈希未变
- ✅ 43 blocks 覆盖 145 行逐行无缺口；`unread=0`；两次构建输出确定性
- ✅ 73 条候选引文经 fail-closed 逐字校验；全部 `undetermined / candidate / pending`
- ✅ 0 `approved`、0 apply、0 KU 实例、0 relation、0 类型变更；`status=blocked`、`semantic_acceptance=null`
- ✅ 7 项来源质检缺陷、3 处适配点、1 处源契约张力并列记录，未替源系统裁决
- ✅ Step 1 权威未动，`verify_ku_types.py` 复跑仍 35/35 PASS
- ⚠️ 3 处断句 + 1 处乱序未补齐；6 个外链图片未核验；Agent 语义裁决未做
- ⚠️ `Domain / Dimension / Theme / Topic`、书名/作者/出版年/页码/`citation` 仍 `pending_source`
- ⚠️ 语义单元是初稿（`acceptance=pending`），73 候选只是「观察到的提及」，召回非穷尽
- ℹ️ 原 32/32 单包复验已升级为多章 71/71（`verify_processing_package.py`），原有检查一项未减

## 十、✅ / ⚠️ 验收清单（Step 3，两章）

- ✅ S2 快照与 E 盘原件逐字节一致；**S1 包 5 文件逐字节未变**；两章原件哈希未变
- ✅ 引擎多章化：每章文案外置 profile，`--all` / `--doc-id` 均可跑；两次构建确定性一致
- ✅ 87/368 与 43/145 blocks 逐行无缺口；405 候选全部 undetermined / candidate / pending
- ✅ 332 条 S2 引文与全部跨章引文 fail-closed 逐字校验（0 不匹配）
- ✅ 门禁复验 **71/71 PASS**（31 + 31 + 9）；Step 1 35/35 PASS
- ✅ 跨章层只登记线索：1 回指 / 4 逐字共享 / 2 跨章子串 / 6 待裁决对，全部非去重裁决、0 relation、0 写回
- ✅ 8 类 KU 与 `config/ku-types.json` 未动；`04-knowledge/units/**` 仍 0 实例
- ✅ 两包 `blocked`、`semantic_acceptance=null`；0 approved / 0 apply / 0 claim / 0 类型变更
- ⚠️ 10 处断句/乱序未补齐；17 个外链图片未核验；两份 PDF 正文尚未核对
- ⚠️ Agent 语义裁决（含跨章共指）未做；层级值与书目信息仍 `pending_source`
- ⚠️ 4 个悬置决策点两章后仍未拍板；候选召回非穷尽（S2 覆盖 109/368 行）
- ⚠️ Skills / Hook 未复制，仍不能跑完整自动工作流

## 十一、✅ / ⚠️ 验收清单（Step 1 边界审查）

- ✅ 只读完成六维边界审查（输入 / 解析 / 语义 / 权威 / 验证 / 不变量 / 出处），
  **11 条发现（10 确凿 / 2 critical / 1 边界声明）** 逐条带机器证据
- ✅ `scripts/audit_adaptation_boundary.py` 可复跑，两次运行输出 SHA-256 一致；
  `reports/adaptation-boundary-audit.json` 存全部证据
- ✅ 隔离实验机器证明自证循环：解析器改错后「配置 ↔ 同源解析器」仍 PASS，而源文档正确值为 6
- ✅ **未重跑 `adapt_ku_types.py`**（因 `datetime.now()` 会改写权威配置）；
  `config/ku-types.json`、`01-domain/ku-types.md` 零改动，`04-knowledge/units/**` 仍 0 实例
- ✅ 35/35 PASS 基线未变；71/71 门禁与 S1/S2 冻结哈希未被触碰；E 盘全程只读
- ✅ 审查脚本自身 3 处口径失真已修正并公开记录，未把夸大数字留在结论
- ⚠️ **3 处失真已进入已验收配置且未被任何复验覆盖**：institution 定义截断、
  `deprecated_type_mapping_registry[0]` 是表头伪数据、`deprecated_type_mapping_taxonomy` 静默丢空
- ⚠️ 35/35 的语义已重新表述（25 自证 + 5 独立 + 2 部分依赖）；11 顶层键 / 36 路径未覆盖
- ⚠️ 4 条「自动检出的不一致」实为 3 条条件触发 + 1 条硬编码；其中「AGENTS.md 第 74 条」是事实错误
  （实际为第 18 条，位于 L74）
- ⚠️ 修复（P0–P3）需单独授权，会改动已验收权威配置；本轮按指令范围**只记录不修复**

## 十二、✅ / ⚠️ 验收清单（老师手册标尺自查）

> 主报告 `reports/manual-gap-audit.md`；机器证据 `reports/manual-gap-audit.json`；
> 复跑 `python -X utf8 -B scripts/audit_manual_gap.py`（只读、确定性）。

- ✅ 手册 1032 行全文读完；15 类 / 14 元数据 / 五节 / 9 列 / 5 级 / 6 组 / 4 问 /
  7 角色 / 10 步判定全部由脚本从正文正则提取，无手抄名单
- ✅ 手册内部四套步骤编号机器点数；「前四步」歧义按主轨（搭建七步前四步 21 项）+
  辅轨（实操清单第 1–4 步 6 项）+ 横向（7 项）双轨覆盖，未硬猜
- ✅ **34 项核查：missing 20 / conflict 6 / partial 7 / aligned 1**，逐条带手册行号与文件路径证据
- ✅ 手册具名 20 规则文件 + 14 脚本在 E 盘全缺（机器 `rglob` 核查，`found = {}`）；未编造 `01-rules/` 内容
- ✅ 自查脚本不 import 本项目其他脚本（规避 F-01 自证循环）；排除自身输出对计数的自指影响；
  从干净状态两次运行逐字节一致
- ✅ 4 个悬置决策逐条给出手册明文裁决与行号；根因三层（事实源 / 顺序 / 分工）与 F-07/F-09 独立印证
- ✅ 公允区分「真缺漏」与「按门槛未到 / 本轮做对的部分」；0 KU、`blocked` 未误判为错误
- ✅ 全程只读 E 盘；未重跑 `adapt_ku_types.py`；`config/ku-types.json`、`01-domain/ku-types.md` 零改动；
  `04-knowledge/units/**` 仍 0 实例；35/35 与 71/71 基线未触碰
- ⚠️ **手册配套 `01-rules/` 规则正文整体缺失**，本标尺只是总览层级；44 谓词名单、
  各类字段组细目、准入四问完整判据均无法逐字核验
- ⚠️ **两套 my-agent 都不是手册实现**：8 类 ≠ 15 类；E 盘 `my-agent` 明确禁止引入
  `family`/`archive`，与手册 §4.1 直接冲突
- ⚠️ **结构性冲突**（非补文件可解）：`confidence`/`evidence_status` 派生字段被列为必填、
  5 个审计字段超出 14 项硬规则、`03-processing`↔`04-knowledge` 与手册编号相反
- ⚠️ 前四步的 Step 1/2/3 编号与手册任何一套都不对应；工作流与门禁复验提前到契约完成之前
- ⚠️ 修复需单独授权；受 F-08 制约，重建时须同时确认 35/35、71/71 与 S1/S2 冻结哈希如何处置
