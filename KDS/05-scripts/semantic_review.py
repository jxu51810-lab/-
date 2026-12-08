"""semantic_review.py — 审阅覆盖与失效判读（手册 §10、§14）

检查：
1. 每条证据在 _review.yml 有判读记录；
2. 每条陈述在 _claim_reviews.jsonl 有 outcome；
3. 判读引用的 claim_id 是否仍存在（正文/引用改动即失效）；
4. 负面判读（partial/unsupported/unverifiable）单独统计。

边界：审阅完成 ≠ 支持成立。本脚本不把「有记录」当「已核准」。
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _kds  # noqa: E402

NEGATIVE = {"partial", "unsupported", "unverifiable"}


def main() -> int:
    cards = _kds.load_cards()
    evidence = _kds.load_evidence()
    review = _kds.load_review()
    claim_reviews = _kds.load_claim_reviews()

    live_claims = {}
    for c in cards:
        for cl in c.claims:
            live_claims[_kds.claim_id(c.ku_id, cl["field"], cl["text"])] = (c.ku_id, cl["field"])

    ev_missing = [e["evidence_id"] for e in evidence if e["evidence_id"] not in review]
    ev_confirmed = [
        eid
        for eid, r in review.items()
        if r.get("reviewed") and r.get("support_review") == "confirmed"
    ]
    claim_missing = [cid for cid in live_claims if cid not in claim_reviews]
    stale = [cid for cid in claim_reviews if cid not in live_claims]
    negative = {cid: claim_reviews[cid] for cid in claim_reviews if claim_reviews[cid].get("outcome") in NEGATIVE}
    ev_stale = [eid for eid in review if eid not in {e["evidence_id"] for e in evidence}]

    print(f"证据 {len(evidence)} 条：已判读 {len(evidence) - len(ev_missing)} / 未判读 {len(ev_missing)}")
    print(f"  其中 support_review=confirmed：{len(ev_confirmed)}")
    print(f"陈述 {len(live_claims)} 条：有 outcome {len(live_claims) - len(claim_missing)} / 未判读 {len(claim_missing)}")
    print(f"失效判读：陈述级 {len(stale)} / 证据级 {len(ev_stale)}")
    print(f"负面判读：{len(negative)} 条")
    for cid, rec in negative.items():
        ku, fld = live_claims.get(cid, ("?", "?"))
        print(f"  ! {ku} / {fld}: {rec.get('outcome')} — {rec.get('reason', '')}")

    if stale:
        print("\n失效陈述判读（需重审）：")
        for cid in stale:
            print(f"  - {cid}")
    if ev_stale:
        print("\n失效证据判读（evidence_id 已不存在）：")
        for eid in ev_stale:
            print(f"  - {eid}")

    ok = not ev_missing and not claim_missing and not stale and not ev_stale
    print(f"\nsemantic_review: {'PASS' if ok else 'INCOMPLETE'} 未审阅 {len(ev_missing) + len(claim_missing)}")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
