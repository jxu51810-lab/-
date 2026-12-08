# 第 11–16 章推进记录（2026-12-06，阶段性）

本轮接续「逐章读取并依次插入」任务（#47–#53）。已完成：**#47 第 10 章完整闭环**、**#48–#53 六章源层全部登记并校验通过**、**#48 第 11 章规格 A/B 两批通过双闸口**。第 11 章的 C–H 批及其后的构建／关系／结构尚未做，第 12–16 章尚未开始建卡。本文件是续接指引，不是完成报告。

## 一、#47 第 10 章（已完成）

见 `processing/chapter-10-batch-2026-12-06.md`。全库由 781 卡 / 2,972 证据行 / 94 边增至 **937 卡 / 3,761 证据行 / 121 边 / 91 Topic / 32 Theme**；覆盖率 83.7%（按汉字数 18,034 / 21,545），25 段未覆盖逐行登记；13 检查器 + 3 node 测试 + python 测试全绿；三张图谱重建；README / AGENTS / knowledge/README / structure/README / Domain / Dimension 六处数字由 `.tools/_sync_ch10_docs.mjs` 同步（逐处断言命中）。

## 二、#48–#53 源层（六章全部完成，21 个校验器全绿）

按 ch11→ch16 顺序逐章落盘，全部按字节原样入库、未做任何字符替换；均**无 PDF、无页级映射**（`pages: null`、`line_map_status: unavailable_in_mineru_markdown`）。生成脚本 `.tools/_bootstrap_sources_ch11_16.mjs`（幂等，registry 已存在则跳过追加），期望值全部由磁盘实算写入 `source-record.json`，`check_source_chN.mjs` 只从 record 读期望再反查磁盘。

| 章 | 源文件 | 行 | 字节 | 字符 | SHA-256 前 8 | `##` 真／假 | `#` | 图注 | 章题形态 |
|---|---|---:|---:|---:|---|---|---:|---:|---|
| 11 | `F/7/11.md` | 544 | 96,523 | 41,730 | `DA6916F4` | 27 / 0 | 1 | 16 | L4 纯文本（行末带半角空格），L1 为插图 |
| 12 | `F/8/12.md` | 952 | 155,789 | 70,514 | `43E5EE91` | 42 / 0 | 2 | 27 | L1 章题、L3 时段，两行均无 `#` |
| 13 | `F/9/MinerU_…5d9c7a1e.md` | 1483 | 202,570 | 96,846 | `71290F41` | 27 / **3** | 2 | 25 | L4 章题、L5 时段，均纯文本 |
| 14 | `F/10/MinerU_…3255b8ed.md` | 742 | 104,186 | 47,855 | `E4C01A0B` | 23 / 0 | 4 | 14 | **L1 `# 第 14 章 …`（一级标题）**，时段用 `--` 双连字符 |
| 15 | `F/11/MinerU_…c2e20972.md` | 700 | 92,706 | 43,047 | `F2DBE9AD` | 28 / 0 | 1 | 8 | L4 章题、L5 时段，均纯文本 |
| 16 | `F/12/16.md` | 451 | 67,332 | 30,264 | `1551DBC3` | 23 / 0 | 2 | 12 | **L4 `# 第 16 章 …`（一级标题）** |

每章落盘四件：`sources/world-design-history-chN/full.md`、`page-map.json`、`processing/chapter-N/source-record.json`、`.tools/check_source_chN.mjs`；`sources/registry.yml` 追加 ch11–ch16 六条（至此已登记 ch3–ch16，ch1 / ch2 仍未登记，59 卡）。

### 已核清的版面事实（写进各章 source-record 的 notes）

