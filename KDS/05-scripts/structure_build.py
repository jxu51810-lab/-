"""structure_build.py — 结构索引重建（手册 §九、§14）

读 03-knowledge/structure/{topics,themes,dimensions,domains}/*.md 的 frontmatter，
生成 structure/_index.json，并校验层级引用（Topic→Theme→Dimension→Domain）。
结构由 Agent 语义发现产出，脚本不生成结构。
"""
from __future__ import annotations

import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _kds  # noqa: E402

LAYERS = ["topic", "theme", "dimension", "domain"]
PARENT = {"topic": "theme", "theme": "dimension", "dimension": "domain", "domain": None}


def main() -> int:
    nodes = {}
    for layer in LAYERS:
        d = _kds.STRUCTURE / (layer + "s")
        for p in sorted(d.glob("*.md")):
            meta, _ = _kds.split_frontmatter(p.read_text(encoding="utf-8"))
            if not meta.get("id"):
                print(f"WARN {p.name}: 缺 id，跳过")
                continue
            nodes[meta["id"]] = {
                "id": meta["id"],
                "layer": meta.get("layer", layer),
                "title": meta.get("title"),
                "members": meta.get("members") or [],
                "parent": meta.get("parent"),
                "lifecycle": meta.get("lifecycle", "active"),
                "path": p.relative_to(_kds.ROOT).as_posix(),
            }

    problems = []
    ku_ids = {c.ku_id for c in _kds.load_cards()}
    for n in nodes.values():
        for m in n["members"]:
            if n["layer"] == "topic":
                if m not in ku_ids:
                    problems.append(f"{n['id']}: 成员 KU `{m}` 不存在")
            elif m not in nodes:
                problems.append(f"{n['id']}: 成员 `{m}` 不存在")
        if n["parent"] and n["parent"] not in nodes:
            problems.append(f"{n['id']}: 父层 `{n['parent']}` 不存在")

    counts = {layer: sum(1 for n in nodes.values() if n["layer"] == layer) for layer in LAYERS}
    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "counts": counts,
        "total": len(nodes),
        "problems": problems,
        "nodes": list(nodes.values()),
    }
    (_kds.STRUCTURE / "_index.json").write_text(_kds.dumps(payload) + "\n", encoding="utf-8")
    print(f"structure: {counts} total={len(nodes)} problems={len(problems)}")
    for p in problems:
        print(f"       {p}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
