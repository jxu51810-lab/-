# 第 6 章批量建卡报告（2026-12-05）

## 范围

- 来源：用户提供的 MinerU 版 [full.md](../../sources/world-design-history-ch6/full.md)，原文件名 `6.md`
- SHA-256：`C7046FBE50DFDBB41586F065E578708AC40D1C7793C439C0C142CA92372E5649`
- 行数：879（按 `split(/\r?\n/)` 计；`wc -l` 计 878 条换行，因文件末尾带换行）；字符数：65,278；字节数：131,946
- 状态：`provided_transcription_unreviewed`；无 PDF、无页级映射（`pages: null`，`line_map_status: unavailable_in_mineru_markdown`）
- 源记录：[source-record.json](chapter-6/source-record.json)；页映射 [page-map.json](../../sources/world-design-history-ch6/page-map.json)；校验器 `.tools/check_source_ch6.mjs`
- 候选清单：[type-candidates.json](chapter-6/type-candidates.json)，119 项全部 `approved_for_drafting`
- 类型发现：[type-discovery.json](chapter-6/type-discovery.json)，496 条启发式信号（未经人工确认为实体）
- 建卡规格：`knowledge/batch/specs-ch6/ch6-batch-{a,b,c,d,e}.json`（17 + 20 + 22 + 31 + 29）
- 批次清单：`knowledge/batch/ch6-manifest.json`
- 建卡脚本：`.tools/build_ch6.mjs`（引文逐字 fail-closed 校验）
- 候选派生脚本：`.tools/build_ch6_candidates.mjs`
- 结构生成脚本：`.tools/build_ch6_structure.mjs`（12 个 Topic + 4 个 Theme；每张卡必须恰好进一个 Topic，否则 assert 失败）

## 结果

| 项 | 数量 |
|---|---:|
| 卡片 | 119 |
| 证据行 | 316 |
| 陈述判读 | 316，全部 `supported` |
| 状态 | 119 张全部 `source_backed` |
| 全库合计 | 363 卡 / 1,388 证据行 |

类型分布：person 58、term 25、institution 13、publication 11、work 10、procedure 1、polity 1。

（全库类型分布见 `check_coverage` 输出：term 112、person 113、publication 35、work 32、institution 22、culture 15、place 14、polity 11、procedure 7、event 2。第 6 章没有 `place`／`culture`／`event` 卡：源文对城市的描述都附在机构与器物上（威尼斯、伊斯坦布尔、纽伦堡、安特卫普均未单独成段），人群描述（如「一些富人」「宫廷画坊的匠人」）均为群体而非文化实体，事件（如 1453 年攻城）只作背景句出现而未展开过程——三类均为**未建**而非判定不重要，可补。）

## 卡片清单（按新 Topic 归组）

- **绘图、工坊与「设计」的确立**（9）：工坊 bottega、素描 disegno、瓦萨里、汉兰达、阿尔贝蒂、《论建筑艺术》、韦罗基奥、韦罗基奥铜质灯台、达·芬奇
- **机械图册、劳动分工与科学的新位置**（5）：拉梅利《多样人工机械》、荣卡《机械博览》、佩蒂、培根、伽利略
- **宫廷赞助与奢侈品制造**（15）：弗朗西斯一世、塞里尼、塞里尼盐罐、科博特、哥布林厂、勒·布朗、布勒、布勒风格、慕拉诺玻璃、卡索奈长箱、雕花立橱、修士椅、无双柜、高脚橱柜、简森
- **远洋船型与国家造船产能**（4）：卡拉维尔、克拉克、快速平底船、威尼斯军械厂
- **特许公司、航海赞助与全球商品**（4）：航海家亨利、哥伦布、荷兰东印度公司、英国东印度公司
- **美因茨的活字：技术、合伙与第一批印本**（10）：古腾堡、金属活字印刷（procedure）、舍弗、福斯特、古腾堡《圣经》、凹雕术、克伯格、《纽伦堡纪事》、斯科德、乌戈穆特
- **印刷、宗教改革与新的公众**（10）：路德、《九十五条论纲》、克拉纳赫、丢勒、《度量的艺术》、霍尔拜因、《死亡之舞》、弗罗本、伊拉兹马斯、欧普瑞纳斯
- **罗马体、斜体与字模的南传**（13）：斯温海姆、帕纳茨、苏比亚克修道院、罗马字体、辛尼巴蒂、弗拉、《韵文圣诗》、简森、阿尔都斯、阿尔丁出版社、格里夫、斜体字、《寻爱绮梦》
- **印刷网络：法国、低地国家与英伦**（20）：艾斯提艾尼、托里、《鲜花遍野》、加拉蒙蒂、皇家罗马字体、格朗让、卡克斯顿、《坎特伯雷故事集》、《亚瑟之死》、普拉丁、艾尔塞维尔家族、克罗姆博格、嘉顿、鲍姆博格、松奇诺印刷厂、菲尔字体、库朗特、《伦敦宪报》、拉特多特、菲斯特
- **奥斯曼宫廷：工匠团体、瓷砖与金属工艺**（12）：奥斯曼帝国、穆罕默德二世、托普卡皮宫殿、苏莱曼大帝、Ehl-i-Hiref、萨兹风格、沙阿·库鲁、卡拉·梅米、伊兹尼克瓷砖、穆拉萨、火盆、亚塔安弯刀
- **奥斯曼的火器、铸造厂与海军**（5）：奥班、大土耳其射石炮、托普哈内铸造厂、地中海轻帆船、皇家海军工程学校
- **书法、图格拉与奥斯曼的印刷尝试**（12）：迪瓦尼体、胡萨姆·卢米、图格拉、那卡斯·奥斯曼、穆特菲卡、穆特菲卡出版社、格里高利、《Kitab salat al-sawa'i》、梅蒂奇出版社、雷蒙迪、《阿拉伯语字母表》、扎克希尔

