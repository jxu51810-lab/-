# 05 状态派生

> `source_span`: 《知识蒸馏系统搭建手册》§6.4（L414–L429）

```
逐陈述 claim → 证据 → 字段状态 → 整卡取最低
```

| 条件 | evidence_status |
|---|---|
| 缺证据／支持待核／仅模型推断 | `unverified` |
| 有可回访来源，支持关系已显式核准，无独立印证 | `source_backed` |
| 同一陈述有 ≥2 个独立分组支持，无未决冲突 | `partially_verified` |
| 完整独立核实 | `externally_verified`（仅人工，脚本不自动赋值） |

**confidence**：有缺口 → `low`；全有支持但仍有单源 → `medium`；全部独立印证且无冲突 → `high`。
若命中 `externally_verified` 之外的更高档位，需人工赋 `externally_verified`，脚本不得自动提升。

**书目型字段**（研究文献、评价）整体不参与核验与状态派生。

## 脚本边界

`status.py` 默认只报告差异，`--fix` 才回写；`--check` 在有差异时返回非零。
派生值不得手填——`validate.py` 若发现 `evidence_status` / `confidence` 与派生结果不一致，报 `派生状态未写回`。
