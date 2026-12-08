# 关系层（2026-12-05，KDS 16 + 候选谓词池）

## 契约

- 权威表：`predicates.yml` = 本机 `KDS/01-rules/predicates.yml` 的 **16 条**。
- 手册声明 44 条，但原始 44 条清单未提供；**28 条状态为 `unavailable`**，不凭推测补名。
- 类型映射：`kds-type-map.yml` 把 5 个考古文化卡从 my-agent 的 `term` 映射为 KDS 的 `culture`，只用于 domain/range 核对，不改变卡片 `type`。
- 候选谓词池：`predicates.candidates.yml`，6 条，状态 `candidate_status: pending_contract`。**不是 KDS 44 条的一部分，不得计入 44，不得用于 `formal_kds` 边。**
- 44 条本地扩展：`predicates.domain-extension.yml` 保留为历史文件，不再用于任何正式边。

## 当前状态（第 1–7 章全部入库后）

- `_candidates.json`：**70 条候选** —— 48 条 `formal_kds`、6 条 `candidate_predicate_pending`、12 条 `unsupported`（其中 10 条证据不足、2 条为谓词缺口 `predicate_gap`）、4 条 `blocked_endpoint`（缺具名端点）。
- `_reviews.jsonl`：70 条判读，逐条对应。
- `relations.json`：**48 条 `formal_kds`**，只使用 KDS 16。谓词分布：`creation` 38、`commission` 3、`preceded_by` 2、`collection` / `mentorship` / `named_after` / `discovered` / `technique_of` 各 1。
- `claim_scope` 分布（48 边）：`inferred_attributive` 23、`direct` 19、`direct_with_generalization` 1、未标 5。
- `relations_inverse.json`：0 条（KDS 的 inverse_label 未登记为可建边谓词）。
- `predicates.candidates.yml`：6 条候选谓词；未转正。
- 48 条边共触及 **85 张卡**（前 32 条 54 张 + 第 6 章 10 条新增 19 张 + 第 7 章 6 条新增 12 张，三段均无重叠）；其余 **425 张卡无正式关系**（83.3%）。第 7 章 147 张卡只带进 6 条边，是各章里比值最低的一段——原因见下文「第 7 章的三条判读要点」。

## 48 条正式边

### 第 1 章（4 条）

| 关系 | 谓语 | domain/range | 出处 | 备注 |
|---|---|---|---|---|
| 奥杜韦文化—奥杜韦峡谷 | named_after | culture → place | L38 | culture 由 `kds-type-map` 映射 |
| 路易斯·利基—奥杜韦文化 | discovered | person → culture | L38 | confidence low（工具概括为文化） |
| 休·昂纳—《世界艺术史》 | creation | person → publication | L130、L133 | 版权行三作者之一 |
| 约翰·弗莱明—《世界艺术史》 | creation | person → publication | L130、L133 | 同上 |

### 第 2 章（4 条）

| 关系 | 谓语 | domain/range | 出处 | 备注 |
|---|---|---|---|---|
| 乌鲁克文化—奥贝德文化 | preceded_by | culture → culture | L13、L31 | — |
| 二里岗文化—二里头文化 | preceded_by | culture → culture | L226 | — |
| 范铸法—二里头文化 | technique_of | procedure → culture | L224 | confidence low（probable） |
| 大都会艺术博物馆—苏美尔滚筒印 | collection | institution → work | L75 | 图注版权行是唯一来源 |

### 第 3 章（7 条，CC-01 裁决 B 由内容字段转入）

| 关系 | 谓语 | domain/range | claim_scope | 出处 |
|---|---|---|---|---|
| 希罗—《气体力学》 | creation | person → publication | inferred_attributive | L59 |
| 希罗—《折光仪》 | creation | person → publication | inferred_attributive | L59 |
| 希罗—《弹弩》 | creation | person → publication | inferred_attributive | L59 |
| 希罗—《力学》 | creation | person → publication | inferred_attributive | L59 |
| 希罗—汽转球 | creation | person → work | inferred_attributive | L59 |
| 菲隆—《力学纲要》 | creation | person → publication | direct | L170 |
| 波留克列特斯—执矛人 | creation | person → work | direct | L10 |

