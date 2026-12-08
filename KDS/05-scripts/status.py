"""status.py — 证据状态派生（手册 §6.4、§14）

默认只报告差异；--fix 回写；--check 有差异时非零；--strict 支持未核准时非零。

规则：逐陈述 claim → 证据 → 字段状态 → 整卡取最低。
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _kds  # noqa: E402


def compute() -> list[dict]:
    evidence = _kds.load_evidence()
    review = _kds.load_review()
    claim_reviews = _kds.load_claim_reviews()
    rows = []
    for card in _kds.load_cards():
        fields = _kds.derive_field_status(card, evidence, review)
        status, conf = _kds.derive_card_status(fields)
        negative = [
            cid
            for cid in (f["claim_id"] for f in fields)
            if claim_reviews.get(cid, {}).get("outcome")
            in {"partial", "unsupported", "unverifiable"}
        ]
        rows.append(
            {
                "ku_id": card.ku_id,
                "path": card.path,
                "current_status": card.meta.get("evidence_status"),
                "expected_status": status,
                "current_confidence": card.meta.get("confidence"),
                "expected_confidence": conf,
                "fields": fields,
                "negative_claims": negative,
            }
        )
    return rows


def apply_fix(row: dict) -> None:
    path: Path = row["path"]
    raw = path.read_text(encoding="utf-8")
    head, sep, rest = raw.partition("\n---\n")
    body = sep + rest

    def set_key(text: str, key: str, value: str) -> str:
        pat = re.compile(rf"^{key}:.*$", re.M)
        if pat.search(text):
            return pat.sub(f"{key}: {value}", text, count=1)
        return text.rstrip("\n") + f"\n{key}: {value}\n"

    head = set_key(head, "evidence_status", row["expected_status"])
    head = set_key(head, "confidence", row["expected_confidence"])
    path.write_text(head + body, encoding="utf-8")


def main() -> int:
    rows = compute()
    diffs = [
        r
        for r in rows
        if r["current_status"] != r["expected_status"]
        or r["current_confidence"] != r["expected_confidence"]
    ]

    for r in rows:
        mark = "OK  " if r not in diffs else "DIFF"
        print(
            f"{mark} {r['ku_id']}: {r['current_status']}→{r['expected_status']} "
            f"/ {r['current_confidence']}→{r['expected_confidence']}"
        )
        for f in r["fields"]:
            print(f"       - {f['field']}: {f['status']}  ev={len(f['evidence_ids'])}")
        if r["negative_claims"]:
            print(f"       ! 负面判读 {len(r['negative_claims'])} 条")

    if "--fix" in sys.argv:
        for r in diffs:
            apply_fix(r)
        print(f"\nstatus: 已回写 {len(diffs)} 张卡")
        return 0

    print(f"\nstatus: {len(rows)} 张卡 / 差异 {len(diffs)}")
    if "--check" in sys.argv and diffs:
        return 1
    if "--strict" in sys.argv:
        unconfirmed = [r for r in rows if r["expected_status"] == "unverified"]
        if unconfirmed:
            print(f"status --strict: {len(unconfirmed)} 张卡支持未核准")
            return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
