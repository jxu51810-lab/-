"""verify_fullmd.py — 转写覆盖与收尾检查（手册 §11 第 2 步）

用法：
  python 05-scripts/verify_fullmd.py 02-sources/wdh-ch01/full.md [content_list_v2.json]

无 content_list_v2.json 时：只做结构自检，并显式标记 coverage_check=skipped，
不得把「结构自检通过」说成「转写已核对」。
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _kds  # noqa: E402


def norm(s: str) -> str:
    return re.sub(r"\s+", "", s or "")


def structural_checks(lines: list[str]) -> list[str]:
    issues = []
    body_end = {"。", "！", "？", "”", "」", "…", "）", ":", "：", ".", "；", ";"}
    for i, line in enumerate(lines, 1):
        s = line.strip()
        if not s or s.startswith("!") or s.startswith("#") or s.startswith("|"):
            continue
        if s.startswith("版权信息") or s.startswith("图"):
            continue
        # 疑似截断：句中收尾且紧接标题/空段
        if len(s) > 20 and s[-1] not in body_end:
            issues.append(f"L{i}: 行尾无收束标点，疑似跨页/跨栏截断 → {s[-18:]}")
    return issues


def coverage(full: str, blocks: list[str]) -> list[dict]:
    f = norm(full)
    gaps = []
    for b in blocks:
        t = norm(b)
        if len(t) < 6:
            continue
        if t not in f:
            gaps.append({"block": b[:60], "len": len(t)})
    return gaps


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    src = Path(sys.argv[1])
    if not src.is_absolute():
        src = _kds.ROOT / src
    full = src.read_text(encoding="utf-8")
    lines = full.splitlines()

    print(f"文件：{src.relative_to(_kds.ROOT).as_posix()}")
    print(f"行数：{len(lines)}  字符：{len(full)}")
    imgs = len(re.findall(r"!\[.*?\]\(", full))
    print(f"图片引用：{imgs}")

    issues = structural_checks(lines)
    print(f"结构自检：{len(issues)} 项疑点")
    for s in issues:
        print(f"  - {s}")

    if len(sys.argv) >= 3:
        cl = Path(sys.argv[2])
        if not cl.is_absolute():
            cl = _kds.ROOT / cl
        data = json.loads(cl.read_text(encoding="utf-8"))
        blocks = [
            b.get("text", "")
            for b in (data if isinstance(data, list) else data.get("blocks", []))
            if b.get("text")
        ]
        gaps = coverage(full, blocks)
        print(f"覆盖检查：{len(blocks)} block / 缺口 {len(gaps)}")
        for g in gaps:
            print(f"  - [{g['len']}字] {g['block']}")
    else:
        print("覆盖检查：skipped（未提供 content_list_v2.json）")
        print("  ⚠️ 结构自检通过 ≠ 转写已核对；覆盖疑点未验证。")

    return 1 if issues else 0


if __name__ == "__main__":
    raise SystemExit(main())
