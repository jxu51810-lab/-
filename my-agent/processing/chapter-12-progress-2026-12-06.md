# 第 12 章推进报告 · 2026-12-06

> **状态更新（本文件为历史快照，以下为最终结论）**：第 12 章已**完整闭环**。
> 规格从 A–H 续推到 A–Z（跳过 Q）共 **25 批 / 478 卡 / 2,708 字段**，覆盖 L7–L952；
> 双闸口 `bad=0`、CC-01 `watched=0`；正式卡、候选、16 条关系边、22 Topic / 4 Theme、
> 索引、三张图谱、四份汇总文档同步全部完成；21 检查器 + 41 node 测试 + 4 python 测试全绿。
> 全库 **937 → 1,415 卡**。完整数据、17 段未覆盖逐行登记与验收清单见
> **`processing/chapter-12-batch-2026-12-06.md`**。下方各节保留 A–H 阶段的过程记录，
> 其中「尚未 build 入库」等表述已被本状态块取代，不再代表当前状态。

## 历史快照（A–H 阶段）

> 承接上轮中断点：D 批 26 卡已落盘、尚未跑双闸口。
> 本轮目标：按「逐章、逐批规格、双闸口校验」节奏，把第 12 章规格推到自然章节段边界。
> 当时结论：规格阶段 A–H 八批完成，覆盖 L7–L324，166 卡 / 1015 字段，双闸口与全量回归全绿；尚未 build 入库。

---

## 一、本轮完成的动作（按顺序）

1. **D 批补齐校验**：`_check_fields ch12` / `_check_quotes ch12` / CC-01 扫描全绿（当时累计 92 卡 / 546 字段）。
2. **修复两个 lib 级 bug**（详见第三节）：`chapter_id` 写死、`crossCheck` 撞名盲区。重跑 A–D 四批，卡数/字段数不变。
3. **新增 E–H 四批规格**：尼德兰、书籍设计、苏格兰（前半/后半），共 74 卡 / 462 字段。
4. **schema 按类型扩展**：`research_boundary` 补齐到 `institution` / `place` / `term`（`field_extensions` 9 → 10 条）。
5. **全量回归**：21 个检查器、40 项 node 测试、4 项 python 测试全绿。

---

## 二、第 12 章当前状态（磁盘事实）

| 层 | 状态 |
|---|---|
| 源层 | `sources/world-design-history-ch12/full.md`（952 行 / 155,789 字节 / SHA `43E5EE91…`）、`page-map.json`、`processing/chapter-12/source-record.json`、`.tools/check_source_ch12.mjs`、`registry.yml` 条目齐备 |
| 标题层 | 42 条真 `##`、2 条书影 `#`（L348 / L358），与 `source-record.expected.h2_total` 一致 |
| 规格 | **A–H 八批落盘**于 `knowledge/batch/specs-ch12/`，覆盖 L7–L324（苏格兰段结束、德国段 L326 开始） |
| 卡片 | **166 卡 / 1015 字段**（仅规格 JSON，`knowledge/units/` 尚未生成） |
| 双闸口 | `fields=1015 bad=0`；`cards=166 fields=1015 bad=0` |
| CC-01 | 六个受监视字段（`creator`/`commissioner`/`collection`/`author`/`collections`/`designer`）**0 命中** |
| 章号 | 全部 `chapter_id = ch12`、`doc_id = world-design-history-ch12` |

### 逐批统计（从数据派生，非写死）

| 批 | 覆盖行 | 卡 | 字段 | 作者器 |
|---|---|---:|---:|---|
| A | L7–L50 简介·比利时·霍塔 | 26 | 162 | `_author_ch12_a.mjs` |
| B | L52–L125 比利时应用/平面艺术 | 21 | 119 | `_author_ch12_b.mjs` |
| C | L127–L200 法国·巴黎 | 19 | 126 | `_author_ch12_c.mjs` |
| D | L202–L260 南锡·法国平面艺术 | 26 | 139 | `_author_ch12_d.mjs` |
| E | L262–L270 尼德兰 | 28 | 179 | `_author_ch12_e.mjs` |
| F | L272–L280 书籍设计 | 16 | 96 | `_author_ch12_f.mjs` |
| G | L282–L296 格拉斯哥·学院·四人组 | 15 | 106 | `_author_ch12_g.mjs` |
| H | L298–L324 方格子·竞赛·住宅·茶馆 | 15 | 88 | `_author_ch12_h.mjs` |
| **合计** | **L7–L324** | **166** | **1015** | |

