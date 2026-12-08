# 工作流调整报告 · Step 2 摄入前端落地

> **文档性质**：本轮工作说明，**不是权威契约**。权威仍是 `config/ku-types.json`（Step 1 类型层）、
> `02-sources/<doc-id>/source-registry.json`（来源登记）与 E 盘 COPYS 源契约。
> 生成日期：2026-12-01 ｜ 触发输入：`E:\知识库\MinerU_markdown_5第1章史前时代_2127739786100846592.md`

---

## 〇、一句话结论

本轮把 my-agent 从「**只有 Step 1 类型层**」调整为「**类型层 + 契约对齐的来源摄入前端**」，
并用《世界设计史》第 1 章作为第一个真实来源 S1 跑通了 ingest 五步链路的前两步半；
因为该 MinerU 稿存在 3 处跨页断句、1 处小节乱序、6 个外链图片未核验，且 Agent 语义裁决尚未进行，
工作流在**门禁处如实停下（`status = blocked`）**：73 个候选全部 `undetermined / candidate / pending`，
**0 个知识元实例、0 次写回、0 项类型变更**。

边界声明：本轮**没有**生成任何示例 KU、没有裁决任何事实、没有替你拍板任何悬置决策。

---

## 一、「调整工作流」调整了什么

| | 调整前（Step 1 结束） | 调整后（本轮） |
|---|---|---|
| 来源层 | 无 | `02-sources/2026-mineru-ch01-prehistoric/`（只读快照 + 登记 + 阅读观察） |
| 摄入层 | 无 | `03-processing/<doc-id>/` compact-v4 五类工件 |
| 自动化 | 2 个脚本（适配/复验类型） | +2 个脚本（构建处理包 / 门禁复验） |
| 第一个真实来源 | 0 | 1（S1，第 1 章，只读登记） |
| 门禁 | 无 | 32 项复验，全部 PASS；工作流状态 `blocked` |
| 知识元实例 | 0 | **仍 0** |
| 8 类 KU 集合 | 锁定 | **未变**（`config/ku-types.json` 未被触碰） |

目录变化（`+` 为本轮新增）：

```text
my-agent/
├─ 01-domain/ku-types.md              Step 1 人读权威（未改）
├─ config/ku-types.json               Step 1 机读权威（未改）
├─ scripts/adapt_ku_types.py          Step 1（未改）
├─ scripts/verify_ku_types.py         Step 1，35/35 PASS（未改）
├─ scripts/analyze_real_ku.py         上轮真实卡片统计（未改）
+ ├─ 02-sources/2026-mineru-ch01-prehistoric/
+ │   ├─ original.md                 只读快照，与 E 盘原件逐字节一致
+ │   ├─ source-registry.json        登记：哈希 / 结构指纹 / 7 项质检缺陷 / pending 字段
+ │   └─ agent-reading-notes.json    Agent 完整语义阅读的观察（73 提及 + 15 语义单元）
+ ├─ 03-processing/2026-mineru-ch01-prehistoric/
+ │   ├─ source-map.jsonl            43 blocks，逐行覆盖 1–145，无缺口
+ │   ├─ semantic-units.jsonl        15 条语义单元初稿（12 条带 loss_note）
+ │   ├─ candidate-ledger.jsonl      73 条候选，全部 undetermined
+ │   ├─ manifest.json               compact-v4，status=blocked，6 条 block_reason
+ │   └─ summary.md                  覆盖 / 门禁 / 决策 / 未解决项
+ ├─ scripts/build_processing_package.py    可复跑、输出确定性
+ ├─ scripts/verify_processing_package.py   独立门禁复验，32/32 PASS
+ └─ reports/workflow-verification.json     复验报告
```

**本轮对 Step 2 的落地解释**：把 Step 2 定义为「契约对齐的来源摄入前端」。
这是由真实章节驱动的方案；若你原本对 Step 2 另有定义，可整体覆盖本轮摄入层，不影响 Step 1 类型权威。

---

## 二、锚定的权威契约（字段名不是自造的）

