# 契约冲突登记 CC-01：创作者 / 委托人 / 收藏的层级归属

日期：2026-12-04
状态：**已裁决（resolved，方案 B）**
机读登记：`processing/contract-conflicts.json`
校验脚本：`.tools/check_contract_conflicts.mjs`

> 本文登记冲突、给出裁决所需的事实与影响。裁决由用户于 2026-12-04 作出（方案 B），执行记录见第八节。

## 一、冲突双方

| 一方 | 原文 | 出处 |
|---|---|---|
| 手册 | 「**一条信息只在一个层**。亲缘、师承、创作者、委托人、成员、收藏——一律进关系层，不进内容。」 | `知识蒸馏系统搭建手册.md` L303（§5.1） |
| schema | `work` 定义 `creator`、`commissioner`、`collection` 三个内容字段；`publication` 定义 `author`；`institution` 定义 `collections` | `knowledge-types/knowledge-unit-schema.json` |

两边都是本仓现行的、有出处的契约。**不是措辞差异**：schema 明确把同一信息安排进内容层，手册明确禁止。

## 二、为什么它是真冲突，而不是可以两全的细节

1. **同一条信息已有两个家。** 关系层早已定义 `creation`（domain `person` → range `work|publication`）、`commission`、`collection` 三个谓词，定义完整、`enabled: true`，但**正式边 0 条**；内容层同期写了 13 个字段。两套表示并存，谁都没错，但信息只落地了一处。
2. **当前后果是可量化的。** 13 条实例中 9 条有实际值，其中 **7 条端点卡已存在**——也就是说，这些关系**今天就能建边**，只是没建。
3. **手册六类里，本仓只踩到两类**（创作者、收藏），而这两类恰好是 schema 允许写进内容的两类。冲突不是理论问题，正落在唯一的交集上。

## 三、已登记的 13 条实例

| 卡片 | 类型 | 字段 | 值 | 出处 | 状态 | 可用谓词 → 端点 |
|---|---|---|---|---|---|---|
| `publications/belopoica` | publication | `author` | 希罗（Hero） | L59 | 有值 | creation → persons/hero-of-alexandria |
| `publications/dioptra` | publication | `author` | 希罗（Hero） | L59 | 有值 | creation → persons/hero-of-alexandria |
| `publications/kaogongji` | publication | `author` | 未载（源文未给作者）。 | L248 | 未载占位 | creation → — |
| `publications/mechanics` | publication | `author` | 希罗（Hero） | L59 | 有值 | creation → persons/hero-of-alexandria |
| `publications/mechanike-syntaxis` | publication | `author` | 菲隆（Philon） | L170 | 有值 | creation → persons/philon |
| `publications/pneumatics` | publication | `author` | 希罗（Hero） | L59 | 有值 | creation → persons/hero-of-alexandria |
| `publications/visual-arts-history` | publication | `author` | Hugh Honour; John Fleming | L130 | 有值 | creation → 缺卡（2 人） |
| `works/aeolipile` | work | `creator` | 希罗（Hero） | L59 | 有值 | creation → persons/hero-of-alexandria |
| `works/ahiram-sarcophagus` | work | `collection` | 未载（图源：The Art Archive/Alamy） | L119 | 未载占位 | collection → — |
| `works/harvester-vase` | work | `collection` | 未载 | L171 | 未载占位 | collection → — |
| `works/spear-bearer` | work | `creator` | 波留克列特斯（Polykleitos） | L10 | 有值 | creation → persons/polykleitos |
| `works/sumerian-cylinder-seal` | work | `collection` | The Metropolitan Museum of Art，Gift of Nanette B. Kelekian, 1999（1999.325.4）。 | L75 | 有值 | collection → 缺卡（机构） |
| `works/tutankhamen-throne` | work | `collection` | 未载（出自图坦卡蒙陵墓） | L148 | 未载占位 | collection → — |

分布：13 张卡（publication 7 / work 6）；有实值 9，未载占位 4；端点已有卡 7，缺卡 3（Hugh Honour、John Fleming、大都会艺术博物馆）。