前 5 条原文以代词「他」起句，判读依据是同段前句主语「亚历山大的希罗（Hero，约10-70年）」，证据引文已上延至含主语；**不得用来支撑「希罗自述」这类更强断言**。后 2 条主语、谓语齐全。

### 第 4 章（11 条）

| 关系 | 谓语 | domain/range | 出处 | 备注 |
|---|---|---|---|---|
| 芒福德—《技术与文明》 | creation | person → publication | L22 | — |
| 卢西·史密斯—《家具简史》 | creation | person → publication | L229 | — |
| 阿米蒂奇—《工程社会史》 | creation | person → publication | L229 | — |
| 吉姆佩尔—《中世纪机器》 | creation | person → publication | L229 | — |
| 吉姆佩尔—《大教堂建造者》 | creation | person → publication | L229 | — |
| 培根—《论秘术之信》 | creation | person → publication | L89 | — |
| 格罗斯泰斯特—培根 | mentorship | person → person | L91 | 全库唯一师承边 |
| 维拉尔·德·奥内库尔—《素描集》 | creation | person → work | L105 | — |
| 凯泽—《战争防御工事》 | creation | person → publication | L32 | — |
| 林堡兄弟—《豪华时祷书》 | creation | person → work | L131 | — |
| **贝里公爵—《豪华时祷书》** | **commission** | person → work | L131 | 见下 |

`rel-berry-commission-tres-riches-heures` 的依据是 L131 的「开办书写室 + 招募林堡三兄弟 + 书以公爵命名」三重结构；原文**没有**「委托/订购」动词，判 `inferred_attributive`，是全库最值得复核的两条推断之一，note 里写了降级条件。

### 第 5 章（6 条）

| 关系 | 谓语 | domain/range | 出处 | 备注 |
|---|---|---|---|---|
| 沈括—《梦溪笔谈》 | creation | person → publication | L93 | direct |
| 黄庭坚—《廉颇蔺相如列传》 | creation | person → work | L100 | direct |
| 紫式部—《源氏物语》 | creation | person → publication | L133 | direct |
| 清少纳言—《枕草子》 | creation | person → publication | L133 | direct |
| 张旭—《古诗四帖》 | creation | person → work | L91 | inferred_attributive（原文「据传」） |
| 雷德侯—《一万件中国艺术品：模具与大批量生产》 | creation | person → publication | L252 | direct |

### 第 6 章（10 条）

| 关系 | 谓语 | domain/range | claim_scope | 出处 |
|---|---|---|---|---|
| 阿尔贝蒂—《论建筑艺术》 | creation | person → publication | direct | L42 |
| 韦罗基奥—铜质灯台 | creation | person → work | inferred_attributive | L54 |
| 塞里尼—盐罐 | creation | person → work | direct | L122 |
| **弗朗西斯一世—盐罐** | **commission** | person → work | inferred_attributive | L122 |
| 斯科德—《纽伦堡纪事》 | creation | person → work | direct | L207 |
| 丢勒—《度量的艺术，圆规和尺子》 | creation | person → publication | direct | L318 |
| 霍尔拜因—《死亡之舞》 | creation | person → work | inferred_attributive | L333 |
| 弗拉—《韵文圣诗》 | creation | person → work | direct | L341 |
| 托里—《鲜花遍野》 | creation | person → publication | direct | L462 |
| 奥班—大土耳其射石炮 | creation | person → work | direct | L694 |

三条推断说明：

