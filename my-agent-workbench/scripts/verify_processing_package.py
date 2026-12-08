#!/usr/bin/env python3
"""Independent multi-chapter gate verification for my-agent compact-v4 packages.

Mirrors COPYS scripts/validate_processing_package.py gate shape, plus the
project's own hard constraints (no fabricated quotes / no adjudication /
no KU instances / source read-only / Step 1 authority untouched / frozen
packages not overwritten / cross-chapter layer is observation-only).
This module deliberately re-implements the checks instead of importing the
builder, so a bug in the builder cannot mask itself.
"""
from __future__ import annotations

import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PROFILES = ROOT / "config" / "package-profiles.json"
REPORT = ROOT / "reports" / "workflow-verification.json"

FINGERPRINT_MODE = "text_crlf_to_lf_v1"
LOGICAL_FILES = ("source-map.jsonl", "semantic-units.jsonl", "candidate-ledger.jsonl", "summary.md")
REQUIRED_FILES = (*LOGICAL_FILES, "manifest.json")
CANDIDATE_FIELDS = {
    "candidate_id", "origin_type", "origin_ref", "candidate_type", "payload",
    "evidence_refs", "state", "decision", "created_at", "updated_at",
}
DECISION_FIELDS = {"status", "reason", "decided_by", "decided_at"}
KNOWLEDGE_MATCH_STATUSES = {
    "novel", "existing_target", "potential_duplicate", "potential_conflict", "undetermined",
}
COVERAGE_FIELDS = (
    "source_blocks_total", "source_blocks_reviewed", "unread_blocks",
    "blocks_without_candidate_review", "scope_assets_total", "scope_assets_reviewed",
    "scope_lines_total", "scope_lines_reviewed",
)


def sha256_file(path: Path) -> str:
    return "sha256:" + hashlib.sha256(path.read_bytes().replace(b"\r\n", b"\n")).hexdigest()


def raw_sha256(path: Path) -> str:
    """Same byte-level hash as sha256sum, for frozen-package comparison."""
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_jsonl(path: Path) -> tuple[list[dict], list[str]]:
    records, issues = [], []
    with path.open("r", encoding="utf-8-sig") as fh:
        for n, line in enumerate(fh, start=1):
            if not line.strip():
                continue
            try:
                item = json.loads(line)
            except json.JSONDecodeError as exc:
                issues.append(f"{path.name}:{n}: invalid JSON: {exc.msg}")
                continue
            if not isinstance(item, dict):
                issues.append(f"{path.name}:{n}: record must be an object")
                continue
            records.append(item)
    return records, issues


