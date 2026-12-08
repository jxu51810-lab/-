# my-agent 知识蒸馏系统 · 第三方审查报告

- 审查对象：`E:\本地知识库\my-agent\`（非本次会话产出，另一模型建设）
- 审查日期：2026-12-03
- 审查方式：全量只读 + 隔离实验（在 `/tmp` 副本上破坏数据验证检查器）
- 审查人：Agent（独立于被审系统）
- **本报告未修改被审目录任何文件**

---

## 一、结论

这套系统**比自述更实、也比自述更脆**。

实的地方：103 张卡、475 条证据，我全量验证引文逐字回溯，**0 条失败**；它拒绝了一条看似成立的边（"法老"不能当作"图坦卡蒙"）；候选谓词池写了 3 条转正阻断条件，判断清醒。

脆的地方：**5 个 node 检查里有 3 个是空转的**。我把 `knowledge/units/` 清空（0 张卡）后，`coverage-check` 仍然打印 `OK (all approved candidates have a card)`，`pilot-check` 自己算出 `cards=0` 也仍然 `OK`。

还有一件事它没有披露：**字段契约与谓词契互相矛盾**。INFO-KU 的 schema 允许 `work.creator` / `publication.author`，而 KDS 手册 §5.1 明文要求"创作者一律进关系层，不进内容"。它两边都用了，结果 16 条谓词里 `creation` 0 条边，创作者信息全躺在内容字段里。

---

## 二、做得好的部分（如实记录）

| 项 | 证据 |
|---|---|
| 引文逐字可回溯 | 475/475 通过（我用独立脚本重算，非引用它自己的结论） |
| 拒绝过宽判断 | `rel-tutankhamen-throne` 判 `unsupported`：L148 只说法老与王后，未具名图坦卡蒙 |
| 候选谓词池有阻断逻辑 | `predicates.candidates.yml` 列 3 条 blocker，含"无法判断候选 ID 是否为已有谓词别名" |
| 双向写法清晰 | 正向卡写「`discovered` → 目标」，反向卡写「对方 —`named_after`→ 本卡」，并带 `confidence` / `qualifier` |
| 未校对来源有标注 | 48 张第 3 章卡标 `transcription_status: provided_transcription_unreviewed` |
| 结构层有说明力 | 每个 topic 有 `research_question`，members 带 `role` + `note` |

其中"双向写法"这一条**优于本项目 KDS**：它用同一谓词名 + 方向分组（「正式关系」/「作为关系对象」），比 KDS 的「晚于/早于」中文反向标签更不易写错。

---

## 三、硬缺陷（可复现）

### 3.1 五个检查中三个在卡片缺失时仍然全绿

隔离实验：清空 `knowledge/units/`（实际 `.md` 数 = 0）后运行。

| 检查 | 结果 | 判定 |
|---|---|---|
| `check_coverage.mjs` | `OK (all approved candidates have a card)` | ❌ 假阳性 |
| `check_pilot.mjs` | `cards=0 evidence_rows=475` + `OK` | ❌ 假阳性 |
| `check_status.mjs` | `cards=0 claims=475` + `OK` | ❌ 假阳性 |
| `check_relations.mjs` | `missing card knowledge/units/...` | ✅ 真检查 |
| `check_structure.mjs` | `missing KU units/works/...` | ✅ 真检查 |
| `tests/*.py`（4 项） | OK | ⚠️ 不依赖卡片，无法发现 |

**根因**：`check_coverage.mjs` 的 `covered` 数组完全来自清单文件——硬编码的 pilot 数组 + `batch/manifest.json` + `ch3-manifest.json`，**从不调用 `existsSync` 检查卡片文件**。它验证的是"清单之间是否自洽"，不是"卡片是否存在"。

**危害**：这是最容易被当成验收依据的两个绿灯。任何人看到 `coverage-check: OK` 都会认为 103 张卡都在，而实际它们可以一张都不在。

**修法**：`covered` 必须从 `knowledge/units/**/*.md` 实扫得出，再与清单比对；`check_pilot` / `check_status` 应在 `cards<1` 或 `cards<清单数` 时直接 fail。

### 3.2 检查脚本不可脱离父目录

副本放到 `/tmp/ma-test` 后，`check_pilot` 直接崩溃：它按 `../MinerU_markdown_5第1章*.md` 找源文件。必须先手工把两个源 md 复制到 `/tmp/` 才能跑。

**危害**：项目无法整体迁移或归档；换机器、换路径即失效。源文件应在 `sources/` 内自持（第 3 章已这样做，第 1–2 章没有）。

### 3.3 第 1–2 章来源未登记 registry

`sources/registry.yml` **只登记了 `world-design-history-ch3` 一条**。但 ch1/ch2 的 55 张卡都引用 `world-design-history-ch1` / `-ch2` 作为 `source_id` —— 这两个 doc_id 在 registry 里不存在。

它们的 `evidence_ref.source_file` 分别指向 `MinerU_markdown_5第1章*.md`、`MinerU_markdown_6第2章*.md`（知识库根目录），而第 3 章指向 `my-agent/sources/...`。**同一系统三种来源路径约定**。

---

## 四、结构性冲突：两套契约互斥，未登记

这是本次审查最值得注意的一条。

| 契约 | 内容 |
|---|---|
| INFO-KU schema（`knowledge-unit-schema.json`） | `work` 有 `creator` / `commissioner` / `collection` 字段；`publication` 有 `author` 字段 |
| KDS 手册 §5.1 L303 | 「亲缘、师承、**创作者**、委托人、成员、**收藏**——一律进关系层，不进内容」 |

两者直接矛盾。该系统选择**两边都用**：

- 内容层：9 张卡填了关系型字段（7 张 publication 的 `author`、2 张 work 的 `creator`）
- 关系层：16 条谓词里，`creation` / `commission` / `collection` **各 0 条边**

正式 5 条边只用了 4 个谓词：`preceded_by`×2、`discovered`、`named_after`、`technique_of`。**16 条里 12 条从未使用**。

后果不是"少建了几条边"，而是：**"创作者"这个手册明确要求进关系层的信息，被永久锁在内容字段里，永远不会出现在图谱上**。

按手册纪律，这一条应当**并列登记为契约冲突**（谁优先、为何、影响面），而 `AGENTS.md` 与 README 均未提及。

---

## 五、关系层欠采（量化）

| 指标 | 数值 |
|---|---|
| 卡片 | 103 |
| 正式边 | 5 |
| 有边的卡 | 8 |
| **孤立卡** | **95（92.2%）** |
| 边/卡密度 | 0.049 |
| 谓词使用率 | 4/16 |

用"卡名出现在他卡证据引文里"做弱信号扫描（可复现，非语义判断）：**82 组卡对存在名称互现，只建了 3 组边，79 组未处理**。其中若干是手册 B 层谓词的完美用例：

- `hero-of-alexandria` ↔ `belopoica` / `dioptra` / `mechanics` / `pneumatics`：原文「他的论著包括《气体力学》《折光仪》《弹弩》」，`creation`（创作者）例，domain/range 完全匹配，未建。
- `constantine` ↔ `constantinople`：命名关系，未建。
- `celts` ↔ `gauls`：原文互训，未建。

**判断**：5 条边不是"关系层做完了"，是"关系层刚开头"。6 个 Topic 覆盖 103 卡的层级归属成立，但**层级归属不是知识元之间的关系**——图谱上仍是 95 个孤岛。

---

## 六、证据层弱点（具体条目）

引文可回溯 ≠ 引文支撑字段。回溯只证明"这段字在原文里"，不证明"这段字能支撑这个字段"。

### 6.1 引文不支撑字段

| 证据 | 字段 | 引文 | 问题 |
|---|---|---|---|
| `evd-roman-empire-003` | `polity_type` | 「罗马帝国」 | 名字不是政体类型 |
| `evd-sarah-allan-002` | `occupation` | 「艾兰教授认为」 | 残句，只有"教授"二字间接支撑 |
| `evd-sarah-allan-005` | `research_boundary` | 「莎拉·艾伦（Sarah Allan）」 | 引文即人名，零信息 |
| `evd-belopoica-003` | `publication_type` | 「他的论著包括」 | 截断在冒号前的残句 |
| `evd-belopoica-004` | `contents` | 「《弹弩》（Belopoica）」 | 书名当内容 |
| `evd-belopoica-002` | `author` | 「他的论著包括《气体力学》…」 | 靠"他"指代前文的阿基米德，属推断，却标 `source_claim` 未降级 |

`evd-belopoica-003` 这条被 4 张卡（Pneumatics / Dioptra / Belopoica / Mechanics）共用，同一残句支撑 4 个 `publication_type`。

### 6.2 引文碎片化

475 条中 **41 条不足 8 字符**（8.6%），最短 1 字符（`evd-plow-001` = 「犁」）。这类引文能通过任何回溯检查，但证据力接近于零。

### 6.3 重复引文 80 条（16.8%）

67 张卡存在同一引文登记为多条证据的情况，共 80 条冗余。最重者 `ubaid-bowl` 6 条证据里 3 条重复。

这**不一定是错**——不同字段（如 `term_original` 与 `term_zh`）确可共用同一引文。但它使"475 条证据"这个数字虚高，且检查器不区分"一引多字段"与"重复记账"。

### 6.4 状态过宽

48 张第 3 章卡同时标 `evidence_status: source_backed` 与 `transcription_status: provided_transcription_unreviewed` —— **未校对的机器转写被计入"有来源支持"**。

更不一致的是 ch1/ch2 的 55 张卡：`transcription_status` 为空。而 ch1/ch2 的 MinerU 转写同样未经校对——本项目此前已实证其存在跨栏丢字与数字错误（2350→235、2.11→2.H、绿→緑）。**ch3 标了，ch1/ch2 没标**，风险被单方面暴露。

`transcription_status` 本身**不在 schema 的必填或可选字段列表中**，是自造元数据。

---

## 七、建议（按性价比）

1. **先修 3 个空转检查**（`coverage`/`pilot`/`status`）：改成实扫 `knowledge/units/`，并在卡片数不足时 fail。这是所有后续结论的地基——现在的地基是虚的。
2. **登记契约冲突**：在 `AGENTS.md` 明确"内容字段的 `author`/`creator` 与关系层 `creation` 谁为准"；若沿用 schema，须声明"本系统创作者信息不进图谱"并接受后果。
3. **用 B 层谓词补关系**：`creation` 已有 9 个实例躺在内容字段里，转成边即可一次消掉最多孤岛；`named_after` 已有 1 条，可扩到阿希拉姆/君士坦丁堡。
4. **补 registry**：为 ch1/ch2 建立 `sources/` 快照与登记，统一三种路径约定。
5. **给短引文设下限**：`original_quote` < 8 字符且字段非名称类时，强制人工复核或降 `claim_scope`。
6. **修 6.1 的 6 条证据**：降级或换引文，尤其 `polity_type` ← 名字、`research_boundary` ← 人名两条。

---

## 八、审查方法与可复现性

- 引文回溯：独立 Python 脚本，归一化空白后在全源文本内 `in` 匹配，475 行全查。
- 隔离实验：`tar` 复制到 `/tmp/ma-test`（排除 `.tools` 后补回），破坏数据后跑检查器，结论取破坏前后对比。
- 证据弱点：`len(quote) <= 7` 且字段名不匹配 `name|term|original|title|label|zh|en` 的启发式筛选，再逐条人工判读。
- 关系欠采：卡名（去括号）与他卡证据引文做子串匹配，阈值 ≥2 字符，结果仅作**线索**，不代替语义判断。
- 全程未写入被审目录；临时副本已删除，原目录 103 卡完好。
