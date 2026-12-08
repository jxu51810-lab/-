# 第 3 章发现信号摘要（2026-12-03）

## 输入

- 源文件：[sources/world-design-history-ch3/full.md](../../sources/world-design-history-ch3/full.md)
- SHA-256：`ABEC005118F376D5258CF4A2CCCA340EC5253E268B12ECA2A936917D33FAD62A`
- 行数：253；字符数：14,462
- 状态：`provided_transcription_unreviewed`（MinerU 用户提供版，未逐页校对）

## 发现结果

`scripts/discover_type_boundaries.mjs` 生成 **169 条启发式信号**；已建立 48 条 `approved_for_drafting` 候选并建卡，其中 **86 条信号**仍位于候选证据范围之外：

| 规则 | 信号数 |
|---|---:|
| named-period-or-classification | 29 |
| named-latin-alias | 28 |
| event-or-transition-cue | 27 |
| captioned-object | 22 |
| publication-cue | 17 |
| method-cue | 16 |
| place-cue | 12 |
| person-role-cue | 12 |
| collective-vs-organization | 5 |
| institution-cue | 1 |
| **合计** | **169** |

报告：[type-discovery.json](type-discovery.json)

## 解释边界

- 这些是**启发式发现信号**，不是候选知识元，也不是事实断言。
- `named-latin-alias` 只说明“中文名（英文名）”形式出现，不能据此判定 person/term/place/work。
- `captioned-object`、`method-cue`、`event-or-transition-cue` 都带边界旗标（work-vs-term、procedure-vs-term、event-vs-process），须逐条语义裁决。
- 转写尚未逐页校对；当前行号可作阅读定位，但不宜直接作为证据锚点。

## 下一步

1. 按 [transcription-review.md](transcription-review.md) 的缺陷表校对 PDF 原页，修正后重跑发现与候选校验。
2. 已建立 48 条 `approved_for_drafting` 候选并建卡（见 [chapter-3-batch-2026-12-03.md](../chapter-3-batch-2026-12-03.md)）；其余信号继续逐条裁决，可继续扩批。
3. 第 3 章 48 卡已纳入 `knowledge/structure/` 的两个新增 Topic。
