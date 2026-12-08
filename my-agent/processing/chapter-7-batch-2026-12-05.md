# 第 7 章批量建卡报告（2026-12-05）

## 范围

- 来源：用户提供的 MinerU 版 [full.md](../../sources/world-design-history-ch7/full.md)，原文件名 `7.md`
- SHA-256：`1D442012E2822C6F047A802F88F1C7323B431085DC39214E62FD6F33512AB2CD`
- 行数：640（按 `split(/\r?\n/)` 计；`wc -l` 计 639 条换行，**文件末尾无换行**）；字符数：42,212；字节数：82,851
- 状态：`provided_transcription_unreviewed`；无 PDF、无页级映射（`pages: null`，`line_map_status: unavailable_in_mineru_markdown`）
- 源记录：[source-record.json](chapter-7/source-record.json)（11 条 notes）；页映射 [page-map.json](../../sources/world-design-history-ch7/page-map.json)；校验器 `.tools/check_source_ch7.mjs`
- 候选清单：[type-candidates.json](chapter-7/type-candidates.json)，147 项全部 `approved_for_drafting`
- 类型发现：[type-discovery.json](chapter-7/type-discovery.json)，329 条启发式信号（未经人工确认为实体）
- 建卡规格：`knowledge/batch/specs-ch7/ch7-batch-{a,b,c,d,e,f}.json`（16 + 27 + 29 + 27 + 35 + 13）
- 批次清单：`knowledge/batch/ch7-manifest.json`
- 建卡脚本：`.tools/build_ch7.mjs`（引文逐字 fail-closed 校验 + 跨章撞名守卫）
- 候选派生脚本：`.tools/build_ch7_candidates.mjs`
- 关系注入脚本：`.tools/add_ch7_relations.mjs`（含**引文自检**，见下）；CC-01 登记 `.tools/add_ch7_cc01.mjs`
- 结构生成脚本：`.tools/build_ch7_structure.mjs`（13 个 Topic + 4 个 Theme；每张卡必须恰好进一个 Topic，否则抛错）

## 结果

| 项 | 数量 |
|---|---:|
| 卡片 | 147 |
| 证据行 | 405 |
| 陈述判读 | 405，全部 `supported` |
| 状态 | 147 张全部 `source_backed` |
| 全库合计 | 510 卡 / 1,793 证据行 |

类型分布：term 44、person 44、publication 24、work 9、polity 9、place 7、institution 7、culture 3。

（全库类型分布见 `check_coverage` 输出：term 156、person 157、publication 59、work 41、institution 29、place 21、polity 20、culture 18、procedure 7、event 2。第 7 章**没有 `procedure` 与 `event` 卡**：铸字、活字、乐烧、铸剑等工艺在源文中都以技术名出现而未成段描述工序，故按 term 建卡；征服、开国、应仁之乱等事件只作背景句，未展开过程。两类均为**未建**而非判定不重要。）

证据行由 424 降至 405：19 个字段因 CC-01 裁决 B 从内容层移除（6 个 creator/commissioner/author + 13 个史料层 author），详见下节。

## 卡片清单（按新 Topic 归组）