- **假标题**：ch13 有 3 条书影／版面残留的假 `##`——L305 `## No. 219`（家具目录条目）、L627 `## 380 报纸`（页码混入标题）、L763 `## harestane`（词典词条），**不得当 section**；其余章的假标题都在 `#` 层：ch11 L341 爱立信广告、ch12 L348/L358 艾克曼体字样张、ch14 L389/L405/L407《New Zealand Graphic》与《TYPO》书影、ch15 L53 墨西哥版画、ch16 L47 印度铁路图影。ch14 / ch16 的 `#` 里有**真章题**，与书影混在同一层，check 脚本按逐字清单区分。
- **图注编号**：ch11 16 条（11.01–11.16 连续）、ch12 27、ch13 25、ch14 14、ch15 8、ch16 12；缺号不补齐、不推测。
- **参考文献层**：各章都有 `## · 参考文献` 之后的中文文献综述 + 英文书目，且书目按国别／类别再分 `##`（这些是真标题，参与 section 回算）。
- **ch11 特有**：L18→L24 图注版权行插进正文句、L50→L52、L92 断句、L176→L182、L250→L260、L276→L278、L302→L314、L336→L360、L376、L396→L414 等版面切裂；L308 法文书影、L398–L406 希腊文书影不作事实来源；同章异写 Eifel/Eiffel、索耐特/索纳特、森佩尔/森宝、施瓦茨/施瓦策尔、Théophile/Téophile 等并列照录；L68 把《Lazarillo de Tormes》与《吉尔·布拉斯》混为一书、L94 把 Pierre Bonnard 与 Toulouse-Lautrec 拼成一人，均照录并标注。

## 三、#48 第 11 章规格：A / B 两批已通过

骨架：`.tools/_author_ch11_lib.mjs`（由 ch10 派生，新增 `q(n, start, end)` 引文锚点助手；产物仍是明文 quote，`verify()` 照常逐字回查）。

| 批 | 卡 | 字段 | 范围 |
|---|---:|---:|---|
| A `ch11-batch-a.json` | 28 | 120 | 法国简介 L8–L60：拿破仑三世、拉贝德与《关于艺术与产业的联合》、1855/1867/1878/1889 博览会、奥斯曼与加尼叶歌剧院、三家百货商店、布洛瓦与埃菲尔、铁塔与两座机械馆、杜特与康泰明、施耐德公司三卡、乐魁索、科里斯蒸汽机、柯尔贝尔、杰罗姆、欧仁皇后 |
| B `ch11-batch-b.json` | 24 | 100 | 期刊／书籍／招贴 L62–L113：《如画杂志》与查顿、三份同期画报、《插图》《世界旅行》、《吉尔·布拉斯》与吉吉斯、《堂·吉诃德》1836 年版与约翰诺、格兰维尔与加瓦尔尼、柴思公司、雷米尔、亨利·盖瑞、《插图海报》与马德隆、「可人儿」、劳特累克与《红磨坊》、斯泰因勒与牛奶海报、沃尼、穆查 |

两道闸口：`_check_fields.mjs ch11` = **220 字段 / bad 0**，`_check_quotes.mjs ch11` = **52 卡 / 220 字段 / bad 0**。

**跨章不重复建卡**（本轮拦下 / 预检排除）：`jules-cheret`（ch9，B 批初稿误建，撞名检查拦下后整卡删除，改为文字复用）；`crystal-palace`、`south-kensington-museum`、`henry-cole`、`gottfried-semper`、`christopher-dresser`（ch9）；`deutscher-werkbund`（ch10）；`john-baskerville`、`giambattista-bodoni`（ch8）；`aldus-manutius`、`claude-garamond`（ch6）。

**史料层纪律照旧**：现代学者（保罗·格林哈尔希、约翰·海斯科特、米切尔·施瓦茨、阿特密斯·雅格、杰瑞·列奥尼达、玛利亚·尼古拉斯等）一律不立人物卡、不写 `author` 字段，只进 `chicago_citation` 与 `bibliographic_boundary`。

## 四、续接清单（下一轮从这里开始）

### 第 11 章剩余规格批次（按章节顺序）

