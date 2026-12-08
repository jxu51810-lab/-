---
title: "The Metropolitan Museum of Art（大都会艺术博物馆，译名）"
name_en: "The Metropolitan Museum of Art"
type: "institution"
sources:
  - citation: "《世界设计史》第2章“早期文明”，L75"
    location: "第2章，美索不达米亚，图2.03 图注版权行"
    sentence_summary: "图2.03（苏美尔圆柱印章）的版权行署名为 The Metropolitan Museum of Art，并记受赠信息 Gift of Nanette B. Kelekian, 1999 与编号（1999.325.4）。"
    original_quotes:
      - source_span: "L75"
        text: |-
          版权信息：The Metropolitan Museum of Art, Gift of Nanette B. Kelekian, 1999 (1999.325.4)
    evidence_ref:
      doc_id: "world-design-history-ch2"
      source_file: "MinerU_markdown_6第2章早期文明_2127740409940889600.md"
      chapter_id: "ch2"
      line_start: 75
      line_end: 75
      source_span: "L75"
      source_file_status: "relative_to_E本地知识库"
created: "2026-12-04"
updated: "2026-12-04"
confidence: "low"
consensus: "tentative"
source_count: 1
last_verified: "未核"
review_due: "未定"
version: "0.1"
evidence_status: "source_backed"
---
## 描述

**中文：** The Metropolitan Museum of Art 是源文图2.03（苏美尔圆柱印章）图注版权行的署名机构，该行同时记有受赠信息「Gift of Nanette B. Kelekian, 1999」与编号「1999.325.4」。源文只出现英文机构名，未给中文名、未给机构类型、未直接陈述「该作品藏于该馆」；本卡的中文标题「大都会艺术博物馆」是英文名的译名，不是源文用语。[S1，L75]

**English:** The Metropolitan Museum of Art is the institution credited in the caption line of fig. 2.03 (Sumerian cylinder seal); the same line records "Gift of Nanette B. Kelekian, 1999" and the number "1999.325.4". The source gives only the English name — no Chinese name, no statement of institutional type, and no explicit sentence that the object is held by the museum. [S1, L75]

## 核心内容

| 字段 | 有来源支持的内容 | 来源定位 |
|---|---|---|
| `official_name` | The Metropolitan Museum of Art | S1，L75 |
| `catalogue_identifiers` | 1999.325.4（图2.03 所涉藏品的编号，见版权行括注） | S1，L75 |

## 来源语境

图2.03 展示苏美尔圆柱印章（图注年代公元前2350—2150年）及现代印记；紧随图注的版权行给出图像版权方、受赠来源与藏品编号。这一行是图像版权/来源说明，不是藏品著录条目，也不是机构介绍。

因此本卡的载录边界必须写明：源文全篇仅此一处出现该机构名；建馆年代、地址、藏品总量、机构沿革、机构类型与中文正式名均未载。卡片不写 `institution_type` 与 `location`——源文没有这两类陈述，「博物馆」这一类型只是由名称推得，属推断而非来源内容，故只在正文说明、不填字段。`institution` 类型也没有 `research_boundary` 字段，这条边界只能写在正文，不硬塞进未注册的字段名。

## 关系

**正式关系（KDS 16）**

- `collection` → [苏美尔圆柱印章（图2.03）](../works/sumerian-cylinder-seal.md)。来源：S1，L75；confidence: low

**未列入正式边**

- 其他关系候选仍以 `knowledge/relations/_candidates.json` 为准；本卡不把候选当正式事实。

## 验证状态

`evidence_status: source_backed`（单源，2 条证据行经语义判读为 supported；无独立第二来源）。`confidence: low`（仅版权行一处，且归属为推断）；`last_verified: 未核`。藏品号未做外部核实（2026-12-03 曾以 WebSearch 检索「1999.325.4」，未获该藏品官方记录，见 `works/sumerian-cylinder-seal` 卡「外部核实」节）。