- `rel-verrocchio-lamp`：源文**没有**「韦罗基奥制造」的直述句，委托句主语是梅蒂奇家族，灯台只是该段所列该工坊承接诸项委托之一，故判 `inferred_attributive`、confidence medium。
- `rel-francis-commission-salt-cellar`：靠 L120（弗朗西斯一世在位 1515—1547）＋ L122（「赞助了……塞里尼的一间大型工坊」＋「为国王完成了这件……作品」）两处拼接，源文**无**委托动词。**这是第 6 章最值得复核的一条**：若补入王室账簿或委托文书，应改判 `direct`。
- `rel-holbein-dance-of-death`：源文用「其《死亡之舞》系列」表所属，未用「创作」「绘制」，所属≠创作，故判 `inferred_attributive`。

### 第 7 章（6 条）

| 关系 | 谓语 | domain/range | claim_scope | 出处 |
|---|---|---|---|---|
| 萨哈贡—《新西班牙风物通志》 | creation | person → work | direct | L94 |
| 古阿曼·波马—《新历史与好政府》 | creation | person → work | direct_with_generalization | L162 |
| 莫利纳—《西墨双语词典》 | creation | person → publication | inferred_attributive | L168 |
| 富兰克林—《加入或灭亡》 | creation | person → work | direct | L371 |
| 李渔—《闲情偶寄》 | creation | person → publication | inferred_attributive | L460 |
| **沙贾汗—泰姬陵** | **commission** | person → work | inferred_attributive | L394 |

三条判读要点：

- `rel-shah-jahan-taj-mahal`：靠「这座宏伟的陵墓是他于1632至1648年间为其第三任妻子修建的」成立——主语承前句沙贾汗，「修建」的主体是君王本人，「为其第三任妻子」指明受益人。源文**无**「委托/下令/敕建」动词，君王「修建」即「命人营造」属语义外推，故判 `inferred_attributive`、confidence medium。**这是全库最值得复核的两条 commission 之一**（另一条是第 6 章弗朗西斯一世→盐罐），若补入莫卧儿宫廷账簿或敕令，应改判 `direct`。另记源文自身的不一致：正文作「1632至1648年间」，图注 L400 作「1632—1653 年」，两说并列保留。
- `rel-guaman-poma-nueva-coronica`：全库唯一一条 `direct_with_generalization`。「他的著作《新历史与好政府》」表所属，「作者用西班牙语创作了1,200页的散文」提供创作动词，两处同段、指代无歧义；但「创作了散文」的对象是书稿正文而非「该书」这个物件，属由正文推广到整部著作，故不判 `direct`。
- `rel-li-yu-xianqing-ouji`：scope 与 confidence 在此有意分开——「在作品《闲情偶寄》中」只表所属、无著述动词，scope 按句法判 `inferred_attributive`；但 L462 译者注「原文出自李渔《闲情偶寄·器玩部》」是源文自带的书目确证，故 confidence 取 high。scope 记句法强度，confidence 记可信度，两者不合并。

第 7 章 147 张卡只带进 6 条边，比值是各章最低，原因不在漏做而在语料性质：该章大量篇幅讲的是**印本的流传与样式的影响**（谁印了谁的书、谁参照谁的设计），而 16 条谓词里既无「出版/印制」项，`creation` 的 range 又不含 term（字体、文字系统、船型、兵器形制），这类关系只能登记为缺口。详见批次报告 `processing/chapter-7-batch-2026-12-05.md` 的「谓词缺口」节。

## 6 条候选谓词（pending，未转正）

KDS 16 未登记对应谓词；按手册 §8.5 进入候选关系池。它们**不是** KDS 44 条中的成员。

| 关系 | 候选谓语 | domain/range | 证据要点 |
|---|---|---|---|
| 阿希雷姆石棺—腓尼基字母 | bears_inscription_in | work → term | L124 直接支持石棺承载铭文 |
| 摩亨佐达罗—印度河流域文明 | part_of | place → term | L183、L191 支持城市属于文明/文化整体 |
| 纸莎草纸制作—埃及 | used_in | procedure → place | L136 支持该工艺在埃及使用 |
| 阿希雷姆石棺—阿希雷姆 | owned_by | work → person | L119/L124 直接说“国王阿希雷姆的石棺” |
| 鼎—范铸法 | made_with | term → procedure | L224 说范铸法；L230 只把鼎列为器型，属推断 |
| 丰收者陶罐—米诺斯 | made_by_culture | work → term | L171 支持米诺斯工匠制作礼器、陶罐为例证 |