def verify_one(doc_id: str, profile: dict, results: list[dict]) -> None:
    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append({"package": doc_id, "check": name, "pass": bool(ok), "detail": detail})

    src_rel = f"02-sources/{doc_id}/original.md"
    src_dir = ROOT / "02-sources" / doc_id
    pkg = ROOT / "03-processing" / doc_id

    # ---- required artifacts ----------------------------------------------
    missing = [n for n in REQUIRED_FILES if not (pkg / n).is_file()]
    check("compact-v4 五类工件齐全", not missing, f"missing={missing}" if missing else "5/5")
    if missing:
        return

    manifest = json.loads((pkg / "manifest.json").read_text(encoding="utf-8-sig"))
    registry = json.loads((src_dir / "source-registry.json").read_text(encoding="utf-8"))
    origin = Path(registry["source_origin"]["absolute_path"])
    expected_origin_sha = registry["fingerprint"]["raw_sha256"]
    src_path = ROOT / src_rel
    lines = src_path.read_bytes().replace(b"\r\n", b"\n").decode("utf-8").splitlines()
    total_lines = len(lines)

    # ---- fingerprint / scope ---------------------------------------------
    check("processing_profile == compact-v4", manifest.get("processing_profile") == "compact-v4")
    check("fingerprint_mode == text_crlf_to_lf_v1", manifest.get("fingerprint_mode") == FINGERPRINT_MODE)
    assets = manifest.get("source_assets") or []
    asset_ok = bool(assets) and all(
        isinstance(a, dict) and a.get("path") == src_rel and a.get("sha256") == sha256_file(src_path)
        for a in assets
    )
    check("source_assets 指纹与当前快照一致", asset_ok, sha256_file(src_path))

    payload = {
        "fingerprint_mode": FINGERPRINT_MODE,
        "source_assets": [
            {"path": str(a.get("path") or ""), "sha256": str(a.get("sha256") or "")}
            for a in sorted(assets, key=lambda i: str(i.get("path") or ""))
        ],
    }
    encoded = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
    expected_fp = "sha256:" + hashlib.sha256(encoded).hexdigest()
    check("input_fingerprint 可重算且一致", manifest.get("input_fingerprint") == expected_fp, expected_fp)
    scope = manifest.get("processing_scope") or {}
    check("processing_scope.mode == full_asset", scope.get("mode") == "full_asset")
    check("scope assets 均已被指纹登记",
          bool(scope.get("assets")) and all(a in {x.get("path") for x in assets} for a in scope["assets"]))
    check("effective 状态非 reopened_source_drift",
          asset_ok and manifest.get("input_fingerprint") == expected_fp)

    # ---- source-map -------------------------------------------------------
    blocks, sm_issues = read_jsonl(pkg / "source-map.jsonl")
    units, su_issues = read_jsonl(pkg / "semantic-units.jsonl")
    cands, cl_issues = read_jsonl(pkg / "candidate-ledger.jsonl")
    check("三个 JSONL 均可解析", not (sm_issues + su_issues + cl_issues),
          " | ".join(sm_issues + su_issues + cl_issues))

    block_ids = [str(b.get("block_id") or "") for b in blocks]
    check("block_id 非空且唯一", "" not in block_ids and len(set(block_ids)) == len(block_ids))
    su_ids = {str(u.get("semantic_unit_id") or "") for u in units}
    cand_ids_list = [str(c.get("candidate_id") or "") for c in cands]
    cand_ids = set(cand_ids_list)
    check("semantic_unit_id 非空", "" not in su_ids)
    check("candidate_id 非空且唯一", "" not in cand_ids and len(cand_ids_list) == len(cand_ids))

    spans: list[tuple[int, int]] = []
    span_ok, ref_ok, review_ok, status_ok = True, True, True, True
    for b in blocks:
        sf, s, e = b.get("source_file"), b.get("line_start"), b.get("line_end")
        if sf != src_rel or not (ROOT / str(sf or "")).is_file():
            span_ok = False
        if not (isinstance(s, int) and isinstance(e, int) and 1 <= s <= e <= total_lines):
            span_ok = False
        else:
            spans.append((s, e))
        if b.get("read_status") not in {"read", "merged", "excluded_with_reason"}:
            status_ok = False
        if b.get("read_status") == "excluded_with_reason" and not b.get("notes"):
            status_ok = False
        if not b.get("candidate_refs") and not b.get("no_candidate_reason"):
            review_ok = False
        if not set(b.get("semantic_unit_refs") or []).issubset(su_ids):
            ref_ok = False
        if not set(b.get("candidate_refs") or []).issubset(cand_ids):
            ref_ok = False
    check("source_file 真实存在且行跨度合法", span_ok)
    check("read_status 合法、排除有理由", status_ok)
    check("每个 block 有候选引用或 no_candidate_reason", review_ok)
    check("semantic/candidate 引用均可解析", ref_ok)

    merged: list[list[int]] = []
    for s, e in sorted(spans):
        if not merged or s > merged[-1][1] + 1:
            merged.append([s, e])
        else:
            merged[-1][1] = max(merged[-1][1], e)
    covered = sum(e - s + 1 for s, e in merged)
    gap_free = merged and merged[0][0] == 1 and merged[-1][1] == total_lines and len(merged) == 1
    check("source-map 逐行无缺口覆盖 100%", bool(gap_free) and covered == total_lines,
          f"covered={covered}/{total_lines}, runs={len(merged)}")

    # ---- candidate envelope ----------------------------------------------
    env_ok, match_ok, quote_ok, path_ok, no_adjudication = True, True, True, True, True
    for c in cands:
        if CANDIDATE_FIELDS - set(c):
            env_ok = False
        d = c.get("decision")
        if not isinstance(d, dict) or DECISION_FIELDS - set(d):
            env_ok = False
        p = c.get("payload") if isinstance(c.get("payload"), dict) else {}
        km = p.get("knowledge_match")
        if not isinstance(km, dict):
            match_ok = False
            continue
        if km.get("status") not in KNOWLEDGE_MATCH_STATUSES or not isinstance(km.get("target_refs"), list):
            match_ok = False
        if km.get("status") == "undetermined" and c.get("state") in {"approved", "applied", "no_delta"}:
            match_ok = False
        # no fabrication: quote must appear verbatim on its own line (independent re-check)
        q, ln = p.get("observed_quote"), p.get("source_line")
        if not (isinstance(ln, int) and 1 <= ln <= total_lines and isinstance(q, str) and q in lines[ln - 1]):
            quote_ok = False
        for ev in c.get("evidence_refs") or []:
            if not (ROOT / str(ev.get("source_file") or "")).is_file():
                path_ok = False
        # no adjudication at all in this package
        if not (km.get("status") == "undetermined" and c.get("state") == "candidate"
                and isinstance(d, dict) and d.get("status") == "pending"):
            no_adjudication = False
    check("candidate envelope 与 decision 字段完整", env_ok)
    check("knowledge_match 状态合法且 undetermined 未写回", match_ok)
    check("每条 observed_quote 逐字出现在其 source_line（零编造）", quote_ok)
    check("evidence_refs.source_file 均为真实路径（零伪路径）", path_ok)
    check("全包零裁决：全部 undetermined / candidate / pending", no_adjudication,
          f"{len(cands)} candidates")

    # ---- coverage / status / output hashes --------------------------------
    observed = {
        "source_blocks_total": len(blocks),
        "source_blocks_reviewed": sum(1 for b in blocks if b.get("read_status") in {"read", "merged", "excluded_with_reason"}),
        "unread_blocks": sum(1 for b in blocks if b.get("read_status") not in {"read", "merged", "excluded_with_reason"}),
        "blocks_without_candidate_review": sum(1 for b in blocks if not b.get("candidate_refs") and not b.get("no_candidate_reason")),
        "scope_assets_total": 1,
        "scope_assets_reviewed": 1 if gap_free and covered == total_lines else 0,
        "scope_lines_total": total_lines,
        "scope_lines_reviewed": covered,
    }
    cov = manifest.get("coverage") or {}
    check("coverage 八项与实测一致", all(cov.get(k) == v for k, v in observed.items()),
          json.dumps(observed, ensure_ascii=False))
    check("status 不为 completed（未冒充语义验收）", manifest.get("status") != "completed",
          f"status={manifest.get('status')}")
    check("semantic_acceptance 未伪造", not manifest.get("semantic_acceptance"))
    hashes = manifest.get("output_hashes") or {}
    check("四个逻辑工件 output_hashes 匹配",
          all(hashes.get(n) == sha256_file(pkg / n) for n in LOGICAL_FILES))

    # ---- project hard constraints (per package) ---------------------------
    check("02-sources 快照与 E 盘原件逐字节一致",
          origin.is_file() and hashlib.sha256(origin.read_bytes()).hexdigest() == expected_origin_sha
          and hashlib.sha256(src_path.read_bytes()).hexdigest() == expected_origin_sha)
    check("E 盘源原件哈希未变（全程只读）",
          origin.is_file() and hashlib.sha256(origin.read_bytes()).hexdigest() == expected_origin_sha)
    n_qf = len(registry.get("quality_findings", []))
    check(f"{n_qf} 项来源质检缺陷均已登记",
          n_qf > 0
          and [q["id"] for q in registry["quality_findings"]] == manifest.get("quality_finding_ids"))
    check("manifest 声明 0 applied / 0 KU 实例",
          manifest.get("counts", {}).get("applied") == 0
          and manifest.get("counts", {}).get("ku_instances") == 0)

    frozen = profile.get("frozen_package_hashes") or {}
    frozen_ok = bool(frozen) and all(
        (pkg / name).is_file() and raw_sha256(pkg / name) == h
        for name, h in frozen.items()
    )
    check("处理包逐文件哈希与冻结基线一致（未被覆盖）", frozen_ok,
          f"{len(frozen)} frozen files")


