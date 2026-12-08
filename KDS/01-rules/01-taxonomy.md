# 01 十五类分类

> `source_span`: 《知识蒸馏系统搭建手册》§4.1「十五类」（L213–L231）、§4.2「判定顺序」（L233–L253）
> 机器可读副本：`_taxonomy.yml`（与本文件逐项同源，改一处必须同步另一处）

## 十五类

| # | type（目录名） | 类型 | 回答的问题 | 判定测试 |
|---|---|---|---|---|
| 1 | `person` / persons | 人物 | X 是谁，做了什么？ | 可指认到单个自然人，且来源有实质陈述 |
| 2 | `family` / families | 家族 | 这个亲缘群体是谁？ | 成员资格由血缘／婚姻／收养决定 |
| 3 | `institution` / institutions | 机构 | 这个组织是什么？ | 成员资格由章程／职务／加入程序决定，不行使公共权力 |
| 4 | `political-entity` / political-entities | 政治主体 | 这个统治实体如何统治？ | 可立法／征税／司法／外交／行政强制 |
| 5 | `civilization` / civilizations | 文明 | 这个文明综合体是什么？ | 已进入国家阶段的最大社会文化单位 |
| 6 | `culture` / cultures | 文化 | 这种文化形态是什么？ | 弥散共享的实践／形态／传统／运动，无固定组织边界 |
| 7 | `place` / places | 地点 | 这个地理实体在哪？ | 可说「在……之内」 |
| 8 | `building` / buildings | 建筑 | 这栋建筑是什么？ | 被建造、不可移动、可进入 |
| 9 | `work` / works | 作品 | 这件东西是什么？ | 被制作、可移动、可观看／触摸 |
| 10 | `publication` / publications | 出版物 | 这部出版物是什么？ | 经刊行、具书目身份 |
| 11 | `archive` / archives | 档案 | 这份文献是什么？ | 未刊、文献形态 |
| 12 | `term` / terms | 术语 | 这个词是什么意思？ | 可下定义，指向一个具体词 |
| 13 | `concept` / concepts | 观念 | 这个观念主张什么？ | 需一个以上术语才能说清的思想整体 |
| 14 | `event` / events | 事件 | 发生了什么？ | 一次性、有起止时间与参与者 |
| 15 | `procedure` / procedures | 工序 | 一般怎么做？ | 可重复、有角色与步骤 |

## 判定顺序

```
① 一个词可下定义？              → 术语 term
② 多个术语构成的思想整体？        → 观念 concept
③ 可重复、有角色步骤的操作？      → 工序 procedure
④ 一次性、有起止时间的发生？      → 事件 event
⑤ 是集体？
     a. 亲缘维系？              → 家族 family
     b. 章程/职务维系？          → 机构 institution
     c. 行使公共权力？           → 政治主体 political-entity
     d. 已进入国家阶段的最大单位？→ 文明 civilization
     e. 弥散共享的文化形态？      → 文化 culture
⑥ 地理实体？                    → 地点 place
⑦ 不可移动、可进入的建造物？      → 建筑 building
⑧ 可移动、可观看的造物？          → 作品 work
⑨ 文本？已刊 → 出版物 publication；未刊 → 档案 archive
⑩ 单个自然人？                  → 人物 person
```

**①②③④ 先于 ⑤–⑩**：知识种类优先于对象种类。

## 无对应类型的对象

十五类**不覆盖**生物学分类单元（物种／亚种／人种）。此类对象不得强行归入某一类：
记录进 `04-processing/pools/other-pool.yml`，标 `reason: no_matching_type`，待类型演化（`01-evolution.md`）裁决。