## 12 条证据不足（unsupported）

| 关系 | 谓语 | 章 | 为什么不是“只缺谓词” |
|---|---|---|---|
| 图坦卡蒙王座—图坦卡蒙 | depicts | ch2 | L148 只说法老与王后，未具名图坦卡蒙 |
| 哈拉帕文化—印度河流域文明 | part_of | ch2 | L183 只说哈拉帕文化发展出城市，未说它是印度河流域文明的一部分 |
| 卡迭石之战—埃及 | involved | ch2 | L89 的参与者是“埃及人”，不是地点“埃及”；端点类型不匹配 |
| 秦始皇—兵马俑 | commission | ch5 | L19 只说「西安帝陵的发现就证明了这个事实」——俑坑属于帝陵是语境，原文无委托动词 |
| 孝谦天皇—经文卷轴 | commission | ch5 | L113 的「命令」对象是「放于木塔」与分发，不是制作 |
| 克伯格—《纽伦堡纪事》 | creation | ch6 | 源文关系是「出版商」而非创作者；语料里从未把印工写成作者 |
| 路德—《九十五条论纲》 | creation | ch6 | 源文用「钉上」描述张贴，未说撰写；张贴不是创作 |
| 古腾堡—《古腾堡圣经》 | creation | ch6 | 源文把成书归于福斯特与舍弗的合伙公司，不归于古腾堡；不据书名建边 |
| 阿克巴—《艾穆孜纳玛》 | commission | ch7 | 源文只说「在这间工坊里，最雄心勃勃的作品可能就是插图手抄本《艾穆孜纳玛》」，与「他为画师们修建了画室」之间没有把作品归到阿克巴名下的语法链，且「可能就是」是源文自带的模糊限定 |
| 光悦—《伊势物语》 | creation | ch7 | 二人是刊行者（「他们的书籍根据印刷所在地命名」），《伊势物语》是平安朝古典文本；图注 L530 的署名同属刊行归属 |
| 世宗—谚文 | creation | ch7 | **双重不成立**：源文只写「召集了一众学者研究书写文字的简化」与「他推广了……拼音字母」，既无「创制」也未归给一人；且 term 不在 `creation` 的 range 内。判读 kds_status 记 `predicate_gap` 而非 `evidence_insufficient` |
| 米尔·阿里—纳斯赫体 | creation | ch7 | 「纳斯塔利字体……的传奇创造者米尔·阿里」是直陈，但对象是字体（term），`creation` 的 range 不含 term。kds_status 记 `predicate_gap` |

## 4 条端点缺失（blocked_endpoint）

| 关系 | 谓语 | 章 | 阻断原因 |
|---|---|---|---|
| （缺具名委托人）—《死亡之书》 | commission | ch2 | 三章共 5 处「委托/为…制作」的主语全是阶层（富人 / 上层社会 / 王室），`domain=[person]` 找不到具名人物。对象端点已建卡，`blocked_by=[missing_subject_card]` |
| 梅蒂奇家族—铜质灯台 | commission | ch6 | 原文确有「委托任务」且对象具体，但委托人是**赞助人家族**而非具名个人；同行的洛伦佐·德·梅蒂奇只与三角旗、横幅相关，不能顶替家族承接。`blocked_by=[missing_subject_card, subject_not_a_person]` |
| 穆特菲卡—《国家的秩序》 | creation | ch6 | 源文「自己的一本书」可成立作者关系，但该书未立卡。`blocked_by=[missing_object_card]`；补建 `units/publications/order-of-states` 后可直接改建边 |
| 千利休—朝次郎茶碗 | commission | ch7 | 委托动词明确（「千利休还请了制瓦师朝次郎……制作了特殊的手造茶碗」），但对象是「茶碗」这一器类，本批未为任何单件具名茶碗立 work 卡。`blocked_by=[missing_object_card]` |

