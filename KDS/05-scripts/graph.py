"""graph.py — 关系规范化与图谱导出（手册 §7.1–7.3、§14）

读卡片「## 关系」区 → 标签解析（正向 label / 反向 inverse_label）
→ 谓词受控校验 → domain/range 校验 → 双向去重存一条边 → 门禁放行
→ relations.json / graph.json / graph.html

边界：脚本不判关系是否成立，只校验契约；成立与否由 _relation_reviews.jsonl 判定。
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _kds  # noqa: E402

KN = _kds.ROOT / "03-knowledge"
LINK_RE = re.compile(r"\[([^\]]+)\]\(([^)]+)\)")
CITE_RE = re.compile(r"\[(S\d+)[，,]\s*(L\d+)\]")


def load_relation_reviews() -> dict:
    path = _kds.EVIDENCE / "_relation_reviews.jsonl"
    out = {}
    if not path.exists():
        return out
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        try:
            rec = json.loads(line)
        except json.JSONDecodeError:
            continue
        out[rec.get("edge_id")] = rec
    return out


def edge_id(subject: str, predicate: str, obj: str) -> str:
    return "edge-" + hashlib.sha1(f"{subject}|{predicate}|{obj}".encode()).hexdigest()[:16]


def build_label_maps(preds: dict) -> tuple[dict, dict]:
    """正向标签 → 谓词名；反向标签 → 谓词名（自反谓词不占反向位）。"""
    fwd, rev = {}, {}
    for name, spec in preds.items():
        if spec.get("label"):
            fwd[spec["label"]] = name
        if spec.get("inverse_label") and not spec.get("reflexive"):
            rev[spec["inverse_label"]] = name
    return fwd, rev


def resolve_relation(card, rel: dict, fwd: dict, rev: dict, by_slug: dict):
    """把一条关系行解析成 (subject_card, predicate, object_card) 或错误标签。"""
    label = rel["predicate_label"]
    m = LINK_RE.search(rel["target_raw"])
    if not m:
        return None, "target_unresolved", None
    target = by_slug.get(Path(m.group(2)).stem)
    if target is None:
        return None, "target_unresolved", None

    if label in fwd:
        pred, subject, obj = fwd[label], card.ku_id, target.ku_id
    elif label in rev:
        pred, subject, obj = rev[label], target.ku_id, card.ku_id
    else:
        return None, "unknown_predicate", label
    return (subject, pred, obj), None, None


def main() -> int:
    preds = _kds.predicates()["predicates"]
    fwd, rev = build_label_maps(preds)
    cards = _kds.load_cards()
    by_slug = {c.slug: c for c in cards}
    by_id = {c.ku_id: c for c in cards}
    reviews = load_relation_reviews()

    seen: dict[str, dict] = {}
    rejected, pending = [], []
    merges = 0

    for c in cards:
        for rel in c.relations():
            resolved, err, detail = resolve_relation(c, rel, fwd, rev, by_slug)
            if err:
                rejected.append(
                    {
                        "card": c.ku_id,
                        "predicate_label": rel["predicate_label"] if err == "unknown_predicate" else None,
                        "raw": rel["target_raw"],
                        "reason": err,
                        "detail": detail,
                    }
                )
                continue
            subject, pred, obj = resolved
            spec = preds[pred]
            s_card, o_card = by_id[subject], by_id[obj]

            if not spec.get("enabled", True):
                rejected.append(
                    {"subject": subject, "predicate": pred, "object": obj, "reason": "disabled_predicate"}
                )
                continue
            if s_card.declared_type not in spec["domain"] or o_card.declared_type not in spec["range"]:
                rejected.append(
                    {
                        "subject": subject,
                        "predicate": pred,
                        "object": obj,
                        "reason": "domain_range_mismatch",
                        "subject_type": s_card.declared_type,
                        "object_type": o_card.declared_type,
                        "domain": spec["domain"],
                        "range": spec["range"],
                    }
                )
                continue

            eid = edge_id(subject, pred, obj)
            cite = CITE_RE.search(rel["target_raw"])
            if eid in seen:
                merges += 1
                if cite:
                    span = f"{cite.group(1)} {cite.group(2)}"
                    if span not in seen[eid]["source_spans"]:
                        seen[eid]["source_spans"].append(span)
                continue

            rev_rec = reviews.get(eid, {})
            row = {
                "edge_id": eid,
                "subject": subject,
                "predicate": pred,
                "object": obj,
                "tier": spec.get("tier"),
                "provenance": "source_driven" if spec.get("tier") == "C_source_driven" else "handbook",
                "source_spans": [f"{cite.group(1)} {cite.group(2)}"] if cite else [],
                "verdict": rev_rec.get("verdict", "pending"),
                "reviewed": bool(rev_rec.get("reviewed", False)),
            }
            seen[eid] = row

    edges, provisional = [], []
    for row in seen.values():
        # 双向写法自检：若 (o,p,s) 同时存在，说明两张卡都用了正向标签，方向互相抵消
        mirrored = edge_id(row["object"], row["predicate"], row["subject"])
        if mirrored in seen and row["subject"] != row["object"]:
            rejected.append(
                {
                    "subject": row["subject"],
                    "predicate": row["predicate"],
                    "object": row["object"],
                    "reason": "inconsistent_reciprocal",
                    "detail": "同一对节点以同一谓词互指；两端应一写正向标签、一写反向标签",
                }
            )
            continue
        if row["verdict"] == "supported" and row["reviewed"]:
            (provisional if row["provenance"] == "source_driven" else edges).append(row)
        else:
            pending.append(row)

    nodes = [
        {
            "id": c.ku_id,
            "label": c.meta.get("title"),
            "type": c.declared_type,
            "status": c.meta.get("evidence_status"),
        }
        for c in cards
    ]
    deg: dict[str, int] = {}
    for e in edges + provisional:
        deg[e["subject"]] = deg.get(e["subject"], 0) + 1
        deg[e["object"]] = deg.get(e["object"], 0) + 1
    for n in nodes:
        n["degree"] = deg.get(n["id"], 0)

    by_tier = {}
    for e in edges + provisional + pending:
        by_tier[e["tier"]] = by_tier.get(e["tier"], 0) + 1

    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "predicate_table": {
            "declared_by_manual": _kds.predicates().get("predicate_count_declared_by_manual"),
            "available": len(preds),
            "gap": "G-01",
        },
        "nodes": nodes,
        "edges": edges,
        "provisional_edges": provisional,
        "pending_edges": pending,
        "rejected_edges": rejected,
        "counts": {
            "nodes": len(nodes),
            "edges": len(edges),
            "provisional": len(provisional),
            "pending": len(pending),
            "rejected": len(rejected),
            "merged_duplicates": merges,
            "by_tier": by_tier,
        },
    }
    (KN / "graph.json").write_text(_kds.dumps(payload) + "\n", encoding="utf-8")
    (KN / "relations.json").write_text(
        _kds.dumps(
            {"edges": edges + provisional, "pending": pending, "rejected": rejected}
        )
        + "\n",
        encoding="utf-8",
    )
    (KN / "graph.html").write_text(render_html(payload), encoding="utf-8")

    print(
        f"graph: nodes={len(nodes)} edges={len(edges)} provisional={len(provisional)} "
        f"pending={len(pending)} rejected={len(rejected)} merged={merges}"
    )
    for r in rejected[:10]:
        print(f"       REJECT {r}")
    for r in pending[:10]:
        print(f"       PENDING {r['subject']} --{r['predicate']}--> {r['object']}")
    return 0


def _rows(items, cols, empty):
    if not items:
        return f"<tr><td colspan='{len(cols)}' class='muted'>{empty}</td></tr>"
    return "\n".join(
        "<tr>" + "".join(f"<td>{it.get(c, '')}</td>" for c in cols) + "</tr>" for it in items
    )


def render_html(p: dict) -> str:
    name = {n["id"]: n["label"] for n in p["nodes"]}
    node_rows = "\n".join(
        f"<tr><td>{n['label']}</td><td>{n['type']}</td><td>{n['status']}</td><td>{n['degree']}</td></tr>"
        for n in sorted(p["nodes"], key=lambda x: (-x["degree"], x["type"] or "", x["label"] or ""))
    )
    e_rows = "\n".join(
        f"<tr><td>{name.get(e['subject'], e['subject'])}</td><td><code>{e['predicate']}</code></td>"
        f"<td>{name.get(e['object'], e['object'])}</td><td>{', '.join(e['source_spans']) or '—'}</td></tr>"
        for e in p["edges"]
    ) or "<tr><td colspan='4' class='muted'>无（A/B 层谓词在本章无适用对象对）</td></tr>"
    pr_rows = "\n".join(
        f"<tr><td>{name.get(e['subject'], e['subject'])}</td><td><code>{e['predicate']}</code></td>"
        f"<td>{name.get(e['object'], e['object'])}</td><td>{', '.join(e['source_spans']) or '—'}</td></tr>"
        for e in p["provisional_edges"]
    ) or "<tr><td colspan='4' class='muted'>无</td></tr>"
    pd_rows = "\n".join(
        f"<tr><td>{name.get(e['subject'], e['subject'])}</td><td><code>{e['predicate']}</code></td>"
        f"<td>{name.get(e['object'], e['object'])}</td><td>{e['verdict']}</td></tr>"
        for e in p["pending_edges"]
    ) or "<tr><td colspan='4' class='muted'>无</td></tr>"
    rj_rows = "\n".join(
        f"<tr><td>{r.get('subject') or r.get('card')}</td>"
        f"<td>{r.get('predicate') or r.get('predicate_label') or '—'}</td>"
        f"<td>{r.get('reason')}</td></tr>"
        for r in p["rejected_edges"]
    ) or "<tr><td colspan='3' class='muted'>无</td></tr>"
    t = p["counts"]["by_tier"]
    return f"""<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<title>KDS 图谱</title>
