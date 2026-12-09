# 知识蒸馏系统（Knowledge Distillation System）

> 设计史论相关知识点

把《世界设计史》这部书**逐条蒸馏成可检索、可追溯、可校验**的结构化知识元系统。

不是"读书笔记"，是一条工程化流水线：每一条知识元都锚定到原书的**具体行号**，
每一次改动都过**自动闸口**，任何一处引用不实都会让构建失败。

---

## 一、当前状态（2026-12-08）

| 指标 | 数值 |
|---|---|
| 知识元（卡片） | **3,198** 张 |
| 证据行 | **11,634** 条 |
| 正式关系边 | **235** 条 |
| 研究主题（Topic） | **179** 个 |
| 主题群（Theme） | **51** 个 |
| 维度（Dimension） | 2 个（历史行 / 技术—符号—机构） |
| 覆盖章节 | **36 章全书** |
| 自动检查器 | 7 项全绿 |
| 测试 | node 42+19+5 通过，python 4 通过 |

**章节分布**：第 1—16 章为逐条精读建卡（实体级拆分、关系注入、引文 fail-closed 回查）；
第 17—36 章为小节级机械登记（每小节一卡，标题 + 首句逐字锚定，confidence=low）。

---

## 二、系统结构

```
my-agent/                      ← 主战场：INFO-KU 实现（8+2 类知识元）
├── knowledge-types/           ← 知识元 Schema（类型定义、字段词表、按类型字段扩展）
├── knowledge/
│   ├── units/                 ← 卡片本体（persons/terms/works/institutions/… 按类型分目录）
│   ├── evidence/              ← 证据行（每条锚定 chapter + 行号 + 逐字引文）
│   ├── structure/             ← 结构层（Dimension → Theme → Topic → 卡片）
│   ├── relations/             ← 关系层（正式边 / 候选池 / 判读记录）
│   └── batch/                 ← 批次 manifest 与规格
├── processing/chapter-N/      ← 每章处理层（源记录、类型候选、判读记录）
├── sources/                   ← 溯源层（registry.yml + 各章元数据；正文见其 README）
├── scripts/                   ← 图谱构建器（分层版 / 力导向版 / 合并版）
├── tests/                     ← node + python 测试
├── .tools/                    ← 全部构建器、作者器、检查器（266 个脚本）
└── reports/                   ← 产出：知识图谱 HTML（离线单文件）
```

另有两条并列路线：`KDS/`（按《知识蒸馏系统搭建手册》重建的 15 类体系）、
`my-agent-workbench/` 与 `COPYS/`（工作流副本）。规范手册见 `知识蒸馏系统搭建手册.md`。

---

## 三、三条纪律

**1. 不编造。** 不编造知识、字段值、来源路径。契约冲突时并列保留，不抹平。
引文必须 fail-closed：命中源文**同一行** + **逐字出现** + ≤400 字，三者缺一即拦。

**2. 脚本只校验，不判语义。** 脚本判定结构、字段、引用是否合规；
语义判断写进 `agent-reading-notes.json` / `_reviews.jsonl`，由人（或智能体）负责并留痕。

**3. 宁可留缺口，不硬凑。** 谓词缺口、端点缺失、内容未覆盖——一律登记为候选与缺口条目，
而不是补一条看着通顺的假边。

---

## 四、闸口清单

| 检查器 | 作用 |
|---|---|
| `check_pilot` | 卡片字段完整性、字段名越界 |
| `check_coverage` | 覆盖率（按汉字数，避免按行数失真） |
| `check_status` | 批次状态一致性 |
| `check_structure` | 结构层挂接完整性（Domain / Dimension / Theme / Topic） |
| `check_relations` | 关系边四态判读：supported / pending / unsupported / blocked_endpoint |
| `check_source_chN` | 源层闸口：sha256、行数、字符数、标题层逐字、图注编号 |
| `_check_quotes` / `_check_fields` | 引文逐字回查 / 字段词表校验 |

测试：`node --test tests/*.test.mjs`、`PYTHONPATH=. python -m unittest discover -s tests -p "test_*.py"`

---

## 五、仓库边界（重要）

本仓库**只含系统产出**：代码、卡片、证据、结构、关系、工具链、图谱。

**不含**两类受版权保护的第三方作品：

- `世界设计史/` — 原书 PDF（293MB）
- `my-agent/sources/*/full.md` — 原书正文的 OCR 转写

它们的**元数据全部保留**（sha256、行数、字符数、标题层、图注编号），
可逐条反查；正文恢复步骤见 `my-agent/sources/README.md`。

`.gitattributes` 设 `* -text`，所有文件按字节原样存储，保证 sha256 跨平台可复现。

---

## 六、产物

`reports/knowledge-graph.html` — 离线单文件知识图谱（约 9MB），内联两个视图：

- **分层版**：领域 → 轴 → 主题群 → 研究主题 → 知识元
- **力导向版**：3,000+ 节点成网

重建：`python scripts/build_knowledge_graph.py` → `render_knowledge_graph.py` →
`render_knowledge_force.py` → `build_knowledge_graph_combined.py`
