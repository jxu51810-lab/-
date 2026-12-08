#!/usr/bin/env python3
"""把 graph-data.json 注入分层版模板，产出单体 HTML（可单独分享）。

合并入口见 build_knowledge_graph_combined.py，它把本文件与力导向版内联成一个可切换的文件。

用法：
    python scripts/build_knowledge_graph.py      # 先抽数据
    python scripts/render_knowledge_graph.py     # 再渲染分层版 HTML
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "reports" / "graph-data.json"
TPL = ROOT / "scripts" / "templates" / "knowledge-graph.template.html"
OUT = ROOT / "reports" / "knowledge-graph-split.html"

raw = DATA.read_text(encoding="utf-8")
# 防止 JSON 里出现 </script> 提前闭合
raw = raw.replace("</", "<\\/")

html = TPL.read_text(encoding="utf-8")
assert "/*__DATA__*/" in html, "模板缺少数据占位符"
html = html.replace("/*__DATA__*/", raw, 1)

OUT.parent.mkdir(exist_ok=True)
OUT.write_text(html, encoding="utf-8")
print(f"written {OUT.relative_to(ROOT)}  ({OUT.stat().st_size/1024:.0f} KB)")
