# 工作流调整报告 · 第 2 章接入与多章能力

> **文档性质**：本轮工作说明，**不是权威契约**。权威仍是 `config/ku-types.json`（Step 1 类型层）、
> `02-sources/<doc-id>/source-registry.json`（来源登记）与 E 盘 COPYS 源契约。
> 生成日期：2026-12-01 ｜ 触发输入：`E:\知识库\MinerU_markdown_6第2章早期文明_2127740409940889600.md`
> 上一轮报告：`reports/workflow-adjustment.md`（S1 单章落地）。本文件是**增量**，不替代上一轮。

---

## 〇、一句话结论

本轮把 my-agent 的摄入前端从「**单章硬编码**」调整为「**多章可追加 + 跨章共指观察**」，
并接入第 2 个真实来源 S2（第 2 章「早期文明」）。两个包都跑到门禁处**如实停下**：
`status=blocked`、共 **405 条候选全部 `undetermined / candidate / pending`**、
**0 个知识元实例、0 次写回、0 条 relation、0 项类型变更**。

上一轮交付的 S1 包 **5 个文件逐字节未变**（哈希基线校验通过），8 类 KU 集合与
`config/ku-types.json` 未被触碰。门禁复验由 32/32 升级为 **71/71 PASS**（每章 31 项 + 全局 9 项）。

---

## 一、「继续调整工作流」调整了什么

触发调整的不是预设，而是 S2 里的**原文事实**：L270 写着「其装饰方法**正如第一章所提到的那样**，
将细绳按压到黏土坯上形成」——这是一句显式的**跨章回指**，且「绳文」正是 S1 已登记的实体
（S1 M052「绳文文化」L106、M053「Jomon」L110）。单章引擎对这类信号是盲的。

| | 调整前（S1 单章） | 调整后（本轮） |
|---|---|---|
| 构建引擎 | `DOC_ID` / 图注正则 / `RUN_AT` / 6 条门禁文案 / PDF 路径全部硬编码 | `config/package-profiles.json` 按章外置；`--all` / `--doc-id` 两种入口 |
| 复验引擎 | 只验 S1；写死原件路径、固定哈希、「7 项缺陷」 | 遍历全部章；原件路径/哈希/缺陷数从 registry 动态读 |
| 已登记来源 | 1（S1，145 行） | **2**（S1 145 行 + S2 368 行） |
| 处理包 | 1 | **2**（各自 compact-v4 五类工件） |
| 跨章能力 | 无 | `analyze_cross_chapter.py` 只读观察层（线索登记，非裁决） |
| 「不覆盖」保证 | 仅靠约定 | **机器保证**：S1 5 文件哈希冻结；S2 首版哈希冻结；verify 逐文件比对 |
| 门禁复验 | 32/32 PASS | **71/71 PASS**（31 + 31 + 9） |
| 知识元实例 | 0 | **仍 0** |

目录变化（`+` 为本轮新增，`△` 为改造）：

```text
my-agent/
△ ├─ scripts/build_processing_package.py     单章硬编码 → 通用多章引擎（保持 S1 输出逐字节不变）
△ ├─ scripts/verify_processing_package.py   单包 32 项 → 多章 71 项 + 冻结哈希 + 跨章层校验
+ ├─ scripts/analyze_cross_chapter.py       只读跨章共指观察（fail-closed 逐字校验）
+ ├─ config/package-profiles.json           每章专属语义文案 / 切分规则 / 冻结哈希
+ ├─ 02-sources/2026-mineru-ch02-early-civilizations/
+ │   ├─ original.md                       只读快照，与 E 盘原件 cmp 逐字节一致
+ │   ├─ source-registry.json              登记：指纹 / 结构 / 8 项质检缺陷 / 跨章回指 / PDF 路径
+ │   └─ agent-reading-notes.json          332 提及 + 28 语义单元初稿
+ ├─ 03-processing/2026-mineru-ch02-early-civilizations/
+ │   └─ compact-v4 五类工件               87 blocks / 368 行 / 332 候选 / blocked
+ ├─ reports/cross-chapter-observations.json
+ └─ reports/workflow-adjustment-ch02.md    本文件
  ├─ 02-sources/2026-mineru-ch01-prehistoric/    未改动
  ├─ 03-processing/2026-mineru-ch01-prehistoric/ 未改动（5/5 哈希 OK）
  ├─ 01-domain/ku-types.md / config/ku-types.json 未改动
```