- **大西洋非洲的王国、行会与宫廷器物**（10）：贝宁王国、奥巴、贝宁行会、刚果王国、阿桑特王国、库马西、阿桑特铜砝码、非洲头枕、弯臂椅、埃斯皮孟座椅
- **美洲的征服与物质遗存**（15）：阿兹特克帝国、印加帝国、特诺奇蒂特兰、库斯科、科尔特斯、皮萨罗、太阳石、阿兹特克陶器、urpu、paccha、icipalli、quipu、quipucamayoc、玛雅抄本、龙舌兰纸
- **殖民地的手稿、双语出版与印刷工坊**（18）：萨哈贡、《新西班牙风物通志》、古阿曼·波马、《新历史与好政府》、拉丁美洲殖民行会、克伦伯格、帕布洛、卡萨·德·胡安·克伦伯格、《成人手艺指南》、埃斯皮诺萨、莫利纳、《西墨双语词典》、欧恰特、里卡多、巴拉圭耶稣会印刷所、达·丰塞卡、哈布雷、《哈瓦那公报》
- **英属北美的定居、工具与家具样式**（13）：桦皮舟、阿尔冈昆、圆锥形帐篷、特林吉特、詹姆斯敦、罗利、杰尼根、新英格兰清教徒、改良斧、摇篮镰刀、威廉—玛丽式、安妮女王式、温莎椅
- **北美的印刷所、报纸与政治图像**（16）：戴、剑桥印刷所、《海湾圣诗》、卡斯隆、卡斯隆体、哈里斯、《公共事件报》、坎贝尔、《波士顿新闻信》、布拉德福德、《纽约公报》、富兰克林、《宾夕法尼亚公报》、《加入或灭亡》、《独立宣言》、邓拉普
- **莫卧儿宫廷的工坊、手抄本与陵墓**（10）：莫卧儿王朝、阿克巴、贾汉吉、沙贾汗、《艾穆孜纳玛》、阿克什米尔、米尔·阿里、纳斯赫体、坚达尼、泰姬陵
- **印度—欧洲贸易、家具与印刷**（8）：印欧混血家具、奇彭代尔、谢拉顿、苏拉特、哈比卜、印花布、果阿印刷所、泰米尔金属活字
- **明清宫廷：瓷器、内务府与文人室内**（9）：明朝、清朝、青花瓷、景德镇、内务府、官帽椅、李渔、《闲情偶寄》、暖椅
- **日本的武家政权、刀与火枪**（13）：足利尊氏、室町幕府、座、战国时代、织田信长、丰臣秀吉、德川家康、安宅船、朱印船、打刀、太刀、大小刀、日本火绳枪
- **茶道、乐烧与家纹**（6）：加藤四郎左卫门、濑户窑、千利休、乐烧、朝次郎、家纹
- **日本的印刷、物语版本与浮世绘**（11）：《平家物语》、本阿弥光悦、角仓素庵、《伊势物语》、长崎耶稣会印刷所、浮世绘、北斋、广重、写乐、佩里、《神奈川条约》
- **朝鲜的金属活字与谚文**（5）：朝鲜金属活字、《直指》、朝鲜印刷署、世宗大王、谚文
- **第 7 章的史料层**（13，元层）：西贝尔《非洲家具与室内饰物》、米勒《安第斯艺术》、贝穆德斯《图形与国家风格》、奥斯瓦尔德《美洲出版印刷》、波特《现代黑人艺术》、普罗斯《美国设计伦理》、瑞瑟《英属北美印刷业的第一个百年》、斯托克斯塔德《艺术史》、柯沙文《印度印刷与出版史》、普里奥尔卡《印度出版社》、波林纳与汉德勒《住房的好伙伴》、科尼克基《日本图书》、罗兰《耶稣会出版社在日本》

## 关系层：新增 11 条候选（6 正式 + 5 非正式）

