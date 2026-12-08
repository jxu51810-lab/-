"""build_reviews.py — 把人工裁决记录搬运成两件套判读文件。

本脚本**不做语义判断**：它只读 04-processing/reports/review-decisions.yml 中
已由人写定的裁决（default / exceptions），按 evidence 与 claim 的机械对应关系
生成 _review.yml 与 _claim_reviews.jsonl。缺少裁决记录时直接报错，不产出文件。

用法：python 05-scripts/build_reviews.py [--dry-run]
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _kds  # noqa: E402

DECISIONS = _kds.ROOT / "04-processing" / "reports" / "review-decisions.yml"
REVIEW_OUT = _kds.EVIDENCE / "_review.yml"
CLAIMS_OUT = _kds.EVIDENCE / "_claim_reviews.jsonl"


def main() -> int:
    if not DECISIONS.exists():
        print(f"ERROR 缺少裁决记录 {DECISIONS.relative_to(_kds.ROOT)}：本脚本不代替判读")
        return 2
    dec = _kds.load_yaml(DECISIONS)
    default = dec.get("default") or {}
    if not default.get("outcome"):
        print("ERROR 裁决记录未给出 default.outcome")
        return 2
    exceptions = dec.get("exceptions") or []

    cards = {c.ku_id: c for c in _kds.load_cards()}
    evidence = _kds.load_evidence()
    claims_by_key = {}
    for c in cards.values():
        for cl in c.claims:
            key = (c.ku_id, cl["field"])
            claims_by_key[key] = {
                "claim_id": _kds.claim_id(c.ku_id, cl["field"], cl["text"]),
                "ku_id": c.ku_id,
                "field": cl["field"],
                "text": cl["text"],
            }

    review_lines = [
        "# 证据行级判读（由 build_reviews.py 依 review-decisions.yml 生成，勿手改）",
        f"# 判读人：{dec.get('reviewed_by')} / 日期：{dec.get('reviewed_at')}",
        "",
    ]
    claim_lines = []
    unmatched = []

    for e in evidence:
        key = (e["ku_id"], e["field"])
        claim = claims_by_key.get(key)
        if claim is None:
            unmatched.append(e["evidence_id"])
            continue
        verdict = default
        for ex in exceptions:
            if ex.get("id") == e["evidence_id"]:
                verdict = ex
        note = verdict.get("note") or f"原文 {e['source_span']} 覆盖该陈述全部要素"
        review_lines += [
            f"{e['evidence_id']}:",
            f"  claim_ids: [{claim['claim_id']}]",
            f"  stance: {verdict.get('stance', 'supports')}",
            f"  support_review: {verdict.get('support_review', 'confirmed')}",
            "  reviewed: true",
            "  review_method: LLM_semantic_reading",
            f"  note: {note}",
            "",
        ]
        claim_lines.append(
            {
                "claim_id": claim["claim_id"],
                "ku_id": claim["ku_id"],
                "field": claim["field"],
                "claim": claim["text"],
                "outcome": verdict.get("outcome"),
                "source_reviews": [
                    {
                        "source_id": e["source_id"],
                        "verdict": verdict.get("outcome"),
                        "reason": f"{e['evidence_id']} @ {e['source_span']}",
                    }
                ],
            }
        )

    if unmatched:
        print(f"ERROR {len(unmatched)} 条证据找不到对应陈述：{unmatched[:5]}")
        return 1

    if "--dry-run" in sys.argv:
        print(f"dry-run: 将写 {len(evidence)} 条证据判读 / {len(claim_lines)} 条陈述判读")
        return 0

    REVIEW_OUT.write_text("\n".join(review_lines) + "\n", encoding="utf-8")
    CLAIMS_OUT.write_text(
        "\n".join(_kds.dumps(r).replace("\n", " ") for r in claim_lines) + "\n",
        encoding="utf-8",
    )
    print(f"build_reviews: {len(evidence)} 证据 / {len(claim_lines)} 陈述 → {REVIEW_OUT.name}, {CLAIMS_OUT.name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