| 契约 | 取用的确切规则 |
|---|---|
| `ingest/SKILL.md` v4.3 | 五步 Register→Read-and-map→Semantic Units→Candidates→Typed Write-back；`02-sources/` 只追加；compact-v4 五类工件；`fingerprint_mode=text_crlf_to_lf_v1`；`undetermined` 不得写回；禁止正则/切块/摘要替代语义阅读 |
| `distillation-system-contract.md` v2.1 | 对象链 Source Signal→Block→Semantic Unit→Candidate→Screening→Typed Write-back；`approved ≠ applied`；禁止把 structure node / claim 建成 KU；机械与语义完成必须分别记录 |
| `work-package-contract.md` v1.0 | 最小 Candidate Envelope 10 字段、`decision` 4 字段、状态机 `candidate → … → blocked`；**禁止固定生成空工件** |
| `state-honesty.md` v1.1 | 8 个不确定标记；输出必须标为运行状态；禁止把脚本检查通过解释为知识成立 |
| `knowledge-unit-field-contract.md` v2.0 | `source_file` 不得伪路径、用 `source_file_status: needs_precise_source_file`；`type` 不是唯一性依据；初始 `medium / tentative / source_backed` |
| `citation.md` | Chicago 17th；**引用格式不定义置信度晋升** |
| `validate_processing_package.py` / `_source_fingerprint.py` | 门禁形状：`coverage` 8 项、`REQUIRED_FILES` 5 个、`KNOWLEDGE_MATCH_STATUSES` 5 态、`output_hashes`、`aggregate_input_fingerprint` 算法 |

### 3 处 my-agent 适配点（并列记录，不抹平）

1. **`source_file` 路径**：契约示例是 `02-sources/<doc>/05_Taxonomy_ZH.md`；本系统指向
   `02-sources/2026-mineru-ch01-prehistoric/original.md`（同样是仓库相对、真实存在的路径）。
2. **`manifest.status`**：契约只在校验器里比较 `completed`，未给完整枚举。本轮取
   candidate 状态机里已有的 `blocked`，并新增自定义字段 `block_reason`（6 条），避免误标完成。
3. **`doc-id`**：契约格式 `YYYY-author-keyword` 要求作者，但本书作者 `pending_source`。
   本轮用 `2026-mineru-ch01-prehistoric`，年份取自 MinerU 输出日期（图片 CDN 路径含 2026-12-01），
   **不是出版年**；`author / book_title / publication_year / isbn / page_numbers / citation` 全部保留 `pending_source`，
   不伪造 Chicago 条目。

### 1 处源契约内部张力（如实保留，未裁决）

`work-package-contract.md §六` 写「禁止固定生成空工件」，而 `validate_processing_package.py` 的
`REQUIRED_FILES` 强制 5 个文件（含 `semantic-units.jsonl`）都必须存在。本轮用 **15 条有真实内容的**
语义单元初稿填充，不是空占位；但「文件清单强制」与「不制造空工件」之间的张力本身存在，不替源系统调和。

---

## 三、真实输入 S1 的事实基线

| 项目 | 值 | 依据 |
|---|---|---|
| 原件 | `E:\知识库\MinerU_markdown_5第1章史前时代_2127739786100846592.md` | 用户提供 |
| SHA-256 | `8256b655bfaeacc66f72b4c054f89b8c3e2efdd7dc990745335432585ab54eb9` | 原件与快照一致，`cmp` 逐字节 |
| 体量 | 25,077 字节 / 145 行（`splitlines`；`wc -l`=144 因末行无换行） | 脚本统计 |
| 编码 | UTF-8 无 BOM、LF、无尾换行，`raw == canonical` | 脚本统计 |
| 结构 | 0 个 h1 / 7 个 h2 / 6 外链图片 / 5 图注 / 5 版权行 / 4 书目条目 | 脚本统计 |
| 标题 | 6 个小节带「·」前缀；章标题「第1章 史前时代」是纯文本行 | 逐行阅读 |

### 7 项来源质检缺陷（全部带行号证据，见 `source-registry.json`）