集中度值得注意：**希罗一人占 5 条**（4 部著作 + 1 件器物）。若改走关系层，这一个端点即可把 5 张卡从孤岛拉进图。

## 四、若转成关系边，有四个坑

| 坑 | 说明 |
|---|---|
| 方向反转 | `work.collection` 读作「此作收藏于某机构」，而谓词 `collection` 的 domain 是 `[person, institution]`、range 是 `[work]`——建边时 subject 必须是机构。直接由字段生成边会写反。 |
| 占位值不是实例 | 4 条「未载…」是**缺失记录**，不是关系。转边时必须排除，否则会造出指向空端点的边。 |
| 一值多端点 | `visual-arts-history` 是两名作者，`sumerian-cylinder-seal` 含受赠人信息。一个字段拆成几条边，需要拆分规则。 |
| 端点缺卡 | 3 条缺端点；若选关系层，这 3 条只能进候选池，不能硬建边。 |

## 五、三个选项（供裁决，不是建议）

| 选项 | 做法 | 直接后果 | 代价 |
|---|---|---|---|
| **A** | 以 schema 为准，内容字段保留 | 13 条不动；不建这三类边；需在 README 显式登记「本仓不遵循手册 §5.1 创作者条款」 | 与手册第 5 条原则正面冲突；7 条可建边永久不上图 |
| **B** | 以手册为准，只进关系层 | 13 字段移出内容层；建 7 条边 + 3 条缺端点候选 + 4 条缺失记录；三个谓词由「已定义未用」转为在用 | 需重写 13 张卡的内容表；4 条占位须改为显式缺失 |
| **C** | 分层：内容只留「原文怎么说」的引文，关系层承载语义 | 内容字段降级为出处，不再是结构化关系值；关系层建边，二者经 evidence 关联 | 双写仍在，易滑回 A/B 并存；需额外校验区分「引文」与「关系值」 |

## 六、机械保障

`.tools/check_contract_conflicts.mjs` 只做一致性，不做裁决。已用六项破坏性实验验证它会失败：

| 实验 | 结果 |
|---|---|
| 给无关卡新增 `creator` 字段 | `未登记的实例` ✅ |
| 篡改已登记字段的值 | `登记值与磁盘不符` ✅ |
| 删掉已登记的字段 | `登记已失效` ✅ |
| 把手册引文改成原文没有的话 | `该行不含 quote`，并回显 L303 真实内容 ✅ |
| `status: resolved` 但不写裁决人 | `已裁决但缺 decided_by / decision` ✅ |
| schema 的 JSON 路径改错 | `JSON 路径解析失败` ✅ |

正常运行输出（裁决前）：`contract-check: OPEN (1 个冲突待裁决，已登记 13 条实例)`；裁决后输出见第八节。
它报 **OPEN 而不是 OK**——未裁决就不该显示通过。

## 七、裁决（2026-12-04，方案 B）

| 问题 | 裁决 |
|---|---|
| 1. 归属层 | **B：只进关系层** |
| 2. 字段是删还是降级为出处 | **删除**。原文引证已在 9 列证据表的 `original_quote`，不在内容层重抄 |
| 3. 4 条「未载」怎么办 | **记为缺失记录**（`disposition: absent_recorded`），不建边；附带的非关系信息迁到 `image_assets` / `instance_boundary` |
| 4. 一值能否拆多条边 | 能。`visual-arts-history` 两名作者本应拆两条，但两位都无 person 卡，整条挂 `endpoint_missing` |

## 八、执行记录（2026-12-04）

**内容层**：13 张卡删除 `creator` / `author` / `collection` 共 13 行；`ahiram-sarcophagus` 的图注版权迁至 `image_assets`，`tutankhamen-throne` 的出土地已在 `instance_boundary`。

**关系层**：新增 7 条 `creation` 边（希罗 5、菲隆 1、波留克列特斯 1），全部经 supported 判读。

