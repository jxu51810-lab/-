# 08 质量门禁

> `source_span`: 《知识蒸馏系统搭建手册》§十（L561–L572）、§十六（L996–L1011）

| 命令 | 检查什么 |
|---|---|
| `check_pipeline.py` | 卡片元数据、证据 9 列、KU 对应、来源定位、状态、图谱与结构导出一致 |
| `semantic_review.py` | 逐陈述、逐引用来源均有审阅结论，正文/引用未变化 |
| `check_pipeline.py --semantic` | 还要求每条陈述有核准的完整来源支持 |
| `check_pipeline.py --transcription` | 还检查转写覆盖与收尾疑点 |

**放行顺序**：来源 → 准入与建卡 → 证据 → 状态 → 关系与结构 → 回归。

**未完成时**：格式错误修正后重跑；语义待核保留证据与异文，状态诚实降级；机械通过只报「机械通过」。

## 故障排查对照

| 现象 | 原因 | 处理 |
|---|---|---|
| `派生状态未写回` | 未跑 `status.py --fix` | 授权后 `--fix` |
| `知识元索引过期` | 未跑 `index.py` | 跑 `index.py` |
| `图谱导出过期` | 未跑 `graph.py` | 跑 `graph.py` |
| `结构索引过期` | 未跑 `structure_build.py` | 跑 `structure_build.py` |
| `判读引用失效陈述` | 正文/引用改过，claim_id 变了 | 重审该陈述 |
| `判读引用不存在的证据` | evidence_id 改名/删除 | 更新 `_review.yml` |
| `type 与目录不一致` | 卡片放错文件夹 | 移到对应类型目录 |
| `引文与定位原文不符` | 改了 full.md 未同步证据 | 更新 `original_quote` |
| `来源文件不存在` | registry 路径错 | 修正 `registry.yml` |
| `同一来源被分入多个独立组` | `independence_group` 不一致 | 统一该来源的组 |
| `--semantic` 非零但机械错误 0 | 仍有 partial/pending 支持 | 逐条补证或重审，不能靠删陈述变绿 |
