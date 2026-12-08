#!/usr/bin/env python3
"""Build COPYS-aligned compact-v4 processing packages for all registered sources.

Design boundary (mirrors ingest v4.3 / distillation-system-contract v2.1):
  * Script owns: block spans, hashes, coverage counts, envelope structure, output hashes.
  * Agent owns: semantic reading, observed mentions, semantic-unit compression notes,
    and every chapter-specific gate / unresolved wording (config/package-profiles.json).
  * Script NEVER claims to replace semantic reading, NEVER adjudicates type / name /
    translation / duplicate / conflict, and NEVER writes back any KU.
  * It only writes under 03-processing/<doc-id>/. 02-sources/ is append-only and
    config/ku-types.json (Step 1 authority) is never touched.

Multi-chapter rule: one <doc-id> = one package. Adding a chapter means appending a
profile + a 02-sources/<doc-id>/ trio; existing packages must stay byte-identical
(their hashes are frozen in config/package-profiles.json and checked by the verifier).
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PROFILES = ROOT / "config" / "package-profiles.json"

FINGERPRINT_MODE = "text_crlf_to_lf_v1"
PROCESSING_PROFILE = "compact-v4"
PROCESSING_SCOPE_MODE = "full_asset"
LOGICAL_FILES = ("source-map.jsonl", "semantic-units.jsonl", "candidate-ledger.jsonl", "summary.md")

SPECIAL_KINDS = {"heading", "image", "caption", "rights"}


def sha256_file(path: Path) -> str:
    """COPYS canonical fingerprint: normalize CRLF->LF only, keep all other bytes."""
    data = path.read_bytes().replace(b"\r\n", b"\n")
    return "sha256:" + hashlib.sha256(data).hexdigest()


def aggregate_input_fingerprint(source_assets: list[dict]) -> str:
    payload = {
        "fingerprint_mode": FINGERPRINT_MODE,
        "source_assets": [
            {"path": str(a.get("path") or ""), "sha256": str(a.get("sha256") or "")}
            for a in sorted(source_assets, key=lambda item: str(item.get("path") or ""))
        ],
    }
    encoded = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return "sha256:" + hashlib.sha256(encoded).hexdigest()


def classify(line: str, caption_re: re.Pattern) -> str:
    if not line.strip():
        return "blank"
    if line.startswith("## "):
        return "heading"
    if line.startswith("![image]"):
        return "image"
    if caption_re.match(line):
        return "caption"
    if line.startswith("版权信息"):
        return "rights"
    return "body"


def build_segments(lines: list[str], caption_re: re.Pattern) -> list[tuple[int, int, str]]:
    """Contiguous, non-overlapping, gap-free spans covering lines 1..len(lines)."""
    specials = [i for i, line in enumerate(lines, start=1) if classify(line, caption_re) in SPECIAL_KINDS]
    segments: list[tuple[int, int, str]] = []
    pos = 1
    total = len(lines)
    for boundary in specials:
        if pos <= boundary - 1:
            segments.append((pos, boundary - 1, "body"))
        segments.append((boundary, boundary, classify(lines[boundary - 1], caption_re)))
        pos = boundary + 1
    if pos <= total:
        segments.append((pos, total, "body"))
    # hard assertion: full coverage
    cursor = 1
    for start, end, _ in segments:
        assert start == cursor, f"span gap before {start}"
        assert end >= start
        cursor = end + 1
    assert cursor == total + 1, f"coverage ends at {cursor - 1}, expected {total}"
    return segments


def block_notes(kind: str, start: int, end: int, lines: list[str], profile: dict) -> str:
    if kind == "image":
        return f"外链图片标记行（cdn-mineru.openxlab.org.cn），图片本体未离线核验；{profile['image_qf_id']}"
    if kind == "rights":
        return f"版权/署名行，非知识陈述；{profile['rights_qf_id']}"
    if kind == "caption":
        return "图注行；与正文的关联由 semantic unit 的 body_caption_link 显式登记"
    if kind == "heading":
        return "小节标题行；带「·」前缀或同级并列，按原文行如实登记，不重排"
    if kind == "body":
        body = "".join(lines[start - 1:end]).strip()
        if not body:
            return "空行/版式留白，无文本知识候选"
        return "论述性正文；候选召回以 agent-reading-notes.json 为准，非穷尽"
    return "未分类行"


def no_candidate_reason(kind: str, start: int, end: int, lines: list[str]) -> str:
    if kind == "image":
        return "外链图片标记行，本体未核验，不产生文本知识候选"
    if kind == "rights":
        return "版权署名行，不是知识陈述"
    if kind == "heading":
        return "小节标题本身不是知识元候选"
    if kind == "caption":
        return "图注中的具名提及已由对应 mention 登记在本块或其他块；图注整体不另立候选"
    body = "".join(lines[start - 1:end]).strip()
    if not body:
        return "空行/版式留白，无知识候选"
    return "本次观察清单未登记该段的具名提及；候选召回非穷尽，待后续语义阅读补充"


def build_one(profile: dict) -> dict:
    doc_id = profile["doc_id"]
    run_at = profile["run_at"]
    caption_re = re.compile(profile["caption_regex"])
    src_rel = f"02-sources/{doc_id}/original.md"
    src_dir = ROOT / "02-sources" / doc_id
    pkg_dir = ROOT / "03-processing" / doc_id
    registry_path = src_dir / "source-registry.json"
    notes_path = src_dir / "agent-reading-notes.json"

    # ---- read-only inputs -------------------------------------------------
    src_path = ROOT / src_rel
    assert src_path.is_file(), f"missing source snapshot: {src_path}"
    raw = src_path.read_bytes()
    lines = raw.replace(b"\r\n", b"\n").decode("utf-8").splitlines()
    total_lines = len(lines)

    registry = json.loads(registry_path.read_text(encoding="utf-8"))
    notes = json.loads(notes_path.read_text(encoding="utf-8"))
    assert registry["doc_id"] == doc_id and notes["doc_id"] == doc_id, "doc_id mismatch in source layer"
    mentions = notes["mentions"]
    units = notes["semantic_units"]

    # ---- FAIL-CLOSED: every observed quote must exist verbatim on its line ----
    errors: list[str] = []
    seen_ids: set[str] = set()
    for m in mentions:
        mid = m["mid"]
        if mid in seen_ids:
            errors.append(f"{mid}: duplicate mid")
        seen_ids.add(mid)
        ln = m["line"]
        quote = m["quote"]
        if not isinstance(ln, int) or ln < 1 or ln > total_lines:
            errors.append(f"{mid}: line {ln} out of range 1..{total_lines}")
            continue
        if quote not in lines[ln - 1]:
            errors.append(f"{mid}: quote {quote!r} NOT found verbatim on line {ln}: {lines[ln - 1][:80]!r}")
    seen_su: set[str] = set()
    for u in units:
        sid = u["sid"]
        if sid in seen_su:
            errors.append(f"{sid}: duplicate sid")
        seen_su.add(sid)
        if not (1 <= u["line_start"] <= u["line_end"] <= total_lines):
            errors.append(f"{sid}: invalid line span {u['line_start']}..{u['line_end']}")
    if errors:
        print(f"FAIL-CLOSED [{doc_id}]: observation notes do not match the source verbatim.", file=sys.stderr)
        for e in errors:
            print("  - " + e, file=sys.stderr)
        print("No processing package was written for this doc.", file=sys.stderr)
        raise SystemExit(2)

    # ---- source blocks ----------------------------------------------------
    segments = build_segments(lines, caption_re)
    blocks: list[dict] = []
    line_to_block: dict[int, str] = {}
    for idx, (start, end, kind) in enumerate(segments, start=1):
        bid = f"B{idx:03d}"
        for ln in range(start, end + 1):
            line_to_block[ln] = bid
        blocks.append({
            "block_id": bid,
            "source_file": src_rel,
            "line_start": start,
            "line_end": end,
            "block_kind": kind,
            "read_status": "read",
            "notes": block_notes(kind, start, end, lines, profile),
            "semantic_unit_refs": [],
            "candidate_refs": [],
            "no_candidate_reason": None,
        })
    assert len(line_to_block) == total_lines

    # ---- candidate ledger -------------------------------------------------
    candidate_by_line: dict[int, list[str]] = {}
    candidates: list[dict] = []
    for m in mentions:
        cid = f"C-{m['mid']}"
        candidates.append({
            "candidate_id": cid,
            "origin_type": "source",
            "origin_ref": f"{src_rel}#L{m['line']}",
            "candidate_type": "unit",
            "target_ref": None,
            "payload": {
                "observed_quote": m["quote"],
                "source_line": m["line"],
                "mention_kind": m["mention_kind"],
                "knowledge_match": {
                    "status": "undetermined",
                    "target_refs": [],
                    "screening_note": (
                        "my-agent 现有 KU/claim/relation 索引为空；名称、翻译、类型、合并、"
                        "重复与矛盾语义由 Agent 裁决，本轮未裁决。undetermined 不得写回。"
                    ),
                },
                "not_a_type_decision": True,
                "not_a_fact_verification": True,
                "not_a_ku_instance": True,
            },
            "evidence_refs": [{
                "doc_id": doc_id,
                "source_file": src_rel,
                "line_start": m["line"],
                "line_end": m["line"],
                "source_file_status": "precise_line_in_snapshot",
            }],
            "state": "candidate",
            "decision": {"status": "pending", "reason": None, "decided_by": None, "decided_at": None},
            "created_at": run_at,
            "updated_at": run_at,
        })
        candidate_by_line.setdefault(m["line"], []).append(cid)

    # ---- semantic units ---------------------------------------------------
    semantic_records: list[dict] = []
    for u in units:
        refs = sorted({line_to_block[ln] for ln in range(u["line_start"], u["line_end"] + 1)})
        semantic_records.append({
            "semantic_unit_id": u["sid"],
            "source_block_refs": refs,
            "line_start": u["line_start"],
            "line_end": u["line_end"],
            "relation_kind": u["relation_kind"],
            "compression_note": u["compression_note"],
            "loss_note": u["loss_note"],
            "uncertainty": u["uncertainty"],
            "acceptance": u["acceptance"],
            "adjudication_note": "Agent 语义阅读初稿；semantic_acceptance 尚未产生，不得视为已验收",
        })
    su_ids = {s["semantic_unit_id"] for s in semantic_records}

    # ---- backfill block refs ---------------------------------------------
    for b in blocks:
        lo, hi = b["line_start"], b["line_end"]
        b["candidate_refs"] = sorted({
            cid for ln in range(lo, hi + 1) for cid in candidate_by_line.get(ln, [])
        })
        b["semantic_unit_refs"] = sorted({
            u["sid"] for u in units
            if u["line_start"] <= hi and u["line_end"] >= lo
        })
        if not b["candidate_refs"]:
            b["no_candidate_reason"] = no_candidate_reason(b["block_kind"], lo, hi, lines)

    candidate_ids = [c["candidate_id"] for c in candidates]
    assert len(candidate_ids) == len(set(candidate_ids))
    for b in blocks:
        assert set(b["semantic_unit_refs"]).issubset(su_ids)
        assert set(b["candidate_refs"]).issubset(set(candidate_ids))

    # ---- coverage ---------------------------------------------------------
    reviewed = sum(1 for b in blocks if b["read_status"] in {"read", "merged", "excluded_with_reason"})
    without_review = sum(1 for b in blocks if not b["candidate_refs"] and not b["no_candidate_reason"])
    coverage = {
        "source_blocks_total": len(blocks),
        "source_blocks_reviewed": reviewed,
        "unread_blocks": len(blocks) - reviewed,
        "blocks_without_candidate_review": without_review,
        "scope_assets_total": 1,
        "scope_assets_reviewed": 1,
        "scope_lines_total": total_lines,
        "scope_lines_reviewed": total_lines,
    }
    assert reviewed == len(blocks) and without_review == 0

    # ---- write logical artifacts -----------------------------------------
    pkg_dir.mkdir(parents=True, exist_ok=True)
    source_asset_sha = sha256_file(src_path)
    source_assets = [{"path": src_rel, "sha256": source_asset_sha}]
    assert source_asset_sha == "sha256:" + registry["fingerprint"]["canonical_sha256"], \
        "snapshot hash drifted from source-registry.json"

    def write_jsonl(name: str, records: list[dict]) -> None:
        with (pkg_dir / name).open("w", encoding="utf-8", newline="\n") as fh:
            for rec in records:
                fh.write(json.dumps(rec, ensure_ascii=False, separators=(",", ":")) + "\n")

    write_jsonl("source-map.jsonl", blocks)
    write_jsonl("semantic-units.jsonl", semantic_records)
    write_jsonl("candidate-ledger.jsonl", candidates)

    gate_reasons = list(profile["gate_reasons"])
    closed_gate_items = list(profile.get("closed_gate_items") or [])
    unresolved_items = list(profile["unresolved_items"])
    summary_lines = [
        f"# {doc_id} · compact-v4 处理包摘要",
        "",
        f"- 生成时间：{run_at}",
        f"- 生成脚本：`scripts/build_processing_package.py`（可复跑，输出确定性）",
        f"- 契约依据：`ingest SKILL.md` v4.3、`distillation-system-contract.md` v2.1、"
        f"`work-package-contract.md` v1.0、`state-honesty.md` v1.1、`knowledge-unit-field-contract.md` v2.0",
        f"- 来源：`{src_rel}`（只读快照，与 E 盘原件逐字节一致）",
        "",
        "## 一、覆盖（机械）",
        "",
        "| 项目 | 值 |",
        "|---|---|",
        f"| source blocks | {coverage['source_blocks_total']} |",
        f"| 已读 blocks | {coverage['source_blocks_reviewed']} |",
        f"| unread blocks | {coverage['unread_blocks']} |",
        f"| 无候选复核的 blocks | {coverage['blocks_without_candidate_review']} |",
        f"| 行覆盖 | {coverage['scope_lines_reviewed']}/{coverage['scope_lines_total']}（100%，逐行无缺口） |",
        f"| semantic units（初稿） | {len(semantic_records)} |",
        f"| candidates（观察到的提及） | {len(candidates)} |",
        "",
        "**机械覆盖闭合 ≠ 语义验收**。本包 `status` 为 `blocked`，不含 `semantic_acceptance`。",
        "",
        "## 二、门禁：未闭合，工作流在此如实停下",
        "",
    ]
    summary_lines += [f"- {r}" for r in gate_reasons]
    if closed_gate_items:
        summary_lines += [
            "",
            "### 已闭合门禁项（不计入阻断）",
            "",
        ]
        summary_lines += [f"- {c}" for c in closed_gate_items]
    summary_lines += [
        "",
        "## 三、本包决策",
        "",
        f"- apply：0（没有任何 `approved` 候选，没有任何写回）",
        f"- no_delta：0",
        f"- deferred / blocked：{len(candidates)} 个候选全部保持 `candidate/pending`",
        f"- 新增/合并 KU 类型：0（8 类集合未变；`config/ku-types.json` 未被本脚本改动）",
        f"- 知识元实例产出：0（`04-knowledge/units/**` 仍只有 `.gitkeep`）",
        "",
        "## 四、未解决项",
        "",
    ]
    summary_lines += unresolved_items
    summary_lines += [
        "",
        "## 五、边界声明",
        "",
        "本包是**运行状态工件，不是知识裁决**（`state-honesty.md` §四）。`candidate-ledger.jsonl` "
        "记录的是原文提及的召回，不是知识元、不是事实核验结果；`semantic-units.jsonl` 是 Agent "
        "语义阅读初稿，不代表已通过 `semantic_acceptance`。脚本未替代语义阅读，也未为满足文件清单制造空工件。",
        "",
        "`02-sources/` 只追加、未改写；E 盘知识库全程只读。",
        "",
    ]
    (pkg_dir / "summary.md").write_text("\n".join(summary_lines), encoding="utf-8", newline="\n")

    output_hashes = {name: sha256_file(pkg_dir / name) for name in LOGICAL_FILES}
    manifest = {
        "doc_id": doc_id,
        "processing_profile": PROCESSING_PROFILE,
        "fingerprint_mode": FINGERPRINT_MODE,
        "source_assets": source_assets,
        "processing_scope": {"mode": PROCESSING_SCOPE_MODE, "assets": [src_rel]},
        "input_fingerprint": aggregate_input_fingerprint(source_assets),
        "coverage": coverage,
        "status": "blocked",
        "block_reason": gate_reasons,
        "closed_gate_items": closed_gate_items,
        "semantic_acceptance": None,
        "output_hashes": output_hashes,
        "counts": {
            "source_blocks": len(blocks),
            "semantic_units_draft": len(semantic_records),
            "candidates": len(candidates),
            "applied": 0,
            "ku_instances": 0,
        },
        "quality_finding_ids": [q["id"] for q in registry["quality_findings"]],
        "contract_refs": [
            ".agents/skills/01-intake/ingest/SKILL.md (v4.3)",
            ".agents/skills/01-intake/ingest/references/distillation-system-contract.md (v2.1)",
            ".agents/skills/00-coordination/system-upgrade/references/work-package-contract.md (v1.0)",
            ".agents/guards/state-honesty.md (v1.1)",
            ".agents/skills/01-intake/ingest/references/knowledge-unit-field-contract.md (v2.0)",
            "scripts/validate_processing_package.py (gate shape)",
            "scripts/_source_fingerprint.py (fingerprint shape)",
        ],
        "generated_by": "scripts/build_processing_package.py",
        "generated_at": run_at,
        "boundary_note": "status=blocked 是本工作流的诚实状态，不是失败；不得据此推断知识已成立。",
    }
    (pkg_dir / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n"
    )

    return {
        "doc_id": doc_id,
        "source_lines": total_lines,
        "blocks": len(blocks),
        "coverage": coverage,
        "semantic_units_draft": len(semantic_records),
        "candidates": len(candidates),
        "status": "blocked",
        "input_fingerprint": manifest["input_fingerprint"],
        "ku_instances": 0,
        "source_dir_written": False,
    }


def main() -> int:
    profiles = json.loads(PROFILES.read_text(encoding="utf-8"))["profiles"]
    ids = [p["doc_id"] for p in profiles]
    assert len(ids) == len(set(ids)), "duplicate doc_id in package-profiles.json"

    args = sys.argv[1:]
    selected = ids
    if args and args[0] == "--doc-id":
        if len(args) < 2:
            print("usage: build_processing_package.py [--doc-id <doc-id>|--all]", file=sys.stderr)
            return 2
        selected = [args[1]]
        if selected[0] not in ids:
            print(f"unknown doc_id: {selected[0]}", file=sys.stderr)
            return 2
    elif args and args[0] not in ("--all",):
        print("usage: build_processing_package.py [--doc-id <doc-id>|--all]", file=sys.stderr)
        return 2

    by_id = {p["doc_id"]: p for p in profiles}
    results = [build_one(by_id[d]) for d in selected]
    print(json.dumps({"packages": results, "all_blocked": all(r["status"] == "blocked" for r in results)},
                     ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