## 关系层：新增 15 条候选（10 正式 + 5 非正式）

| 边 | 谓词 | claim_scope | 判定依据 |
|---|---|---|---|
| 阿尔贝蒂 →《论建筑艺术》 | creation | **direct** | 「他的著作《论建筑艺术》……中提出」 |
| 韦罗基奥 → 铜质灯台 | creation | inferred_attributive | 源文**无**「韦罗基奥制造」句，委托句主语是梅蒂奇家族 |
| 塞里尼 → 盐罐 | creation | **direct** | 「他在1540到1543年间为国王完成了这件……作品」，主语承前句 |
| 弗朗西斯一世 → 盐罐 | commission | inferred_attributive | 「赞助了……塞里尼的一间大型工坊」＋「为国王完成」，无委托动词 |
| 斯科德 →《纽伦堡纪事》 | creation | **direct** | 「是哈特曼·斯科德的……叙述」 |
| 丢勒 →《度量的艺术》 | creation | **direct** | 「他在……书籍，如1515年的《度量的艺术》中，提出了……」 |
| 霍尔拜因 →《死亡之舞》 | creation | inferred_attributive | 「其《死亡之舞》系列」，所属≠创作 |
| 弗拉 →《韵文圣诗》 | creation | **direct** | 「后者……创作了《韵文圣诗》」 |
| 托里 →《鲜花遍野》 | creation | **direct** | 「托里完成了……《鲜花遍野》」 |
| 奥班 → 大土耳其射石炮 | creation | **direct** | 「奥班制造的这门炮」 |
| 克伯格 →《纽伦堡纪事》 | creation | —（`unsupported`） | 源文关系是「出版商」，不是创作者；16 条谓词无「出版」项 |
| 梅蒂奇家族 → 铜质灯台 | commission | —（`blocked`） | 有「委托任务」字样，但委托人是家族非具名个人，`domain=[person]` |
| 路德 →《九十五条论纲》 | creation | —（`unsupported`） | 源文用「钉上」描述张贴，未说撰写 |
| 古腾堡 →《古腾堡圣经》 | creation | —（`unsupported`） | 源文把成书归于福斯特与舍弗的合伙公司，不归于古腾堡 |
| 穆特菲卡 →《国家的秩序》 | creation | —（`blocked`） | 该书未立卡，端点缺失 |

全库关系层：**42 条正式边**（ch1 4 / ch2 4 / ch3 7 / ch4 11 / ch5 6 / ch6 10），**59 条候选**（42 formal_kds + 6 pending + 8 unsupported + 3 blocked_endpoint）。

谓词分布：`creation` 33、`preceded_by` 2、`commission` 2、`collection`／`mentorship`／`named_after`／`discovered`／`technique_of` 各 1。
claim_scope 分布：`direct` 17、`inferred_attributive` 20、未标 5（均为 ch1–ch3 早期边）。