<style>
 body{{font:14px/1.6 -apple-system,"Segoe UI",sans-serif;margin:32px;color:#1a1a1a;background:#fff;max-width:1100px}}
 h1{{font-size:20px;margin:0 0 4px}} .meta{{color:#666;font-size:12px;margin-bottom:24px}}
 table{{border-collapse:collapse;width:100%;margin:8px 0 28px}}
 th,td{{border-bottom:1px solid #e5e5e5;padding:6px 10px;text-align:left;font-size:13px;vertical-align:top}}
 th{{background:#fafafa;font-weight:600}} .muted{{color:#999}}
 h2{{font-size:15px;margin:28px 0 4px}} .sub{{color:#888;font-size:12px;margin-bottom:6px}}
 code{{background:#f4f4f4;padding:1px 5px;border-radius:3px;font-size:12px}}
</style></head><body>
<h1>KDS 关系图谱</h1>
<div class="meta">生成于 {p['generated_at']} · 节点 {p['counts']['nodes']} · 正式边 {p['counts']['edges']} · 来源驱动边 {p['counts']['provisional']} · 待判 {p['counts']['pending']} · 拒收 {p['counts']['rejected']}</div>
<div class="meta">谓词表：手册声明 {p['predicate_table']['declared_by_manual']} 条，已登记 {p['predicate_table']['available']} 条（缺口 {p['predicate_table']['gap']}）｜分层：A {t.get('A_handbook_named',0)} · B {t.get('B_handbook_label',0)} · C {t.get('C_source_driven',0)}</div>
<h2>正式边 · A/B 层（手册可溯源谓词）</h2>
<div class="sub">谓词出自手册明文或手册语义类别，跨来源复用无需重新评估。</div>
<table><tr><th>主体</th><th>谓词</th><th>客体</th><th>来源</th></tr>{e_rows}</table>
<h2>正式边 · C 层（来源驱动谓词）</h2>
<div class="sub">谓词由本章文本驱动登记，手册 44 条清单未提供。跨来源复用前须按 §8.5 重新评估。</div>
<table><tr><th>主体</th><th>谓词</th><th>客体</th><th>来源</th></tr>{pr_rows}</table>
<h2>待判边</h2><table><tr><th>主体</th><th>谓词</th><th>客体</th><th>判读</th></tr>{pd_rows}</table>
<h2>拒收边</h2><table><tr><th>主体</th><th>谓词</th><th>原因</th></tr>{rj_rows}</table>
<h2>知识元（按连接度）</h2><table><tr><th>标题</th><th>类型</th><th>证据状态</th><th>度</th></tr>{node_rows}</table>
</body></html>
"""


if __name__ == "__main__":
    raise SystemExit(main())
