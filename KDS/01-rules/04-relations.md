# 04 关系

> `source_span`: 《知识蒸馏系统搭建手册》§7.1（L445–L451）、§7.2（L453–L465）、§7.3（L467–L473）、§5.1（L303）

## 谓词

手册称 44 个正向谓词，见 `predicates.yml`。**未列入的谓词不得使用**。

`predicates.yml` 未随手册提供（`01-rules/` 在磁盘上不存在），手册正文只给出：
- 1 个具名谓词：`member_of`（§7.1 L449，附 domain/range）；
- 6 个关系**语义类别**：亲缘、师承、创作者、委托人、成员、收藏（§5.1 L303）；
- 2 个书写标签示例：`父亲`、`创作者`（§7.2 L459、L462）。

故谓词表按来源强度分三层，**任何一层都不得冒充另一层**：

| 层 | 条数 | 权威 | 建边 | 边标记 |
|---|---|---|---|---|
| `A_handbook_named` | 1 | 手册明文给出 ID + domain/range | 可 | `provenance: handbook` |
| `B_handbook_label` | 5 | 手册给出中文语义类别，ID 为受控转写 | 可 | `provenance: handbook` |
| `C_source_driven` | 10 | 手册未定义，由真实来源驱动登记 | 可 | `provenance: source_driven` |

**C 层的使用约束**：跨来源复用前须按 §8.5 重新评估；`graph.json` 中单列，不与 A/B 层混计。

**domain/range 是强制表**：不符的关系不建，`validate.py` 报 error。

**禁止泛关联**：`related_to`、`associated_with` 一律禁止，登记即报错。

## 关系区写法

```markdown
## 关系

**与人物**

- 父亲：[Maffeo Barberini](../persons/maffeo-barberini.md)。[S1，p.10]

**与作品**

- 创作者：[《圣马太蒙召》](../works/calling-of-saint-matthew.md)。1599–1600。[S1，p.22]
```

规则：每条一行、谓词受控、链接指向对方卡、**双向都写**、机器去重存一条边。

**双向写法**：一端用正向 `label`，另一端用反向 `inverse_label`。

```markdown
# A 卡（晚的一方）
- 晚于：[B 卡](b.md)。[S1，L42]

# B 卡（早的一方）
- 早于：[A 卡](a.md)。[S1，L42]
```

两处写法解析后得到同一个 `(subject, predicate, object)`，`graph.py` 去重为一条边。
两端都写正向标签会互相抵消，`graph.py` 报 `inconsistent_reciprocal`，`validate.py` 报 error。

## 关系门禁

正式边必须经 `_relation_reviews.jsonl` 显式判读放行：

- `verdict: supported` + `reviewed: true` + `method`/`basis`/`reason`；
- 断言指纹匹配（改内容或来源即失效）；
- 证据不足保持 `pending`，不因带引注自动转正；
- 缺失判读记录的边，`check_pipeline.py` 报 error（已用隔离实验验证）。

判读须标 `claim_scope`，区分原文直陈与推断：

| 值 | 含义 |
|---|---|
| `direct` | 原文直陈，角色/动作/客体俱全 |
| `direct_with_generalization` | 直陈成立，但端点由器物概括为文化等同类实体 |
| `inferred_attributive` | 由定语从句推断（如「托姆森系统总结的三个时代」） |
| `inferred_generalization` | 端点泛化（如发现对象为工具、卡片实体为文化） |

后两类边不得用于支撑强断言（命名、定义、归属的排他性）。

## 数据层现状（wdh-ch01）

9 条边，全部为 C 层来源驱动谓词；A/B 层 0 条。

原因是对象集合决定：本章是考古学技术序列，关系为「演变/工序/总结/依据/模仿/发现/出产/供料」；
手册 A/B 层覆盖的「亲缘/师承/创作者/委托人/成员/收藏」是艺术史关系，本章无适用对象对。

| 谓词 | 边 | 出处 | 判读把握 |
|---|---|---|---|
| `derived_from` | 莫斯特 → 阿舍利 | L75 | direct_with_generalization |
| `preceded_by` | 阿舍利 → 奥杜韦 | L42 | direct_with_generalization |
| `technique_of` | 勒瓦卢瓦技术 → 莫斯特 | L75 | direct |
| `discovered` | 利基 → 奥杜韦文化 | L38 | inferred_generalization |
| `formulated` | 托姆森 → 三时代体系 | L81 | inferred_attributive |
| `based_on` | 威尔逊 → 三时代体系 | L81 | direct |
| `emulated` | 威尔逊 → 托姆森 | L81 | direct |
| `produced_at` | 绿岩斧 → 兰代尔派克 | 图1.04 图注 | direct |
| `material_for` | 兰代尔派克 → 绿岩斧 | L98 | direct_with_generalization |

**未连边的原因（逐类登记，不是漏做）**：

- `named_after` 3 处实例（奥杜韦峡谷、圣阿舍利、奥瑞纳克村）——range 端点未建 place 卡；
- 斯特林格/沃尔波夫的理论、科恩/米森的主张——object 为理论或观点，无 term/work 卡；
- 绳文陶罐、Mode 4 工具、手斧——无 work 卡；
- 拉斯科/阿尔塔米拉/阿杰尔高原——原文彼此间无直接关系表述。

按手册提示词 7 硬约束：「不因『想连边』而造关系或造端点」，上述一律不建边。