---

## 二、S2 真实输入的事实基线

| 项目 | 值 | 依据 |
|---|---|---|
| 原件 | `E:\知识库\MinerU_markdown_6第2章早期文明_2127740409940889600.md` | 用户提供 |
| SHA-256 | `74f0d1a9b1307207751c8116a0ee5ec8e86ec09990cf4691c0293525c66d8496` | 原件与快照一致，`cmp` 逐字节 |
| 体量 | 55,634 字节 / **368 行**（`splitlines`；`wc -l`=367 因末行无换行） | 脚本统计 |
| 编码 | UTF-8 无 BOM、LF、无尾换行，`raw == canonical` | 脚本统计 |
| 结构 | 0 h1 / **14 h2**（9 带「·」、5 不带）/ 11 外链图片 / 11 图注 / 11 处版权 / 12 条书目 | 脚本统计 |
| 标题 | 章标题「第2章 早期文明」是纯文本行；`## 中国汉字`(L264) 夹在中国节与其他早期文化节之间 | 逐行阅读 |

**补齐路径（本轮核实）**：`E:/知识库/世界设计史/世界设计史I_章节切分/6第2章早期文明.pdf`
（4,704,982 字节，文件存在）。文件名前缀 `6` 与 MinerU 文件名前缀 `6` 对应，与 S1 的 `5` 同属 I 卷章节切分序号。
**PDF 正文尚未核对**，仅登记为可用原件，不改写 `02-sources/` 快照。

### 8 项来源质检缺陷（全部带行号，见 `source-registry.json`）

| ID | 类型 | 位置 | 要点 |
|---|---|---|---|
| QF-01 | 跨页/插图插入断句 | L11/41/113/171/272 | 「这一时期工」「文字的记」(被图 2.02 切断)、「创造单一」(被图 2.06 切断)、「为原型创造」、「可追溯至公元前」共 5 处 |
| QF-02 | 书目/综述断行 | L290/292、L354/358 | `Development of` / `Bronze Use` 断开；Beale 条目被空行拆成两行 |
| QF-03 | 标题层级不一致 | L264/288/294/338/360 | 5 个 h2 不带「·」；「·」后空格也不统一 |
| QF-04 | 外链图片未核验 | 11 行 | 全部 `cdn-mineru.openxlab.org.cn` 外链 |
| QF-05 | 图注—图片错位 | L98 vs L108 | 图 2.05 图注在 L98、图片在 L108，中间隔两段正文；L119 图注与版权同行 |
| QF-06 | 图注/版权混排 | 11 处 | 独立版权行与同行版权并存 |
| QF-07 | 重复孤立行 | L364/L368 | `accessed` 括注行重复/孤立 |
| QF-08 | 译名/拼写异文 | L220/222/224 vs L290；L290 vs L316；L284 | 莎拉·**艾兰** vs 莎拉·**艾伦**（同一 Sarah Allan）；`Consice` vs `Concise`；`Umfield` 来源内未二次出现、不推断正确拼法 |

> S1 的 7 项缺陷与 S2 的 8 项缺陷**编号各自独立**（每章一个命名空间），由各自 `manifest.quality_finding_ids` 关联，
> 复验按 registry 动态核对，没有把两章数字写死。

---

## 三、引擎改造的设计与「不覆盖」保证

### 为什么要外置 profile

上一轮的 `build_processing_package.py` 把第 1 章专属信息写死在代码里：`DOC_ID`、
`CAPTION_RE = ^图\s*1\.0`、固定 `RUN_AT`、6 条 `gate_reasons`、4 条未解决项、
`5第1章史前时代.pdf` 路径；`verify_processing_package.py` 还写死了原件路径、固定哈希和「7 项缺陷」。
照这样接第 2 章，只能复制一份脚本或改坏 S1。

改造后：**引擎只做校验 / 结构化 / hash，每章专属的语义文案由 Agent 阅读后显式登记在
`config/package-profiles.json`**。这是项目级配置，不在 `02-sources/` 里，因此任何已登记来源都不被改写。
新增一章 = 追加一条 profile + `02-sources/<doc-id>/` 三件套。

按章配置的字段：`caption_regex`（S1 `^图\s*1\.0`；S2 `^图\s*\d+\.\d+`，覆盖 2.01–2.11）、
`image_qf_id` / `rights_qf_id`（两章缺陷编号不同）、`run_at`、`gate_reasons`、`unresolved_items`、
`frozen_package_hashes`。