## 卡片回写

- `render_relations.mjs` 把正式边、候选谓词关系与证据不足候选回写到卡片「关系」节，但它只覆盖 `involved` 这份**手写清单**里的卡（第 1–3 章那批，约 30 张）。第 4 章以后新增的卡不在其中。
- 因此第 4–7 章的卡片「关系」节里写的是**本批判读的结论性说明**（由 `build_chN.mjs` 从规格的 `relations_note` 生成），不逐条列边 ID；要查某张卡的全部边，以 `relations.json` 与 `_candidates.json` 为准。
- 这一分工是有意的：判读理由（为什么这条能建、那条只算候选）比边 ID 清单更有信息量，而边与端点可以随时从两件套里反查；但**代价**是 `render_relations.mjs` 的 `involved` 清单又成了本库那个「写死的清单」bug 家族的一员——新增章节的卡不会被它回写，也不会报错。
- 卡片关系区分三段：**正式关系（KDS 16）**、**候选谓词（未转正）**、**关系候选（证据不足或端点缺失，未建边）**。
- 卡片不把候选关系当正式事实。

## 边界

- 不能声称 44 条已完成；KDS 原始 44 条缺失，28 条 `unavailable`。
- `formal_kds` 不等于外部核实；所有边仍为单源。
- 6 条候选谓词同属 `book_world-design-history` 一个独立性组，未达“跨 3 来源”晋升门槛；原始 44 条也未提供，无法判断是否为已有谓词的别名。
- **第 5 章暴露的谓词缺口**：发明者→procedure（蔡伦→纸、毕昇→活字、王祯→字盘、阿育王→婆罗米文法令）在 16 条里无对应项——`creation` 的 range 只到 work / publication。这些只在各卡 `relations_note` 记明，**不借 `creation` 硬凑边**。
- **第 6 章扩大同一缺口**：① 发明者→term（沙阿·库鲁→萨兹风格、胡萨姆·卢米→迪瓦尼体）；② 出版者→印本（克伯格、阿尔都斯、卡克斯顿），16 条谓词无「出版/印制」项；③ 任职／受雇（韦罗基奥→梅蒂奇工坊、勒·布朗→哥布林厂）；④ 委托人是家族或群体时 `commission` 的 `domain=[person]` 无法承载（与 ch2「一些富人」同源）。
- **第 7 章把同一缺口推到最大**：① 出版/印制关系在本章重复出现 7 次以上（克伦伯格、帕布洛、欧恰特、里卡多、哈布雷、戴、邓拉普→各自印本），16 条谓词仍无对应项；② 创造者→term 又添 3 例（世宗→谚文、米尔·阿里→纳斯赫体、卡斯隆→卡斯隆体）；③ 委托对象为器类时 `commission` 的 `range=[work, publication]` 无法承载（千利休→朝次郎茶碗）。本章 147 张卡只带进 6 条边，是各章最低比值，原因在此而非漏做。
- 逆边未生成，因为 `precedes`、`discovered_by`、`name_source_of`、`uses_technique` 只是 inverse_label，不在 16 条可建边谓词中。

## 检查

```powershell
node .tools\check_relations.mjs
```

期望输出：

```text
kds_predicates=16 candidate_predicates=6 relation_candidates=59 reviews=59 supported=42 pending=6 unsupported=8 blocked=3 formal_edges=42 inverse_edges=0
kds_status covered=42 candidate_predicate=6 evidence_insufficient=8 endpoint_missing=3
relation-check: OK (KDS 16 formal + 6 candidate predicates; no candidate promoted to formal)
```

边数不是写死的：脚本按候选池 `status=formal_kds` 派生期望值，再与 `relations.json` 双向核对；删边或加边未登记都会报错。
