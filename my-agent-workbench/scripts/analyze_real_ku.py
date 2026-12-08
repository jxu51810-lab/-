#!/usr/bin/env python3
"""Read-only analysis of the real Knowledge Unit cards supplied by the user.

Source: E:\\知识库\\知识元分析  (PNP-KU / INFO-KU, read-only)
Output: my-agent/reports/real-ku-stats.json   (never written into the source tree)

The script only describes what is physically present in the files. It does not
interpret facts, does not invent fields, and does not create any Knowledge Unit.
"""
from __future__ import annotations

import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

SOURCE = Path(r"E:\知识库\知识元分析")
AGENT_ROOT = Path(__file__).resolve().parent.parent
CONFIG = AGENT_ROOT / "config" / "ku-types.json"
OUT = AGENT_ROOT / "reports" / "real-ku-stats.json"

PNP_CARDS = SOURCE / "PNP-KU" / "知识元"
INFO_CARDS = SOURCE / "INFO-KU" / "examples"


def split_frontmatter(text: str):
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        return [], text, 0
    end = None
    for i in range(1, len(lines)):
        if lines[i].strip() == "---":
            end = i
            break
    if end is None:
        return [], text, 0
    return lines[1:end], "\n".join(lines[end + 1:]), end + 1


def top_fields(fm_lines):
    keys = []
    for line in fm_lines:
        m = re.match(r"^([A-Za-z_][A-Za-z0-9_]*):", line)
        if m:
            keys.append(m.group(1))
    return keys


def analyze(path: Path, corpus: str):
    text = path.read_text(encoding="utf-8")
    fm, body, fm_lines = split_frontmatter(text)
    fields = top_fields(fm)
    m = re.search(r"(?m)^type:\s*([A-Za-z_]+)\s*$", "\n".join(fm))
    unit_type = m.group(1) if m else None
    sections = re.findall(r"(?m)^##\s+(.+?)\s*$", body)
    subsections = re.findall(r"(?m)^###\s+(.+?)\s*$", body)
    bold_fields = re.findall(r"(?m)^\*\*([^*:]+)\*\*:\s*", body)
    frontmatter_text = "\n".join(fm)
    return {
        "file": path.name,
        "corpus": corpus,
        "type": unit_type,
        "total_lines": len(text.splitlines()),
        "characters": len(text),
        "frontmatter_lines": fm_lines,
        "frontmatter_fields": fields,
        "frontmatter_field_count": len(fields),
        "sections": sections,
        "subsections": subsections,
        "bold_content_fields": bold_fields,
        "bold_content_field_count": len(bold_fields),
        "sources_entries": len(re.findall(r"(?m)^\s*- citation:", frontmatter_text)),
        "original_quote_entries": len(re.findall(r"(?m)^\s*- source_span:", frontmatter_text)),
        "sentence_summary_entries": len(re.findall(r"(?m)^\s*sentence_summary:", frontmatter_text)),
        "evidence_ref_entries": len(re.findall(r"(?m)^\s*evidence_ref:", frontmatter_text)),
        "process_ref": bool(re.search(r"(?m)^process_ref:", frontmatter_text)),
        "bilingual_description": ("**中文：**" in body and "**English" in body),
        "evidence_column_in_tables": bool(re.search(r"\|\s*(依据|证据)\s*\|", body)),
        "inline_source_markers": len(re.findall(r"\[S\d+", body)),
        "has_relation_evidence_section": "## 关系与证据" in sections,
        "has_external_supplement": "## 外部补足" in sections,
        "has_historical_significance": "## 历史意义" in sections,
        "has_comparison_questions": "## 比较与研究问题" in sections,
        "has_verification_history": "原知识元的验证记录" in body,
    }


def main() -> int:
    if not SOURCE.is_dir():
        print("ERROR: source directory not found: " + str(SOURCE))
        return 2
    if OUT.resolve().is_relative_to(SOURCE.resolve()):
        print("ERROR: refusing to write into the read-only source tree")
        return 3

    config = json.loads(CONFIG.read_text(encoding="utf-8"))
    required = config["frontmatter"]["required"]["fields"]
    step1_types = [u["type"] for u in config["unit_types"]]

    cards = []
    for path in sorted(PNP_CARDS.glob("*.md")):
        cards.append(analyze(path, "PNP-KU"))
    for path in sorted(INFO_CARDS.glob("*.md")):
        cards.append(analyze(path, "INFO-KU"))

    for card in cards:
        present = set(card["frontmatter_fields"])
        card["step1_required_present"] = [f for f in required if f in present]
        card["step1_required_missing"] = [f for f in required if f not in present]
        card["type_in_step1_set"] = card["type"] in step1_types

    by_corpus = {}
    for corpus in ("PNP-KU", "INFO-KU"):
        group = [c for c in cards if c["corpus"] == corpus]
        field_union = sorted({f for c in group for f in c["frontmatter_fields"]})
        section_union = sorted({s for c in group for s in c["sections"]})
        by_corpus[corpus] = {
            "card_count": len(group),
            "types": sorted({c["type"] for c in group if c["type"]}),
            "frontmatter_field_union": field_union,
            "frontmatter_field_union_count": len(field_union),
            "section_union": section_union,
            "step1_required_coverage": {
                f: sum(1 for c in group if f in c["frontmatter_fields"])
                for f in required
            },
            "avg_lines": round(sum(c["total_lines"] for c in group) / len(group), 1),
            "avg_sources_entries": round(
                sum(c["sources_entries"] for c in group) / len(group), 2),
            "cards_with_original_quotes": sum(
                1 for c in group if c["original_quote_entries"] > 0),
            "cards_bilingual": sum(1 for c in group if c["bilingual_description"]),
            "cards_with_evidence_column": sum(
                1 for c in group if c["evidence_column_in_tables"]),
        }

    report = {
        "analyzed_at_utc": datetime.now(timezone.utc).isoformat(),
        "source_root": str(SOURCE),
        "source_access": "read-only",
        "step1_required_fields": required,
        "step1_unit_types": step1_types,
        "corpus_summary": by_corpus,
        "cards": cards,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n",
                   encoding="utf-8")

    print("== real KU card statistics ==")
    for corpus, info in by_corpus.items():
        print(f"  {corpus}: {info['card_count']} cards, types={info['types']}")
        print(f"    frontmatter union={info['frontmatter_field_union_count']} fields, "
              f"avg lines={info['avg_lines']}, avg sources={info['avg_sources_entries']}")
        print(f"    step1 12-required coverage: {info['step1_required_coverage']}")
    print("report: " + str(OUT))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