| 边 | 主体 → 客体 | 出处 | claim_scope |
|---|---|---|---|
| `rel-hero-pneumatics` | 希罗 → 《气体力学》 | L59 | inferred_attributive |
| `rel-hero-dioptra` | 希罗 → 《折光仪》 | L59 | inferred_attributive |
| `rel-hero-belopoica` | 希罗 → 《弹弩》 | L59 | inferred_attributive |
| `rel-hero-mechanics` | 希罗 → 《力学》 | L59 | inferred_attributive |
| `rel-hero-aeolipile` | 希罗 → 汽转球 | L59 | inferred_attributive |
| `rel-philon-mechanike` | 菲隆 → 《力学纲要》 | L170 | direct |
| `rel-polykleitos-spear-bearer` | 波留克列特斯 → 执矛人 | L10 | direct |

四条 publication 边原引文是残句「**他**的论著包括…」，主语不在引文内，已上延至同段前句「亚历山大的希罗（Hero，约10-70年）是重要的理论家及多产的实验者」，逐字连续、非改写。汽转球一条原文自带「也被称为希罗引擎」。故这 5 条判为 `inferred_attributive`：归属依赖同段主语回指，不得用来支撑「希罗亲口自述」这类更强断言。

**登记表**：13 条实例全部标注 `disposition`（7 `edge_built` / 2 `endpoint_missing` / 4 `absent_recorded`），冲突置 `resolved`。

**新守卫（已用测试固定）**：
- resolved 后若某卡再出现五个被禁字段 → `裁决 B 已执行，内容层不得再出现 …`
- `edge_built` 的边若被删 → `不在 relations.json 中`
- `check_relations.mjs` 的边数改为由候选池 `status=formal_kds` 派生，删一条边即报错（原先写死 `!== 5`，加边删边都不报）

现输出：`conflicts=1 unresolved=0 resolved=1 instances_registered=13 instances_on_disk=0 with_value=0 moved_to_edges=7` → `contract-check: OK`。

**未做**：`institution.collections` 目前 0 实例，规则同样适用但无数据可迁。

## 九、不在本次登记范围

- `transcription_status` 不在 schema 内（自造字段）——字段漂移，另行登记
- `sources/registry.yml` 只登记第 3 章——来源登记缺口，另行登记
- 41 条 <8 字符引文、80 条重复引文——证据质量问题，另行登记

## 十、端点补建与 2 条挂起实例转边（2026-12-04，用户指令）

用户指令：**「先补 3 张端点卡，建完那 2 条实例转边」**。本节记录执行结果与判读依据。

### 10.1 补建的 3 张端点卡

| 卡 | 类型 | 唯一来源 | 能写的字段 | 明确不写的 |
|---|---|---|---|---|
| `persons/hugh-honour` | person | 第1章 L130、L133 | `name_original`、`aliases`、`contribution_scope`、`research_boundary` | 生卒、国籍、任职、职称、其他著作 |
| `persons/john-fleming` | person | 第1章 L130、L133 | 同上 | 同上 |
| `institutions/metropolitan-museum-of-art` | institution | 第2章 L75（图2.03 图注版权行） | `official_name`、`catalogue_identifiers` | 机构类型、地址、建馆年、藏品总量、沿革、中文正式名 |

- 两位作者只有书目署名一处依据，源文无「著」「编」动词，**不为他们补写任何生平**；中文名按源文音译原样保留（Hugh Honour 在源文作「胡哈·安那尔」，与常见写法不同，未改写）。
- 机构卡只有版权行这一处。`institution_type` / `location` **不填**：源文没有这两类陈述，「博物馆」仅由名称推得。该类型也没有 `research_boundary` 字段，边界说明写在正文而未塞进未注册字段（首轮曾误用该字段，`check_pilot` 报 `field research_boundary not registered for institution`，已改）。

### 10.2 转入的 3 条边

| 边 | 主体 → 客体 | 谓词 | 出处 | claim_scope | confidence |
|---|---|---|---|---|---|
| `rel-honour-visual-arts-history` | Hugh Honour → 《The Visual Arts: A History》 | `creation` | L130、L133 | `inferred_attributive` | low |
| `rel-fleming-visual-arts-history` | John Fleming → 同上 | `creation` | L130、L133 | `inferred_attributive` | low |
| `rel-met-sumerian-seal` | The Metropolitan Museum of Art → 苏美尔圆柱印章 | `collection` | L75 | `inferred_attributive` | low |

