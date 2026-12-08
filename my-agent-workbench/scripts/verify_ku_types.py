#!/usr/bin/env python3
"""Verify Step 1 output against the live source contracts.

Re-extracts everything from the read-only source tree and compares it with the
generated config. Also asserts that no fake knowledge was produced.

Run:  python -X utf8 -B scripts/verify_ku_types.py
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

HERE = Path(__file__).resolve().parent
AGENT_ROOT = HERE.parent
sys.path.insert(0, str(HERE))

from adapt_ku_types import (  # noqa: E402
    DEFAULT_SOURCE,
    SOURCE_DOMAIN_MARKERS,
    extract,
    sha256_of,
)

CONFIG = AGENT_ROOT / "config" / "ku-types.json"
UNITS = AGENT_ROOT / "04-knowledge" / "units"
REPORT = AGENT_ROOT / "reports" / "verification.json"


def compare(name: str, left, right, results: list) -> None:
    results.append({"check": name, "passed": left == right,
                    "left_count": len(left) if hasattr(left, "__len__") else None,
                    "right_count": len(right) if hasattr(right, "__len__") else None})


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    args = parser.parse_args()
    source_root = args.source.resolve()

    if not CONFIG.is_file():
        print("ERROR: run adapt_ku_types.py first")
        return 2

    config = json.loads(CONFIG.read_text(encoding="utf-8"))
    data = extract(source_root)
    results: list[dict] = []

    # 1. core factual agreement with the live source
    compare("unit type set", [u["type"] for u in config["unit_types"]],
            [u["type"] for u in data["unit_types"]], results)
    compare("directory map", config["directory_map"], data["dir_map"], results)
    compare("required fields", config["frontmatter"]["required"]["fields"], data["required"], results)
    compare("recommended fields", config["frontmatter"]["recommended"]["fields"], data["recommended"], results)
    compare("optional fields", config["frontmatter"]["optional_groups"]["fields"], data["optional_fields"], results)
    compare("type enum", config["frontmatter"]["enums"]["type"]["values"], data["enums"]["type"], results)
    compare("confidence enum", config["frontmatter"]["enums"]["confidence"]["values"],
            data["enums"]["confidence"], results)
    compare("consensus enum", config["frontmatter"]["enums"]["consensus"]["values"],
            data["enums"]["consensus"], results)
    compare("evidence_status enum", config["frontmatter"]["enums"]["evidence_status"]["values"],
            data["enums"]["evidence_status"], results)
    compare("verification_level enum", config["frontmatter"]["enums"]["verification_level"]["values"],
            data["enums"]["verification_level"], results)
    compare("structure dirs", config["boundaries"]["structure_nodes"]["values"], data["structure_dirs"], results)
    compare("deprecated dirs", config["boundaries"]["deprecated_directories"]["values"],
            data["deprecated_dirs"], results)
    compare("relation types", config["relations"]["controlled_vocabulary"], data["relations"]["types"], results)
    compare("legacy relation types", config["relations"]["legacy_generic_types"],
            data["relations"]["legacy_generic_types"], results)
    compare("inverse mappings", config["relations"]["inverse"], data["relations"]["inverse"], results)
    compare("role vocab", config["hierarchy"]["role_vocab"], data["role_vocab"], results)
    compare("state markers", config["state_honesty"]["uncertainty_markers"], data["state_markers"], results)
    compare("field-contract type fields", config["frontmatter"]["type_specific"]["field_contract"]["fields"],
            data["field_contract_fields"], results)
    compare("body-template type fields", config["frontmatter"]["type_specific"]["body_template"]["fields"],
            data["body_template_fields"], results)
    compare("taxonomy example fields", config["frontmatter"]["type_specific"]["taxonomy_examples"]["fields"],
            data["taxonomy_example_fields"], results)
    compare("content differences", config["frontmatter"]["type_specific"]["differences"],
            data["content_differences"], results)
    compare("inconsistency ids", [i["id"] for i in config["source_system_inconsistencies"]],
            [i["id"] for i in data["inconsistencies"]], results)
    compare("body first-section alternatives",
            config["body_template"]["first_section_alternatives"],
            data["body_first_alternatives"], results)
    results.append({"check": "body min section count matches source numbering",
                    "passed": config["body_template"]["minimum_section_count"]
                              == data["body_min_section_count"]})

    results.append({"check": "required fields match their document contract",
                    "passed": bool(config["frontmatter"]["required_matches_document"])
                              and data["required"] == data["doc_required"]})

    # 2. source tree untouched
    current_hashes = {p["path"]: sha256_of(source_root / p["path"]) for p in config["provenance"]}
    recorded = {p["path"]: p["sha256"] for p in config["provenance"]}
    results.append({"check": "source contracts unchanged (sha256)",
                    "passed": current_hashes == recorded,
                    "files": len(recorded)})

    # 3. no fake knowledge / no empty placeholders standing in for content
    md_instances = sorted(str(p.relative_to(UNITS)) for p in UNITS.rglob("*.md")) if UNITS.is_dir() else []
    results.append({"check": "zero Knowledge Unit instances", "passed": md_instances == [],
                    "found": md_instances})
    dirs = sorted(p.name for p in UNITS.iterdir() if p.is_dir()) if UNITS.is_dir() else []
    results.append({"check": "8 empty type directories exist", "passed": dirs == sorted(data["base_dirs"]),
                    "found": dirs,
                    "note": "each holds only .gitkeep"})
    keepers = [p for p in UNITS.rglob(".gitkeep")] if UNITS.is_dir() else []
    results.append({"check": "every type dir has only .gitkeep",
                    "passed": len(keepers) == 8 and all(len(list(k.parent.iterdir())) == 1 for k in keepers),
                    "gitkeep_count": len(keepers)})
    results.append({"check": "knowledge_unit_instances is empty",
                    "passed": config.get("knowledge_unit_instances") == []})

    # 4. no source-project domain value leaked into a *current* value
    current_keys = ["unit_types", "frontmatter", "boundaries", "hierarchy", "relations",
                    "state_honesty", "body_template"]
    current_view = json.dumps({k: config[k] for k in current_keys}, ensure_ascii=False)
    leaked = [m for m in SOURCE_DOMAIN_MARKERS if m in current_view]
    results.append({"check": "no source-domain value adopted as current value",
                    "passed": not leaked, "leaked": leaked})
    results.append({"check": "hierarchy current values marked pending_source",
                    "passed": config["hierarchy"]["current_values"] == "pending_source"})
    results.append({"check": "step-3 pending inputs recorded",
                    "passed": bool(config.get("pending_for_step_3"))})
    results.append({"check": "source leftovers recorded (not silently dropped)",
                    "passed": bool(config.get("source_project_leftovers_to_strip"))})
    results.append({"check": "source inconsistencies recorded (not smoothed over)",
                    "passed": len(config.get("source_system_inconsistencies", [])) >= 4})

    passed = sum(1 for r in results if r["passed"])
    failed = [r for r in results if not r["passed"]]
    report = {
        "checked_at_utc": datetime.now(timezone.utc).isoformat(),
        "source_root": str(source_root),
        "total": len(results),
        "passed": passed,
        "failed": len(failed),
        "overall": "PASS" if not failed else "FAIL",
        "checks": results,
    }
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print("== Step 1 verification ==")
    for r in results:
        print(("  PASS  " if r["passed"] else "  FAIL  ") + r["check"])
    print("-- " + str(passed) + "/" + str(len(results)) + " passed; overall "
          + report["overall"] + " --")
    print("report: " + str(REPORT))
    return 0 if not failed else 1


if __name__ == "__main__":
    raise SystemExit(main())
