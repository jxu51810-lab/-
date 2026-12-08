# AGENTS.md · KDS 操作纪律

> 本文件给在此目录工作的 Agent。手册 §一 铁律优先于本文件所有条目。

## 铁律

**Agent 做语义，脚本做机械。** 脚本不判类型、不判关系方向、不判知识结构。

## 禁止

1. 不得为凑数建卡：来源没作出超出名字的陈述，就不建卡（准入四问）。
2. 不得手填 `evidence_status` / `confidence`：由 `status.py` 派生。
3. 不得因关键词命中、来源数量、引注存在而判「支持成立」。
4. 不得用推测补齐契约：谓词、子类、字段模板缺失时，登记缺口，不造名字。
   谓词只能依据手册具名（A 层）、手册语义类别（B 层）或真实来源文本（C 层）登记，
   并在 `provenance` 中标明是哪一类；不得把 C 层写成 `handbook_named` 冒充手册。
5. 不得改写 `02-sources/wdh-ch01/full.md`（只读快照）；转写疑点记入 `04-processing/reports/`。
6. 不得把 `pending` 当 `admit`，不得为连关系而新建端点。
7. 不得删除冲突制造通过；异文并列，状态诚实降级。
8. 不得让脚本代替判读：`build_reviews.py` 只搬运 `review-decisions.yml` 的人工裁决。

## 修改后必做

```bash
python 05-scripts/status.py
python 05-scripts/index.py
python 05-scripts/graph.py
python 05-scripts/structure_build.py
python -m unittest discover -s 05-scripts -q
python 05-scripts/check_pipeline.py
```

`check_pipeline.py` 非零必须处理；机械通过只报「机械通过」。

## 新增来源

1. 写入 `02-sources/<doc-id>/full.md`（只读快照，附 sha256）
2. 登记 `02-sources/registry.yml`（`work_id` 与 `independence_group` 同书共用）
3. `verify_fullmd.py` 转写检查
4. 阅读提炼 → 分类账 → 建卡 → 证据 → 判读 → 派生 → 检查

## 脚本边界（末节，手册 §17 要求）

| 脚本 | 只做什么 |
|---|---|
| `validate.py` | 元数据/类型/目录/五节/来源字段/谓词受控/domain-range/双向冲突 |
| `status.py` | 从证据与判读派生状态；`--fix` 才回写 |
| `index.py` | 生成 `units/_index.json`（内嵌 source_digest） |
| `graph.py` | 关系正反向标签解析、domain/range 校验、双向去重、门禁过滤、导出图谱 |
| `structure_build.py` | 重建 `structure/_index.json` 并校验层级引用 |
| `check_pipeline.py` | 汇总上述检查 + 引文逐字回溯 + 派生文件新鲜度 + 关系门禁/谓词分层自检 |
| `semantic_review.py` | 审阅覆盖率、失效判读、负面判读统计 |
| `verify_fullmd.py` | 转写结构自检 + 有 content_list 时做覆盖检查 |
| `build_reviews.py` | 搬运人工裁决为两件套判读文件，不做判断 |
| `test_kds.py` | 26 项机械回归 |

所有脚本：**不判类型对错、不判关系成立、不判结构合理性**。