三个判读要点：

1. **一值两拆**。`visual-arts-history.author` 的两个作者各建一条边（CC-01 第 4 问裁决）；两条边证据同为 L130 同一句，独立性相同，故都不升格。
2. **方向校正**。`collection` 的 domain 是 `[person, institution]`、range 是 `[work]`，边必须写成「机构 —收藏→ 作品」，与 work 卡上「收藏于」的读法方向相反（CC-01「方向反转」坑位）。
3. **同为推断级**。作者靠领属结构 + 书目作者位推定；馆藏靠**图注版权行**（`Gift of Nanette B. Kelekian, 1999`，编号 1999.325.4）推定，源文没有「藏于」直陈句。三条都不得用于支撑「唯一作者」「馆藏归属」一类强断言。

### 10.3 登记表变化

| 项 | 变化前 | 变化后 |
|---|---|---|
| `disposition` 分布 | 7 edge_built / 2 endpoint_missing / 4 absent_recorded | **9 edge_built / 0 endpoint_missing / 4 absent_recorded** |
| formal_kds 边 | 12 | **15** |
| 关系候选 | 21 | 24 |
| 卡数 | 103 | 106（10 类，institution 首次有卡） |

2 条实例改为 `edge_built`：`visual-arts-history|author` 用 `relation_ids`（两条边），`sumerian-cylinder-seal|collection` 用 `relation_id`。

### 10.4 新增的两条机械守卫

`endpoint_missing` 原本只查 `target_card_hypothesis` 一张卡，因此「补了第二张卡但没补第一张」不会被发现；`edge_built` 也只认单个 `relation_id`，无法表达一值多边。已加：

| 守卫 | 破坏实验 | 报错 |
|---|---|---|
| 任一 `deferred_endpoints` 有卡即不得再挂 `endpoint_missing` | 把 `sumerian-cylinder-seal` 改回 `endpoint_missing` | `端点卡已存在` ✅ |
| `relation_ids` 里每条边都必须在 `relations.json` 中 | 把其中一条改成 `rel-ghost-edge` | `rel-ghost-edge` 不在 `relations.json` ✅ |
| 挂起的端点必须被某条已建边接上（否则是「部分建成」却整条判 edge_built） | 把 `rel-met-sumerian-seal` 的 subject 改成 `persons/philon` | `没有被任何已建边覆盖` ✅ |

`tests/check_guards.test.mjs` 13 例全过（原 10 例 + 新 3 例）。

### 10.5 现状输出

```
coverage-check: OK   approved=106 pilot=8 batch=50 ch3=48 covered=106 disk_cards=106
pilot-check: OK      cards=106 evidence_rows=485 evidence_reviews=485 claims=485
status-check: OK     cards=106 status_checked=106 claims=485
contract-check: OK   instances_registered=13 instances_on_disk=0 moved_to_edges=9
relation-check: OK   relation_candidates=24 supported=15 pending=6 unsupported=3 formal_edges=15
structure-check: OK  topics=6 themes=2 dimensions=1 domains=1
```

### 10.6 遗留（本轮未动）

- ~~结构层仍覆盖 103 卡；3 张端点卡未纳入主题聚合~~ → 已在 §11 解决（结构层现覆盖 106 卡，`check_structure` 增加全覆盖反查）。
- 7 张 CC-01 早期改动卡的 `updated` 仍为 `2026-12-03`，本轮只把新改的 2 张标为 `2026-12-04`——元数据漂移，未批量回填。
- ~~`commission` 仍 0 边（无实例）~~ → 已在 §11 登记唯一实例并说明为何不建边；`institution.collections` 仍 0 实例。
- `transcription_status`（自造字段）、`sources/registry.yml` 只登记第 3 章、41 条 <8 字符引文、80 条重复引文——与上一轮相同，未动。

## 十一、结构全覆盖 + commission 首条实例（2026-12-04）

用户指令：**「把结构层那 3 张端点卡也加进主题聚合，然后同时把 commission 补一条实例」**。

