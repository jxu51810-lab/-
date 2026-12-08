# 07 工作流

> `source_span`: 《知识蒸馏系统搭建手册》§8.1（L479–L487）、§8.2（L489–L502）、§8.3（L504–L516）、§8.5（L529–L539）

## 五个语义任务

| 任务 | 做什么 | 触发 |
|---|---|---|
| **阅读提炼** | 切分 → 逐段读 → 消歧 → 判角色/类型/准入 → 建卡或补卡 | 新来源 |
| **补足** | 从来源外补缺口，逐行阅读后写入，标 `origin: external` | 有缺口 |
| **验证** | 核对事实、裁决冲突 | 要核对/有冲突 |
| **发现** | KU → Topic → Theme → Dimension → Domain | 攒够 20 个新 KU |
| **呈现** | 查询、图谱、报告 | 按需 |

## 一次完整流程（九步）

```
1. 登记来源        02-sources/registry.yml
2. 检查转写        verify_fullmd.py（覆盖 + 收尾）
3. 阅读提炼        建卡 / 补卡 / 分类账
4. 登记证据        证据表 9 列
5. 语义判读        _review.yml / _claim_reviews.jsonl / _support_bundles.yml
6. 状态派生        status.py（先报告，授权后 --fix）
7. 重建派生        index.py → graph.py → structure_build.py
8. 检查            unittest → check_pipeline.py
9. 知识发现        攒够 20 KU 后，Agent 触发
```

## 修改后必做

```bash
python 05-scripts/status.py            # 先报告
python 05-scripts/index.py             # 重建索引
python 05-scripts/graph.py             # 重建关系与图谱
python 05-scripts/structure_build.py   # 重建结构索引
python -m unittest discover -s 05-scripts -q
python 05-scripts/check_pipeline.py    # 机械检查，非零必须处理
```

## 工作流如何调整

| 情形 | 调整 |
|---|---|
| 新来源 | 先登记 registry.yml → 转写检查 → 阅读提炼 |
| 规则变化 | 同步 README.md、07-pipeline.md、08-quality.md 及相关证据规则 |
| 类型/子类新增 | 先入 Other 池，攒够同类再涌现；不得为单个案例新增 |
| 字段缺口 | 进字段候选池，攒够 ≥5 个对象再转正 |
| 谓词缺口 | 进候选关系池，攒够 ≥5 条或跨 3 来源再评估 |
| 卡片废弃 | `status: superseded`，替代关系进关系层，不删除 |
| 结构失去支撑 | 进休眠池，可复活，不删除 |