| 边 | 谓词 | claim_scope | 判定依据 |
|---|---|---|---|
| 萨哈贡 →《新西班牙风物通志》 | creation | **direct** | 「最终写成《新西班牙风物通志》」 |
| 古阿曼·波马 →《新历史与好政府》 | creation | direct_with_generalization | 「他的著作……」＋「作者用西班牙语创作了1,200页的散文」，「创作」的对象是书稿正文 |
| 莫利纳 →《西墨双语词典》 | creation | inferred_attributive | 「莫利纳 1571 年的《西墨双语词典》」，所属≠创作 |
| 富兰克林 →《加入或灭亡》 | creation | **direct** | 「他在1754年创作了此漫画」 |
| 李渔 →《闲情偶寄》 | creation | inferred_attributive | 「在作品《闲情偶寄》中」无著述动词；译者注提供书目确证，故 confidence 取 high |
| 沙贾汗 → 泰姬陵 | commission | inferred_attributive | 「他……为其第三任妻子修建的」，无委托动词 |
| 阿克巴 →《艾穆孜纳玛》 | commission | —（`unsupported`） | 源文只说「工坊里最雄心勃勃的作品」，无委托动词，且「可能就是」自带限定 |
| 千利休 → 朝次郎茶碗 | commission | —（`blocked`） | 委托动词明确（「请了……制作」），但对象是器类，未立单件 work 卡 |
| 光悦 →《伊势物语》 | creation | —（`unsupported`） | 二人是刊行者，非《伊势物语》文本作者 |
| 世宗 → 谚文 | creation | —（`predicate_gap`） | 源文「召集……研究」＋「推广」，无「创制」；且 term 不在 creation 的 range 内 |
| 米尔·阿里 → 纳斯赫体 | creation | —（`predicate_gap`） | 「传奇创造者」为直陈，但 term 不在 range 内 |

全库关系层：**48 条正式边**（ch1 4 / ch2 4 / ch3 7 / ch4 11 / ch5 6 / ch6 10 / ch7 6），**70 条候选**（48 formal_kds + 6 pending + 12 unsupported + 4 blocked_endpoint）。

谓词分布：`creation` 38、`commission` 3、`preceded_by` 2、`named_after`／`discovered`／`collection`／`mentorship`／`technique_of` 各 1。
claim_scope 分布：`inferred_attributive` 23、`direct` 19、`direct_with_generalization` 1、未标 5（ch1–ch3 早期边）。

### 本章最值得复核的一条

`rel-shah-jahan-taj-mahal`（沙贾汗 → 泰姬陵，commission）。成立靠两点拼接：主语承前句的沙贾汗，「这座宏伟的陵墓是他于1632至1648年间为其第三任妻子修建的」——「修建」的主体是君王本人，「为其第三任妻子」指明受益人。源文**无**「委托/下令/敕建」动词；汉语里君王「修建」通常即「命人营造」，但这是语义外推，故判 `inferred_attributive`、confidence medium。若补入莫卧儿宫廷账簿或敕令，应改判 `direct`。

它与第 6 章的 `rel-francis-commission-salt-cellar` 构成全库仅有的两条「靠外推成立的 commission」，复核时应一起看。

## CC-01（创作者/委托人/收藏只进关系层）：本章新增 19 条实例

| 卡片 | 字段 | 去向 |
|---|---|---|
| 《新西班牙风物通志》 | `creator` | `edge_built` → `rel-sahagun-historia-general` |
| 《新历史与好政府》 | `creator` | `edge_built` → `rel-guaman-poma-nueva-coronica` |
| 《加入或灭亡》 | `creator` | `edge_built` → `rel-franklin-join-or-die` |
| 泰姬陵 | `commissioner` | `edge_built` → `rel-shah-jahan-taj-mahal` |
| 《西墨双语词典》 | `author` | `edge_built` → `rel-molina-vocabulario` |
| 《闲情偶寄》 | `author` | `edge_built` → `rel-li-yu-xianqing-ouji` |
| 13 部史料层著作（文献综述 L551） | `author` | `endpoint_missing` ×13（15 个端点，其中《住房的好伙伴》两位作者） |

19 个字段已从内容层删除，卡内 `relations_note` 与描述保留说明。登记表累计 **42 条实例**：`edge_built` 23、`absent_recorded` 4、`endpoint_missing` 15。

史料层这一批值得单独说明：13 位作者都是现代学者（元层 `source_author`），本库未为其立 person 卡。按裁决 B 同样不能留在内容层，故全部登记为 `endpoint_missing`——作者信息不丢，只是暂时无处安放；一旦补卡，`check_contract_conflicts` 会因「端点卡已存在」报错，逼着改建 creation 边。

## 谓词缺口（本章重复暴露，均为「不硬凑」的结果）

