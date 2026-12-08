# 第 5 章批量建卡报告（2026-12-04）

## 范围

- 来源：用户提供的 MinerU 版 [full.md](../../sources/world-design-history-ch5/full.md)，原文件名 `MinerU_markdown_第5章亚洲、非洲和美洲_2128773914782969856.md`
- SHA-256：`BB12921C8BA07F1A035BC4C27F37455D3F29E7CF41F3B528FDBDF279478E6C05`
- 行数：322；字符数：20,734；字节数：48,326
- 状态：`provided_transcription_unreviewed`；无 PDF、无页级映射（`pages: null`）
- 源记录：[source-record.json](chapter-5/source-record.json)；页映射 [page-map.json](../../sources/world-design-history-ch5/page-map.json)；校验器 `.tools/check_source_ch5.mjs`
- 候选清单：[type-candidates.json](chapter-5/type-candidates.json)，74 项全部 `approved_for_drafting`
- 类型发现：[type-discovery.json](chapter-5/type-discovery.json)，241 条启发式信号（`scripts/discover_type_boundaries.mjs`，未经人工确认为实体）
- 建卡规格：`knowledge/batch/specs-ch5/ch5-batch-{a,b,c,d,e}.json`（14 + 15 + 21 + 19 + 5）
- 批次清单：`knowledge/batch/ch5-manifest.json`
- 建卡脚本：`.tools/build_ch5.mjs`（引文逐字 fail-closed 校验）
- 候选派生脚本：`.tools/build_ch5_candidates.mjs`（候选清单从规格派生，section 按最近上位 `##` 标题回算）
- 结构生成脚本：`.tools/build_ch5_structure.mjs`（14 个 Topic；成员标签直接读卡片 title）

## 结果

| 项 | 数量 |
|---|---:|
| 卡片 | 74 |
| 证据行 | 293 |
| 陈述判读 | 293，全部 `supported` |
| 状态 | 74 张全部 `source_backed` |
| 全库合计 | 244 卡 / 1,072 证据行 |

类型分布：term 24、person 14、publication 9、culture 8、polity 5、work 4、place 4、procedure 3、institution 3。

（全库类型分布见 `check_coverage` 输出：term 87、person 55、publication 24、work 22、culture 15、place 14、polity 10、institution 9、procedure 6、event 2。第 5 章没有 `event`——源文只给结果不给事件过程，故未立事件卡。）

## 卡片清单（按新 Topic 归组）

- **国家作坊、模块与量产陶作**（6）：秦始皇兵马俑、秦始皇、官窑、模块化组装生产、瓷器、定窑
- **船舶、畜力与水力机械**（5）：舢板、胸带马具、水轮杵锤、曲辕犁、宋朝海军
- **宋代商业、钢铁与火药**（5）：宋朝、纸币、宋代钢铁生产、《武经总要》、火药与火器
- **造纸、雕版与活字**（9）：纸、蔡伦、雕版印刷、《金刚经》、沈括、《梦溪笔谈》、毕昇、活字印刷、王祯
- **书法、自我表达与政治解读**（4）：张旭、《古诗四帖》、黄庭坚、《廉颇蔺相如列传》
- **宫廷工艺、刀剑与武家政权**（5）：孝谦天皇、日本佛教经文微型卷轴、日本刀、源赖朝、镰仓幕府
- **假名、物语与和样书法**（6）：假名、《源氏物语》、藤原紫式部、《枕草子》、清少纳言、小野道风
- **种姓、王朝与工匠群体**（7）：种姓制度、印度棉布与薄纱、朱罗王朝、德里苏丹国、克久拉霍、维什瓦卡玛、大马士革钢
- **婆罗米文与梵文字母**（3）：婆罗米文、阿育王、梵文字母
- **非洲的金属、陶作与本土文字**（5）：诺克文化、伊博乌科渥、柏柏尔语、提非纳文、班图人
- **伊斯兰传播与西非贸易王国**（5）：倭马亚王朝、凯鲁万大清真寺、柏柏尔人、加纳帝国、昆比撒勒城
- **中美洲的模具陶作与文字**（6）：萨巴特克文化、阿尔班山、特奥蒂瓦坎、莫希文化、玛雅文化、玛雅文字
- **林地时期与北极生存技术**（3）：林地时期、图勒文化、冰屋
- **亚洲、非洲与美洲的史料层**（5，元层）：《一万件中国艺术品》、《中国工艺》、雷德侯、《中世纪印度科技》、《中美洲艺术》

## 关系层：新增 8 条候选（6 正式 + 2 证据不足）

| 边 | 谓词 | claim_scope | 判定依据 |
|---|---|---|---|
| 沈括 →《梦溪笔谈》 | creation | **direct** | 「在其1088年出版的《梦溪笔谈》手稿中记载」 |
| 黄庭坚 →《廉颇蔺相如列传》 | creation | **direct** | 「他的主要作品是《廉颇蔺相如列传》（1095年）」 |
| 藤原紫式部 →《源氏物语》 | creation | **direct** | 「藤原紫式部的长篇小说《源氏物语》」 |
| 清少纳言 →《枕草子》 | creation | **direct** | 「清少纳言……的宫廷生活回忆录《枕草子》」 |
| 张旭 →《古诗四帖》 | creation | inferred_attributive | 「这在其**据传**是他的书法作品《古诗四帖》中」 |
| 雷德侯 →《一万件中国艺术品》 | creation | **direct** | 「来源于雷德侯教授……的《一万件中国艺术品》」 |
| 秦始皇 → 兵马俑 | commission | —（`unsupported`） | 原文只说「西安帝陵」，无委托/命令/营建动词 |
| 孝谦天皇 → 经文卷轴 | commission | —（`unsupported`） | 「命令」的对象是「放于木塔」与分发，不是制作 |

