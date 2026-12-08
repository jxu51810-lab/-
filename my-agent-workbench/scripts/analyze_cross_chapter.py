#!/usr/bin/env python3
"""Read-only cross-chapter observation layer (NOT a deduplication decision).

Why this exists: chapter 2 line 270 contains an explicit back-reference
『正如第一章所提到的那样』, and both chapters mention the same entity family
(Jomon / 绳文), the same technical vocabulary and the same bibliography items.
The ingest front-end previously had a single-chapter blind spot. This layer
registers such cross-chapter signals WITHOUT adjudicating identity, type,
translation, merge, duplicate or conflict.

Hard boundary (COPYS distillation-system-contract v2.1 / state-honesty v1.1):
  * knowledge_match stays 'undetermined' for every signal.
  * No relation is created. No KU instance is written. 8 KU types untouched.
  * Weak co-occurrence must NOT be promoted to a formal relation.
  * Every quoted fragment is fail-closed verified verbatim against its own line.
  * Script never writes under 02-sources/, 03-processing/ or 04-knowledge/.
"""
from __future__ import annotations

import hashlib
import json
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PROFILES = ROOT / "config" / "package-profiles.json"
REPORT = ROOT / "reports" / "cross-chapter-observations.json"

# ---------------------------------------------------------------------------
# Agent-authored observations (explicit, NOT inferred by the script).
# Each quote is verified verbatim against the named chapter and line below.
# ---------------------------------------------------------------------------
AGENT_FLAGGED_PAIRS = [
    {
        "id": "XCP-01",
        "topic": "绳文 / Jomon 与显式跨章回指",
        "left": {"doc": "2026-mineru-ch01-prehistoric", "line": 106, "quote": "绳文文化"},
        "right": {"doc": "2026-mineru-ch02-early-civilizations", "line": 270, "quote": "绳文人"},
        "supporting": [
            {"doc": "2026-mineru-ch01-prehistoric", "line": 110, "quote": "Jomon"},
            {"doc": "2026-mineru-ch02-early-civilizations", "line": 270, "quote": "正如第一章所提到的那样"},
            {"doc": "2026-mineru-ch02-early-civilizations", "line": 270, "quote": "细绳按压到黏土坯上"},
        ],
        "note": "L270 原文显式回指第一章；『绳文文化 / 绳文人 / Jomon』是否同一现实对象，以及回指所指具体段落，均未裁决。",
    },
    {
        "id": "XCP-02",
        "topic": "材料分期词汇（石/青铜/铁）",
        "left": {"doc": "2026-mineru-ch01-prehistoric", "line": 16, "quote": "石头、青铜、铁"},
        "right": {"doc": "2026-mineru-ch02-early-civilizations", "line": 7, "quote": "青铜和铁"},
        "supporting": [
            {"doc": "2026-mineru-ch01-prehistoric", "line": 81, "quote": "三时代系统"},
            {"doc": "2026-mineru-ch02-early-civilizations", "line": 89, "quote": "铁器时代"},
        ],
        "note": "两章共享技术分期词汇族；是否应建同一 term KU、或分属不同对象，待语义裁决。",
    },
    {
        "id": "XCP-03",
        "topic": "文字系统主题群",
        "left": {"doc": "2026-mineru-ch01-prehistoric", "line": 24, "quote": "书写系统"},
        "right": {"doc": "2026-mineru-ch02-early-civilizations", "line": 39, "quote": "楔形文字"},
        "supporting": [
            {"doc": "2026-mineru-ch01-prehistoric", "line": 128, "quote": "第一个文字系统"},
            {"doc": "2026-mineru-ch02-early-civilizations", "line": 124, "quote": "音标字母系统"},
            {"doc": "2026-mineru-ch02-early-civilizations", "line": 134, "quote": "象形文字系统"},
        ],
        "note": "同主题但对象不同；按『弱共现不得升格』，不得据此合并或建立 relation。",
    },
    {
        "id": "XCP-04",
        "topic": "陶器 / 陶轮工艺",
        "left": {"doc": "2026-mineru-ch01-prehistoric", "line": 110, "quote": "陶罐"},
        "right": {"doc": "2026-mineru-ch02-early-civilizations", "line": 27, "quote": "陶轮"},
        "supporting": [
            {"doc": "2026-mineru-ch01-prehistoric", "line": 110, "quote": "装盛器皿"},
            {"doc": "2026-mineru-ch02-early-civilizations", "line": 140, "quote": "陶轮"},
            {"doc": "2026-mineru-ch02-early-civilizations", "line": 15, "quote": "彩陶"},
        ],
        "note": "器物与工序形态相邻，是否同一 work / procedure 对象待裁决。",
    },
    {
        "id": "XCP-05",
        "topic": "同一书目：Clive Ponting, World History: A New Perspective",
        "left": {"doc": "2026-mineru-ch01-prehistoric", "line": 130, "quote": "Clive Ponting"},
        "right": {"doc": "2026-mineru-ch02-early-civilizations", "line": 290, "quote": "克莱夫·庞廷"},
        "supporting": [
            {"doc": "2026-mineru-ch01-prehistoric", "line": 130, "quote": "World History: A New Perspective"},
            {"doc": "2026-mineru-ch01-prehistoric", "line": 139, "quote": "Chatto & Windus, 2000"},
            {"doc": "2026-mineru-ch02-early-civilizations", "line": 290, "quote": "World History: A New Perspective"},
            {"doc": "2026-mineru-ch02-early-civilizations", "line": 328, "quote": "Ponting, Clive"},
            {"doc": "2026-mineru-ch02-early-civilizations", "line": 328, "quote": "Chatto & Windus, 2000"},
        ],
        "note": "同一著作在两章出现且 S2 含较完整出版项；但它是本书作者引用的他人著作，不是本书出版信息，不得据此填 citation。",
    },
    {
        "id": "XCP-06",
        "topic": "同一批西文书目：Honour / Stokstad 等",
        "left": {"doc": "2026-mineru-ch01-prehistoric", "line": 130, "quote": "Hugh Honour"},
        "right": {"doc": "2026-mineru-ch02-early-civilizations", "line": 304, "quote": "Honour, Hugh and John Fleming"},
        "supporting": [
            {"doc": "2026-mineru-ch01-prehistoric", "line": 130, "quote": "Marilyn Stokstad"},
            {"doc": "2026-mineru-ch01-prehistoric", "line": 135, "quote": "Prentice-Hall, 1995"},
            {"doc": "2026-mineru-ch01-prehistoric", "line": 145, "quote": "Harry N. Abrams, 1995"},
            {"doc": "2026-mineru-ch02-early-civilizations", "line": 304, "quote": "Prentice-Hall, 1995"},
            {"doc": "2026-mineru-ch02-early-civilizations", "line": 334, "quote": "Stokstad, Marilyn"},
            {"doc": "2026-mineru-ch02-early-civilizations", "line": 334, "quote": "Harry N. Abrams, 1995"},
        ],
        "note": "同一批书目在两章重复出现；是否建立 publication KU、如何去重，待语义裁决。",
    },
]