### 11.1 端点卡进聚合：不是 3 张，实际漏了 7 张

先做了一次反向清点（卡片 → Topic），发现 106 张卡里有 **7 张**不在任何 Topic 下，不止用户点出的 3 张：

| 卡 | 处理 |
|---|---|
| `persons/hugh-honour`、`persons/john-fleming` | 新建 `topic-source-apparatus`（② 见下） |
| `institutions/metropolitan-museum-of-art` | 同上 |
| `publications/visual-arts-history` | 同上——两位作者的 `creation` 边都以它为对象，只收作者不收著作会让该 Topic 只剩半条关系 |
| `persons/tutankhamen` | 补进 `topic-cities-power`（新王朝法老） |
| `terms/minoan` | 补进 `topic-materials-exchange`（米诺斯工艺语境，与丰收者陶罐同源） |
| `terms/bullock-cart-model` | 补进 `topic-tool-origins`（木轮与挽具是复合运输工具） |

后 3 张是**上一轮之前就漏的**，与本次任务无关；既然要做全覆盖校验，就不能留 3 个例外。

### 11.2 为什么另起一条轴，而不是塞进既有 Topic

这 4 张卡不是第 1–3 章叙述的历史对象，而是**叙述这些对象的现代装置**：写书的两位作者、那本书、给出图注版权的博物馆。把它们塞进「文字、印章与记录」或「材料与交流」都会造成错误的主题声明（作者并不属于早期文字系统）。因此新建一条完整的树链：

```
domain-early-design-civilization（现 2 个 Dimension）
└─ dimension-source-and-collection「史料与收藏」   ← 新，元层轴
   └─ theme-source-apparatus「史料装置：书写、图像与收藏」  ← 新
      └─ topic-source-apparatus「二手文献与收藏机构」      ← 新，4 卡
```

新 Topic 用了两个新的 role 词：`source_author`、`source_institution`。既有的 `key_person` / `key_institution` 指历史人物与历史机构，语义不同，没有混用。Dimension 与 Theme 的正文都写明：这是元层，**不参与历史分期，也不得用于支撑历史断言**——作者署名只能说明「源文依据什么」。

### 11.3 把「全覆盖」变成机械约束

旧 `check_structure` 只校验两件事：Topic 里写的成员卡存在、`_index.json` 的计数对得上。所以「103 张卡只聚合了 103/106」这种情况它打出来也是 OK——与上一轮修掉的三个空转检查同源。新增四类反查：

| 反查 | 破坏实验 | 报错 |
|---|---|---|
| 每张磁盘卡至少进一个 Topic | 把 `bullock-cart-model` 从 `tool-origins` 删掉 | `不在任何 Topic 下` ✅ |
| 每个 Topic 必须挂 Theme（Theme→Dimension、Dimension→Domain 同理） | 删掉 `theme-source-apparatus` 的成员 Topic | `Topic 未挂到任何 Theme` ✅ |
| 索引 id 集合必须与磁盘一致（不只比计数） | 把索引里一个 topic id 改成 `topic-ghost` | `id 集合不符` ✅ |
| — | — | `cards=106 covered=106` |

`tests/check_guards.test.mjs` 由 13 例增至 **19 例**：+3 例结构守卫（上表前三行），+3 例 blocked 守卫（§11.5）。

### 11.4 commission：唯一实例为什么建不成边

先按「不编造」把三章原文扫了一遍。带「委托 / 为…制作」语义的句子只有五处，**主语全部是阶层，没有一个是具名人物**：

| 出处 | 原文 | 主语 | 能否建 `person → work` |
|---|---|---|---|
| ch2 L138 | 一些富人**委托制作**了属于他们自己的抄本（《死亡之书》） | 一些富人（阶层） | ✗ 两端缺卡 |
| ch2 L142 | 只有…埃及上层社会才能**委托工坊制造**这些物品 | 埃及上层社会（阶层） | ✗ 主体阶层、客体玻璃壶无卡 |
| ch2 L156 | 专门**为富人制作**奢侈品 | 富人（阶层） | ✗ 主体阶层、无具体器物 |
| ch3 L43 | 大多数家具是**为王室生产制造**的，如图坦卡蒙法老墓穴中发现的王座 | 王室（阶层） | ✗ 见下 |
| ch3 L101 | **为富人设计**的长沙发 | 富人（阶层） | ✗ 主体阶层、无卡 |