| 源文关系 | 为什么没建边 |
|---|---|
| 克伦伯格、帕布洛、欧恰特、里卡多、哈布雷、戴、邓拉普 → 各自印本 | 源文关系是「出版/印制/发行」，16 条谓词**无「出版」项**（第 6 章同一缺口，本章重复 7 次以上） |
| 世宗 → 谚文、米尔·阿里 → 纳斯赫体、卡斯隆 → 卡斯隆体 | `creation` 的 range 只到 work/publication，**term 不在契约内** |
| 长谷川等伯式「任职/受雇」在第 7 章的对应项：光悦 → 嵯峨本工坊、阿克什米尔 → 阿克巴宫廷 | 无「任职」谓词（第 5、6 章同一缺口） |
| 信长 → 安宅船 | 「下令建造」属委托，但对象是 term 层船型 |
| 李渔 → 暖椅 | 源文「他设想了」，是设想而非存世作品，判证据不足 |

## 结构层：13 个新 Topic、4 个新 Theme

| 新 Theme | 含 Topic | 卡数 |
|---|---|---:|
| 大西洋世界：非洲王国与美洲征服 | 大西洋非洲 / 美洲征服 | 25 |
| 殖民地美洲：手稿、印刷与家具 | 拉美手稿印刷 / 北美工艺 / 北美报纸 | 47 |
| 莫卧儿与明清：宫廷工坊与出口工艺 | 莫卧儿宫廷 / 印度贸易家具 / 明清宫廷 | 27 |
| 日本与朝鲜：武家、茶道与印刷 | 武家政权 / 茶道陶瓷 / 印刷浮世绘 / 朝鲜活字 | 35 |

史料层 13 张卡不进本章历史 Theme，另立 `topic-early-modern-sources-ch7` 挂到既有 `theme-source-apparatus`（元层）。

全库结构层：**1 Domain / 2 Dimension / 18 Theme / 55 Topic / 516 成员**（510 张卡全覆盖；`topic-tool-origins` 与 `topic-writing-records` 各挂两个 Theme，故 Theme 侧 Topic 引用数是 57 而非 55；5 张卡多归属，多出 6 条成员关系，故成员数 516 ≠ 卡数 510，去重后仍是 510）。

### 一处必须写明的编辑处置

**源文第 7 章没有「非洲」小节。** 贝宁、刚果、阿桑特三个王国与三件器用（头枕、埃斯皮孟座椅、弯臂椅）全部落在 `## ·简介`（L6）之下（L16—L54），前面是「欧洲人到来之前」的引子，紧接着才是 `## ·拉丁美洲`（L56）。

结构层把这 10 张卡从「简介」里提出来单立 `topic-atlantic-african-kingdoms`，并与美洲征服合成 `theme-atlantic-world-encounter`——这是**编辑层的重组**，理由是照小节切会让非洲内容无处安放，或被迫塞进「简介」这种不是节的节。它不得反过来被读成「源文把非洲单列成章」的证据；`source-record.json`、Topic 与 Theme 的边界段、Domain 的边界段三处都写了同一条说明。

## 覆盖率与未覆盖段落

正文行（≥15 汉字）111 行中 89 行被引，**80.2%**（对照：第 6 章 62.9%、第 5 章 73.4%、第 4 章 54.5%）。第 7 章比例偏高有客观原因：本章近三成篇幅是书影排字与英文书目残条，不计入「正文行」分母。

未覆盖的 22 行中，成段的实质内容有：

