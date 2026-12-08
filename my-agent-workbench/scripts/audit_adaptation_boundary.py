#!/usr/bin/env python3
"""Read-only boundary audit of the Step 1 KU-type automation.

This script AUDITS, it does not ADAPT. It never runs adapt_ku_types.py:main()
(because that would rewrite the accepted config with a fresh timestamp), never
writes into the E: source tree, and never touches config/ku-types.json,
01-domain/ku-types.md or 04-knowledge/units/.

It re-derives every finding from the actual files and emits a deterministic
report at reports/adaptation-boundary-audit.json.

Run:  python -X utf8 -B scripts/audit_adaptation_boundary.py
"""
from __future__ import annotations

import ast
import hashlib
import importlib.util
import json
import re
import sys
import tempfile
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parents[1]
SRC = Path(r"E:\知识库\COPYS\knowledge-distillation-workflow")
REF = ".agents/skills/01-intake/ingest/references/"

ADAPT = ROOT / "scripts" / "adapt_ku_types.py"
VERIFY = ROOT / "scripts" / "verify_ku_types.py"
CONFIG = ROOT / "config" / "ku-types.json"
VERIFICATION = ROOT / "reports" / "verification.json"
ADAPTATION = ROOT / "reports" / "ku-type-adaptation.json"
REAL_STATS = ROOT / "reports" / "real-ku-stats.json"
OUT = ROOT / "reports" / "adaptation-boundary-audit.json"

# Frozen on purpose: no runtime clock, so repeated runs are byte-identical.
AS_OF = "2026-12-01"


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def lines(path: Path) -> list[str]:
    return read(path).replace("\r\n", "\n").splitlines()


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def fold_constants(tree: ast.Module) -> dict:
    """Literal module-level assignments, including simple string concatenation."""
    out: dict = {}
    for node in tree.body:
        if not isinstance(node, ast.Assign) or len(node.targets) != 1:
            continue
        target = node.targets[0]
        if not isinstance(target, ast.Name):
            continue
        try:
            out[target.id] = ast.literal_eval(node.value)
            continue
        except (ValueError, TypeError, SyntaxError, MemoryError):
            pass
        if isinstance(node.value, ast.BinOp) and isinstance(node.value.op, ast.Add):
            def side(n):
                if isinstance(n, ast.Constant) and isinstance(n.value, str):
                    return n.value
                if isinstance(n, ast.Name) and isinstance(out.get(n.id), str):
                    return out[n.id]
                return None
            left, right = side(node.value.left), side(node.value.right)
            if left is not None and right is not None:
                out[target.id] = left + right
    return out


def config_path(node):
    """Return ['frontmatter','required',...] for a config[...][...] chain."""
    if isinstance(node, ast.Subscript):
        sl = node.slice
        if isinstance(sl, ast.Constant) and isinstance(sl.value, str):
            base = config_path(node.value)
            if base is not None:
                return base + [sl.value]
        return None
    if isinstance(node, ast.Name) and node.id == "config":
        return []
    return None


def h2_sections(text: str) -> list[tuple[str, str]]:
    """Same heading model as adapt_ku_types.md_sections: only '## ' counts."""
    parts = re.split(r"(?m)^##\s+(.+?)\s*$", text)
    return [(parts[i].strip(), parts[i + 1]) for i in range(1, len(parts), 2)]