| 批 | 范围 | 主要实体（已预检无撞名） |
|---|---|---|
| C | 德国 L115–L155 | `deutscher-zollverein`、`august-borsig`、`kunstgewerbe`、`grunderzeit`、`bayerischer-kunstgewerbeverein`、1876 慕尼黑博览会、`deutsche-kunstgewerbeverein`、`julius-lessing`、`justus-brinckmann`、`kunstgewerbeblatt`、`kunst-und-gewerbe`、`siemens-halske`、`werner-siemens`、`krupp`、`friedrich-krupp`、`alfred-krupp`、`kaiser-wilhelm-der-grosse`、`norddeutscher-lloyd`、`hamburg-amerika-line`、`johann-poppe`、`bremen-baroque`、`jugendstil` |
| D | 奥匈／奥地利／匈牙利／捷克 L157–L238 | `michael-thonet`、`gebruder-thonet`、`chair-no-14`、`biedermeier`、`budapest-museum-of-applied-art`、`jozsef-eotvos`、`muveszi-ipar`、`ganz-and-company`、`karoly-zipernowsky`、`miksa-dery`、`otto-blathy`、`kalman-kando`、`rudolf-eitelberger`、`jl-lobmeyr`、`teophilus-hansen`、`skoda-works`、`emil-von-skoda`、`president-automobile`、`hans-ledwinka`、`edmund-rumpler` |
| E | 意大利 L240–L282 | 意大利统一与南北差距、`risorgimento`、`ansaldo`、`franco-tosi`、`ernesto-breda`、`societa-dincoraggiamento`、`politecnico-di-milano`、`royal-industrial-museum`、`pirelli`、`oficina-salmoiraghi`、`eugenio-cassina`、`illustrazione-italiana`、`emilio-treves`、`la-tribuna-illustrata`、`la-domenica-del-corriere`、`achille-beltrame`、`officine-graphiche-ricordi` |
| F | 斯堪的纳维亚 L284–L360 | `viking-revival`、`karelia-style`、`martin-nyrop`、`malling-hansen`、`writing-ball`、`hagafors-chair-factory`、`nasjo-chair-factory`、`fritz-hansen`、`kosta`、`reijmyre-glassworks`、`hadeland-glassworks`、`iittala`、`orrefors`、`rorstrand`、`gustavsberg`、`arabia`、`fiskars`、`lars-magnus-ericsson`（含 L341 广告书影） |
| G | 希腊 L362–L416 | 独立战争与「友谊社」、奥森国王、`megali-idea`、`kharilaos-trikoupis`、雅典艺术学院、`artemis-yagou`、`olympia-exhibitions`、`didot-greek-type`、`ephemeris`、`hermes-the-scholar`、`salpinx-hellenike`、`hellenikos-tachydromos`、`fix-beer`、`auge`、`greek-font-society`（含 L398–L406 希腊文书影） |
| H | 史料层 L418–L544 | 文献综述 20 余部著作 + 英文书目（一般书籍 8、法国 1、德国 3、奥匈 1、意大利 2、希腊 2、著作章节 2、论文 2、学位论文 1、网络资料 1），全部 `source_publication`，作者不立卡 |

### 每章闭环的固定链路（照 ch10）

1. 规格 `_author_chN_{a..}.mjs` → `_check_fields.mjs chN` / `_check_quotes.mjs chN`
2. `build_chN.mjs`（`SELF_MANIFEST` 排除本章 manifest）→ `build_chN_candidates.mjs`（`REAL_SECTIONS` 取 record 的 `h2_real`，`non_section_headings` 取 `h2_non_section`）→ `merge_reviews.mjs` → `build_index.mjs`
3. `add_chN_relations.mjs`（引文自检 + 端点自检 + 卡片关系段回写）→ `add_chN_cc01.mjs`（四种 disposition 含 `predicate_gap`）
4. `build_chN_structure.mjs` → `build_structure_index.mjs` → 元层 `theme-source-apparatus` 追加 Topic
5. 21 个检查器 + node 测试（章表须重算）+ python 测试 + 三张图谱 + 六处文档数字同步 + 批次报告 + 记忆 + ✅/⚠️ 验收清单

