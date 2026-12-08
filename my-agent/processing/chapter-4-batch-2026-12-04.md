# 第 4 章批量建卡报告（2026-12-04）

## 范围

- 来源：用户提供的 MinerU 版 [full.md](../../sources/world-design-history-ch4/full.md)，原文件名 `MinerU_markdown_第4章_中世纪欧洲和伊斯兰世界_2128773421264621568.md`
- SHA-256：`17C981000D21A1BD952FD039B37EB2E0F9727FA6237CCC8E285254F730D9C973`
- 行数：303；字符数：22,484；字节数：54,474
- 状态：`provided_transcription_unreviewed`；无 PDF、无页级映射（`pages: null`）
- 源记录：[source-record.json](chapter-4/source-record.json)；校验器 `.tools/check_source_ch4.mjs`
- 候选清单：[type-candidates.json](chapter-4/type-candidates.json)，63 项全部 `approved_for_drafting`
- 建卡规格：`knowledge/batch/specs-ch4/ch4-batch-a.json`（20）、`ch4-batch-b.json`（21）、`ch4-batch-c.json`（22）
- 批次清单：`knowledge/batch/ch4-manifest.json`
- 建卡脚本：`.tools/build_ch4.mjs`（引文逐字 fail-closed 校验）

## 结果

| 项 | 数量 |
|---|---:|
| 卡片 | 63 |
| 证据行 | 288（CC-01 转边前为 294，6 条 `author` 迁出内容层） |
| 陈述判读 | 288，全部 `supported` |
| 状态 | 63 张全部 `source_backed` |
| 全库合计 | 170 卡 / 779 证据行 |

类型分布：term 23、person 19、publication 7、work 7、institution 5、culture 1、procedure 1（合计 63；此前本行把 institution 误记为 6，与 manifest 及磁盘不符，2026-12-04 第 5 章收尾时订正）。

## 卡片清单（按新 Topic 归组）

- **庄园、畜力与农耕技术**（4）：封建庄园、重轮犁、马匹颈圈、马蹄铁
- **水磨、纺织与机械装置**（4）：水磨、踏板梭织机、纺轮、西多会
- **中世纪家具与可移动器用**（3）：床头柜、达戈贝特、达戈贝特的铁质折叠椅
- **光学、眼镜与技术预见**（4）：格罗斯泰斯特、眼镜、罗吉尔·培根、《秘密之书》
- **大教堂营建及其后世回响**（10）：哥特式教堂、巴黎圣母院、沙特尔、鲁昂、维拉尔·德·奥内库尔、维拉尔绘画集、普金、莫里斯、格罗皮乌斯、包豪斯
- **盔甲、攻城与军事技术**（7）：马镫、锁子甲、板甲、抛石机、弩炮、康拉德·凯泽、《战争防御工事》
- **手抄本与书籍生产**（13）：缮写室、书籍制作流程、泥金手抄本、《凯尔经》、《祈祷书》、《豪华时祷书》、贝里公爵、林堡兄弟、安色尔字体、卡洛林小草书体、查理曼、本笃会、凯姆斯科特出版社
- **城镇、行会与身份标记**（6）：维京人、维京战船、手工业行会、凯萨琳、纹章与徽章、客栈招牌
- **技术史文献与作者**（12，元层）：芒福德、《技术与文明》、皮雷纳、怀特、佩尔、《中世纪机器》、《大教堂建设者》、阿米蒂奇、《工程社会史》、卢卡斯、卢西·史密斯、《家具简史》

## 关系层：新增 11 条正式边