类型分布（`_check_fields` 输出）：person 79 / publication 19 / institution 20 / work 20 / term 13 / place 4 / event 5 / culture 3 / polity 2 / procedure 2（合计 167 为按 A–H 累加，实际 166 卡，以闸口输出 `cards=166` 为准）。

---

## 三、本轮修复的两个 lib 级 bug（复发性 bug 家族新例证）

### 1. `chapter_id` 写死 `"ch11"`

`.tools/_author_ch12_lib.mjs` 由 ch11 库派生时漏改 `expand()` 中的 `chapter_id`，导致 A–D 四批规格全部带错章号。由于 `build_ch10.mjs:58` 有 `if (card.chapter_id !== "ch10") throw`，派生出 `build_ch12.mjs` 后会直接全线抛错。

修复方式（不再写死，从数据派生）：

```js
doc_id: DOC_ID,
chapter_id: DOC_ID.replace("world-design-history-", ""),
```

重跑 A–D 作者器，卡数/字段数不变（26/21/19/26 → 92 卡 / 546 字段），章号统一为 `ch12`。

### 2. `crossCheck()` 撞名盲区

旧版只扫 `knowledge/batch/manifest.json` + `ch*-manifest.json`，**看不到尚未 build 的规格**。ch11 A/B 规格（52 卡）已落盘但没进 manifest，`alfonse-mucha`、`toulouse-lautrec` 等会漏检。本轮 G 批预检确实拦下 `jessie-marion-king -> ch10-manifest.json`，验证了该路径的价值。

新版改动：
- 追加扫描所有 `knowledge/batch/specs-ch*/*.json`；
- 新增可选 `selfFile` 参数，扫描时跳过本批文件，**保证重跑本批幂等**；
- A–H 八个作者器尾部统一传 `"ch12-batch-X.json"`。

```js
export function crossCheck(slugs, selfFile) { /* ... */ }
if (!crossCheck(cards.map((c) => c.slug), "ch12-batch-e.json")) process.exit(1);
```

---

## 四、schema 决策与字段归位

**核心纪律复用**：`_check_fields.mjs` 只读 `types[type].fields + conditional_or_legacy_fields`，**不读 `field_extensions`**；因此任何类型扩展必须同时写两处。

| 现象 | 处置 |
|---|---|
| `place.name_original`（E 批） | 字段名挂错 → remap 到 `historical_names` |
| `institution` / `place` / `term` 的 `research_boundary` | 语义真缺 → 按类型扩展，写入 3 个类型的 `conditional_or_legacy_fields` + `field_extensions` 同一条记录（types 扩为 `["institution","place","term"]`）。旁证：person/culture/polity 原生已有该字段，不新造词 |
| `person.academic_significance`（F 批 `sjoerd-de-roos`） | 遵循 C 批 `hector-guimard` 先例（person 不写此字段）→ 学界定位合并进 `critiques` 后删除 |
| `work.historical_context`（H 批） | 归位到 `intended_audience`（流通范围语义吻合） |
| `work.research_boundary`（H 批） | 内容已在卡级 `gaps` → 直接删除字段 |

当前 `knowledge-types/knowledge-unit-schema.json` 的 `field_extensions` = **10 条**。

---

## 五、源文异常处置清单（全部照录、不代补、不抹平）