### 不覆盖的机器保证

1. 改造前先备份 S1 包 5 个文件的 SHA-256。
2. S1 的 profile **逐字复制**上一轮的 6 条门禁理由、4 条未解决项、`RUN_AT` 与图注正则。
3. 重跑 `--all` 后 `sha256sum -c`：**5/5 OK，逐字节未变**。
4. 两次 `--all` 构建的输出与文件均逐字节一致（`STDOUT DETERMINISTIC` / `FILES DETERMINISTIC`）。
5. S2 首版哈希回填 profile 冻结；`verify_processing_package.py` 每章逐文件比对冻结基线。

### 复验结构

| 范围 | 项数 | 内容 |
|---|---|---|
| S1 | 31 | 原有 32 项中「0 实例」「Step 1 复验」2 项移入全局，新增「冻结哈希」1 项 |
| S2 | 31 | 同一套检查，缺陷数按 registry 动态为 8 |
| 全局 | 9 | 章集合一致、0 KU 实例、Step 1 35/35、跨章层 6 项 |
| **合计** | **71/71 PASS** | `reports/workflow-verification.json` |

原有 32 项检查**一项未减**，只是把 2 项全局性质的检查移到全局层执行一次。

---

## 四、跨章观察层：只登记线索，不裁决

`analyze_cross_chapter.py` 是**只读**脚本，不写 `02-sources/`、`03-processing/`、`04-knowledge/`。
所有引文（含 Agent 标记对的 supporting 引文）都经 fail-closed 逐字校验；输出
`reports/cross-chapter-observations.json`，顶层标志：
`knowledge_match: "undetermined"`、`not_a_duplicate_decision: true`、`no_writeback: true`、
`ku_types_changed: false`、`relations_written: 0`、`semantic_acceptance: null`。

| 层次 | 数量 | 说明 |
|---|---|---|
| 原文显式跨章回指 | **1** | S2 L270「正如第一章所提到的那样」；`target_chapter` 保持 `pending_semantic_adjudication` |
| 逐字相同的跨章字符串 | **4** | `World History: A New Perspective`、`Prentice-Hall, 1995`、`Harry N. Abrams, 1995`、`Chatto & Windus, 2000`（两章同一批书目） |
| 跨章子串重叠 | **2** | `美索不达米亚`(S2) ⊂ `公元前3200年左右出现在美索不达米亚`(S1)；`Lou`(S2) ⊂ `Louis Leakey`(S1) |
| 章内子串重叠 | 11 | 如实列出但标注 `scope: intra_chapter`，**不构成跨章证据** |
| Agent 标记的待裁决对 | **6** | 绳文/Jomon、材料分期词汇、文字系统主题群、陶器/陶轮、Ponting 同一书目、Honour/Stokstad 同一批书目 |

`Lou ⊂ Louis Leakey` 是纯字符串巧合，已标 `mechanical_only: true`；
脚本**没有**把它解释为语义关联。按 `distillation-system-contract.md v2.1 §五`，
弱共现不得升格为正式 relation，因此本层 **0 条 relation、0 次写回**。

---

## 五、工作流跑到了哪里（两章状态一致）

```text
[1 Register]            ✅ S1 + S2 只读快照 / 登记 / 阅读观察
[2 Read and map]        ✅ S1 43 blocks(145 行) / S2 87 blocks(368 行)，unread=0，逐行无缺口
[3 Build semantic units]◐ 初稿：S1 15 条、S2 28 条，acceptance=pending
[4 Build & decide]      ◐ 召回完成、裁决未做：73 + 332 = 405 候选全部 undetermined / pending
[5 Typed write-back]    ⛔ 两包均门禁阻断：0 approved → 0 apply → 0 KU
```

| 指标 | S1 | S2 |
|---|---|---|
| source blocks / 行覆盖 | 43 / 145 (100%) | **87 / 368 (100%)** |
| semantic units（初稿） | 15 | **28** |
| candidates | 73 | **332** |
| 观察覆盖的不同原文行 | 38 | **109** |
| `block_reason` | 6 条 | **8 条** |
| `status` | `blocked` | `blocked` |
| applied / KU 实例 | 0 / 0 | **0 / 0** |

**机械覆盖 100% ≠ 语义验收**这条机制结论在两章上同样成立：指纹、哈希、覆盖计数、
71 项复验全部自洽，但 `semantic_acceptance: null`、零写回。