| 边 | 谓词 | claim_scope | 判定依据 |
|---|---|---|---|
| 芒福德 →《技术与文明》 | creation | inferred_attributive | 「他在《技术与文明》一书中提到」，同指代词 |
| 卢西·史密斯 →《家具简史》 | creation | inferred_attributive | 「在《家具简史》中广泛描述了」 |
| 阿米蒂奇 →《工程社会史》 | creation | inferred_attributive | 「在《工程社会史》一书中阐述了」 |
| 佩尔 →《中世纪机器》 | creation | inferred_attributive | 领属结构署名 |
| 佩尔 →《大教堂建设者》 | creation | inferred_attributive | 「从其《大教堂建设者》」，「其」同句回指 |
| 培根 →《秘密之书》 | creation | **direct** | 「1250 年培根发表了他的论著《…》」，有发表动词 |
| 格罗斯泰斯特 → 培根 | mentorship | **direct** | 「培根还是……格罗斯泰斯特……的学生」 |
| 维拉尔 → 绘画集 | creation | inferred_attributive | 「维拉尔·德·奥内库尔的绘画集」 |
| 凯泽 →《战争防御工事》 | creation | inferred_attributive | 「康拉德·凯泽的《战争防御工事》」 |
| 林堡兄弟 →《豪华时祷书》 | creation | **direct** | 「1412 至 1416 年间他们创作了……这一杰作」 |
| **贝里公爵 →《豪华时祷书》** | **commission** | inferred_attributive | 开办书写室 + 招募画师 + 书以公爵命名 |

前 6 条由内容层 `author` 字段按 CC-01 裁决 B 转入；六本著作的作者卡与书卡此前均已存在，故全部判 `edge_built`，登记表实例 13 → 19。

**`commission` 是全库首条**，此前 0 条（`rel-egypt-commission-book-of-dead` 因原文主语是阶层、无具名委托人而长期 `blocked_endpoint`）。本条的判读风险已在候选 `note` 里写明：原文没有「委托/订购/命制」动词，委托身份由三重结构推定，判 `inferred_attributive`；如复核认为过宽，应降为 `unsupported` 而非改 claim_scope。

## 结构层：新增 3 Theme / 9 Topic

- `theme-medieval-technology`（4 Topic）：庄园、畜力与农耕技术 / 水磨、纺织与机械装置 / 中世纪家具与可移动器用 / 光学、眼镜与技术预见
- `theme-medieval-construction`（2 Topic）：大教堂营建及其后世回响 / 盔甲、攻城与军事技术
- `theme-medieval-writing-society`（2 Topic）：手抄本与书籍生产 / 城镇、行会与身份标记
- `topic-technical-history-literature`（12 卡）并入既有 `theme-source-apparatus`

Domain 标题改为「设计与文明的形成：从史前到中世纪」，**id 保留** `domain-early-design-civilization`——它被 Topic/Theme 与图谱脚本引用，改名会打断既有引用，故 id 与 title 在此有意不一致。

结构合计：16 Topic / 6 Theme / 2 Dimension / 1 Domain，成员 176，覆盖 170 卡。

## 检查

```text
check_source_ch4: OK (hash, line/char count, no-page-map declaration, unreviewed status)
check_coverage:   approved=170 covered=170 disk_cards=170 -> OK
check_pilot:      170 cards / 779 evidence / 779 reviews / 779 claims -> OK
check_status:     170 cards / 779 claims -> OK (single-source capped at source_backed)
check_structure:  topics=16 themes=6 dimensions=2 domains=1 cards=170 covered=170 -> OK
check_contract_conflicts: resolved=1 instances_registered=19 moved_to_edges=15 -> OK
check_relations:  36 candidates / 26 formal edges / 1 blocked -> OK
node --test:      36/36 pass（check_guards 19 + type_boundary 5 + type_candidates 12）
unittest:         4/4 pass
```

## 已知缺口（不在本批范围）

1. **伊斯兰世界部分未建卡**：源文 L167 起整段讲穆斯林书法家、彩饰书稿、赫拉特学院、金属工艺，本批 0 张卡。这是第 4 章最明显的内容缺口。
2. 源文 OCR 问题：L207 混入一整行阿拉伯文乱码（图 4.08 版面残留）；L101/L167/L177 语句被插图断行切开；L101 图注「图4.07」与 L139「图4.06」重出。
3. 图注与版权行夹在正文中（L63–64、L128、L139–140、L173–174、L213–214），引用时已避开。
4. 全部 63 张为单源、`last_verified: 未核`，未逐页对照纸本。
5. 中译名不一致照原文保留：Jean Gimpel 在正文 L85 作「吉姆·佩尔」、文献综述 L229 作「珍·吉姆佩尔」，一张人物卡承载两个译名，不拆卡、不归一。