| 位置 | 异常 | 处置 |
|---|---|---|
| L264 | 「欧洲产 品」版面空格 | 照录 |
| L270 | 「受蜡 染启发」版面空格 | 照录 |
| L274 / L278 | 代尔夫特色**拉**油 / 代尔夫特沙**拉**油 | 并列保留 |
| L274 / L278 / L307 | 扬·托岁普 / 特罗普 / 特鲁普 / 让·特罗普 / 托洛普式 | 并列保留，统一归 E 批 `jan-toorop` 一次建卡 |
| L274 | 《三座桥》英文作 `The Tree Brides` | 中英题名不对应，照录不代改 |
| L276 + L278 | `Scheltema en` + `Holkema's Boekhandel` 跨行书名切裂 | 引文按行内逐字取，拼合写进 claim / research_boundary |
| L278 | `Clains of Decorative Art` vs L270 `The Claims…` | 拼写不同，并列保留 |
| L278 | 「库帕斯的历史小说」与 L266 建筑师库帕斯同中文名 | 是否同一人未说明，不代断 |
| L280 | 「法国格罗塞体」vs D 批 `grasset-type`（格拉谢特字体） | 用字不同，不合并、不重建 |
| L286 + L288 | `Gleeson` + `White）` 跨行人名切裂 | 同上，不代补 |
| L292 + L294 | 「展」+「览上被展出」跨行切裂 | 同上 |
| L292 / L322 | 格拉斯哥艺术学院 / 格拉斯哥美术学院 | 异称并列保留 |
| L298 + L307 | 「也被维」+「也纳人」之间插入图片、图 12.14 图注、版权信息 | 版面切裂，不代补「维也纳人」 |
| L307 | `Alexander Koch, 186C—1939年` | `186C` 为源文原有字样（疑 OCR），照录不代改 |
| L309 | 「查尔斯·艾奈斯立·沃塞」 | 与全库 `charles-voysey` 同指，并列保留 |
| L324 | 「但丁·迦百利·罗 塞蒂」版面空格 | 与 `dante-gabriel-rossetti` 同指，并列保留 |
| L290 | 桃乐丝、海伦未给姓氏 | 归入 `glasgow-women-designers` 群体卡，不代补姓氏 |

**跨章/跨批复用不重建**（撞名预检 + `crossCheck` 双重拦截）：`william-morris` / `walter-crane` / `eugene-viollet-le-duc` / `john-ruskin` / `charles-rennie-mackintosh` / `gleeson-white` / `the-studio-magazine` / `liberty-and-co` / `loeuvre-artistique` / `turin-exhibition-1902` / `charles-voysey` / `dante-gabriel-rossetti` / `aubrey-beardsley` / `symbolism` / `jessie-marion-king`(ch10) / ch11 规格 `alfonse-mucha`·`toulouse-lautrec` / `margaret-macdonald`(L274 已互指，G 批一次建全) 等。

---

## 六、全量回归（本轮改动 schema 与 lib 后的无回归验证）

| 项 | 结果 |
|---|---|
| 21 个 `.tools/check_*.mjs` | **0 失败**（含 ch3–ch16 全部 `check_source_chN`） |
| `tests/check_guards.test.mjs` | 19/19 pass（146s，需单独跑，勿用目录形式） |
| `tests/type_boundary_discovery.test.mjs` | 5/5 pass |
| `tests/type_candidates.test.mjs` | 16/16 pass |
| `PYTHONPATH=. python -m unittest discover -s tests -p "test_*.py"` | 4/4 OK |
| 双闸口 | `fields=1015 bad=0` / `cards=166 fields=1015 bad=0` |
| CC-01 watched fields | 0 |

---

## 七、未完成工作与续接起点

### 第 12 章（当前 #49，in_progress）

- **规格 I 批起**：L326 `## ·德国` 之后全部内容——L330 出版物设计和印刷、L413 装饰艺术、L447 奥匈帝国（L449 奥地利 / L520 维也纳平面设计 / L539 匈牙利 / L559 捷克王室领地 / L567 波兰）、L584 俄罗斯、L596 斯堪的纳维亚、L615 意大利、L635 西班牙、L655 土耳其、L659 美国、L678–L950 参考文献（史料层）。约 600 行，按本轮密度需再 8–10 批。
- **规格全批完成后**：`build_ch12.mjs` → `build_ch12_candidates.mjs` → 关系层 → CC-01 实例 → 结构层 → `build_structure_index.mjs` / `build_index.mjs` → 三张图谱 → 文档数字同步 → 批次报告。
- 注意 `build_ch12.mjs` 需由 `build_ch10.mjs` 派生，且章号断言改为 `ch12`；候选清单需声明 42 条真 `##` 与 L348/L358 两条书影 `non_section_headings`。