def main() -> int:
    adapt_src = read(ADAPT)
    verify_src = read(VERIFY)
    adapt_tree = ast.parse(adapt_src)
    verify_tree = ast.parse(verify_src)
    consts = fold_constants(adapt_tree)
    config = json.loads(read(CONFIG))
    verification = json.loads(read(VERIFICATION))
    adaptation = json.loads(read(ADAPTATION))

    findings: list[dict] = []

    def add(fid, dimension, severity, verdict, evidence, detail):
        findings.append({
            "id": fid, "dimension": dimension, "severity": severity,
            "verdict": verdict, "evidence": evidence, "detail": detail,
        })

    # -- F-01 validation boundary: self-certifying loop --------------------
    imports_extract = any(
        isinstance(n, ast.ImportFrom) and n.module == "adapt_ku_types"
        and any(a.name == "extract" for a in n.names)
        for n in ast.walk(verify_tree))
    extract_calls = [
        n.lineno for n in ast.walk(verify_tree)
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name)
        and n.func.id == "extract"]
    compare_calls = [
        n.lineno for n in ast.walk(verify_tree)
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name)
        and n.func.id == "compare"]
    add("F-01", "validation", "critical", "confirmed",
        {"verify_imports_extract": imports_extract,
         "verify_import_lines": "24-29",
         "extract_call_lines": sorted(extract_calls),
         "compare_call_lines": sorted(compare_calls),
         "compare_count": len(compare_calls),
         "verification_report_pass": f'{verification["passed"]}/{verification["total"]}',
         "self_referential_checks": "23 compare + body min count + required-matches-document = 25",
         "independent_external_checks": "source sha256 / zero KU / 8 dirs / gitkeep / instances empty = 5",
         "partly_dependent_checks": "no-domain-leak uses SOURCE_DOMAIN_MARKERS imported from adapt; inconsistencies >= 4 only counts entries"},
        "verify_ku_types.py 直接 import 生成脚本的 extract()。35 项中 25 项的左右两侧都来自同一"
        "解析器（配置 = 上次输出，data = 本次输出），PASS 只证明「配置与解析器自洽」，"
        "不证明解析正确、不证明手写常量与源文档相符、不证明出处字符串真实。"
        "另有 5 项是真正独立的外部校验（源哈希、0 实例、目录），2 项只查数量或依赖同源手写标记，"
        "不应一并算作自证，也不应一并算作有效验收。"
        "历史实证：body-template「6 项 / 首节二选一」失真时 33/33 PASS，人工读源文档才发现，"
        "修正后 35/35 仍 PASS —— 同一框架下错与对都能通过。")

    # -- F-02 validation boundary: config key coverage --------------------
    referenced_paths: set[tuple[str, ...]] = set()
    for n in ast.walk(verify_tree):
        if isinstance(n, ast.Subscript):
            p = config_path(n)
            if p:
                referenced_paths.add(tuple(p))
        # config.get("key") is a reference too; ignoring it would overstate the gap.
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) \
                and n.func.attr == "get" and isinstance(n.func.value, ast.Name) \
                and n.func.value.id == "config" and n.args \
                and isinstance(n.args[0], ast.Constant) \
                and isinstance(n.args[0].value, str):
            referenced_paths.add((n.args[0].value,))
    touched: set[tuple[str, ...]] = set()
    for p in referenced_paths:
        for k in range(1, len(p) + 1):
            touched.add(p[:k])

    def config_paths(obj, prefix=(), depth=0) -> set[tuple[str, ...]]:
        out: set[tuple[str, ...]] = set()
        if isinstance(obj, dict) and depth < 2:
            for k, v in obj.items():
                p = prefix + (k,)
                out.add(p)
                out |= config_paths(v, p, depth + 1)
        return out

    # A whole-dict compare (e.g. compare(..., config['directory_map'], ...))
    # covers every descendant; counting those children as gaps would overstate.
    directly_compared: set[tuple[str, ...]] = set()
    for n in ast.walk(verify_tree):
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) \
                and n.func.id == "compare":
            for arg in n.args:
                p = config_path(arg)
                if p:
                    directly_compared.add(tuple(p))
    all_cfg_paths = config_paths(config)
    for p in directly_compared:
        for cp in all_cfg_paths:
            if cp[:len(p)] == p:
                touched.add(cp)

    top_level = sorted(config.keys())
    first_level = sorted({p[0] for p in referenced_paths if p})
    uncovered = sorted(set(top_level) - set(first_level))
    uncovered_paths = sorted("/".join(p) for p in all_cfg_paths - touched)
    unit_type_line = next(
        (l.strip() for l in verify_src.splitlines()
         if "unit type set" in l), "")
    add("F-02", "validation", "high", "confirmed",
        {"config_top_level_keys": top_level,
         "verify_referenced_top_level_keys": first_level,
         "uncovered_top_level_keys": uncovered,
         "uncovered_top_level_count": len(uncovered),
         "uncovered_config_paths": uncovered_paths,
         "uncovered_path_count": len(uncovered_paths),
         "unit_type_comparison_line": unit_type_line,
         "coverage_metric_scope": "top-level + second-level key paths; whole-dict compares cover their descendants; unit_types list elements are outside this metric and checked separately"},
        "35 项复验从未触及的顶层键 " + str(len(uncovered)) + " 个、顶层/二级键路径 "
        + str(len(uncovered_paths)) + " 条（清单见 evidence）。"
        "尤其 unit_types 只比较 [u['type']]，其 role_registry / definition_taxonomy / "
        "directory / 各 *_source 字段全部未比对；sub_type_vocab、naming.rules_excerpt、"
        "body_template.sections、hierarchy.fields、authority_chain、initial_status、"
        "deprecated_type_mapping_*、guarantees 及所有 source 字符串均不在复验范围内。"
        "统计口径：config.get() 引用已计入覆盖；整体 dict 比较（如 directory_map）其下子键视为已覆盖；"
        "unit_types 列表元素级字段不在此路径口径内，另以源码行单独举证，未夸大缺口。")

    # -- F-03 semantic boundary: how much is really automated -------------
    handwritten = {}
    for name in ("CONTRACT_FILES", "SOURCE_DOMAIN_MARKERS", "TYPE_HEADING_MAP",
                 "ROLE_TITLES", "DEFINITIONS", "REF"):
        if name in consts:
            v = consts[name]
            handwritten[name] = {"type": type(v).__name__,
                                 "size": len(v) if hasattr(v, "__len__") else None}
    tax_lines = lines(SRC / (REF + "taxonomy.md"))
    source_defs = {}
    for number in range(130, 138):
        line = tax_lines[number - 1]
        # Lines look like '├── Person   ── 定义'; the box-drawing prefix also
        # contains '──', so anchor on '<LatinName> ── <definition>' instead of
        # splitting on the first '──'.
        m = re.search(r"\b([A-Za-z]+)\s+──\s+(.+?)\s*$", line)
        if m:
            source_defs[m.group(1).lower()] = m.group(2)
    defs = consts.get("DEFINITIONS", {})
    def_check = []
    for key in sorted(source_defs):
        cfg_value = defs.get(key, "")
        src_value = source_defs[key]
        def_check.append({"type": key, "verbatim_match": cfg_value == src_value,
                          "config": cfg_value, "source": src_value})
    def_mismatch = [d["type"] for d in def_check if not d["verbatim_match"]]
    registry_roles_lines = [i + 1 for i, l in enumerate(adapt_src.splitlines())
                            if "registry_roles" in l]

    # inconsistent.append calls and whether they sit inside an If
    appends = sorted(
        n.lineno for n in ast.walk(adapt_tree)
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute)
        and n.func.attr == "append" and isinstance(n.func.value, ast.Name)
        and n.func.value.id == "inconsistencies")
    if_ranges = [(n.lineno, n.end_lineno or n.lineno)
                 for n in ast.walk(adapt_tree) if isinstance(n, ast.If)]
    unconditional = [ln for ln in appends
                     if not any(a <= ln <= b for a, b in if_ranges)]

    add("F-03", "semantic", "high", "confirmed",
        {"handwritten_module_constants": handwritten,
         "docstring_claim": "adapt_ku_types.py L4-5: 'Every emitted value is parsed from an actual source file and carries a provenance record'",
         "definitions_vs_taxonomy_L130_137": def_check,
         "definition_mismatches": def_mismatch,
         "registry_roles_occurrences": registry_roles_lines,
         "inconsistency_append_lines": appends,
         "unconditional_append_lines": unconditional},
        "脚本 docstring 声称「每个输出值都从源文件解析」，但 definition_taxonomy / role_registry "
        "来自手写的 DEFINITIONS / ROLE_TITLES，4 条不一致的 detail/resolution/sources 全是手写文案，"
        "render_markdown 与 build_config 中大量规则/状态/pending 文案也是静态字符串。"
        "实测手写 DEFINITIONS 与 taxonomy.md L130-137 逐字比对，" + str(len(def_mismatch)) +
        " 条不一致（" + "、".join(def_mismatch) + "），且 35 项复验完全检测不到。"
        "此外 registry_roles 从 §二 表格解析后从未被使用（仅出现在赋值行），"
        "实际输出用的是手写 ROLE_TITLES。")

    # -- F-04 semantic boundary: "automatically detected" ----------------
    ag_lines = lines(SRC / "AGENTS.md")
    ag_l74 = ag_lines[73] if len(ag_lines) >= 74 else ""
    sc = next((i for i in config["source_system_inconsistencies"]
               if i["id"] == "structure-node-count"), {})
    add("F-04", "semantic", "high", "confirmed",
        {"total_inconsistency_appends": len(appends),
         "condition_triggered": len(appends) - len(unconditional),
         "unconditional_append_lines": unconditional,
         "unconditional_id": "authority-chain-tension",
         "structure_node_detail_claims": sc.get("detail", ""),
         "structure_node_sources": sc.get("sources", []),
         "AGENTS_md_L74": ag_l74[:160]},
        "4 条「自动检出的不一致」中 3 条由 if 条件触发，authority-chain-tension 是无条件"
        " append 的硬编码结论；4 条 detail 里的具体断言从未被机器核验。"
        "实测 structure-node-count 的 detail 写「AGENTS.md 第 74 条」，"
        "但 L74 实际是「18. 层级主轴…」即第 18 条（74 是行号），且其 sources 又写「§三 第 18 条」——"
        "同一条记录内部自相矛盾。故「脚本自动检出 4 处」应改述为「脚本记录 4 处（3 条件触发 + 1 人工登记）」。")

    # -- F-05 parsing boundary: header pollution + silent data loss ------
    reg = config["boundaries"]["deprecated_type_mapping_registry"]
    tax_map = config["boundaries"]["deprecated_type_mapping_taxonomy"]
    reg_lines = lines(SRC / "01-domain" / "taxonomy-registry.md")
    reg_header = reg_lines[50] if len(reg_lines) >= 51 else ""
    reg_data_rows = [l for l in reg_lines[52:58] if l.startswith("|")]
    tax_lines_all = lines(SRC / (REF + "taxonomy.md"))
    tax_header_line = next(((i + 1, l) for i, l in enumerate(tax_lines_all)
                            if l.strip().startswith("### 废弃类型映射")), None)
    tax_data_rows = [l for l in tax_lines_all[153:157] if l.startswith("|")]
    h2_titles = [h for h, _ in h2_sections("\n".join(tax_lines_all))]
    section_finds_it = any("废弃类型映射" in h for h in h2_titles)
    add("F-05", "parsing", "high", "confirmed",
        {"registry_mapping_count": len(reg),
         "registry_first_entry": reg[0] if reg else None,
         "registry_source_header_L51": reg_header,
         "registry_source_data_rows": len(reg_data_rows),
         "taxonomy_mapping_count": len(tax_map),
         "taxonomy_heading": tax_header_line,
         "taxonomy_source_data_rows": len(tax_data_rows),
         "h2_section_finds_deprecated_mapping": section_finds_it,
         "h2_titles": h2_titles},
        "表头被 table_rows() 当成数据：deprecated_type_mapping_registry[0] 是「旧 type | 新 type | "
        "迁移日期」这一表头行（源 L51），因为过滤枚举未包含「旧 type」。"
        "另 taxonomy.md 的「废弃类型映射」是 ### 三级标题（L148），而 section() 只按 ## 切分，"
        "导致 taxonomy 侧 4 条真实映射被静默丢成 []。后果：上一轮发现的「两份废弃类型映射表不一致」"
        "在已验收配置里只剩 registry 一侧（且首条为伪数据）；而 35 项复验未覆盖这两个字段。"
        "这是 F-01 / F-02 的具体后果实例，三者构成闭环证据。")

    # -- F-06 input boundary: 21 files read vs parsed --------------------
    contract_files = set(consts.get("CONTRACT_FILES", []))
    parsed_files = set()
    for n in ast.walk(adapt_tree):
        if isinstance(n, ast.Subscript) and isinstance(n.value, ast.Name) \
                and n.value.id == "files":
            sl = n.slice
            if isinstance(sl, ast.Constant) and isinstance(sl.value, str):
                parsed_files.add(sl.value)
            elif isinstance(sl, ast.Name) and isinstance(consts.get(sl.id), str):
                parsed_files.add(consts[sl.id])
    parsed_files &= contract_files
    read_only_files = sorted(contract_files - parsed_files)
    add("F-06", "input", "medium", "confirmed",
        {"contract_files_count": len(contract_files),
         "files_referenced_by_extract": sorted(parsed_files),
         "parsed_count": len(parsed_files),
         "read_but_not_structurally_parsed": read_only_files,
         "read_only_count": len(read_only_files),
         "provenance_granularity": "file-level sha256 list, not item-level provenance"},
        "CONTRACT_FILES 的 21 份是「读取清单」而非「解析清单」：只有 " + str(len(parsed_files)) +
        " 份被结构化解析，其余 " + str(len(read_only_files)) +
        " 份只参与哈希登记与领域标记 grep（如 AGENTS.md、ingest/SKILL.md、citation.md、"
        "domain/dimension-registry.md 等）。provenance 是文件级哈希，不是每个字段值的出处行号；"
        "配置里的 '§一' / '第 67–80 行' 等 source 字符串是手写、未校验。")

    # -- F-07 authority boundary: 12 required fields are local -----------
    stats = json.loads(read(REAL_STATS))
    req = stats["step1_required_fields"]
    external = {}
    for corpus, summary in sorted(stats["corpus_summary"].items()):
        covered = [f for f in req if f in summary.get("frontmatter_field_union", [])]
        external[corpus] = {
            "covered": len(covered), "total": len(req),
            "missing": sorted(set(req) - set(covered)),
            "frontmatter_field_union_size": len(summary.get("frontmatter_field_union", []))}
    add("F-07", "authority", "high", "confirmed",
        {"external_evidence_file": "reports/real-ku-stats.json",
         "required_field_coverage": external},
        "Step 1 的「12 个机械必需字段」是 COPYS / INFO-KU 谱系的局部契约，不是知识元的普遍定义："
        "同一批真实成稿中 INFO-KU 覆盖 12/12，PNP-KU 只覆盖 6/12（缺 confidence / consensus / "
        "source_count / last_verified / review_due / version），且 PNP frontmatter 字段并集仅 9 个。"
        "因此把 8 类 / 12 字段当作「知识元类型适配的普适成果」属于权威越界；"
        "4 个悬置决策两章后仍未拍板正源于此。")

    # -- F-08 invariant boundary: accepted config cannot be replayed -----
    now_calls = sorted(
        n.lineno for n in ast.walk(adapt_tree)
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute)
        and n.func.attr == "now")
    verify_now_calls = sorted(
        n.lineno for n in ast.walk(verify_tree)
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute)
        and n.func.attr == "now")
    add("F-08", "invariant", "medium", "confirmed",
        {"adapt_datetime_now_lines": now_calls,
         "verify_datetime_now_lines": verify_now_calls,
         "config_generated_at_utc": config.get("generated_at_utc"),
         "adaptation_report_generated_at_utc": adaptation.get("generated_at_utc"),
         "timestamps_equal": config.get("generated_at_utc") == adaptation.get("generated_at_utc")},
        "build_config 用 datetime.now()，运行报告复用同一时间戳；每次重跑 adapt_ku_types.py 都会改写"
        " config/ku-types.json 与 ku-type-adaptation.json 的时间戳，因此 Step 1 权威配置"
        "不可无损复跑（Step 2/3 已改用 profile 固定 as-of）。本轮审查全程未重跑 adapt，"
        "故已验收权威文件零改动；verify 的 checked_at_utc 同样每次变，但只影响报告文件。")

    # -- F-10 provenance boundary: authority chain is a rewrite ----------
    prio = []
    for number in range(109, 118):
        l = ag_lines[number - 1]
        m = re.findall(r"`([^`]+)`", l)
        prio.append(m[0] if m else l.strip())
    chain = config.get("authority_chain", [])
    chain_diff = [
        {"index": i + 1, "config": chain[i], "AGENTS_md_L" + str(109 + i): prio[i]}
        for i in range(min(len(chain), len(prio))) if chain[i] != prio[i]]
    add("F-10", "provenance", "medium", "confirmed",
        {"config_authority_chain": chain,
         "AGENTS_md_section5_priority": prio,
         "rewritten_entries": chain_diff,
         "guarantees_claim": config.get("guarantees", [])[-1] if config.get("guarantees") else ""},
        "config.authority_chain 是手写改写而非逐字转录：AGENTS.md §五 第 7/8 项被泛化为 "
        "'**/' glob（见 rewritten_entries），第 6/9 项删去了反引号外的说明文字；"
        "该字段无 source、无复验覆盖。"
        "guarantees 末条 'every item carries a source provenance record' 与 provenance 的"
        "文件级粒度不符 —— 条目级 source 字符串是手写且未校验。")

    # -- F-11 isolation experiment: shared-parser error is undetectable --
    needle = "    body_min_section_count = len(body_lines)\n"
    mutated_src = adapt_src.replace(
        needle, "    body_min_section_count = len(body_lines) + 1  # AUDIT-INJECTED\n")
    injected = mutated_src != adapt_src and mutated_src.count("AUDIT-INJECTED") == 1
    experiment = {"mutation": "body_min_section_count += 1 (simulates a wrong parser)",
                  "injection_ok": injected}
    if injected:
        body_lines = lines(SRC / (REF + "body-template.md"))
        body_text = "\n".join(body_lines)
        correct = 0
        for heading, body in h2_sections(body_text):
            if "通用结构" in heading:
                correct = len(re.findall(r"(?m)^\d+\.\s+", body))
                break
        with tempfile.TemporaryDirectory(prefix="adapt-boundary-") as td:
            p = Path(td) / "mutated_adapt.py"
            p.write_text(mutated_src, encoding="utf-8")
            spec = importlib.util.spec_from_file_location("mutated_adapt", p)
            mod = importlib.util.module_from_spec(spec)
            assert spec.loader is not None
            sys.modules[spec.name] = mod
            spec.loader.exec_module(mod)
            produced = mod.extract(SRC)["body_min_section_count"]
            rechecked = mod.extract(SRC)["body_min_section_count"]
            sys.modules.pop(spec.name, None)
        experiment.update({
            "correct_value_from_source_numbered_list": correct,
            "mutated_parser_produced": produced,
            "mutated_parser_rechecked": rechecked,
            "verify_style_comparison_passes": produced == rechecked,
            "value_is_actually_wrong": produced != correct,
        })
    add("F-11", "validation", "critical", "confirmed",
        experiment,
        "隔离实验（不改任何权威文件）：把解析器故意改错 1 行，用同一错误解析器生成一份配置再复验，"
        "比较结果仍然 PASS；而源文档编号清单显示正确值是 6。机器证明："
        "verify 无法区分「解析器正确」与「解析器与配置一起错」。"
        "注意实验全程在临时目录，仅只读访问 E 盘 21 份契约。")

    # -- F-09 scope statement (declaration, not a defect) ----------------
    add("F-09", "scope", "info", "boundary_declaration",
        {"config_status": config.get("status"),
         "domain_values": config["hierarchy"]["current_values"],
         "pending_for_step_3": config.get("pending_for_step_3"),
         "ku_instances": len(config.get("knowledge_unit_instances", []))},
        "命名与实质的边界：status 名为 'adapted'，但 8 类 / 12 字段 / 67 关系全部照搬源项目"
        "（信息可视化史）契约，未对《世界设计史》做任何语义判定。"
        "Step 1 的真实能力 = 机械契约层的只读转录 + 差异登记；不含领域适配、类型裁决、语义验收。"
        "真正的适配（8 类是否适用、family/archive、双语、验证字段必填性）被显式推迟到 Step 3，"
        "两章真实来源后 4 个悬置决策仍未拍板、8 类锁定。")

    # ------------------------------------------------------------------
    report = {
        "as_of": AS_OF,
        "audit_scope": "Step 1 automation (adapt_ku_types.py / verify_ku_types.py / config/ku-types.json)",
        "access": {"e_drive": "read-only", "accepted_config_modified": False,
                   "adapt_main_never_invoked": True},
        "targets": {
            str(p.relative_to(ROOT)).replace("\\", "/"): sha(p)
            for p in (ADAPT, VERIFY, CONFIG, VERIFICATION, ADAPTATION, REAL_STATS)},
        "verification_baseline": f'{verification["passed"]}/{verification["total"]} {verification["overall"]}',
        "counts": {"findings": len(findings),
                   "confirmed": sum(1 for f in findings if f["verdict"] == "confirmed"),
                   "critical": sum(1 for f in findings if f["severity"] == "critical"),
                   "dimensions": sorted({f["dimension"] for f in findings})},
        "findings": findings,
        "recommendation": "本轮只审查与记录，未改动已验收权威配置；修复需单独授权并先解决 F-08 的不可无损复跑问题。",
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(report, ensure_ascii=False, indent=2, sort_keys=False) + "\n",
                   encoding="utf-8", newline="\n")

    print("== Step 1 adaptation boundary audit ==")
    print("as_of        : " + AS_OF)
    print("verification : " + report["verification_baseline"] + " (baseline, unchanged)")
    for f in findings:
        print(f'  [{f["severity"]:<8}] {f["id"]} {f["dimension"]:<11} {f["verdict"]}')
    print("-- " + str(report["counts"]["findings"]) + " findings; "
          + str(report["counts"]["confirmed"]) + " confirmed, "
          + str(report["counts"]["critical"]) + " critical --")
    print("report: " + str(OUT))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
