#!/usr/bin/env python3
"""把分层版与力导向版内联成一个可切换的单文件：

    reports/knowledge-graph.html   ← 主入口，顶栏按钮切换两个视图
        ├─ knowledge-graph-split.html   分层聚类
        └─ knowledge-graph-force.html   力导向

为什么用 iframe 而不是直接合并代码：两个视图的 CSS 类名（.node/.toolbar/.legend/.hint…）
和全局变量（state/paint/select/fitView/applyVisibility…）几乎完全重名，直接拼在一个文档里
必然互相覆盖。iframe 天然隔离样式与脚本作用域，且每个视图能各自保留缩放、选中、折叠状态。
两个子页面都没有外部依赖，因此可以 base64 内联进单文件，离线可用。

用法（前两步必须先跑）：
    python scripts/build_knowledge_graph.py
    python scripts/render_knowledge_graph.py
    python scripts/render_knowledge_force.py
    python scripts/build_knowledge_graph_combined.py
"""
import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REP = ROOT / "reports"
SPLIT = REP / "knowledge-graph-split.html"
FORCE = REP / "knowledge-graph-force.html"
DATA = REP / "graph-data.json"
TPL = ROOT / "scripts" / "templates" / "knowledge-graph-combined.template.html"
OUT = REP / "knowledge-graph.html"

for p in (SPLIT, FORCE, DATA):
    if not p.exists():
        raise SystemExit(f"缺少 {p.relative_to(ROOT)}，请先运行 build/render 脚本")

# 按字节读再 base64，避免文本模式把换行改写；前端用 TextDecoder 还原 UTF-8
def b64(path: Path) -> str:
    return base64.b64encode(path.read_bytes()).decode("ascii")


html = TPL.read_text(encoding="utf-8")
for token, path in (("/*__SPLIT__*/", SPLIT), ("/*__FORCE__*/", FORCE)):
    assert token in html, f"模板缺少占位符 {token}"
    html = html.replace(token, b64(path), 1)

st = json.loads(DATA.read_text(encoding="utf-8"))
stats = st["stats"]
# 顶栏只放切换提示，不放统计——两个视图各自的 header 已经有完整计数，重复反而干扰
sum_html = (f'<span class="hint">数据 {st["generated"]} · '
            f'{stats["cards"]} 知识元 / {stats["edges"]} 关系 · ← / → 切换视图</span>')
assert "/*__SUM__*/" in html, "模板缺少占位符 /*__SUM__*/"
html = html.replace("/*__SUM__*/", sum_html, 1)

OUT.write_text(html, encoding="utf-8")
print(f"written {OUT.relative_to(ROOT)}  ({OUT.stat().st_size/1024:.0f} KB)")
print(f"  embedded: {SPLIT.name} {SPLIT.stat().st_size/1024:.0f} KB"
      f" + {FORCE.name} {FORCE.stat().st_size/1024:.0f} KB")