---

## 六、类型覆盖差距观察（统计，不做类型指派）

S2 的 332 条候选按 `mention_kind` 分布：`proper_noun` 179 / `quoted_term` 68 /
`bibliographic_entry` 40 / `dated_statement` 19 / `procedure_term` 13 /
`figure_reference` 12 / `heading_text` 1。**`mention_kind` 只是文本形式观察，与 8 类 KU 无关。**

形态上 8 类均出现吻合对象，但**没有任何一类容纳不了**：

- **work**：奥贝德碗、苏美尔圆柱印章、吕底亚金币、阿希雷姆石棺、丰收者陶罐、卡马瑞斯陶罐、
  图坦卡蒙王座、木质折椅、青铜方鼎、簋、黏土牛车模型、印度河印模、图 2.01–2.11 与彩图 2/3。
  `image_assets` 因 QF-04 无法填实；年代多为范围或「约」。
- **person / institution / place**：克利萨斯王、大流士一世、居鲁士大帝、赫特弗瑞丝、基奥普斯、
  图坦卡蒙、弥诺斯王、秦始皇、莎拉·艾兰 / 艾伦；神庙、城邦、王朝、皇家工坊、青铜工坊、官僚机构；
  美索不达米亚、比布鲁斯/西顿/泰尔、迦太基、尼罗河流域、克诺索斯、摩亨佐达罗、二里头、康沃尔、
  埃斯勒姆、斯堪的纳维亚。
- **publication**：12 条书目 + 《死亡之书》《考工记》。**这些仍是本书作者引用的他人著作，
  不是本书出版信息**，不得据此反推 `citation`（S2 虽给出较完整出版项，S1 的 `citation` 仍 `pending_source`）。
- **term / procedure / event**：文明、楔形文字、象形文字系统、语标文字系统、货币、视觉类比、
  市场经济、儒家/道家/法家；制陶和上釉、陶轮、范铸法、模制法和泥条盘筑法、吹制玻璃技术、冶铁、
  细绳按压；卡迭石之战、居鲁士征服巴比伦、周灭商、秦始皇统一文字、1922 年图坦卡蒙墓发现。

结论：**形态上 8 类暂未出现容纳不了的对象**，因此本轮**不改类型集合**。
「是否需要新增/合并类型」仍须等候选消歧与更多章节证据（当前只有 I 卷 24 个切分文件中的 2 章）。

---

## 七、悬置决策点的证据更新（两章后仍不拍板）

| 悬置决策 | 两章后的真实证据 | 结论 |
|---|---|---|
| 是否引入 `family` / `archive`（PNP-KU 独有） | S2 出现王室亲属（赫特弗瑞丝、基奥普斯、图坦卡蒙）、王朝、宗族、城邦，但**仍未出现档案/抄本/刊录/原件—复制件区分**这类对象形态 | 无证据支持引入，**不裁决** |
| 是否采用双语描述 + 原文逐字引文 | 两章英文专名密度更高（S2 大量括号英文与 12 条西文书目），但 MinerU 稿**仍无英文原文段落**；需 PDF 原件或原版文本 | **不裁决** |
| 是否关系外置 `relations.csv` | 两章共现更密（4 条逐字相同书目 + 1 条显式跨章回指 + 6 组待裁决对），但契约禁止弱共现升格；本轮 **0 条 relation** | **不裁决** |
| 验证字段是否必填 | S2 推测/争议密度更高（「可能」「一些学者认为」「存在相当大的争议」），正是 `confidence/consensus` 的用武之地；Step 1 的 12 必需字段已包含它们 | 契约已要求，**不改配置**；填值待裁决 |

共同原因未变：405 候选全部 `undetermined`、两包 `blocked`、`semantic_acceptance` 未产生、
只有 2 章。按「发现优先于预设、类型晋升有证据」，样本与裁决状态仍不足以拍板。

**另有一处沿用上一轮的源契约张力**：`work-package-contract.md §六`「禁止固定生成空工件」与
`validate_processing_package.py` 强制 5 文件并存。本轮 S2 用 **28 条有真实内容的语义单元初稿**填充，
不是空占位；张力本身如实保留，不替源系统调和。

---

## 八、适配偏离与未验证项（如实登记）

- **doc-id 年份**：两章均取 MinerU 输出日期（`2026`），**不是出版年**；
  `author / book_title / publication_year / isbn / page_numbers / citation` 全部 `pending_source`，
  未伪造 Chicago 条目。