| ID | 类型 | 位置 | 要点 |
|---|---|---|---|
| QF-01 | 跨页断句 | L12→L14 | L12 以「就像我」结束，L14 另起「术语"史前"」，中间缺失 |
| QF-02 | 无主语残句 | L26 | 「统相区分，从而使听众…」与 L24 不连续 |
| QF-03 | 跨页断句 | L120 | 「它们是根」后即断，下一非空行是 L122 标题 |
| QF-04 | 小节/正文乱序 | L120–L126 | L126 把疑似 L120 后半句与文献综述开头拼接；「· 参考文献」与「文献综述」同级并列 |
| QF-05 | 外链图片未核验 | L1/52/60/67/85/102 | 6 个图片均为 `cdn-mineru.openxlab.org.cn` 外链，本地无本体 |
| QF-06 | 图注/版权混排 | L49/56/57/64/71/72/89/93/106/107 | L49 为无对应图注的孤立版权行 |
| QF-07 | OCR 异文 | L130 vs L143 | `Historyof the World` 缺空格 vs `History of the World` |

**补齐路径（本轮新发现，可核验）**：`E:/知识库/世界设计史/世界设计史I_章节切分/5第1章史前时代.pdf`。
文件名前缀 `5` 与 MinerU 文件名前缀 `5` 对应，说明它是 I 卷章节切分序号 5 的第 1 章。
**PDF 正文尚未核对**，仅登记为下一步可用原件，不改写 `02-sources/` 快照。

---

## 四、工作流跑到了哪里

```text
[1 Register]            ✅ 完成：只读快照 + 登记 + 7 项质检缺陷
[2 Read and map]        ✅ 完成：43 blocks 覆盖 1–145 行，unread=0，逐行无缺口
[3 Build semantic units]◐ 初稿：15 条（12 条带 loss_note），acceptance=pending
[4 Build & decide]      ◐ 召回完成、裁决未做：73 候选全部 undetermined / pending
[5 Typed write-back]    ⛔ 门禁阻断：0 approved → 0 apply → 0 KU
```

### 门禁未闭合的 6 条理由（`manifest.block_reason`）

1. **R1** QF-01/02/03/04：3 处断句 + 1 处乱序，需回 PDF 原件补齐（`needs_precise_source_file`）。
2. **R2** QF-05：6 个图片本体未离线核验，图注与版权不得升级为视觉证据。
3. **R3** 全部候选 `knowledge_match=undetermined`；名称、翻译、类型、合并、重复、矛盾语义由 Agent 裁决，本轮未裁决 → `undetermined` 不得写回。
4. **R4** `semantic_acceptance` 未产生（缺 Agent 复读状态、来源版本、遗漏数、验收边界）→ `status` 不得为 `completed`。
5. **R5** `Domain / Dimension / Theme / Topic` 仍 `pending_source`，层级字段不可填。
6. **R6** 本包只完成 Register + Map + 机械候选召回；语义单元初稿与候选均待语义验收。

### 本轮最重要的机制演示

**机械覆盖 100% ≠ 语义验收。** `coverage` 是 43/43 blocks、145/145 行、`unread_blocks=0`、
`blocks_without_candidate_review=0`、指纹与输出哈希全部自洽、32/32 复验 PASS——
按 `state-honesty.md §二/§四`，这些**全是运行健康信号，不是知识成立**。
因此 `status` 仍为 `blocked`、`semantic_acceptance: null`、0 写回。
这从机制上（而非仅纪律上）解释了「为什么现在不能造 KU」。

---

## 五、类型覆盖差距观察（统计，不做类型指派）

73 条候选均为**原文提及的召回**，`mention_kind` 只是文本形式观察，与 8 类 KU 无关：

| mention_kind | 数量 |
|---|---|
| `proper_noun` | 34 |
| `quoted_term` | 23 |
| `dated_statement` | 6 |
| `bibliographic_entry` | 6 |
| `procedure_term` | 2 |
| `figure_reference` | 1 |
| `heading_text` | 1 |