### 纪律提醒

- 不编造知识／字段值／来源路径；引文 fail-closed（span 单行、quote 逐字、≤400 字）。
- 契约冲突并列保留、不改字（本轮已记：Eifel/Eiffel、索耐特/索纳特、Téophile/Théophile、Alfonse Mucha、Les Afches Illustrés、牛奶海报 1894/1895、L68 书名混淆、L94 人名拼接）。
- 计数一律从数据派生；「写死的清单」是复发性 bug 家族（章表、边数、标题、测试断言、图谱日期）。
- `_check_fields` **不查 CC-01 受监视字段**，须另写全库扫描（`creator`/`commissioner`/`collection`/`author`/`collections`/`designer`）。
- 本机无 PyYAML，KDS `test_kds.py` 不可运行；`node --test tests/xxx.test.mjs`（目录形式报 MODULE_NOT_FOUND）；`PYTHONPATH=. python -m unittest discover -s tests -p "test_*.py"`；Python 重写文件须 `newline='\n'`。

## 五、验收清单

- ✅ #47 第 10 章完整闭环：源层／156 卡／789 证据行／27 正式边／CC-01 109 实例／4 Theme 10 Topic／21 检查器与测试全绿／三图谱／六处文档同步／批次报告。
- ✅ #48–#53 六章源层全部按字节原样落盘，哈希／行数／字符数／标题层／图注编号／无 PDF 声明逐章实算并写入 record；14 个 `check_source_chN`（ch3–ch16）全绿。
- ✅ `sources/registry.yml` 已登记 ch3–ch16；21 个全库校验器（含 6 个新增）复跑全绿，无回归。
- ✅ #48 规格 A/B 两批 52 卡 / 220 字段通过双闸口；撞名 `jules-cheret` 在落盘前拦下并整卡删除。
- ✅ 六章假标题逐条核过上下文并登记（ch13 三条假 `##`、其余在 `#` 层）；ch14 / ch16 的一级真章题与书影 `#` 已区分。
- ⚠️ 第 11 章仅完成源层 + A/B 两批，**尚未入库**：C–H 六批规格、build／候选／关系／CC-01／结构／校验／图谱／文档／批次报告均未做。
- ⚠️ 第 12–16 章仅完成源层，**建卡全部未开始**。六章合计约 4,128 行 / 668,106 字节，按前九章密度需逐章独立一轮。
- ⚠️ ch1 / ch2 仍未在 `registry.yml` 登记（59 卡）；第 4 章伊斯兰世界段（L167 起）仍为 0 卡；全库 736 张卡（78.5%）无正式关系。
- ⚠️ 第 3–16 章源均为未逐页校对转写，无 PDF、无页级映射；`last_verified: 未核`。

---

## 六、闭环补记（2026-12-06 第二轮）

上节「尚未入库」的警告已于同日第二轮全部解除：C–I 七批规格补齐（9 批 222 卡 / 825 字段，双闸口 bad=0）→ 全量 build → 候选（222）→ 判读合并（12 分片）→ 关系层注入（+18 正式边 / +54 候选）→ CC-01 卡层复扫（0 实例）→ 结构层（10 Topic / 4 Theme，222 卡全单归属）→ 索引与三图谱重建 → 六处文档同步 → 六检查器 + 42 node 测试 + 4 python 测试全绿。详见 `processing/chapter-11-batch-2026-12-06.md`（覆盖率 88.2%，22 行未覆盖逐行登记）。本报告第五节的 ⚠️ 中仅剩：ch1/ch2 源登记、第 4 章伊斯兰段、第 13–16 章建卡三项遗留。
