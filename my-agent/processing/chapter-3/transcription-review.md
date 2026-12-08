# 第 3 章转写与登记记录（2026-12-03，MinerU 版）

## 来源

- PDF：[第3章 古典时期和早期拜占庭.pdf](../../../世界设计史/世界设计史I_章节切分/第3章%20古典时期和早期拜占庭.pdf)
- 当前转写：[sources/world-design-history-ch3/full.md](../../sources/world-design-history-ch3/full.md)
- 页码说明：[page-map.json](../../sources/world-design-history-ch3/page-map.json)
- 登记：[sources/registry.yml](../../sources/registry.yml)、[source-record.json](source-record.json)
- 旧 pypdf 转写：[full.pypdf-2026-12-03.md](../../sources/world-design-history-ch3/full.pypdf-2026-12-03.md)

## 当前转写统计

- 工具：MinerU（用户提供）
- 页数：14；无可用文本层的页：0
- 行数（按 `split(/\r?\n/)`）：253
- 字符数：14,462
- SHA-256：`ABEC005118F376D5258CF4A2CCCA340EC5253E268B12ECA2A936917D33FAD62A`
- 状态：`provided_transcription_unreviewed`

## 相比 pypdf 的改善

1. 恢复章节标题与分节标题（简介、希腊手工艺品及发明、希腊文字、罗马工艺品及工程建造、罗马标识/海报及字体、欧洲铁器时代及大迁徙时期、拜占庭、参考文献）。
2. 恢复图注与图号（图 3.01–3.07），图注含作者/版权信息。
3. 段落基本连续，不再保留 PDF 文本层的硬换行；可读性和候选发现质量明显提高。
4. 保留了参考文献的“文献综述 / 著作 / 著作章节 / 论文”结构。

## 已修正的显见问题与仍待校对项

| 行 | 问题 | 状态 |
|---|---|---|
| L2 | 标题“公元前 900 元元 800” | **已修正**为“公元前900—公元800” |
| L41 | 句首混入“49 器技师” | **已修正**为“陶艺技师” |
| L87 | 图3.04 查士丁尼铭文“公元前 538 年” | **已修正**为“公元 538 年” |
| L156 | “Gundestrip Cauldron” | **已修正**为“Gundestrup Cauldron” |
| L172 | “流体动力卡纵装置” | **已修正**为“流体动力装置” |
| L180 | 文献综述中 Hopper 与 Burford 两条书目被并成一句 | 仍待校对；引用时须拆开核对 |
| 全文 | 无稳定页标记；`images/` 图片未随文提供 | 仍待处理；不能建立页级行号映射 |

## 使用边界

- 可以用于通读、候选发现和段落级定位；当前行号就是 `full.md` 的行号。
- **不能**在未核对 PDF 原页前，直接把含上述缺陷的句子写成 `original_quote` 或证据锚点。
- `page-map.json` 已标记 `line_map_status: unavailable_in_mineru_markdown`；旧 pypdf 页级映射只适用于 `full.pypdf-2026-12-03.md`，不能套到当前文件。
- 图像文件未落到本地 `images/`；卡片引用图版时须先补图或保留原始链接。

## 下一步

1. 逐页对照 PDF，先修正标题、数字、专名、页码混入与图注年代。
2. 修正后重跑 `scripts/discover_type_boundaries.mjs` 与 `scripts/validate_type_candidates.mjs`，防止行号漂移。
3. 已按当前行号建立 48 条候选与 48 张卡（见 [chapter-3-batch-2026-12-03.md](../chapter-3-batch-2026-12-03.md)）；这些卡均标 `transcription_status: provided_transcription_unreviewed`。
4. 校对改动后必须重审受影响卡片的证据与 claim，不能沿用旧行号。
