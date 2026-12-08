# 第 12 章建卡批次报告 · 2026-12-06

> 承接 `processing/chapter-12-progress-2026-12-06.md`（A–H 断点，166 卡 / 1015 字段，尚未 build）。
> 本轮把第 12 章**完整闭环**：规格 A–Z（跳过 Q）共 25 批 → 双闸口 → 正式卡 → 候选 → 关系 → 结构 → 索引 → 图谱 → 文档同步。
> 结论：**478 卡 / 2,708 证据字段 / 16 条正式边 / 22 Topic / 4 Theme 全部落盘；21 检查器 + 41 node 测试 + 4 python 测试全绿。**

---

## 一、规模与口径

| 项 | 数值 | 来源 |
|---|---:|---|
| 规格批次 | 25（A–P、R–Z，跳过 Q） | `knowledge/batch/specs-ch12/*.json` |
| 卡片 | 478 | `knowledge/batch/ch12-manifest.json` / 磁盘 |
| 证据字段 | 2,708 | 规格 `fields` 求和 |
| 全库卡片 | 937 → **1,415** | `knowledge/_index.json` |
| 全库证据行 | 3,761 → **6,469** | `knowledge/evidence/*/*.md` 的 `| evd-` 行 |
| 结构 | 91/32 → **113 Topic / 36 Theme** | `knowledge/structure/_index.json` |
| 关系 | 175/121 → **205 候选 / 137 正式边** | `_candidates.json` / `relations.json` |
| 正文覆盖率 | **94.1%**（34,994 / 37,173 汉字） | 见第六节口径 |

第 12 章按类型：person 190、publication 107、institution 52、work 51、term 32、place 21、event 12、culture 8、polity 3、procedure 2（合计 478）。
其中 418 张历史对象卡、60 张史料层卡。

---

## 二、批次明细（行号与卡数）

| 批 | 覆盖 | 卡数 | 内容 |
|---|---|---:|---|
| A–H | L7–L324 | 166 | 简介、比利时、法国、尼德兰、苏格兰 |
| I | L326–L362 | 22 | 德国背景、青年风格与印刷前半 |
| J | L364–L400 | 22 | 德国出版物设计后半 |
| K | L413–L445 | 27 | 德国装饰艺术、达姆施塔特 |
| L | L449–L463 | 23 | 奥地利分离派与维也纳工坊缘起 |
| M | L463–L518 | 18 | 奥地利几何风格、洛斯 |
| N | L520–L536 | 11 | 维也纳平面设计 |
| O | L539–L555 | 17 | 匈牙利 |
| P | L559–L581 | 22 | 捷克王室领地与波兰 |
| R | L584–L613 | 20 | 俄罗斯与斯堪的纳维亚 |
| S | L615–L634 | 21 | 意大利 |
| T | L635–L650 | 17 | 加泰罗尼亚建筑 |
| U | L651–L653 | 13 | 加泰罗尼亚平面 |
| V | L655–L677 | 19 | 土耳其与美国 |
| W–Z | L678–L952 | 60 | 参考文献／史料层（按国家分节的书目、章节、论文、网络资料） |

批次字母跳过 Q，是为避免与 I/O 在手写清单时混淆；第 11 章 A/B 批规格已备但**未 build**，故 `processing/chapter-11/type-candidates.json` 不存在，章号从 ch10 跳到 ch12 是进度而非分期。

---

## 三、双闸口与 CC-01

- `node .tools/_check_fields.mjs ch12` → `fields=2708 bad=0`
- `node .tools/_check_quotes.mjs ch12` → `cards=478 fields=2708 bad=0`：每条 `span` 只命中一行、`quote` 在该行逐字出现、≤400 字。
- CC-01 全规格扫描：`watched=0`。第 12 章**建卡时即按裁决 B 处理**，内容层 0 个 `creator` / `commissioner` / `collection` / `author` / `collections` / `designer` 字段，创作者／委托人语义一律走关系层。因此 CC-01 累计仍为 **109 条**（`edge_built` 70 / `absent_recorded` 4 / `endpoint_missing` 32 / `predicate_gap` 3），**无新增实例**，与第 9 章同。

字段越界一律按三条路处置，未把受监视字段塞进内容层：

1. **remap 到已注册字段**（取值／引文／span 原样搬）：`historical_context`→`period`/`contribution_scope`、`research_boundary`→`instance_boundary`/`bibliographic_boundary`、`location`→`current_location`、`publication_type`→`format`、`active_period`→`year`、`outcomes`→`outcome`、`characteristics`→`functions`、`academic_significance`（person）→`critiques`/`contribution_scope`、`artistic_style`→`critiques`、`name_original`/`name_zh`→`historical_names`、`design_analysis` 合并进既有字段。
2. **信息已在 `gaps` 承载则删字段**。
3. **确需证据行锚点且语义一致时按类型扩展**：本轮 `field_extensions` 从 6 条增至 **10 条**，新增 `aliases`(event)、`aliases`(publication)、`historical_context`(publication)、`research_boundary`(institution/place/term)。扩字段同时写进 `types[type].conditional_or_legacy_fields`——`_check_fields.mjs` 不读 `field_extensions`，只写后者等于没加。

