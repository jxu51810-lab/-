# 第 3 章批量建卡报告（2026-12-03）

## 范围

- 来源：用户提供的 MinerU 版 [full.md](../../sources/world-design-history-ch3/full.md)
- SHA-256：`ABEC005118F376D5258CF4A2CCCA340EC5253E268B12ECA2A936917D33FAD62A`
- 行数：253；字符数：14,462
- 状态：`provided_transcription_unreviewed`
- 候选清单：[type-candidates.json](chapter-3/type-candidates.json)，48 项全部 `approved_for_drafting`
- 建卡规格：[ch3-batch.json](../knowledge/batch/specs-ch3/ch3-batch.json)、[ch3-batch-2.json](../knowledge/batch/specs-ch3/ch3-batch-2.json)、[ch3-batch-3.json](../knowledge/batch/specs-ch3/ch3-batch-3.json)
- 批次清单：[ch3-manifest.json](../knowledge/batch/ch3-manifest.json)

## 结果

| 项 | 数量 |
|---|---:|
| 卡片 | 48 |
| 证据行 | 197 |
| 陈述判读 | 197，全部 `supported` |
| 状态 | 48 张全部 `source_backed` |
| confidence | medium 32 / low 16 |

类型分布：person 14、work 7、term 9、culture 5、polity 2、place 6、publication 5。

## 卡片清单

- person：波留克列特斯、伯里克利、埃克塞基亚斯、菲隆、阿基米德、亚历山大的希罗、欧弗洛尼奥斯、阿玛西斯、特西比乌斯、拜占斯、康斯坦丁、菲狄亚斯、普鲁塔克、罗慕路斯·奥古斯都
- work：执矛人、汽转球、波特兰花瓶、克罗斯比·加勒特头盔、古讷斯楚普大锅、帕特农神庙、赫格索石碑
- term：banausoi、kylix、克里斯莫斯椅、libelli、ordinator、capitalis quadrata、capitalis rustica、trireme、sella curulis
- culture：伊特鲁亚人、哈尔斯塔特文化、拉坦诺文化、凯尔特人、高卢人
- polity：罗马帝国、波斯萨珊王朝
- place：罗马、雅典、拜占庭、君士坦丁堡、赫库兰尼姆、庞贝
- publication：《气体力学》《折光仪》《弹弩》《力学》《力学纲要》

## 检查

```text
validate_type_candidates: 48 candidates OK
check_pilot: 103 cards / 475 evidence / 475 claims -> OK
check_status: 103 cards / 475 claims -> OK (source_backed cap)
check_coverage: approved=103 pilot=8 batch=47 ch3=48 covered=103 -> OK
check_structure: 6 topics / 2 themes / 1 dimension / 1 domain -> OK
```

## 边界

1. **显见 OCR 已修正，但仍未逐页校对**：标题年代、页码混入、图3.04 年代、Gundestrup、流体动力装置 5 处已修；书目断句、图版与页级定位仍待校对；见 [transcription-review.md](chapter-3/transcription-review.md)。
2. **不冒充外部核实**：所有卡 `last_verified: 未核`，单源封顶 `source_backed`。
3. **结构已纳入**：第 3 章 48 卡已进入 `knowledge/structure/` 的新增两个 Topic；结构现为 6 Topic / 2 Theme / 1 Dimension / 1 Domain。
4. **关系未新增**：本章卡片关系节只写“暂无正式关系”；未把人物—作品、文化—器物等关系写入正式关系层。
5. **类型边界**：帕特农神庙按 `work` 承载，因为 my-agent 十类没有 `building`；建筑类仍待类型裁决。