- L8—L14：全章引子——国际贸易网络、奴隶贸易、殖民主义与贸易扩张同步、莫卧儿与英属印度、中国的朝贡式贸易、日本的白银与锁国、17 世纪后期英国成为霸主
- L35：非洲工匠的性别分工（锻工木工为男性、陶工织工为女性）与「工匠不愿在形制上创新」的判断
- L52：芦苇／纸莎草／竹子编织的垫子
- L62：征服之后新西班牙手工艺「首先满足当地西班牙上流人士需要，而非大规模出口」
- L208、L222、L226：土著设计思想被美国制造商吸纳；工具改良与易用性；殖民地社会角色扩展后对精致家具的需求
- L283：18 世纪二三十年代印刷业急速扩张、费城与纽约成为印刷中心、字体从英荷进口
- L373、L386：富兰克林的广告版面革新（分栏、留白、分隔线、图片式广告、页眉）
- L446：明清家具「更多为满足国内消费而不销往国外」
- L466、L480：镰仓幕府的权力转移；铸剑师沿用平安炼钢技艺并设计弯刀新样式
- L501、L513：日本寺院印刷的经费门槛；德川时代木刻印刷的工序分工（雕版、印刷、装订）
- L535：德川幕府之前日本与中国明朝、朝鲜、欧洲的贸易

图注三行（L90 羽蛇神图、L381《加入或灭亡》图、L412 古吉拉特嵌骨橱柜）有内容但未单独立卡，属**可补缺口**，登记在此而不据邻近内容推断补写。

## 源文噪声与处理

`source-record.json` 登记了本章的结构性困难，处理方式均为「不用、不改字」：

1. **全局结构异常**：无「非洲」小节（见上节）
2. 六段书影排字未建卡：L105–L130 纳瓦特尔语书页 OCR、L137–L160 拉丁文题献诗、L194–L204《Lintrium conficiendorum ratio》弗吉尼亚独木舟拉丁页、L252–L274《海湾圣诗》标题页、L289–L363《独立宣言》英文 OCR（75 行）、L515–L526 日文书页乱码
3. 三个非小节标题：`## 11070`（L103，**书影页码被 MinerU 识成二级标题**）、`# Lintrium conficiendorum ratio`（L186）、`# IN CONGRESS…`（L289）——后两个是 1 级标题，不参与 `##` 判定
4. 小节名在正文与文献综述重复（`## 非洲`／`## 拉丁美洲`／`## 美洲殖民地` 等各出现两次），须靠行号区分
5. 版面切裂：L96「菲利佩·古阿曼·波马·德·阿亚拉（Felipe」被切成孤行，续在 L162；L203–L204 图注切断上句，L206 以「和装备等都是她们装饰的对象。」起句；L375→L386、L414→L416 断行；L482 首字符是页码「165」
6. L551 为中文文献综述段，是本库少见可直接建 `source_publication` 卡的材料；L553–L640 英文书目残条未建卡
7. 行数按 `split` 计 640 而非 `wc -l` 的 639（文件末尾无换行）

`## 11070` 这条假标题另有技术后果：`build_ch7_candidates` 若照「最近上位 `##`」直取，L162 的古阿曼·波马会被判进这个不存在的节。故清单增加 `non_section_headings` 声明，`scripts/validate_type_candidates.mjs` 据此跳过；声明本身也校验「必须真的在源文里逐字存在」，否则错一个字符就等于静默关掉 section 守卫（两条测试见 `tests/type_candidates.test.mjs`）。

## 建卡阶段发现并订正的错误