`commission` 的 domain 是 `[person]`、range 是 `[work, publication]`，要求两端都是具名实体。源文给不出具名委托人，因此**没有一条能建成正式边**。

特别说明 ch3 L43：它同时提到「王室」与「图坦卡蒙王座」，看着像能凑一条边，但这正是本仓 2026-12-03 已判 `unsupported` 的 `rel-tutankhamen-throne-tutankhamen` 拒绝过的推断——把泛称「法老/王室」收口为具名法老。再建一次会自相矛盾。

### 11.5 于是「实例」落在候选池，并补了守卫

把 ch2 L138 这条**唯一带「委托」动词且指向具体器物**的实例登记进 `_candidates.json`：

```json
{
  "id": "rel-egypt-commission-book-of-dead",
  "subject_text": "一些富人（埃及富人阶层，非具名人物）",
  "predicate_candidate": "commission",
  "object_text": "《死亡之书》抄本",
  "source_id": "world-design-history-ch2",
  "source_span": "L138",
  "status": "blocked_endpoint",
  "blocked_by": ["missing_subject_card", "missing_object_card"]
}
```

为此把 `check_relations.mjs` 的判读词表从三态扩到四态：`supported` / `pending` / `unsupported` / **`blocked`**（`kds_status=endpoint_missing`）。语义分工：

| verdict | 卡在哪 | 可否建边 |
|---|---|---|
| `pending` | 谓词未登记（KDS 16 之外） | 否，先进候选谓词池 |
| `blocked` | 谓词已登记，端点卡缺失 | 否，条件满足后转 `supported` |
| `unsupported` | 证据不支持该关系本身 | 否，且不该再试 |

三条守卫（均做破坏实验）：blocked 实例被建出正式边 → 报错；两端端点卡都补齐了仍挂 blocked → 报复「应改建边」（防止挂着不动的惰性）；`blocked_by` 为空 → 报错。

`commission` 的解锁动作已写进 `unblock_action`：要么允许为「社会阶层」建 `person` 之外的卡并改 domain（需契约层决定），要么建《死亡之书》publication 卡并放弃「富人」一端。两者都不做之前，只有候选、没有边。

### 11.6 现状输出

```
coverage-check: OK   approved=106 pilot=8 batch=50 ch3=48 covered=106 disk_cards=106
pilot-check: OK      cards=106 evidence_rows=485 evidence_reviews=485 claims=485
status-check: OK     cards=106 status_checked=106 claims=485
contract-check: OK   instances_registered=13 instances_on_disk=0 moved_to_edges=9
relation-check: OK   relation_candidates=25 supported=15 pending=6 unsupported=3 blocked=1 formal_edges=15
structure-check: OK  topics=7 themes=3 dimensions=2 domains=1 cards=106 covered=106 topic_members=106
```

node 19/19（`check_guards` 13→19），python 4/4。

### 11.7 遗留（本轮未动）

- `commission` 仍是 **0 条正式边**：不是漏做，是三章源文没有具名委托人。要出边必须先在契约层解决「阶层能否作端点」。
- `institution.collections` 仍 0 实例；`collection` 只有 1 条边。
- 7 张早期 CC-01 改动卡的 `updated` 仍为 `2026-12-03`（元数据漂移，未批量回填）。
- `transcription_status`（自造字段）、`sources/registry.yml` 只登记第 3 章、41 条 <8 字符引文、80 条重复引文——照旧。

## 十二、《死亡之书》publication 卡（2026-12-04）

用户指令：**「建一张《死亡之书》publication 卡」**。这是 §11.4 留下的两条解锁路径中的第二条——先补对象端点，主体一端仍留空。

### 12.1 这张卡能写什么

全章关于该书的陈述只有 L138 一段（外加 L136 谈埃及卷轴时的一般背景），因此可写字段只有 5 个：