def main() -> int:
    results: list[dict] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append({"package": "global", "check": name, "pass": bool(ok), "detail": detail})

    profiles = json.loads(PROFILES.read_text(encoding="utf-8"))["profiles"]
    ids = [p["doc_id"] for p in profiles]
    by_id = {p["doc_id"]: p for p in profiles}

    # ---- chapter set consistency -----------------------------------------
    src_ids = sorted(p.name for p in (ROOT / "02-sources").iterdir() if p.is_dir())
    pkg_ids = sorted(p.name for p in (ROOT / "03-processing").iterdir() if p.is_dir())
    check("02-sources / 03-processing / profiles 三者章集合一致",
          set(src_ids) == set(pkg_ids) == set(ids),
          f"sources={len(src_ids)} packages={len(pkg_ids)} profiles={len(ids)}")

    for doc_id in ids:
        verify_one(doc_id, by_id[doc_id], results)

    # ---- global: no KU instances, Step 1 authority, cross-chapter layer ----
    md_instances = sorted((ROOT / "04-knowledge" / "units").glob("**/*.md"))
    check("知识元实例仍为 0（8 目录只有 .gitkeep）", not md_instances, f"{len(md_instances)} md")

    proc = subprocess.run(
        [sys.executable, "-X", "utf8", "-B", str(ROOT / "scripts" / "verify_ku_types.py")],
        cwd=str(ROOT), capture_output=True, text=True, encoding="utf-8",
    )
    check("Step 1 类型权威未被破坏（verify_ku_types.py 通过）", proc.returncode == 0,
          (proc.stdout or proc.stderr or "").strip().splitlines()[-1] if (proc.stdout or proc.stderr) else "")

    xc_path = ROOT / "reports" / "cross-chapter-observations.json"
    check("跨章观察报告存在", xc_path.is_file())
    if xc_path.is_file():
        xc = json.loads(xc_path.read_text(encoding="utf-8"))
        check("跨章观察覆盖全部已登记章节", set(xc.get("scope", [])) == set(ids))
        check("跨章观察全为 undetermined、零写回、零 relation",
              xc.get("knowledge_match") == "undetermined" and xc.get("no_writeback") is True
              and xc.get("relations_written") == 0 and xc.get("ku_instances_written") == 0
              and xc.get("claims_written") == 0 and xc.get("semantic_acceptance") is None)
        check("跨章观察明确标注非去重裁决且未改 8 类 KU 集合",
              xc.get("not_a_duplicate_decision") is True and xc.get("ku_types_changed") is False)
        check("原文显式跨章回指已登记且未裁决",
              xc.get("counts", {}).get("explicit_back_references", 0) >= 1
              and all(r.get("adjudication_status") == "undetermined"
                      for r in xc.get("explicit_back_references", [])))
        check("所有跨章线索均标注 not_a_duplicate_decision",
              all(x.get("not_a_duplicate_decision") is True
                  for key in ("verbatim_shared_quotes", "substring_overlaps", "agent_flagged_pairs")
                  for x in xc.get(key, [])))

    return finish(results, ids)


def finish(results: list[dict], ids: list[str]) -> int:
    passed = sum(1 for r in results if r["pass"])
    per_pkg = {}
    for key in [*ids, "global"]:
        subset = [r for r in results if r["package"] == key]
        per_pkg[key] = {"total": len(subset), "passed": sum(1 for r in subset if r["pass"])}
    payload = {
        "packages": ids,
        "checks_total": len(results),
        "checks_passed": passed,
        "all_pass": passed == len(results),
        "per_package": per_pkg,
        "results": results,
    }
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for r in results:
        print(("PASS " if r["pass"] else "FAIL ") + f"[{r['package']}] " + r["check"] +
              (("  <- " + r["detail"]) if r["detail"] and not r["pass"] else ""))
    print(f"\n{passed}/{len(results)} PASS" + ("  -> ALL PASS" if payload["all_pass"] else "  -> NOT ALL PASS"))
    for key, v in per_pkg.items():
        print(f"  {key}: {v['passed']}/{v['total']}")
    print(f"report: {REPORT.as_posix()}")
    return 0 if payload["all_pass"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
