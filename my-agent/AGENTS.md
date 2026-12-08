# my-agent 执行边界

当前以类型和字段适配为主。处理章节时只提出带来源锚点的类型/字段候选，不从书名、文件名、示例或模型记忆补写知识。

## 字段适配规则

1. 以 `knowledge-types/knowledge-unit-schema.json` 中的八类、两个领域试点类型（`culture`、`polity`）和字段为自动化依据；八类来源是 `../知识元分析/INFO-KU/知识元内容与字段详细说明.md`，两个试点类型记录在 schema 的 `domain_extensions`。
2. 各类型专有字段是内容维度提示，不是统一必填清单。字段值必须来自可追溯材料；不得用推测、常识或“看起来合理”的内容填充。
3. 不适用、材料未提及、尚未核实是不同状态，不得混为一谈。缺失字段不自动表示对象没有该属性。
4. 章节处理分为启发式发现、类型/字段建议、人工裁决、知识元撰写。发现器的规则命中只产生带理由的 `discovery_signal_only` 或 `boundary_review_only`；字段假设不是字段值。不得自动发布知识元、生成事实值或把信号当成召回完整证明。
5. 不因 INFO-KU 的字段表未列出某项，就删除将来材料或已有记录中的有效信息；扩展字段须保留其来源与含义。
6. 不自行新增知识元类型。若现有类型确实无法表达材料中的对象，先报告证据和边界；用户已批准的领域扩展（`culture`、`polity`）按 schema 的 `domain_extensions` 执行。
7. PNP-KU 的 `family`、`archive` 等不属于本阶段采用的类型集合；不能悄悄混入本系统。

## 当前处理阶段

已收到第1章史前时代、第2章早期文明、第3章古典时期和早期拜占庭、第4章中世纪欧洲和伊斯兰世界、第5章亚洲、非洲和美洲、第6章欧洲文艺复兴与奥斯曼帝国、第7章文化的交汇（1200—1750）、第8章欧洲与美国的工业革命（1750—1830）、第9章博览会时代：英国（1830—1900）的 MinerU Markdown。先记录来源指纹与提取缺口，再为可能的知识对象发现边界信号并提出候选，所有信号和候选默认待人工裁决。第 10、12 章已建卡；第 11、13–16 章源层（源文、page-map、source-record、registry、check_source）齐备但尚未建卡。

**当前规模（2026-12-07 第 13 章入库后）**：2,062 张知识元卡（ch1 9 / ch2 50 / ch3 48 / ch4 63 / ch5 74 / ch6 119 / ch7 147 / ch8 151 / ch9 120 / ch10 156 / ch11 222 / ch12 478 / ch13 425），10 类 —— person 739、term 264、publication 433、work 205、institution 264、place 50、culture 27、polity 24、event 38、procedure 18；8,788 条证据行，全部单源 `source_backed`。结构为 134 Topic / 44 Theme / 2 Dimension / 1 Domain，成员关系 2,068（6 张卡多归属；第 11 章 222 张、第 12 章 478 张与第 13 章 425 张全部单归属），242 张属史料层，`check_structure` 强制每张卡至少进一个 Topic。关系层 343 条候选、205 条 `formal_kds` 边（`creation` 181、`kinship` 10、`commission` 5、`mentorship` 3、`preceded_by` 2，其余 4 个谓词各 1；`claim_scope`：`inferred_attributive` 108、`direct` 86、`direct_with_generalization` 6、未标 5），候选池另有 95 条谓词缺口、10 条证据不足、6 条候选谓词 pending、27 条 `blocked_endpoint`，0 逆边；205 条边触及 341 张卡，1,721 张无正式关系（83.5%）。第 13 章带进 50 条正式边（`creation` 40、`kinship` 3、`mentorship` 2、commission 等其余 5）与 74 条候选（30 谓词缺口 + 4 端点缺失），另 CC-01 搬入 10 条边（87 张卡误带 author 字段经反查修正，累计 119 条）。

KDS 权威谓词表 16 条（手册声明 44 条，28 条 `unavailable`，G-01 契约缺口仍在）。**第 5—9 章连续暴露同一组缺口**：① 发明者→procedure（蔡伦→纸、毕昇→活字、王祯→字盘、阿育王→婆罗米文法令）与发明者→term（沙阿·库鲁→萨兹风格、胡萨姆·卢米→迪瓦尼体、世宗→谚文、米尔·阿里→纳斯赫体、卡斯隆→卡斯隆体）——`creation` 的 range 只到 work / publication；② 出版者→印本（克伯格→《纽伦堡纪事》、阿尔都斯、卡克斯顿；第 7 章又有克伦伯格、帕布洛、欧恰特、里卡多、哈布雷、戴、邓拉普 7 例，第 8 章 7 例，第 9 章无新增——本章的「生产／印制」关系要么属制造（明顿生产科尔茶具），要么出版者本身是机构，已按其他类别登记）——16 条谓词无「出版/印制」项；③ 任职／受雇（韦罗基奥→梅蒂奇工坊、勒·布朗→哥布林厂、光悦→嵯峨本工坊；第 9 章又有 4 例：戴斯→设计学校、麦克兰→女子设计学校、瑞德格瑞福→《设计与制造学报》主编、森佩尔→苏黎世联邦理工，另有科尔雇森佩尔做教师一例）；④ 委托对象为器类、或委托方为机构时 `commission` 的 domain/range 无法承载（千利休→朝次郎茶碗；皮尔斯肥皂→《泡泡》既非委托又无 domain 位置）；⑤ 第 9 章新增两类：创办／建成机构（科尔→萨默利公司、→南肯辛顿博物馆、→科学与艺术系，person→institution）与合伙（普金与哈德曼、贝格斯塔夫兄弟）。这些只在卡片 `relations_note` 记明，不硬凑边。第3—9章源均为未校对 MinerU 版（第 5—9 章无 PDF，`page_map.json` 均记 `line_map_status: unavailable_in_mineru_markdown`，第 6、7、8、9 章另记 `pages: null`）；`sources/registry.yml` 已登记 ch3–ch16，ch1 与 ch2 尚未登记（59 卡）。原始 44 条清单缺失，外部核实仍待补；G-01 处置见 `processing/g01-resolution-2026-12-03.md`，各批批次记录见 `processing/chapter-4-batch-2026-12-04.md`、`chapter-5-batch-2026-12-04.md`、`chapter-6-batch-2026-12-05.md`、`chapter-7-batch-2026-12-05.md`、`chapter-8-batch-2026-12-05.md` 、`chapter-9-batch-2026-12-05.md` 、`chapter-10-batch-2026-12-06.md` 与 `chapter-12-batch-2026-12-06.md`。