分布：章首 1 / 简介 14 / 语言的发端 4 / 石器时代的迁徙 4 / **最早的工具 33** /
洞穴和岩石绘画 6 / 文献综述 11；覆盖 38 个不同的原文行。

观察形态对现有契约提出的问题（**只记录，不裁决**）：

- **器物形态密集**：奥杜韦砍斫器、阿舍利手斧、绿岩斧、绳文陶罐、候姆皋弓、Mode 1–5、
  图 1.01–1.05 → 与 Step 1 的 `work` 类（`title_original / creator / year / medium / image_assets / visual_features`）
  形态吻合，但 `image_assets` 因 QF-05 无法填实；`year` 多为范围/推测（"公元前 500,000 至 300,000 年间"）。
- **书目形态**：L133–145 的 4 条西文书目 + L16/L130 的多部书名 → 这些是**本书作者引用的他人著作**，
  **不是本书出版信息**；不得据此伪造 `citation` 或误建本书的 `publication` KU。
- **工序形态**：勒瓦卢瓦技术、石锤击打取薄鳞片石、树脂/筋/皮条捆绑复合工具、弓的削制塑形
  → 与 `procedure` 类（`steps / inputs / outputs / constraints`）形态吻合。
- **推测/争议密度高**：「一些学者认为」「阿舍利工具的用途只是一种推测」「科恩和米森则认为」
  「仍 有争议」→ 正是 `consensus: disputed/tentative`、`confidence: medium`、
  `evidence_status: source_backed`、`state-honesty` 的 `unresolved / tentative / deferred` 场景。
  这些**必须由 Agent 语义裁决后**才能填，本轮一律不预填。
- **弱共现不可升格**：「斯特林格—走出非洲理论」「利基—奥杜韦峡谷」「托姆森—三时代系统」
  等共现，按 `distillation-system-contract.md §五` 禁止直接升格为正式 relation → 本轮 **0 条 relation**。

结论：**形态上 8 类暂未出现容纳不了的对象**，但「是否需要新增/合并类型」必须等候选消歧与多章证据，
本轮不裁决。

---

## 六、上一轮悬置决策点的证据更新（本轮仍不拍板）

| 悬置决策 | 本轮真实证据 | 本轮结论 |
|---|---|---|
| 是否引入 `family` / `archive`（PNP-KU 独有） | 第 1 章未出现家族、档案/抄本/刊录类对象形态；`archive` 是艺术赞助史的档案材料形态 | 无证据支持引入，**不裁决** |
| 是否采用 18/18 双语描述 + 原文逐字引文 | 本章是中文译本，英文仅以括号专名出现（Homo habilis / Oldowan …）；MinerU 稿无英文原文段落 | 需 PDF 原件或原版文本支撑，**不裁决** |
| 是否关系外置 `relations.csv` | 有大量弱共现，但契约禁止弱共现升格；本轮 0 条 relation | 待语义裁决，**不裁决** |
| 验证字段（confidence/consensus/last_verified…）是否必填 | 本章推测/争议密集，正是这些字段的用武之地；但 Step 1 的 12 必需字段已含 `confidence / consensus / source_count / last_verified / review_due / version` | 契约已要求，**不改配置**；填值待裁决 |

共同原因：候选全部 `undetermined`、门禁 `blocked`、`semantic_acceptance` 未产生、且只有
I 卷 24 个切分文件中的 **1 章**。按「发现优先于预设、类型晋升有证据」，样本与裁决状态都不足以拍板。

---

## 七、与 Step 1 / Step 3 的衔接

- **Step 1 类型权威未动**：`config/ku-types.json`、`01-domain/ku-types.md`、两个脚本均未改；
  `verify_ku_types.py` 复跑仍 **35/35 PASS**，21 份 COPYS 源契约哈希未变。
- **Step 3 已具备入口**：`02-sources/` + `03-processing/` 按 `<doc-id>` 组织，支持后续章节**逐个追加**
  （每章一个 compact-v4 包），不覆盖已有包。
