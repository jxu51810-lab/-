"""index.py — 知识元索引（手册 §14）

生成 03-knowledge/units/_index.json。派生文件，不手改。
内嵌 source_digest，供 check_pipeline.py 判断是否过期。
"""
from __future__ import annotations

import hashlib
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _kds  # noqa: E402

OUT = _kds.UNITS / "_index.json"


def source_digest(cards) -> str:
    h = hashlib.sha256()
    for c in cards:
        h.update(c.path.read_bytes())
    return h.hexdigest()


def main() -> int:
    cards = _kds.load_cards()
    entries = []
    by_type: dict[str, int] = {}
    by_status: dict[str, int] = {}
    for c in cards:
        by_type[c.declared_type] = by_type.get(c.declared_type, 0) + 1
        st = c.meta.get("evidence_status", "unverified")
        by_status[st] = by_status.get(st, 0) + 1
        entries.append(
            {
                "ku_id": c.ku_id,
                "title": c.meta.get("title"),
                "name_en": c.meta.get("name_en"),
                "type": c.declared_type,
                "sub_type": c.meta.get("sub_type"),
                "evidence_status": st,
                "confidence": c.meta.get("confidence"),
                "sources": [s.get("doc_id") for s in (c.meta.get("sources") or [])],
                "claims": len(c.claims),
                "path": c.path.relative_to(_kds.ROOT).as_posix(),
            }
        )
    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "source_digest": source_digest(cards),
        "count": len(entries),
        "by_type": by_type,
        "by_status": by_status,
        "units": entries,
    }
    OUT.write_text(_kds.dumps(payload) + "\n", encoding="utf-8")
    print(f"index: {len(entries)} KU → {OUT.relative_to(_kds.ROOT)}")
    print(f"       by_type={by_type}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