### 本章最值得复核的一条

`rel-francis-commission-salt-cellar`（弗朗西斯一世 → 塞里尼盐罐）。成立靠两处拼接：L120 定「1515年到1547年的法国统治者弗朗西斯一世」，L122 说弗朗西斯「赞助了……塞里尼的一间大型工坊」，同段又说塞里尼「**为国王**完成了这件……作品」。源文**无**委托动词，「为国王完成」是服务对象而非委托指令，故判 `inferred_attributive`、confidence medium。若日后补入王室账簿或委托文书，应改判 `direct`。

## CC-01（创作者只进关系层）：本章新增 4 条实例

| 卡片 | 字段 | 去向 |
|---|---|---|
| 韦罗基奥铜质灯台 | `creator` | `edge_built` → `rel-verrocchio-lamp` |
| 塞里尼盐罐 | `creator` | `edge_built` → `rel-cellini-salt-cellar` |
| 《坎特伯雷故事集》 | `author` | `endpoint_missing` → 待建 `units/persons/geoffrey-chaucer` |
| 《亚瑟之死》 | `author` | `endpoint_missing` → 待建 `units/persons/thomas-malory` |

四个字段已从内容层删除，卡内 `relations_note` 保留说明。登记表累计 23 条实例：`edge_built` 17、`absent_recorded` 4、`endpoint_missing` 2。

## 谓词缺口（本章新增，均为「不硬凑」的结果）

| 源文关系 | 为什么没建边 |
|---|---|
| 蔡伦式「发明者→工艺」在第 6 章的对应项：沙阿·库鲁→萨兹风格、胡萨姆·卢米→迪瓦尼体 | `creation` 的 range 只到 work/publication，**term 不在契约内** |
| 克伯格→《纽伦堡纪事》、阿尔都斯→《寻爱绮梦》、卡克斯顿→两部印本 | 源文关系是「出版」，16 条谓词无「出版/印制」项 |
| 路德→《九十五条论纲》 | 源文只写「钉上」，撰写关系无对应谓词 |
| 韦罗基奥→梅蒂奇家族的工坊任职、勒·布朗→哥布林厂任职 | 无「任职/受雇」谓词（第 5 章同一缺口） |
| 穆罕默德二世→托普卡皮宫殿 | 源文「1465年建成的」，无委托动词 |

## 结构层：12 个新 Topic、4 个新 Theme

| 新 Theme | 含 Topic | 卡数 |
|---|---|---:|
| 设计作为知识：工坊、机械与宫廷需求 | 绘图工坊 / 机械与分工 / 宫廷赞助 | 29 |
| 远洋扩张与商品交换 | 远洋船型 / 特许公司 | 8 |
| 印刷、字体与公共领域 | 美因茨活字 / 宗教改革 / 罗马体斜体 / 印刷网络 | 53 |
| 奥斯曼帝国：宫廷工艺、火器与文字 | 宫廷工艺 / 火器海军 / 书法印刷 | 29 |

全库结构层：**1 Domain / 2 Dimension / 14 Theme / 42 Topic / 369 成员**（363 张卡全覆盖；`topic-tool-origins` 与 `topic-writing-records` 各挂两个 Theme，故成员数 369 ≠ 卡数 363，去重后仍是 363）。

Domain 标题第三次调整：`设计与文明的形成：从史前到 13 世纪` → `……从史前到 18 世纪中叶`（id 不变）。

## 覆盖率与未覆盖段落

正文行（≥15 汉字）170 行中 107 行被引，**62.9%**（对照：第 4 章 54.5%、第 5 章 73.4%）。未覆盖的 63 行中，成段的实质内容有：

- L145—L165：英国城市化、羊毛业转型、百褶裙式椅、复辟时期家具风格变化（**家具段只建了 4 张卡，这一段未展开**）
- L540—L544：德国字体设计与字模切割的组织、加拉蒙蒂之后的书法影响衰落
- L624—L632：欧洲印本总量（三万至三万五千种、印数一千五百万至两千万本）与印刷工场的劳动分工
- L638：报纸与中产阶层、公共辩论的关系
- L646—L656、L672：奥斯曼受伊斯兰文明影响、巴洛克与洛可可取代奥斯曼古典风格
- L727—L741：图格拉的演化、皇家画室的组织与五卷王朝史

这些是**可补缺口**，登记在此而不据邻近内容推断补写。

## 源文噪声与处理