- **图注正则按章配置**：S1 只匹配 `图 1.0x`，S2 匹配 `图 2.01–2.11`；这是为保持 S1 输出冻结而做的章级适配，
  不是通用结构规则。
- **未验证**：两份 PDF 正文、11+6 个外链图片本体、彩图 2/3、外部链接可达性、
  双语等值、关系图谱、事实真伪。两章的 `source_count` 与 `citation` 均未填实。
- **未复制** COPYS 的 Skills / Hook / 客户端适配，本系统仍不能跑完整自动工作流。

---

## 九、交付物与复跑命令

| 文件 | 作用 |
|---|---|
| `reports/workflow-adjustment-ch02.md` | 本文件（增量工作说明，非权威契约） |
| `config/package-profiles.json` | 每章语义文案 / 切分规则 / 冻结哈希 |
| `scripts/build_processing_package.py` | 改造后的多章构建引擎 |
| `scripts/verify_processing_package.py` | 改造后的多章门禁复验（71/71） |
| `scripts/analyze_cross_chapter.py` | 只读跨章共指观察 |
| `02-sources/2026-mineru-ch02-early-civilizations/*` | S2 快照 / 登记 / 阅读观察 |
| `03-processing/2026-mineru-ch02-early-civilizations/*` | S2 compact-v4 五类工件 |
| `reports/cross-chapter-observations.json` | 跨章线索登记（全部 undetermined） |
| `reports/workflow-verification.json` | 71/71 复验报告 |

```bash
# 在 my-agent/ 下
python -X utf8 -B scripts/build_processing_package.py --all       # 或 --doc-id <doc-id>
python -X utf8 -B scripts/analyze_cross_chapter.py
python -X utf8 -B scripts/verify_processing_package.py              # 71/71 PASS
python -X utf8 -B scripts/verify_ku_types.py                        # Step 1 35/35 PASS
```

---

## 十、✅ / ⚠️ 验收清单

- ✅ S2 快照与 E 盘原件 `cmp` 逐字节一致；E 盘全程只读、两章原件哈希未变
- ✅ **S1 包 5 个文件逐字节未变**（`sha256sum -c` 5/5 OK），S1 来源层三件套未改动
- ✅ 引擎真正多章化：每章专属文案外置到 profile，`--all` / `--doc-id` 均可跑；两次构建输出与文件确定性一致
- ✅ 87 blocks 覆盖 368 行逐行无缺口、S1 43/145 不变；405 候选全部 undetermined / candidate / pending
- ✅ 332 条 S2 引文与全部跨章引文经 **fail-closed 逐字校验**（0 不匹配）
- ✅ 门禁复验 **71/71 PASS**（31 + 31 + 9）；Step 1 `verify_ku_types.py` 仍通过（35/35）
- ✅ 跨章层只登记线索：4 逐字共享 / 2 跨章子串 / 1 显式回指 / 6 待裁决对，全部标注非去重裁决、0 relation、0 写回
- ✅ 8 类 KU 集合与 `config/ku-types.json` 未动；`04-knowledge/units/**` 仍 0 个实例
- ✅ 两章均 `status=blocked`、`semantic_acceptance=null`；0 approved / 0 apply / 0 claim / 0 类型变更
- ✅ 8 项 S2 质检缺陷、7 项 S1 缺陷、1 处源契约张力、4 处适配偏离全部并列记录，未替源系统抹平
- ⚠️ 两章共 7+3=10 处断句/乱序未补齐；17 个外链图片未核验；彩图 2/3 归属未定
- ⚠️ 两份 PDF 正文**尚未核对**；Agent 语义裁决（消歧/命名/类型/异文/跨章共指）**未做**
- ⚠️ `Domain / Dimension / Theme / Topic`、书名/作者/出版年/页码/`citation` 仍 `pending_source`
- ⚠️ 332 + 73 候选只是「观察到的提及」，召回非穷尽（S2 覆盖 109/368 行）；语义单元是初稿（`acceptance=pending`）
- ⚠️ 4 个悬置决策点两章后**仍未拍板**；类型集合在语义裁决与更多章节到位前 **8 类锁定**
- ⚠️ Skills / Hook 未复制，本系统仍不能跑完整自动工作流
- ⚠️ 本轮把「继续调整工作流」解释为「多章可追加 + 跨章观察层」；若你原意是别的调整，可整体覆盖摄入层，不影响 Step 1
