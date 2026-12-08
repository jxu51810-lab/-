# 第 13 章批次报告（2026-12-07）

本章为《世界设计史》第 13 章「美国 1840—1900」。源 `sources/world-design-history-ch13/full.md`（1,482 行 / 96,846 字，SHA-256 `71290F41…`，`provided_transcription_unreviewed`，无 PDF、无页级映射 `pages: null`）。规格 15 批 A–O 共 **425 卡 / 1,494 字段**，证据行 1,494，双闸口（`_check_quotes` / `_check_fields`）bad=0。

## 规模与类型

person 158、publication 132、institution 66、work 46、term 13、event 7、place 2、culture 1。结构层 11 Topic（10 历史 + 1 史料）/ 4 Theme，425 卡全部单归属。

## 关系层（add_ch13_relations + fix_ch13_author_fields）

- 正式边 **50 条**：`creation` 40（含创办刊物按 ch12 斯蒂克利先例归 direct 的 4 条）、`kinship` 3（费尔明→查尔斯·吉洛特、弗莱德→贝莎·高迪、凯瑟琳·比切↔哈丽叶特·斯托）、`mentorship` 2（高迪→威金斯、库珀）、`commission` 等 5；`claim_scope`：inferred_attributive 27、direct 22、direct_with_generalization 1。
- 候选新增 74：30 谓词缺口（机构创办/合伙/受雇/艺术总监/出版/委托方为机构等）、4 `blocked_endpoint`（凤凰玻璃公司、阿本德罗思兄弟、无名画师、英国圣公会）。
- 全库计：候选 343 / 正式边 205（触及 341 卡）/ 悬空 0 / 逆边 0。

## CC-01（author 字段反查修正，累计 119 条）

建卡时 A–O 批误把 `author` 写为受监视字段（88→87 处，含重复），反查暴露后分两类处置：

1. **77 张元层书目卡**（location=参考文献·著作/论文/学位论文）：按 ch12 先例删行——作者信息本就在逐字引文里，无信息丢失；不登记实例（与 ch9「建卡即按裁决 B」同口径）。
2. **10 张内容层卡**：登记 CC-01 实例并搬关系层——9 张建 `creation` 边（比切姐妹→《美国妇女的家》×2、拉斯金→《两条道路》、米查姆→《路标》、伊斯特莱克→《家居品位点津》、格里诺→《美国佬石匠》、特里格斯→《篇章》、哈伯德→《非利士人》、杜波依斯→《黑人工匠》、史密斯→《教师手册》），1 张（popular-industrial-art-education）源文 L157 只说「在许多出版物中都有记载」、作者归属不明确，判 `absent_recorded` 不建边。

处置分布累计：`edge_built` 79、`absent_recorded` 5、`endpoint_missing` 32、`predicate_gap` 3。

## 字段名越界（34 处，remap 30 + 扩展登记 3 + 去重 1）

按候选链 remap（值/引文/span/scope 原样搬）：person `key_ideas`→`critiques`（ch9 先例）、`key_contributions`→`major_contributions`、`technical_specification`→`business_practice`；publication `core_argument`→`core_arguments`、`core_content`→`contents`、`academic_significance`→`impact`、`date`→`bibliographic_boundary`、`funding`→`historical_context`；event `significance`→`academic_significance`；term `coined_by`→`proposed_by`、`date`→`historical_context`、`audience_groups`→`scope_note`。真缺的登记按类型扩展：`technical_specification`（publication，3 卡印制工艺，写进 schema `conditional_or_legacy_fields` 与 `field_extensions` 两处）。craftsman-workshops 重复 `products` 去重 1 处。

## 结构性修正

- **斯蒂克利异 slug 同人归一**：ch12 `gustave-stickley` 与 ch13 `gustav-stickley`（crossCheck 精确 slug 匹配的盲区），删 ch13 卡、信息并入手艺人工坊卡、改引 ch12 卡；创办工坊语义归谓词缺口 `gap-gustave-stickley-founded-craftsman-workshops`。
- 撞名拦截 17 个（chromolithography、woodblock-printing×5、kelmscott-press、william-morris、beardsley、salome、yellow-book、bruce-rogers、eugene-grasset、caslon、jenson、bewick、senefelder、illustrated-london-news、oscar-wilde 等，全部复用前章卡）。
- L631 为 396 字超长行（1845 全页图画、普利策并入先驱报段），此前 slice 截断误判「正文缺损」已撤销补齐。
- 假标题：`## harestane`、`## No. 219`、`## 380 报纸`（书影 OCR）记 `non_section_headings`；2 条 `#` 书影题名记 source-record `h1_texts`。

## 正文覆盖率（按汉字数）

口径：正文行 = L5—L995（书目区 L996 起不计）、≥15 汉字、非标题/图注/版权行，共 214 行；被引 171 行。正文 44,500 字 / 被引 37,504 字 = **84.3%**。未覆盖 43 行（登记不推断）：L11/L15/L17/L19/L31/L56/L62/L64/L100/L133/L153/L167/L206/L210/L222/L224/L226/L236/L244/L262/L350/L365/L384/L388/L418/L424/L428/L432/L438/L477/L511/L513/L519/L533/L871/L877/L884/L894/L900/L910/L937/L953/L965。

## 回归

6 检查器（coverage/status/relations/structure/contract/pilot）全绿；node 测试 43 例全过（check_guards 19 / type_boundary 5 / type_candidates 19，chapter-13 条目已补）；python 4 例过。