`source-record.json` 登记了七处需注意的地方，处理方式均为「不用、不改字」：

1. 七大段书影拉丁文乱码：L217–L312、L344–L381、L389–L392、L398–L415、L425–L445、L467–L532、L548–L580
2. 四个书影排字一级标题（`# Secunda eras mundi`、`# Folium XII`、`# OPPIANI DE VENATIONE`、`# ALPHABETVM ARABICVM`）**不是**章内小节，`section` 判定只认 `##`
3. L604 一整段英文 OCR 与中文续文同行
4. 三组同名小节（`## ·意大利`／`## 意大利`、`## ·法国`／`## 法国`、`## ·英国`／`## 英国`）须靠行号区分
5. 十处断行残句（如 L692 的「出生年不详一」、L694 的「1453年）」）
6. L775—L877 为参考文献与文献综述，未建卡
7. 行数按 `split` 计 879 而非 `wc -l` 的 878

## 建卡阶段发现并订正的错误

| 问题 | 处理 |
|---|---|
| 5 处引文错行／错字（B 1 处、C 3 处、D 1 处非法键、E 1 处 span） | `.tools/_check_quotes.mjs` 定位后逐处改正；定稿前 `fields=316 bad=0` |
| `metal-movable-type` 用 term 类型挂 `process_steps`／`materials_used` | 改判 **procedure**（两字段均为 procedure 注册字段），candidate_id 同步改 `-procedure` |
| `kitab-salat-al-sawai` 用 work 类型挂 `publication_year`／`contents` | 改判 **publication**（两字段均为 publication 注册字段） |
| `intaglio` 用 term 挂未注册的 `process_steps` | 改挂 `characteristics`（该值正是此技术区别于浮雕术的操作特征） |
| `verrocchio-lamp` 用 work 挂未注册的 `process_note` | 改挂 `design_analysis` |
| `cellini-salt-cellar.creator` 的 claim_scope 写成 `inferred_attributive` | 证据层枚举无此值（该值属关系层五级），改 `source_claim`；主语承前句塞里尼，属直述 |
| 改判类型后旧目录残留 2 卡 + 2 证据表 | 删除 `units/terms/metal-movable-type.md`、`units/works/kitab-salat-al-sawai.md` 及两份证据表；否则 `_inventory` 会报「磁盘未登记」 |

## 检查器与测试

10 个检查器全绿（`check_coverage` / `check_pilot` / `check_status` / `check_structure` / `check_relations` / `check_contract_conflicts` / `check_source_ch3` / `ch4` / `ch5` / `ch6`），node 测试 34/34，python 测试 4/4。

本轮顺手把四处「写死章号」的清单改成从磁盘派生——这是本库反复复发的 bug 家族（新增一章时旧清单静默失配）：

| 文件 | 原写法 | 现写法 |
|---|---|---|
| `.tools/_inventory.mjs` | 逐个列 `ch3/ch4/ch5-manifest.json` | `readdirSync` 派生 `*-manifest.json` |
| `.tools/merge_reviews.mjs` | 逐个列 5 个分片 | 按 `_review.yml` / `_claim_reviews.jsonl` 后缀派生，并要求两类分片数相等、底数不为 0 |
| `.tools/check_coverage.mjs` | 逐个列 5 个候选清单 + 逐个算 fromCh3/4/5 | `globSync("processing/chapter-*/type-candidates.json")` + 按清单名统计来源 |
| `.tools/check_pilot.mjs` | 逐个列 5 个 doc_id → 路径 | `globSync("sources/*/full.md")` 派生，ch1/ch2 的 MinerU 原始文件留兜底 |

并给 `tests/type_candidates.test.mjs` 加了一条守卫：磁盘上每份 `processing/chapter-N/type-candidates.json` 都必须出现在测试的章表里，否则测试失败——写死候选数的回归钉不再会「漏登记的章静默不测」。

## 产物

- 卡片 119 张 → `knowledge/units/<type>/`
- 证据表 119 份 → `knowledge/evidence/<type>/`
- 证据行判读 → `knowledge/evidence/_ch6_review.yml`；陈述判读 → `_ch6_claim_reviews.jsonl`（已由 `merge_reviews.mjs` 并入库级两件套）
- 结构层 → `knowledge/structure/topics/`（12 新增）、`themes/`（4 新增）
- 图谱 → `reports/graph-data.json`、三张 HTML（422 节点 / 477 连线）
