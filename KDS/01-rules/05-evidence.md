# 05 证据模型

> `source_span`: 《知识蒸馏系统搭建手册》§6.1（L373–L387）、§6.2（L389–L399）、§6.3（L401–L412）、§6.5（L431–L439）

## 证据记录 9 列

```
| evidence_id | ku_id | field | source_id | source_span | original_quote | claim_scope | independence_group | accessed_date |
```

| 字段 | 要求 |
|---|---|
| `evidence_id` | 全局唯一，`evd-<slug>-<NNN>` |
| `source_id` | 精确等于卡 `sources[].doc_id` |
| `source_span` | 可回访粒度：章/印刷页/行段，或网页小节 + 访问日期 |
| `original_quote` | **原书来源必填逐字**；外部网页**按需摘引** |
| `claim_scope` | 五级之一 |
| `independence_group` | 独立性分组 |
| `accessed_date` | 外部来源必填 |

## claim_scope 五级

| 级别 | 能证明什么 |
|---|---|
| `entity_identity_only` | 只证明对象存在/身份 |
| `basic_fact` | 一个基本事实（生卒、地点） |
| `bibliographic_fact` | 书目信息 |
| `source_claim` | 来源里这样说了 |
| `interpretive_claim` | 解释性主张 |

**单源一律封顶 `source_backed`**，不能越级。

## 独立性分组

| 分组 | 成员 |
|---|---|
| `wikimedia` | Wikipedia、Wikidata（互相派生，不算独立） |
| `book_<doc_id>` | 某本原书（同书不同章节同组） |
| `authority_record` | 权威规范档（GND、DBI、BnF） |
| `scholarly_independent` | 独立学术著作 |
| `archive_original` | 档案原件 |
| `independent_web` | 独立非学术网页 |

**同组不算独立第二来源**。分组不同也不自动证明独立，须 `independence_reviewed` + 具体依据。

## 语义判读三件套

| 文件 | 粒度 | 存什么 |
|---|---|---|
| `_review.yml` | 证据行级 | evidence_id → claim_ids / stance / support_review |
| `_claim_reviews.jsonl` | 陈述句级 | claim_id → outcome（supported/partial/unsupported/unverifiable） |
| `_support_bundles.yml` | 组合级 | claim_id → 多证据合证 + 各自角色 |

**规则**：审阅完成 ≠ 支持成立。partial / unsupported / unverifiable 仍须修订或补证。
