# KDS · 知识蒸馏系统（按《知识蒸馏系统搭建手册》搭建）

本目录是**依照手册重建的一套 KDS 实例**，用于验证手册描述的九步流程能否在真实来源上跑通。
与 `E:\本地知识库\my-agent-workbench\`（COPYS / INFO-KU 八类路线）**并存、互不影响**：
两套系统的类型体系、字段、证据模型不同，不可混用数据。

## 与八类路线的差异（一眼可见）

| 维度 | 本目录（手册） | my-agent-workbench（COPYS） |
|---|---|---|
| 类型 | 15 类（含家族/文明/文化/建筑/档案/观念/政治主体） | 8 类 |
| 元数据 | 14 项（必填 6） | 12 机械必需 + 3 推荐 + 30 可选 |
| 证据 | 9 列 + claim_scope 五级 + 独立性六组 | citation/evidence 结构 |
| 关系 | 44 谓词（已登记 16，分三层）+ domain/range + 门禁 | 67 受控关系类型 |
| 工作区 | 6 个 | 4 个 |

## 目录

```
01-rules/       契约（14 个实体文件 + 机读 _taxonomy.yml / predicates.yml）
02-sources/     来源登记 registry.yml + 只读快照 wdh-ch01/full.md
03-knowledge/   units/（15 类目录）evidence/（9 列证据 + 判读三件套）structure/（五层）graph.*
04-processing/  catalog/（分类账）pools/（候选池）reports/（判读裁决与运行报告）
05-scripts/     11 个脚本（见下）
06-ui-preview/  静态总览
```

## 九步流程（手册 §8.3）

```bash
python 05-scripts/verify_fullmd.py 02-sources/wdh-ch01/full.md   # 1-2 转写检查
# 3 阅读提炼 → 04-processing/catalog/catalog.yml + 03-knowledge/units/
# 4 登记证据 → 03-knowledge/evidence/<type>/<slug>.md
python 05-scripts/build_reviews.py                               # 5 判读（读 review-decisions.yml）
python 05-scripts/status.py            # 6 状态派生，先报告
python 05-scripts/status.py --fix      #   授权后回写
python 05-scripts/index.py                                       # 7 重建派生
python 05-scripts/graph.py
python 05-scripts/structure_build.py
python -m unittest discover -s 05-scripts -q                     # 8 检查
python 05-scripts/check_pipeline.py
python 05-scripts/semantic_review.py
# 9 知识发现 → 03-knowledge/structure/（攒够 20 KU 后）
```

## 当前状态（2026-12-03 首次跑通）

| 项 | 结果 |
|---|---|
| 来源 | 1（wdh-ch01，145 行） |
| KU | 20（culture 5 / person 7 / place 4 / work 2 / procedure 1 / term 1） |
| 证据 | 101 条，逐字回溯全通过 |
| 判读 | 101/101，负面 0 |
| 状态 | 全部 `source_backed` / `medium`（单源封顶） |
| 结构 | Topic 6 / Theme 2 / Dimension 2 / Domain 1（draft） |
| 关系 | **9 条边**（全部 C 层来源驱动）；双向写法合并 9 次；待判 0 |
| 谓词表 | 16 条（A 1 / B 5 / C 10），domain/range 强制校验 |
| 机械门禁 | check_pipeline 0 error / 0 warning；26 tests OK |

## 关系层怎么用

写卡片 `## 关系` 区时，**一端用正向标签、另一端用反向标签**，两处解析后合并成一条边：

```markdown
# acheulean.md（晚的一方）
- 晚于：[奥杜韦文化](oldowan.md)。[S1，L42]

# oldowan.md（早的一方）
- 早于：[阿舍利文化](acheulean.md)。[S1，L42]
```

两端都写正向标签会互相抵消，`graph.py` 报 `inconsistent_reciprocal`，`validate.py` 报 error。

新增关系必须三步走：① 谓词先登记进 `predicates.yml`（标 tier 与 provenance）；
② 在 `_relation_reviews.jsonl` 写逐条判读（`method`/`basis`/`reason`/`claim_scope`）；
③ 跑 `graph.py`，未判读的边留在 `pending_edges`，不进正式图。

不能建边的，进 `04-processing/pools/relation-candidates.yml` 并写明阻断原因。

## 契约缺口（必须先读）

`01-rules/_MISSING.md`：手册声称 25 个规则文件、44 个谓词、23 个脚本，磁盘上全缺。
本目录只重建了手册**给正文**的部分。

- **G-01 部分解除**：谓词登记 16/44，分三层——A 层 1 条（手册具名 `member_of`）、
  B 层 5 条（手册 §5.1 语义类别受控转写）、C 层 10 条（来源驱动，跨来源复用前须重评）。
  本章 9 条边全在 C 层：本章是考古学技术序列，A/B 层的亲缘/师承/创作者/委托人/收藏无适用对象对。
- **G-03 未解除**：受控子类表仍缺，全部卡片 `sub_type` 为空。
- 这两项都是契约缺口的客观结果，不是漏做；不得为「让关系层好看」而硬套谓词或猜子类。