### 第 11 章（#48）

- 已完成源层 + A/B 两批规格（52 卡 / 220 字段）；C–H 六批（德国、奥匈、意大利、斯堪的纳维亚、希腊、史料层）保持原状，本轮未擅自并入。

### 第 13–16 章（#50–#53）

- 仅完成源层四件套；未开始逐章建卡。按序排队。

---

## 八、✅ / ⚠️ 验收清单

### ✅ 本轮达标

- ✅ D 批双闸口与 CC-01 扫描补齐，`bad=0` / `watched 0`。
- ✅ 修复 `chapter_id` 写死 bug，改为从 `DOC_ID` 派生；A–H 全部 `ch12`。
- ✅ 修复 `crossCheck` 盲区（扫全部 `specs-ch*` + `selfFile` 幂等）；G 批实际拦下 ch10 撞名 `jessie-marion-king`。
- ✅ 新增 E–H 四批规格，一次通过作者器逐字引文校验（无手写引文失真）。
- ✅ A–H 累计 **166 卡 / 1015 字段**，覆盖 L7–L324，双闸口 `bad=0`。
- ✅ CC-01 六个受监视字段 0 命中；创作者/委托/著者信息全部走关系层或语义字段。
- ✅ 源文异写、版面切裂、OCR 错字逐条登记，零代补、零抹平。
- ✅ 字段越界全部归位或按类型扩展；`field_extensions` 决策留痕完整（10 条）。
- ✅ 21 检查器 + 40 node + 4 python 全绿，schema/lib 改动无回归。

### ⚠️ 未达标 / 需知悉

- ⚠️ **第 12 章尚未 build**：166 卡目前只在 `knowledge/batch/specs-ch12/*.json`，`knowledge/units/`、证据表、关系层、结构层、图谱、文档数字均未生成/更新。全库正式卡数仍是第 10 章闭环后的 **937 卡**。
- ⚠️ **规格只覆盖到 L324**（约全章 1/3）；L326–L950 未建卡。
- ⚠️ 第 11 章 C–H 批、第 13–16 章建卡仍未开始（用户「第 12–16 章也按同样节奏逐章建卡」尚未完成）。
- ⚠️ 任务列表状态滞后：#35–#47 中多数实际早已闭环但仍显示 in_progress/pending。
- ⚠️ 本机仍无 PyYAML，KDS 侧 `test_kds.py` 26 项不可运行（沿用既有记录）。
- ⚠️ 第 12 章 ch3–ch9 以来老问题照旧：无页级映射（`pages: null`）、ch12 未逐页校对。

---

## 九、续接命令（下一轮直接从这里开始）

```bash
cd "E:/本地知识库/my-agent"

# 1) I 批：德国段 L326 起，先取精确原文与标题结构
node -e '
const fs=require("fs");const L=fs.readFileSync("sources/world-design-history-ch12/full.md","utf8").split(/\r?\n/);
for(let n=326;n<=345;n++) if(L[n-1].trim()) console.log("L"+n+": "+L[n-1]);
'

# 2) 每批固定节奏（以 I 批为例）
#    .tools/_author_ch12_i.mjs → crossCheck(slugs, "ch12-batch-i.json") → write()
#    node .tools/_author_ch12_i.mjs
#    node .tools/_check_fields.mjs ch12
#    node .tools/_check_quotes.mjs ch12
#    node -e '/* CC-01 watched fields 扫描 */'

# 3) 规格全批完成后再进入构建链（不要提前）
```

> 纪律提醒：每批写之前先做**候选 slug 全库撞名预检**；引文一律按行内逐字取，跨行拼合写进 claim；`chapter_id` 不写死；扩展字段必须同时写 `conditional_or_legacy_fields` 与 `field_extensions`。