- **要真正推进到写回，需你提供/确认**：
  1. 用 `5第1章史前时代.pdf` 补齐 QF-01/02/03/04 的断句与乱序（或授权我读取该 PDF 核对）。
  2. 6 个图片的本地资产或原件截图（QF-05），或明确「图版不纳入本轮证据范围」。
  3. 由你或我完成候选语义裁决（消歧、命名、类型、异文 QF-07、重复/冲突），产出 `approved` 候选。
  4. `Domain / Dimension / Theme / Topic` 的真实定义（Step 1 README §七 的输入清单）。
  5. 之后才可能决定类型集合是否变更；在此之前 **8 类锁定**。

---

## 八、交付物

| 文件 | 作用 |
|---|---|
| `reports/workflow-adjustment.md` | 本文件（工作说明，非权威契约） |
| `02-sources/2026-mineru-ch01-prehistoric/source-registry.json` | S1 登记与 7 项质检缺陷 |
| `02-sources/2026-mineru-ch01-prehistoric/original.md` | 只读快照 |
| `02-sources/2026-mineru-ch01-prehistoric/agent-reading-notes.json` | 73 提及 + 15 语义单元观察 |
| `03-processing/2026-mineru-ch01-prehistoric/*` | compact-v4 五类工件 |
| `scripts/build_processing_package.py` | 可复跑构建（含逐字引文 fail-closed 闸门） |
| `scripts/verify_processing_package.py` | 独立门禁复验 |
| `reports/workflow-verification.json` | 32/32 复验报告 |

复跑命令（在 `my-agent/` 下）：

```bash
python -X utf8 -B scripts/build_processing_package.py
python -X utf8 -B scripts/verify_processing_package.py
python -X utf8 -B scripts/verify_ku_types.py
```

两次构建输出逐字节一致（已验证 `DETERMINISTIC`）：时间戳取本轮固定 `as-of`，因此 hash 稳定、可复验。

---

## 九、✅ / ⚠️ 验收清单

- ✅ 契约字段名全部来自 E 盘 COPYS 源契约，无自造 schema；7 份契约逐项列出
- ✅ S1 只读登记，快照与 E 盘原件 `cmp` 逐字节一致；E 盘全程只读、原件哈希未变
- ✅ 43 blocks 覆盖 145 行，逐行无缺口，`unread=0`、`blocks_without_candidate_review=0`
- ✅ 73 条候选引文经 **fail-closed 逐字校验**（不匹配则整体中止、不产出任何工件）
- ✅ 全部候选 `undetermined / candidate / pending`；0 裁决、0 `approved`、0 写回、0 KU 实例、0 relation
- ✅ `status=blocked`、`semantic_acceptance=null`、6 条 `block_reason`；机械覆盖闭合未冒充语义验收
- ✅ 8 类 KU 集合与 12 必需字段未改；`verify_ku_types.py` 复跑 35/35 PASS
- ✅ 门禁复验 **32/32 PASS**；构建可复跑且输出确定性
- ✅ 7 项来源质检缺陷、3 处适配点、1 处源契约张力全部并列记录，未替源系统裁决
- ⚠️ 上轮 4 个悬置决策点本轮**未拍板**（证据与裁决状态不足，见 §六）
- ⚠️ 73 候选只是「观察到的提及」，**不是知识元、不是事实核验结果**；召回非穷尽（38 行）
- ⚠️ 语义单元是 Agent 阅读**初稿**，`acceptance=pending`，未产生 `semantic_acceptance`
- ⚠️ 书名/作者/出版年/页码/ISBN/`citation` 仍 `pending_source`，未伪造 Chicago 条目
- ⚠️ PDF 原件（`5第1章史前时代.pdf`）**正文尚未核对**，断句与乱序未补齐
- ⚠️ 本系统仍只有「类型层 + 摄入前端」，**未复制 Skills / Hook**，不能跑完整自动工作流
- ⚠️ 若你对 Step 2 另有定义，本轮摄入层可整体覆盖，不影响 Step 1 类型权威