| 问题 | 处理 |
|---|---|
| 14 处引文错行（B 3 处 `carlos-habre`、C 9 处、D 2 处） | 读原文逐处核对后改 span；教训：**行号必须读原文确认，不能靠段落偏移推算** |
| 6 处字段名不在 schema（`dimensions`、`format`×2、`significance`、`cultural_context`、`significance`） | 改挂合法字段（`examples`／`pages`／`publication_type`／`source_interpretation`），不新增自定义字段 |
| `elbow-chair.related_terms` 的 scope 写 `inferred_attributive` | 证据层枚举是**5 值**（`entity_identity_only` / `basic_fact` / `bibliographic_fact` / `source_claim` / `interpretive_claim`），无此值；改 `source_claim`。同时把 `.tools/_check_fields.mjs` 的词表从卡片层 9 值改成证据层 5 值——闸口词表用错等于没闸 |
| `gerrit-jensen` 跨章撞名 | 第 6 章已建卡，本章删除该卡，改在 `william-and-mary-style.relations_note` 记跨章引用 |
| `build_ch7.mjs` 的撞名守卫不幂等 | 守卫把本章自己的 `ch7-manifest.json` 也扫了进去，重跑必然自我撞名；改为排除 `SELF_MANIFEST` |
| `rel-koetsu-ise-monogatari` 端点写成 `units/publications/ise-monogatari` | 《伊势物语》按 work 建卡，端点路径错，`check_relations` 报 missing card；已改 |
| 3 条关系层引文**凭印象写成源文没有的句子** | 「他请瓦工长次郎制作茶碗」「世宗大王主持创制了谚文」「本阿弥光悦与角仓素庵合办的出版物」——`add_ch7_relations.mjs` 新增引文自检（`evidence` 按「……」切段后须在 `source_span` 命中行内逐字出现）在建边前拦下，随后按 L492／L545／L509 的原文重写 |
| 源文自身纪年矛盾未察觉 | L10 作「莫卧儿王朝（Mughal, 1526—1857年）」，L392 作「（1556—1707年）」——原卡 `gaps` 只对比了「通行纪年」，未发现**同一章内两说并存**；已改为并列登记，两处照录不取舍 |

## 检查器与测试

11 个检查器全绿（`check_coverage` / `check_pilot` / `check_status` / `check_structure` / `check_relations` / `check_contract_conflicts` / `check_source_ch3` / `ch4` / `ch5` / `ch6` / `ch7`），node 测试 **37/37**，python 模板测试 4/4，KDS 测试 26/26。

node 测试由 34 增至 37 的原因：`tests/type_candidates.test.mjs` 新增两条守卫（`non_section_headings` 生效、错字声明必须报错），并把 chapter-7 加进章表——该表的旧守卫「磁盘上每份 `processing/chapter-N/type-candidates.json` 都必须出现在测试章表里」在加入第 7 章前**确实会先失败**，这是它该有的行为。

## 图谱

`reports/graph-data.json` 重建：510 卡 / 55 主题 / 18 主题群 / 2 分析轴 / 1 领域，48 条正式关系，`dangling_edges: 0`。

- 分层版：55 个主题按「每行 ≤8 个且行宽 ≤1720」装箱后为 **7 行（8+8+8+8+8+8+7）**，VW **1602**、VH 4174、BAND_REF 594。默认缩放由宽度约束决定：1400 宽窗口 **83.9%**、1600 宽 **95.9%**、1920 宽 **115.1%**（这三个数是按模板 `fit()` 公式复算的，不是目测）。
- 力导向版：586 个节点（510 卡 + 55 主题 + 18 群 + 2 轴 + 1 域），639 条线 = 48 正式关系 + 510 归属 + 6 辅助 + 75 层级（域→轴 2 + 轴→群 18 + 群→题 55）。**缩放比例仍未实测**——它是 240 帧退火后的实际包围盒决定，无浏览器可用（playwright 被安全策略拦截），此处不编造百分比。
- 主入口 `reports/knowledge-graph.html` 1,562 KB，三张 HTML 均已重建。

## 产物

- 卡片 147 张 → `knowledge/units/<type>/`
- 证据表 147 份 → `knowledge/evidence/<type>/`
- 证据行判读 → `knowledge/evidence/_ch7_review.yml`；陈述判读 → `_ch7_claim_reviews.jsonl`（已由 `merge_reviews.mjs` 并入库级两件套）
- 关系层 → `knowledge/relations/relations.json`（48 边）、`_candidates.json`（70）、`_reviews.jsonl`（70）
- 契约冲突登记 → `processing/contract-conflicts.json`（CC-01 42 条实例）
- 结构层 → `knowledge/structure/topics/`（13 新增）、`themes/`（4 新增）
- 图谱 → `reports/graph-data.json`、三张 HTML