---

## 四、源文异常处置（照录，不代补、不统一）

- **版面空格**：L427「能 够」、L437「作 品」、L465「家 具」「工 作室」、L598「在 丹麦」、L600「展现 “民族浪漫主义” 运动」、L613「指导下， 建筑师们」、L651「展览 给了」等，引文逐字照录空间。
- **同章异写并列保留**：L600「格——塞利乌斯」与 L613「格塞利乌斯」；K 批「凡·维尔德」不改成「凡·德·维尔德」；「Debch School」规范为 slug `deb-schitz-school` 但正文照录。
- **跨行切裂残句**：L84「示的非洲部落工艺品中的原始纯真。」、L483「件自身，包括椅子……」均只作版式证据，不代拼。
- **假标题**：L348、L358 两个德文排字书影一级标题记在 `specimen_page_headings`，作版式证据，不作事实来源、不当小节标题。本章 22 条 `##` 全为真小节，`non_section_headings` 为空。
- **书目跨两行切裂**：题名一行、出版地／出版方／年份另起一行（如 L774／L776、L822／L826、L832／L833、L865／L866、L878／L879、L891／L892），引文只取单行，跨行拼合写进 `gaps`；最后一条网络资料（L952）只有 URL 与访问日期，无题名与作者，照录不代补。
- **引号类型**：O 批 `『』` 改回源文 `“”`；P 批 7 处补齐中文弯引号与括注。

引文助手 `q(n, start, end)` 从指定行按起止锚点取逐字片段，产物仍是明文 `quote`，由 `verify()` 回查。本轮拦下多处「凭印象手写引文」。

---

## 五、关系层与结构层

- **关系**：本章 30 条候选 → 16 条正式边（`creation` 14、`commission` 1、`kinship` 1；`claim_scope`：direct 7 / inferred_attributive 9），9 条判 `predicate_gap`，5 条留档未建边。全库 137 条边触及 228 张卡，1,187 张（83.9%）无正式关系。
- **结构**：22 个 Topic（21 历史 + 1 史料）、4 个 Theme（命名与市场／民族形式／德语区的组织化／区域变体），478 张卡**强制单归属**，0 张未挂载。源文 41 个 `##` 里有 15 个是版式／书目层标题，故按「地区＋分析问题」切而非照小节切；`## ·奥匈帝国` 下的匈牙利与捷克／波兰各自成段，划入「区域变体」，只有德语区三段进「德语区的组织化」。
- **史料层**：60 张 `source_publication` 卡并入 `theme-source-apparatus` 第 8 个 Topic（该 Theme 现 8 Topic / 142 卡）。全部不立现代学者人物卡、内容层不写 `author` 字段。
- **上层同步**：`dimensions/technique-symbol-institution.md`（35 历史 Theme / 105 历史 Topic）、`dimensions/source-and-collection.md`（8 Topic / 142 卡）、`themes/source-apparatus.md`、`domains/early-design-civilization.md`（1,415 = 1,273 历史 + 142 史料）均已从数据改写，未照抄旧句。

---

## 六、正文覆盖率与 17 段未覆盖（逐行登记）

口径：跳过 `#` / `![` 起始行；只计汉字 ≥15 的行；被引行 = 全部规格 `span` 命中的行号集合。
正文 187 行 / 37,173 汉字，被引 170 行 / 34,994 汉字 → **94.1%**。

| 行 | 性质 | 处置 |
|---|---|---|
| L80 | 图 12.03 图注 | 版式证据，不建卡 |
| L84 | 跨行切裂残句 | 只作版式证据，不代拼 |
| L129 | 正段：比利时／法国改革路径对比 | 未覆盖（登记，不补写） |
| L141 | 正段：凡·德·维尔德室内与宾的展售 | 未覆盖（登记，不补写） |
| L172 | 图 12.08 图注 | 版式证据，不建卡 |
| L183 | 图 12.09 图注 | 版式证据，不建卡 |
| L200 | 正段：吉玛德地铁入口与公共空间 | 未覆盖（登记，不补写） |
| L304 | 图 12.14 图注 | 版式证据，不建卡 |
| L352 | 图 12.16 图注 | 版式证据，不建卡 |
| L483 | 跨行切裂残句（椅子方形） | 只作版式证据，不代拼 |
| L493 | 图 12.23 图注 | 版式证据，不建卡 |
| L510 | 图 12.25 图注 | 版式证据，不建卡 |
| L682 | 文献综述：象征主义与新艺术文献总述 | 综述本身不建卡，书目已按条目建 60 张 |
| L684 | 文献综述：法国新艺术专著 | 同上 |
| L686 | 文献综述：维也纳艺术专著 | 同上 |
| L688 | 文献综述：个体设计师专著 | 同上 |
| L690 | 文献综述：布加迪、霍夫曼等专著 | 同上 |