def load_chapter(doc_id: str) -> dict:
    src_dir = ROOT / "02-sources" / doc_id
    notes = json.loads((src_dir / "agent-reading-notes.json").read_text(encoding="utf-8"))
    registry = json.loads((src_dir / "source-registry.json").read_text(encoding="utf-8"))
    lines = (src_dir / "original.md").read_bytes().replace(b"\r\n", b"\n").decode("utf-8").splitlines()
    assert notes["doc_id"] == doc_id and registry["doc_id"] == doc_id
    return {"doc_id": doc_id, "notes": notes, "registry": registry, "lines": lines}


def main() -> int:
    profiles = json.loads(PROFILES.read_text(encoding="utf-8"))["profiles"]
    chapters = [load_chapter(p["doc_id"]) for p in profiles]
    by_doc = {c["doc_id"]: c for c in chapters}
    run_at = profiles[-1]["run_at"]  # deterministic as-of, no wall clock

    errors: list[str] = []

    # ---- FAIL-CLOSED: verify every agent-authored quote verbatim ----------
    for pair in AGENT_FLAGGED_PAIRS:
        for ref in [pair["left"], pair["right"], *pair["supporting"]]:
            ch = by_doc.get(ref["doc"])
            if ch is None:
                errors.append(f"{pair['id']}: unknown doc {ref['doc']}")
                continue
            ln, q = ref["line"], ref["quote"]
            if not (1 <= ln <= len(ch["lines"]) and q in ch["lines"][ln - 1]):
                errors.append(f"{pair['id']}: {ref['doc']} L{ln} quote {q!r} NOT verbatim")

    # ---- FAIL-CLOSED: verify explicit back-references from registries ----
    explicit_refs: list[dict] = []
    for ch in chapters:
        for r in ch["registry"].get("cross_chapter_references", []):
            ln, q = r["line"], r["observed_quote"]
            if not (1 <= ln <= len(ch["lines"]) and q in ch["lines"][ln - 1]):
                errors.append(f"back-reference: {ch['doc_id']} L{ln} quote {q!r} NOT verbatim")
            explicit_refs.append({
                "doc_id": ch["doc_id"],
                "line": ln,
                "observed_quote": q,
                "target_chapter": r.get("target_chapter", "pending_semantic_adjudication"),
                "note": r.get("note", ""),
                "adjudication_status": "undetermined",
                "not_a_duplicate_decision": True,
            })

    if errors:
        print("FAIL-CLOSED: cross-chapter observation quotes do not match sources verbatim.", file=sys.stderr)
        for e in errors:
            print("  - " + e, file=sys.stderr)
        print("No observation report was written.", file=sys.stderr)
        return 2

    # ---- purely mechanical signal 1: verbatim shared quote strings -------
    quote_hits: dict[str, dict[str, list[dict]]] = defaultdict(lambda: defaultdict(list))
    quote_docs: dict[str, set[str]] = defaultdict(set)
    for ch in chapters:
        for m in ch["notes"]["mentions"]:
            quote_hits[m["quote"]][ch["doc_id"]].append({"mid": m["mid"], "line": m["line"]})
            quote_docs[m["quote"]].add(ch["doc_id"])
    verbatim_shared = []
    for q, per_doc in sorted(quote_hits.items()):
        if len(per_doc) >= 2:
            verbatim_shared.append({
                "quote": q,
                "occurrences": {d: hits for d, hits in sorted(per_doc.items())},
                "adjudication_status": "undetermined",
                "not_a_duplicate_decision": True,
            })

    # ---- purely mechanical signal 2: substring overlaps ------------------
    # Scope is explicit: cross_chapter vs intra_chapter. Intra-chapter overlaps
    # are kept for transparency but are NOT cross-chapter evidence. String-only
    # coincidences (e.g. 'Lou' inside 'Louis Leakey') are marked mechanical_only.
    all_quotes = sorted({m["quote"] for c in chapters for m in c["notes"]["mentions"]})
    substring_overlaps = []
    for q in all_quotes:
        if len(q) < 3:
            continue
        containers = [p for p in all_quotes if p != q and q in p]
        for c in containers:
            docs_short, docs_long = quote_docs[q], quote_docs[c]
            cross = any(d1 != d2 for d1 in docs_short for d2 in docs_long)
            substring_overlaps.append({
                "shorter": q,
                "longer": c,
                "scope": "cross_chapter" if cross else "intra_chapter",
                "shorter_chapters": sorted(docs_short),
                "longer_chapters": sorted(docs_long),
                "mechanical_only": True,
                "note": "纯字符串包含关系，不含语义判断；intra_chapter 项不构成跨章证据",
                "adjudication_status": "undetermined",
                "not_a_duplicate_decision": True,
            })
    substring_overlaps.sort(key=lambda x: (x["scope"] != "cross_chapter", -len(x["shorter"]),
                                           x["shorter"], x["longer"]))
    if len(substring_overlaps) > 60:
        substring_overlaps = substring_overlaps[:60]
    cross_overlap_count = sum(1 for x in substring_overlaps if x["scope"] == "cross_chapter")

    # ---- agent-flagged pairs, decorated with verification state ----------
    flagged = []
    for p in AGENT_FLAGGED_PAIRS:
        q = dict(p)
        q["adjudication_status"] = "undetermined"
        q["not_a_duplicate_decision"] = True
        q["not_a_relation"] = True
        q["verified_verbatim"] = True
        flagged.append(q)

    report = {
        "generated_by": "scripts/analyze_cross_chapter.py (read-only)",
        "generated_at": run_at,
        "scope": [c["doc_id"] for c in chapters],
        "not_a_duplicate_decision": True,
        "knowledge_match": "undetermined",
        "semantic_acceptance": None,
        "no_writeback": True,
        "ku_types_changed": False,
        "ku_instances_written": 0,
        "relations_written": 0,
        "claims_written": 0,
        "boundary_note": (
            "本文件是『跨章共指线索登记』，不是去重裁决、不是 relation、不是 KU。"
            "按 distillation-system-contract v2.1 §五，弱共现不得升格为正式关系；"
            "所有 knowledge_match 保持 undetermined，待 Agent 语义裁决后才可讨论合并/新建。"
        ),
        "counts": {
            "chapters": len(chapters),
            "verbatim_shared_quotes": len(verbatim_shared),
            "substring_overlaps": len(substring_overlaps),
            "substring_overlaps_cross_chapter": cross_overlap_count,
            "substring_overlaps_intra_chapter": len(substring_overlaps) - cross_overlap_count,
            "explicit_back_references": len(explicit_refs),
            "agent_flagged_pairs": len(flagged),
        },
        "chapters": [
            {
                "doc_id": c["doc_id"],
                "chapter": c["registry"]["identity"]["chapter_title_in_text"],
                "source_lines": len(c["lines"]),
                "mentions": len(c["notes"]["mentions"]),
                "semantic_units": len(c["notes"]["semantic_units"]),
                "quality_findings": len(c["registry"]["quality_findings"]),
                "origin_sha256": c["registry"]["fingerprint"]["raw_sha256"],
            }
            for c in chapters
        ],
        "verbatim_shared_quotes": verbatim_shared,
        "substring_overlaps": substring_overlaps,
        "explicit_back_references": explicit_refs,
        "agent_flagged_pairs": flagged,
    }

    REPORT.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(report, ensure_ascii=False, indent=2) + "\n"
    REPORT.write_text(payload, encoding="utf-8", newline="\n")

    print(json.dumps({
        "report": REPORT.as_posix(),
        "counts": report["counts"],
        "no_writeback": True,
        "knowledge_match": "undetermined",
    }, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