| 字段 | 值 | 依据 |
|---|---|---|
| `title_original` | Book of the Dead | L138 括注 |
| `publication_type` | 埃及卷轴（源文语「最著名的埃及卷轴」） | L138 |
| `language` | 象形文字 | L138「抄写员记录象形文字文本」 |
| `contents` | 随葬咒语，置于陵墓中帮助死者渡过来世难关；抄本为图文合成（抄写员记文本、艺术家绘图片） | L138 |
| `bibliographic_boundary` | 「不止有一个版本」，富人有自制抄本；版本数、抄本数、成书年代、篇目、现藏、出土信息均未载 | L138 + 缺载 |

**明确不写的四类**：

1. **不写作者**。源文只给职业身份（抄写员、艺术家），无具名作者；委托方也只是「一些富人」。CC-01 裁决 B 本就把创作者/委托人挡在内容层之外。
2. **不写书目项**。`publication_year` / `publisher` / `edition` / `pages` / `isbn` / `doi` 一项未给，不填。
3. **不写内容提要**。源文对内容全部描述就是「一段咒语」，不据通行说法补「称量心脏」「否定告白」等篇目。
4. **不写 `hieratic`（祭祀体）**。L136 说埃及卷轴上记录员用祭祀体书写，但那是泛指，源文未点名《死亡之书》；`language` 只写 L138 明言的「象形文字」。

### 12.2 关系：blocked 从两端缺卡收缩为一端缺卡

`rel-egypt-commission-book-of-dead` 的 `blocked_by` 由 `[missing_subject_card, missing_object_card]` 改为 **`[missing_subject_card]`**，并补上 `object: units/publications/book-of-the-dead`（`object_text` 保留给人读）。仍不建边——`commission` 的 domain 是 `[person]`，源文给不出具名委托人。

`check_relations` 的既有守卫正好接住这个中间态：它只在 `subject` 与 `object` **两端都**有卡时才报「应改建边」；现在只补了对象端，检查仍判 OK，但 `blocked_by` 必须非空，且必须写 `unblock_action`。`unblock_action` 已改写为「仍缺主体端点」并保留两条契约层路径。

### 12.3 结构层归属

并入 `topic-writing-records`「文字、印章与记录」，role 用新词 **`textual_artifact`**：它是被源文叙述的古代文本本身，不是本章的文献依据。既有 `source_publication` 指的是《考工记》那类「本章拿来当依据的文本」，两者不能混。该区分已写进 `structure/README.md` 的 role 约定。

### 12.4 计数变化

| 项 | 变化前 | 变化后 |
|---|---|---|
| 卡 | 106 | **107**（publication 7→8） |
| 证据行 / 判读 / 陈述 | 485 | **491** |
| batch manifest | 50 | **51** |
| ch2 类型候选 | 53 | **54**（测试断言同步） |
| 结构成员 | 112 | **113**（topic-writing-records 13→14） |
| 关系候选 | 25 | 25（不变，仅字段与 `blocked_by` 变化） |
| 正式边 | 15 | 15 |

### 12.5 现状输出

```
coverage-check: OK   approved=107 pilot=8 batch=51 ch3=48 covered=107 disk_cards=107
pilot-check: OK      cards=107 evidence_rows=491 evidence_reviews=491 claims=491
status-check: OK     cards=107 status_checked=107 claims=491
contract-check: OK   instances_registered=13 instances_on_disk=0 moved_to_edges=9
relation-check: OK   relation_candidates=25 supported=15 pending=6 unsupported=3 blocked=1 formal_edges=15
structure-check: OK  topics=7 themes=3 dimensions=2 domains=1 cards=107 covered=107 topic_members=107
```

node 30/30，python 4/4。

### 12.6 遗留

- `commission` 仍是 **0 条正式边**。对象端点已补，主体端点卡在源文里根本不存在——这不是补卡能解决的，要么改 domain 允许阶层，要么放弃委托语义。
- 卡片的 `contents` 里「图文合成」是对同段首句「将文本和图片组合在一起」的复述，`claim_scope` 记为 `source_claim` 而非 `direct`，避免把段落论点当成对本书的直接描述。