7 条图注 + 2 条切裂残句属**版式层**，不计内容缺口；真正的内容缺口是 3 段正文与 5 段文献综述，均登记不补齐。

---

## 七、重建链与回归

```
node .tools/_author_ch12_{a..p,r..z}.mjs   # 25 批规格 + 逐字引文校验
node .tools/_check_fields.mjs ch12
node .tools/_check_quotes.mjs ch12
node .tools/build_ch12.mjs                 # 卡片 / 证据表 / 判读 / 清单
node .tools/build_ch12_candidates.mjs && node .tools/merge_reviews.mjs
node .tools/add_ch12_relations.mjs
node .tools/build_ch12_structure.mjs
node .tools/build_structure_index.mjs && node .tools/build_index.mjs
python scripts/build_knowledge_graph.py → render_knowledge_graph.py
  → render_knowledge_force.py → build_knowledge_graph_combined.py
node .tools/_sync_ch12_docs.mjs
```

- **21 个检查器**：`_inventory` / `check_pilot` / `check_status` / `check_coverage` / `check_contract_conflicts` / `check_relations` / `check_structure` + `check_source_ch3…ch16` 全部 `rc=0`。
- **41 项 node 测试**全绿（`check_guards` / `type_boundary_discovery` / `type_candidates`），耗时 3m47s；`check_guards` 的 22 个沙盒每个要复制整库约 7.1 秒，库从 937 涨到 1,415 卡后累计超过原先 100 秒外部超时——**是规模增长，不是逻辑回归**，放宽运行超时即通过。
- **4 项 python 测试**全绿。
- **修了一处检查器 bug**：`check_pilot.mjs` 解析 `evidence_id` 的正则只认 ASCII，遇到含 `é` / `ç` 的 slug（如 `lavenç`、`a-magyar-nep`）会漏读判读、误报「has no review entry」。改为兼容 Unicode 的匹配，不改 slug（改 slug 会破坏磁盘文件与跨章引用）。
- **补了写死的章表**：`tests/type_candidates.test.mjs` 的 `MANIFESTS` 表补入 chapter-12（478 候选），使「磁盘清单 ↔ 表」反查重新成立。
- **图谱**：`graph-data.json` 1,571 KB；`knowledge-graph-split.html` / `-force.html` 各 1,606 KB；主入口 `knowledge-graph.html` **4,288 KB**（离线单文件，两个 `srcdoc` iframe 内联）。1415 卡 / 113 Topic / 36 Theme / 137 边 / 6,469 证据行 / 0 未挂载 / 0 悬空边。

---

## 八、已知缺口与后续队列

- 第 12 章：17 段未覆盖（见第六节）；无 PDF、无页级映射（`pages: null`）；15 个国家／地区多数只有一小节，土耳其与美国尤简，不据通史补人补物；**内容层 0 个 CC-01 实例是有意为之**，不是漏做。
- 全库：1,187 张卡（83.9%）无正式关系；ch1 / ch2 共 59 卡无源登记；第 4 章伊斯兰世界段（L167 起）仍是最大内容缺口；短引文与重复引文为旧遗留，未在本轮清理。
- **第 11 章**：仅 A/B 两批规格（52 卡 / 220 字段），C–H 批未推进，尚未 build。
- **第 13–16 章**：源层（源文、page-map、source-record、check_source、registry 条目）齐备，**尚未开始逐章规格与建卡**，按「逐章读取并依次插入」排队。
- 本机仍无 PyYAML，KDS 侧 `test_kds.py`（26 项）不能运行。

---

## 验收清单

- ✅ 25 批规格全部落盘，A–Z 跳 Q，覆盖 L7–L952
- ✅ 双闸口 `bad=0`（478 卡 / 2,708 字段）
- ✅ CC-01 全规格 `watched=0`，累计 109 条无新增
- ✅ 正式卡 478 张、证据表、判读、清单、`_index.json` 齐备，全库 1,415 卡
- ✅ 关系层 16 条 ch12 边、结构层 22 Topic / 4 Theme、478 卡全覆盖且单归属
- ✅ 上层 Dimension / Theme / Domain 与四份汇总文档数字同步，无照抄旧句
- ✅ 三张图谱重建，主入口 4,288 KB、0 未挂载、0 悬空边
- ✅ 21 检查器 + 41 node 测试 + 4 python 测试全绿
- ✅ 修掉 `check_pilot` Unicode 正则与 `type_candidates` 写死章表两处回归
- ⚠️ 17 段未覆盖已逐行登记，**不代补、不编造**
- ⚠️ 第 11 章 C–H 批、第 13–16 章建卡仍排队，本轮未擅自并入
- ⚠️ `check_guards` 需约 4 分钟，运行测试时勿套 100 秒超时
- ⚠️ KDS `test_kds.py` 因缺 PyYAML 未运行
