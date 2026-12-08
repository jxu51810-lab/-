---
title: "《死亡之书》（Book of the Dead）"
name_en: "Book of the Dead"
type: "publication"
sources:
  - citation: "《世界设计史》第2章“早期文明”，L138"
    location: "第2章，美索不达米亚与埃及的文字段落"
    sentence_summary: "《死亡之书》是源文所称最著名的埃及卷轴，为随葬咒语，有多个版本，富人委托制作自己的抄本，由抄写员与艺术家合作完成。"
    original_quotes:
      - source_span: "L138"
        text: |-
          最著名的埃及卷轴是《死亡之书》（Book of the Dead）
      - source_span: "L138"
        text: |-
          它是被放置于死者陵墓之中用来帮助死者在来世渡过难关的一段咒语
      - source_span: "L138"
        text: |-
          《死亡之书》不止有一个版本，因为一些富人委托制作了属于他们自己的抄本
      - source_span: "L138"
        text: |-
          抄写员记录象形文字文本，艺术家用有限的几种有色颜料绘制图片，他们共同制作了这些精美的卷轴
    evidence_ref:
      doc_id: "world-design-history-ch2"
      source_file: "MinerU_markdown_6第2章早期文明_2127740409940889600.md"
      chapter_id: "ch2"
      line_start: 138
      line_end: 138
      source_span: "L138"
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

**中文：** 《死亡之书》（Book of the Dead）是源文所称「最著名的埃及卷轴」，内容是一段随葬咒语，放在死者陵墓中，用来帮助死者在来世渡过难关。源文明确说它「不止有一个版本」，因为一些富人委托制作了属于自己的抄本；抄本由抄写员记录象形文字文本、艺术家用有限几种有色颜料绘制图片，合作完成。[S1，L138]

**English:** The Book of the Dead is described by the source as the most famous Egyptian scroll: a spell placed in the tomb to help the deceased pass the trials of the afterlife. The source states that it exists in more than one version, since some wealthy Egyptians commissioned copies of their own, produced jointly by scribes writing hieroglyphic text and artists painting images in a limited palette. [S1, L138]

## 核心内容

| 字段 | 有来源支持的内容 | 来源定位 |
|---|---|---|
| `title_original` | Book of the Dead | S1，L138 |
| `publication_type` | 埃及卷轴（源文原话「最著名的埃及卷轴」） | S1，L138 |
| `language` | 象形文字（源文：「抄写员记录象形文字文本」） | S1，L138 |
| `contents` | 随葬咒语，置于死者陵墓中，用于帮助死者在来世渡过难关；抄本为图文合成——抄写员记录象形文字文本，艺术家用有限几种有色颜料绘制图片 | S1，L138 |
| `bibliographic_boundary` | 源文明言「不止有一个版本」，富人会委托制作自己的抄本；版本数量、抄本数量、成书年代、文本结构、篇目、现藏地、出土信息与任何具体释文均未载。源文也只在谈埃及卷轴时提到它一次。 | S1，L138 |

## 来源语境

源文此段的主旨不是介绍这本书，而是说明埃及人「开始将文本和图片组合在一起，意识到图像可以在叙述时对更抽象的象形文字符号进行补充」。《死亡之书》是作为这一论点最著名的例证被引入的：它被视为卷轴这一载体形式（承 L136「其过渡形式是埃及卷轴」）的代表，并顺带说明抄本的生产方式——富人出资、抄写员与艺术家分工。

因此本卡的记载边界必须写明：

- **不写作者**。源文只给职业身份（抄写员、艺术家），没有任何具名作者；委托方也只是「一些富人」，是阶层而非具名人物。按本仓 CC-01 裁决 B，创作者与委托人一律只进关系层，不进内容字段。
- **不写年代、出版者、版本、页码、ISBN 等书目项**。源文一项未给，`publication_year`、`publisher`、`edition`、`pages`、`isbn` 等字段一律留空，不用常识补。
- **不写内容提要**。源文对它内容的全部描述就是「一段咒语」，未列篇目、未述具体咒文，不得据书名或常识补写「称量心脏」「否定告白」一类通行说法。
- **不写 `hieratic`（祭祀体）**。L136 说埃及卷轴上记录员用「祭祀体」书写，但那是就埃及卷轴的一般情况而言，源文未点名《死亡之书》用哪种字体；故 `language` 只写 L138 明言的「象形文字」。

## 关系

**作为关系对象**

暂无正式边。《死亡之书》的委托关系在候选池中登记为 `blocked_endpoint`：`rel-egypt-commission-book-of-dead`（某富人阶层 —`commission`→ 本卡，S1，L138）。本卡补上了该候选的**对象端点**，但主体端点仍缺——源文没有具名委托人，而 `commission` 的 domain 是 `[person]`，要求具名人物。故 `blocked_by` 由 `[missing_subject_card, missing_object_card]` 收缩为 `[missing_subject_card]`，仍不建边。

**未列入正式边**

- 与「象形文字」「纸莎草纸制作」的关系不建边：源文只说抄写员记录象形文字文本、卷轴是纸莎草材料发展出的过渡形式，均未陈述《死亡之书》与这两个对象的直接关系，属同段共现而非关系句。
- 其他关系候选以 `knowledge/relations/_candidates.json` 为准；本卡不把候选当正式事实。

## 验证状态

`evidence_status: source_backed`（单源，6 条证据行经语义判读为 supported；无独立第二来源，`independence_group` 仅 1 组）。`confidence: low`（全章仅 L138 一处，且所有内容均为源文对该书的转述，非书目著录）；`last_verified: 未核`。

未做外部核实：书名通行译法、版本谱系、抄本存世情况均未查证，卡片只反映源文表述。
