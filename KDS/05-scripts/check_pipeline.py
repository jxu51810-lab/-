"""check_pipeline.py — 统一只读检查（手册 §10 / §08-quality）

检查：卡片元数据、证据 9 列、KU 对应、来源定位（引文逐字回溯）、状态、
      图谱与结构导出一致性。
退出码：0 = 机械错误 0；1 = 有错误
"""
from __future__ import annotations

import hashlib
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _kds  # noqa: E402
import validate  # noqa: E402
import status as status_mod  # noqa: E402

SCOPE = set(_kds.load_yaml(_kds.RULES / "_taxonomy.yml")["claim_scopes"])
BASE_GROUPS = set(
    _kds.load_yaml(_kds.RULES / "_taxonomy.yml")["independence_groups_declared"]
)
EID_RE = re.compile(r"^evd-[a-z0-9\-]+-\d{3}$")


def norm(s: str) -> str:
    return re.sub(r"\s+", "", s or "").replace("\u3000", "")


def corpus() -> dict[str, str]:
    out = {}
    for sid, spec in _kds.registry()["sources"].items():
        p = _kds.ROOT / spec["path"]
        out[sid] = norm(p.read_text(encoding="utf-8")) if p.exists() else ""
    return out


def main() -> int:
    errors: list[str] = []
    warns: list[str] = []

    # A. 卡片格式
    v_err, v_warn = validate.check()
    errors.extend(v_err)
    warns.extend(v_warn)

    # B. 证据表
    cards = {c.ku_id: c for c in _kds.load_cards()}
    reg = _kds.registry()["sources"]
    texts = corpus()
    evidence = _kds.load_evidence()
    seen = set()
    for e in evidence:
        eid = e["evidence_id"]
        tag = f"证据 {eid}"
        if not EID_RE.match(eid):
            errors.append(f"{tag}: evidence_id 格式应为 evd-<slug>-<NNN>")
        if eid in seen:
            errors.append(f"{tag}: evidence_id 重复")
        seen.add(eid)

        card = cards.get(e["ku_id"])
        if card is None:
            errors.append(f"{tag}: ku_id `{e['ku_id']}` 无对应卡片")
            continue
        fields = {c["field"] for c in card.claims}
        if e["field"] not in fields:
            errors.append(f"{tag}: field `{e['field']}` 不在该卡陈述中 {sorted(fields)}")

        sid = e["source_id"]
        doc_ids = {s.get("doc_id") for s in (card.meta.get("sources") or [])}
        if sid not in reg:
            errors.append(f"{tag}: source_id `{sid}` 未登记")
        if doc_ids and sid not in doc_ids:
            errors.append(f"{tag}: source_id `{sid}` 不等于卡片 sources[].doc_id {sorted(doc_ids)}")

        if e["claim_scope"] not in SCOPE:
            errors.append(f"{tag}: claim_scope `{e['claim_scope']}` 非法")
        grp = e.get("independence_group", "")
        if grp not in BASE_GROUPS and not grp.startswith("book_"):
            errors.append(f"{tag}: independence_group `{grp}` 非法")

        quote = e.get("original_quote", "")
        if not quote:
            errors.append(f"{tag}: original_quote 为空（原书来源必填逐字）")
        elif sid in texts and norm(quote) not in texts[sid]:
            errors.append(f"{tag}: 引文与原文不符（逐字回溯失败）")

        if reg.get(sid, {}).get("kind") == "web" and not e.get("accessed_date"):
            errors.append(f"{tag}: 外部来源缺 accessed_date")

    # C. 状态一致
    diffs = [
        r
        for r in status_mod.compute()
        if r["current_status"] != r["expected_status"]
        or r["current_confidence"] != r["expected_confidence"]
    ]
    for r in diffs:
        errors.append(
            f"{r['ku_id']}: 派生状态未写回（{r['current_status']}≠{r['expected_status']}）"
        )

    # D. 派生文件一致性
    idx = _kds.UNITS / "_index.json"
    if not idx.exists():
        errors.append("知识元索引缺失：先跑 index.py")
    else:
        import json

        payload = json.loads(idx.read_text(encoding="utf-8"))
        h = hashlib.sha256()
        for c in _kds.load_cards():
            h.update(c.path.read_bytes())
        if payload.get("source_digest") != h.hexdigest():
            errors.append("知识元索引过期：重跑 index.py")
        if payload.get("count") != len(cards):
            errors.append("知识元索引计数与卡片数不符")

    g = _kds.ROOT / "03-knowledge" / "graph.json"
    if not g.exists():
        errors.append("图谱导出缺失：先跑 graph.py")
    else:
        import json

        gp = json.loads(g.read_text(encoding="utf-8"))
        if len(gp.get("nodes", [])) != len(cards):
            errors.append("图谱导出过期：重跑 graph.py")

        # 关系门禁：正式边必须有显式放行记录
        rel_reviews = {}
        rp = _kds.EVIDENCE / "_relation_reviews.jsonl"
        if rp.exists():
            for line in rp.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if not line or line.startswith("#"):
                    continue
                rec = json.loads(line)
                rel_reviews[rec["edge_id"]] = rec
        formal = gp.get("edges", []) + gp.get("provisional_edges", [])
        for e in formal:
            rec = rel_reviews.get(e["edge_id"])
            if not rec:
                errors.append(f"关系 {e['edge_id']}: 正式边无判读记录（未经门禁放行）")
            elif rec.get("verdict") != "supported" or not rec.get("reviewed"):
                errors.append(f"关系 {e['edge_id']}: 判读记录未放行")
            elif not rec.get("basis") or not rec.get("reason"):
                errors.append(f"关系 {e['edge_id']}: 判读缺 basis/reason")
        n_pending = len(gp.get("pending_edges", []))
        if n_pending:
            warns.append(f"关系层有 {n_pending} 条待判边，未进正式图")

        # 谓词表自检：分层计数与实际登记一致
        pdata = _kds.predicates()
        preds = pdata["predicates"]
        for name, spec in preds.items():
            for field in ("label", "domain", "range", "inverse", "tier"):
                if not spec.get(field):
                    errors.append(f"谓词 `{name}` 缺 `{field}`")
            if spec.get("tier") not in pdata.get("tiers", {}):
                errors.append(f"谓词 `{name}` 的 tier `{spec.get('tier')}` 未在 tiers 中声明")
        for tier, meta in pdata.get("tiers", {}).items():
            actual = sum(1 for s in preds.values() if s.get("tier") == tier)
            if meta.get("count") != actual:
                errors.append(f"谓词层 {tier} 声明 {meta.get('count')} 条，实际 {actual} 条")
        if pdata.get("predicate_count_available") != len(preds):
            errors.append("predicate_count_available 与实登记数不符")
        for fb in pdata.get("forbidden", []):
            if fb in preds:
                errors.append(f"谓词 `{fb}` 属禁用泛关联，不得登记")

        # 候选关系池自检
        pool = _kds.ROOT / "04-processing" / "pools" / "relation-candidates.yml"
        if pool.exists():
            pd = _kds.load_yaml(pool) or {}
            items = pd.get("candidates") or []
            if pd.get("meta", {}).get("total_candidates") != len(items):
                errors.append("候选关系池 meta.total_candidates 与实际条数不符")
            for it in items:
                if it.get("subject") not in cards:
                    errors.append(f"候选 {it.get('id')}: subject `{it.get('subject')}` 无对应卡")
                if not it.get("basis") or not it.get("source_span"):
                    errors.append(f"候选 {it.get('id')}: 缺 basis/source_span")
                if not it.get("blocked_by"):
                    errors.append(f"候选 {it.get('id')}: 未标阻断原因")

    sf = _kds.STRUCTURE / "_index.json"
    if not sf.exists():
        errors.append("结构索引缺失：先跑 structure_build.py")
    else:
        import json

        sp = json.loads(sf.read_text(encoding="utf-8"))
        if sp.get("problems"):
            errors.append(f"结构索引存在问题 {len(sp['problems'])} 项")

    for w in warns:
        print(f"WARN  {w}")
    for e in errors:
        print(f"ERROR {e}")
    print(f"\ncheck_pipeline: {len(errors)} error / {len(warns)} warning / {len(cards)} KU / {len(evidence)} 证据")

    if "--semantic" in sys.argv:
        unverified = [c for c in cards.values() if c.meta.get("evidence_status") == "unverified"]
        if unverified:
            print(f"--semantic: {len(unverified)} 张卡支持未核准")
            return 1
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