合计：44 条候选（32 正式边 / 6 候选谓词待定 / 5 证据不足 / 1 端点缺失）。

**两条 commission 被驳回**，理由一致：源文都没有把制作指令系于具名委托人。这与第 4 章图坦卡蒙王座的判例同源——「王室/帝陵」是语境，不是委托动词。若日后补入陵墓或经卷雕造的独立来源，可重判为 `supported`。

**未被收进关系层的一类**：发明者→procedure（蔡伦→纸、毕昇→活字、王祯→转轮字盘、阿育王→婆罗米文法令）。KDS 16 条谓词中 `creation` 的 range 只到 work/publication、`discovered`/`formulated` 语义也不合，属**谓词缺口**而非漏做，已在各卡 `relations_note` 写明，不硬凑。

## 结构层：新增 4 Theme / 14 Topic

- `theme-state-workshop-asia`（5 Topic）：国家作坊、模块与量产陶作 / 船舶、畜力与水力机械 / 宋代商业、钢铁与火药 / 造纸、雕版与活字 / 宫廷工艺、刀剑与武家政权
- `theme-script-calligraphy-identity`（3 Topic）：书法、自我表达与政治解读 / 假名、物语与和样书法 / 婆罗米文与梵文字母
- `theme-caste-guild-trade`（3 Topic）：种姓、王朝与工匠群体 / 非洲的金属、陶作与本土文字 / 伊斯兰传播与西非贸易王国
- `theme-isolated-craft-americas`（2 Topic）：中美洲的模具陶作与文字 / 林地时期与北极生存技术
- `topic-asian-african-american-sources`（5 卡）并入既有 `theme-source-apparatus`（该 Theme 由 2 Topic / 16 卡扩为 3 Topic / 21 卡）

Domain 标题再改为「设计与文明的形成：从史前到 13 世纪」，**id 仍保留** `domain-early-design-civilization`。理由：第 5 章时段为公元前 800—公元 1200，这一时段在亚洲、非洲与美洲并不以「中世纪」自称，用「中世纪」作全域上限会把欧洲分期套到其他大陆。

结构合计：30 Topic / 10 Theme / 2 Dimension / 1 Domain，成员 250（244 张卡，6 张跨主题），覆盖 244 卡。

## 检查

```text
check_source_ch5: OK (hash, line/char count, no-page-map declaration, unreviewed status)
check_coverage:   approved=244 covered=244 disk_cards=244 -> OK
check_pilot:      244 cards / 1,072 evidence / 1,072 reviews / 1,072 claims -> OK
check_status:     244 cards / 1,072 claims -> OK (single-source capped at source_backed)
check_structure:  topics=30 themes=10 dimensions=2 domains=1 cards=244 covered=244 -> OK
check_contract_conflicts: resolved=1 instances_registered=19 moved_to_edges=15 -> OK（内容层 0 条禁用字段）
check_relations:  44 candidates / 32 formal edges / 5 unsupported / 1 blocked -> OK
node --test:      32/32 pass
unittest:         4/4 pass
```

## 顺带修掉的两处旧缺陷

1. **第 4 章候选清单无法被校验器读取**：`processing/chapter-4/type-candidates.json` 的 `source_path` 写作 `sources/...`，而 `validate_type_candidates.mjs` 按相对清单目录解析，必然 ENOENT。改为 `../../sources/...` 后，第 4 章首次接入 `tests/type_candidates.test.mjs`（63 条）。
2. **第 4 章候选的 `section` 不是标题原文**：63 条写成描述性字符串（「第4章，中世纪欧洲，手工艺与科技，城镇与入侵段落」），而校验器要求等于最近上位 `##` 标题。`.tools/normalize_ch4_sections.mjs` 一次性规范为标题原文，原描述移入 `section_note` 不丢弃。

两处修完后 `tests/type_candidates.test.mjs` 覆盖 ch1–ch5 全部五章（12 + 54 + 48 + 63 + 74 = 251 条候选）。

## 已知缺口（不在本批范围）

1. **源文中出现但未建卡**：佉卢文、麦罗埃文、吉兹语、多塞特文化、加涅姆王国、台克鲁尔、笈多王朝、磁州窑等七处窑口、秧马与翻水车、南印度的泰米尔文。均已在对应 Topic 的「边界」中登记为可补缺口。
2. **第 4 章伊斯兰世界段落仍为 0 卡**（L167 起：书法、彩饰书稿、赫拉特学院、金属工艺）。第 5 章在其后，未回补。
3. **源文有史实性错误照录**：L182「1632年伊斯兰教的创始人穆罕默德去世」——通行年代为 632 年。按原文入库，未改字，在 `umayyad-caliphate` 卡的 `gaps` 标注。同理 L113 罗马字「Shotuku」与 L256 原题「Indiac」均照录。
4. **版面切裂**：L33–L35、L41–L46 被插图与版权行切断；L82/L98 被图注切入正文；L244–L254 北美段被 L248–L252 参考文献整段劈开（图勒与冰屋的证据因此落在 L246 与 L254 两处）。
5. 全部 74 张为单源、`last_verified: 未核`，未逐页对照纸本。
6. `processing/chapter-5/type-candidates.json` 由规格派生（而非先独立发现再建卡），section/anchor 为回算值；类型发现另有 241 条启发式信号存于 `type-discovery.json`，两者不构成互相验证。
