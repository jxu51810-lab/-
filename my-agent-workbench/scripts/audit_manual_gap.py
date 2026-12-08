#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""以《知识蒸馏系统搭建手册》为标尺，只读自查「前四步」缺漏。

独立性纪律（针对 Step 1 边界审查 F-01 自证循环）：
  * 不 import 本项目任何其他脚本；标尺全部从手册正文正则提取，
    被测数据全部从文件直接读取。标尺与被测对象完全分离。
  * 只用 Python 标准库；只读 E 盘；只写本项目 reports/。
  * 输出确定性：无当前时间、集合一律排序、JSON sort_keys=True。

用法（在 my-agent/ 下）：
    python -X utf8 -B scripts/audit_manual_gap.py
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
from pathlib import Path

MANUAL_DEFAULT = Path("E:/知识库/知识蒸馏系统搭建手册.md")
E_AGENT_DEFAULT = Path("E:/知识库/my-agent")
D_ROOT = Path(__file__).resolve().parents[1]


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def lines(p: Path) -> list[str]:
    return p.read_text(encoding="utf-8").splitlines()


def parse_manual(p: Path) -> dict:
    """所有名单/数字均从手册正文提取，不手抄。"""
    L = lines(p)

    def at(n: int) -> str:
        return L[n - 1] if 1 <= n <= len(L) else ""

    def rows(a: int, b: int) -> list[str]:
        return [at(n) for n in range(a, b + 1)]

    # §4.1 十五类（L217-231 表格第 2 列）
    types: list[str] = []
    for line in rows(217, 231):
        m = re.match(r"\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|", line)
        if m:
            types.append(m.group(2).strip())

    # §5.2 元数据 14 项（L309-322）：第 2 列字段名 + 第 3 列必填/派生标记
    meta: list[dict] = []
    for line in rows(309, 322):
        parts = [x.strip() for x in line.split("|")]
        if len(parts) < 4:
            continue
        m = re.search(r"`([a-z_]+)`", parts[2])
        if m:
            meta.append({"field": m.group(1), "req_cell": parts[3]})
    derived = sorted(m["field"] for m in meta if "派生" in m["req_cell"])
    mandatory = sorted(m["field"] for m in meta if m["req_cell"].strip() == "是")

    # §5.3 内容五节（L329-333）
    five_sections = [
        m.group(1) for line in rows(329, 333)
        if (m := re.match(r"##\s+(\S+)", line))
    ]

    # §6.1 证据 9 列（L376 表头）
    nine_cols = [c.strip() for c in at(376).strip().strip("|").split("|")]

    # §6.2 claim_scope 五级（L393-397）
    claim_scopes = [
        m.group(1) for line in rows(393, 397)
        if (m := re.search(r"`([a-z_]+)`", line))
    ]

    # §6.3 independence_group 六组（L405-410）
    indep_groups = [
        m.group(1) for line in rows(405, 410)
        if (m := re.search(r"`([^`]+)`", line))
    ]

    # §4.5 准入四问（L274-277）
    admission = [
        m.group(1) for line in rows(274, 277)
        if (m := re.search(r"\*\*(.+?问)\*\*", line))
    ]

    # §4.4 认识论角色（L267-270）
    roles: list[str] = []
    for line in rows(267, 270):
        roles += re.findall(r"`([a-z_]+)`", line)

    # §4.2 判定顺序（L236-250）
    decision_steps = [l.strip() for l in rows(236, 250) if re.match(r"^[①-⑩]", l.strip())]

    # 手册声明的关键数字（正则从正文抓取）
    declared = {
        "ku_types": int(re.search(r"(\d+)\s*类", at(29)).group(1)),
        "metadata_fields": int(re.search(r"元数据（(\d+)\s*项", at(305)).group(1)),
        "predicates": int(re.search(r"(\d+)\s*个正向谓词", at(447)).group(1)),
        "evidence_columns": int(re.search(r"证据记录\s*(\d+)\s*列", at(373)).group(1)),
        "rule_files": int(re.search(r"静态契约，\s*(\d+)\s*个文件", at(62)).group(1)),
        "scripts": int(re.search(r"脚本（\s*(\d+)\s*个）", at(124)).group(1)),
        "workspaces": 6 if "六个工作区" in at(56) else None,
        "content_sections": len(five_sections),
        "claim_scope_levels": len(claim_scopes),
        "independence_groups": len(indep_groups),
        "admission_questions": len(admission),
        "decision_steps": len(decision_steps),
    }

    # §1.1 搭建七步（L27-35）；§3.2 九层；§8.3 九步；§十一 实操 0-10 步；§十二 提示词 1-10
    def numbered_titles(prefix: str) -> list[dict]:
        out = []
        for n, line in enumerate(L, start=1):
            if line.startswith(prefix):
                out.append({"line": n, "title": line.strip()})
        return out

    numbering_systems = {
        "build_seven_steps": [
            {"line": n, "text": at(n).strip()} for n in range(29, 36)
        ],
        "flow_nine_layers": [
            {"line": n, "text": at(n).strip()} for n in (148, 153, 158, 167, 172, 178, 183, 188, 193)
        ],
        "full_run_nine_steps": [
            {"line": n, "text": at(n).strip()} for n in range(507, 516)
        ],
        "hands_on_steps": numbered_titles("### 第 "),
        "prompt_templates": numbered_titles("### 提示词 "),
    }

    # §3.1 01-rules 段具名文件（L62-83）；05-scripts 段脚本名（L124-139）
    def tree_names(a: int, b: int) -> list[str]:
        out = []
        for line in rows(a, b):
            m = re.search(r"(?:├──|└──)\s+([\w.\-*]+\.(?:md|yml|py))", line)
            if m and "*" not in m.group(1):
                out.append(m.group(1))
        return sorted(set(out))

    rule_files = tree_names(62, 83)
    script_files = tree_names(124, 139)

    return {
        "path": str(p).replace("\\", "/"),
        "sha256": sha256(p),
        "line_count": len(L),
        "types": types,
        "metadata": [m["field"] for m in meta],
        "metadata_mandatory": mandatory,
        "metadata_derived": derived,
        "content_sections": five_sections,
        "evidence_columns": nine_cols,
        "claim_scopes": claim_scopes,
        "independence_groups": indep_groups,
        "admission_questions": admission,
        "roles": sorted(set(roles)),
        "decision_steps": decision_steps,
        "declared": declared,
        "numbering_systems": numbering_systems,
        "rule_files_named": rule_files,
        "script_files_named": script_files,
        "manual_self_inconsistency": {
            "L578": at(578).strip(),
            "note": "§十一 导语称『提示词模板见第十四章』，实际提示词模板在 §十二；§十四 是脚本速查。",
        },
        "worked_example": {
            "L903": at(903).strip(),
            "L930": at(930).strip(),
        },
    }


def load_d(root: Path) -> dict:
    cfg = json.loads((root / "config/ku-types.json").read_text(encoding="utf-8"))
    profiles = json.loads((root / "config/package-profiles.json").read_text(encoding="utf-8"))
    # 排除本脚本自身的输出，避免 file_count 随「输出文件是否存在」自指漂移
    files = sorted(
        p.relative_to(root).as_posix()
        for p in root.rglob("*")
        if p.is_file() and p.name != "manual-gap-audit.json"
    )
    ku = [f for f in files if f.startswith("04-knowledge/units/") and f.endswith(".md")]
    return {
        "root": root.as_posix(),
        "unit_types": sorted(u["type"] for u in cfg["unit_types"]),
        "required_fields": sorted(cfg["frontmatter"]["required"]["fields"]),
        "recommended_fields": sorted(cfg["frontmatter"]["recommended"]["fields"]),
        "optional_group_count": len(cfg["frontmatter"]["optional_groups"]["fields"]),
        "body_sections": cfg["body_template"]["sections"],
        "body_min": cfg["body_template"]["minimum_section_count"],
        "body_first_rule": cfg["body_template"]["first_section_rule"],
        "relation_vocab_count": len(cfg["relations"]["controlled_vocabulary"]),
        "role_vocab_count": len(cfg["hierarchy"]["role_vocab"]),
        "state_markers_count": len(cfg["state_honesty"]["uncertainty_markers"]),
        "sub_type_vocab_types": sorted(cfg["frontmatter"]["sub_type_vocab"]["values"].keys()),
        "doc_ids": sorted(x["doc_id"] for x in profiles["profiles"]),
        "ku_instances": len(ku),
        "file_count": len(files),
        "has": {
            name: any(f == name or f.endswith("/" + name) for f in files)
            for name in [
                "registry.yml", "predicates.yml", "verify_fullmd.py", "status.py",
                "index.py", "graph.py", "structure_build.py", "check_pipeline.py",
                "semantic_review.py", "validate.py", "_review.yml",
                "_claim_reviews.jsonl", "_support_bundles.yml",
                "_relation_reviews.jsonl", "candidate-ledger.jsonl",
            ]
        },
        "authority_hashes": {
            "config/ku-types.json": sha256(root / "config/ku-types.json"),
            "01-domain/ku-types.md": sha256(root / "01-domain/ku-types.md"),
        },
    }


def load_e(root: Path) -> dict:
    schema = json.loads((root / "knowledge-types/knowledge-unit-schema.json").read_text(encoding="utf-8"))
    cand = json.loads((root / "processing/chapter-1/type-candidates.json").read_text(encoding="utf-8"))
    disc_path = root / "processing/chapter-1/type-discovery.json"
    disc = json.loads(disc_path.read_text(encoding="utf-8")) if disc_path.is_file() else {}
    files = sorted(p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file())
    statuses: dict[str, int] = {}
    for c in cand["candidates"]:
        statuses[c["status"]] = statuses.get(c["status"], 0) + 1
    return {
        "root": root.as_posix(),
        "unit_types": sorted(schema["metadata_enums"]["type"]),
        "required_metadata": sorted(schema["required_metadata"]),
        "optional_metadata_count": len(schema["optional_metadata"]),
        "type_field_counts": {k: len(v["fields"]) for k, v in schema["types"].items()},
        "candidates_count": len(cand["candidates"]),
        "candidate_statuses": dict(sorted(statuses.items())),
        "candidate_types": sorted(set(c["type_candidate"] for c in cand["candidates"])),
        "field_proposals": sorted({p["name"] for c in cand["candidates"] for p in c.get("field_proposals", [])}),
        "discovery_signal_count": len(disc.get("signals", [])) if isinstance(disc.get("signals"), list) else None,
        "discovery_keys": sorted(disc.keys()) if isinstance(disc, dict) else [],
        "has": {
            name: any(f == name or f.endswith("/" + name) for f in files)
            for name in [
                "registry.yml", "predicates.yml", "verify_fullmd.py", "status.py",
                "index.py", "graph.py", "structure_build.py", "check_pipeline.py",
                "semantic_review.py", "validate.py", "_review.yml",
                "_claim_reviews.jsonl", "_support_bundles.yml", "_relation_reviews.jsonl",
            ]
        },
        "test_files": sorted(f for f in files if f.startswith("tests/")),
        "file_count": len(files),
        "schema_sha256": sha256(root / "knowledge-types/knowledge-unit-schema.json"),
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="只读自查：手册 vs 前四步实际产出")
    ap.add_argument("--manual", type=Path, default=MANUAL_DEFAULT)
    ap.add_argument("--e-agent", type=Path, default=E_AGENT_DEFAULT)
    ap.add_argument("--root", type=Path, default=D_ROOT)
    ap.add_argument("--output", type=Path, default=None)
    args = ap.parse_args()

    root = args.root.resolve()
    out = args.output or (root / "reports/manual-gap-audit.json")
    M, D, E = parse_manual(args.manual), load_d(root), load_e(args.e_agent)

    # 手册点名的规则文件 / 脚本在 E 盘知识库中的实际存在性（机器核查，非口头结论）
    kb = args.manual.parent

    def presence(names: list[str]) -> dict[str, list[str]]:
        found: dict[str, list[str]] = {}
        for name in names:
            if any(c in name for c in "*?"):
                found[name] = []
                continue
            found[name] = sorted(
                p.relative_to(kb).as_posix() for p in kb.rglob(name)
            )
        return found

    rule_presence = presence(M["rule_files_named"])
    script_presence = presence(M["script_files_named"])
    rule_missing = sorted(k for k, v in rule_presence.items() if not v)
    script_missing = sorted(k for k, v in script_presence.items() if not v)

    checks: list[dict] = []

    def add(cid, track, step, mlines, requirement, d_actual, e_actual, verdict, evidence):
        checks.append({
            "id": cid, "track": track, "step": step,
            "manual_lines": mlines, "requirement": requirement,
            "d_my_agent": d_actual, "e_my_agent": e_actual,
            "verdict": verdict, "evidence": evidence,
        })

    # 手册 15 类是中文名；两套实现是英文 slug。用「中文→英文」对照表算差集。
    zh2en = {
        "人物": "person", "家族": "family", "机构": "institution",
        "政治主体": "political-entity", "文明": "civilization", "文化": "culture",
        "地点": "place", "建筑": "building", "作品": "work", "出版物": "publication",
        "档案": "archive", "术语": "term", "观念": "concept", "事件": "event",
        "工序": "procedure",
    }
    manual_en = [zh2en[t] for t in M["types"] if t in zh2en]
    d_missing = sorted(set(manual_en) - set(D["unit_types"]))
    e_missing = sorted(set(manual_en) - set(E["unit_types"]))

    # ---------- 主轨 A：§1.1 搭建七步的前四步 ----------
    add("A-01", "主轨·搭建七步", "第1步 分类", "L27-35 / L213-251",
        f"分类契约 = {M['declared']['ku_types']} 类 + 受控子类 + 角色 + 准入四问 + 判定顺序",
        f"{len(D['unit_types'])} 类：{D['unit_types']}",
        f"{len(E['unit_types'])} 类：{E['unit_types']}",
        "missing", {"manual_15_types": M["types"], "manual_en": manual_en,
                    "d_missing_7": d_missing, "e_missing_7": e_missing})
    add("A-02", "主轨·搭建七步", "第1步 分类", "L255-259",
        "每类有受控 sub_type，未列出值一律非法；子类决定字段模板",
        f"config/frontmatter.sub_type_vocab 覆盖 {len(D['sub_type_vocab_types'])} 类（COPYS 抽取值）",
        "schema 无受控子类表，仅在 optional_metadata 提到 sub_type",
        "partial", {"manual_example_subtypes": "机构 18 个受控子类（L259）"})
    add("A-03", "主轨·搭建七步", "第1步 分类", "L261-270 / L277",
        "认识论角色 7 值，且『角色是否可建卡』是硬闸门（mention_only/subject_matter/apparatus 一律 reject）",
        f"hierarchy.role_vocab 有 {D['role_vocab_count']} 值，但为层级 role 词表，非可建卡/不可建卡闸门",
        "无角色字段、无硬闸门", "conflict", {"manual_roles": M["roles"]})
    add("A-04", "主轨·搭建七步", "第1步 分类", "L272-287 / L619",
        "准入四问（断言/端点/区分/角色）→ admit / pending / reject，并记录分类账与 mention 表",
        "405 条候选统一 undetermined / candidate / pending；无逐对象四问裁决、无 admit/reject",
        f"{E['candidates_count']} 项候选三态 {E['candidate_statuses']}，但无准入四问",
        "missing", {"manual_questions": M["admission_questions"],
                    "d_candidate_status": "undetermined（统一）",
                    "e_candidate_statuses": E["candidate_statuses"]})
    add("A-05", "主轨·搭建七步", "第1步 分类", "L233-253",
        f"判定顺序 {M['declared']['decision_steps']} 步，知识种类（术语/观念/工序/事件）优先于对象种类",
        "config 无判定顺序；边界分析只做『能容纳多个 KU → structure node』一条",
        "SKILL.md 有 8 类逐类判断提示，但无 10 步顺序、无观念/建筑/文明等类型",
        "missing", {"manual_steps": M["decision_steps"]})
    add("A-06", "主轨·搭建七步", "第1步 分类", "L535 / L67 / L74",
        "类型演化、Other 池：类型/子类新增先入池，攒够同类再涌现，不得为单个案例新增",
        "无 Other 池；8 类锁定，靠『候选驱动』口头规则",
        "AGENTS.md 明确『不新增知识元类型』、family/archive 不得混入",
        "conflict", {"note": "E 盘把『不得新增』写死，与手册『攒够同类再涌现』的机制相反"})
    add("A-07", "主轨·搭建七步", "第2步 字段", "L305-324",
        f"元数据 {M['declared']['metadata_fields']} 项全局统一；硬规则『任何类型不得新增元数据字段』",
        f"必填 {len(D['required_fields'])} / 推荐 {len(D['recommended_fields'])} / 可选分组 {D['optional_group_count']}；必填含手册 14 项之外的验证字段",
        f"required_metadata {len(E['required_metadata'])} / optional {E['optional_metadata_count']}",
        "conflict", {"manual_14": M["metadata"], "manual_mandatory": M["metadata_mandatory"],
                     "d_required": D["required_fields"], "e_required": E["required_metadata"],
                     "outside_manual_14_in_d": sorted(set(D["required_fields"]) - set(M["metadata"])),
                     "outside_manual_14_in_e": sorted(set(E["required_metadata"]) - set(M["metadata"]))})
    add("A-08", "主轨·搭建七步", "第2步 字段", "L319-320 / L414-427 / L866",
        "evidence_status 与 confidence 是派生的，不手填；由 status.py 逐陈述→字段→整卡取最低",
        f"confidence 被列入 {len(D['required_fields'])} 个机械必填字段（手填语义）",
        "confidence/consensus 被列入 required_metadata，空白模板直接写空字符串",
        "conflict", {"manual_derived": M["metadata_derived"],
                     "manual_status_ladder": "unverified→source_backed→partially_verified→externally_verified",
                     "d_has_status_py": D["has"]["status.py"], "e_has_status_py": E["has"]["status.py"]})
    add("A-09", "主轨·搭建七步", "第2步 字段", "L326-334",
        f"内容 {M['declared']['content_sections']} 节：{M['content_sections']}；关系单独一层，不进内容",
        f"body_template.sections 并集 {len(D['body_sections'])} 项、首节 one_of（{D['body_min']} 项底线）",
        "create_knowledge_unit_template.py 生成 3 节：描述 / 核心内容 / 参考文献",
        "partial", {"manual_five": M["content_sections"],
                    "d_sections": D["body_sections"], "d_first_rule": D["body_first_rule"]})
    add("A-10", "主轨·搭建七步", "第2步 字段", "L303 / L355 / L863",
        "一条信息只在一个层；亲缘/师承/委托/收藏一律进关系层，不进内容字段",
        "COPYS 类型专有字段含 associated_* / relations 等，未做『关系不进内容』裁决",
        "optional_metadata 含 relations / related / weak_associations，与关系层并存",
        "conflict", {"note": "手册 §7.1 另禁 related_to / associated_with 泛关联；此处标为需核对的同名风险，不直接判违规"})
    add("A-11", "主轨·搭建七步", "第2步 字段", "L343-355",
        "各类专有字段组：人物 21 / 机构 12 / 作品 20 / 术语 13 / 观念 18",
        f"config 有 3 套并列的类型专有字段（{len(D['sub_type_vocab_types'])} 类），差异只登记未裁决",
        f"schema 有 8 类 fields：{E['type_field_counts']}",
        "partial", {"note": "两套都只有 8 类，故不存在手册 15 类中 7 类的字段组"})
    add("A-12", "主轨·搭建七步", "第2步 字段", "L336-367",
        "字段确定四方法 + 值的形式（日期精度 / 人名 / 尺寸 / [S1，Lxxx] / 未知三选一 未核·未载·不适用）",
        "config 无值形式契约；候选引文用行号但无 [S1，Lxxx] 证据写法",
        "模板写『<依据真实材料说明…>』占位，未定义三选一未知值",
        "missing", {})
    add("A-13", "主轨·搭建七步", "第3步 关系", "L443-451 / L75",
        f"{M['declared']['predicates']} 个正向谓词，predicates.yml 是唯一机器事实源；未列入谓词不得使用",
        f"relations.controlled_vocabulary {D['relation_vocab_count']} 条（来自 COPYS relation-types.yml），无 predicates.yml",
        "无谓词表、无 predicates.yml",
        "missing", {"d_predicates_yml": D["has"]["predicates.yml"],
                    "e_predicates_yml": E["has"]["predicates.yml"],
                    "note": "手册只声明 44 个谓词，清单在未提供的 predicates.yml 中；本脚本不编造谓词名"})
    add("A-14", "主轨·搭建七步", "第3步 关系", "L449 / L877",
        "domain/range 强制表（如 member_of 只允许 person → family/institution），不符不建",
        "无 domain/range 表", "无 domain/range 表", "missing", {})
    add("A-15", "主轨·搭建七步", "第3步 关系", "L453-465",
        "关系区写法：每条一行、谓词受控、链接对方卡、双向都写、机器去重存一条边",
        "无关系区、0 relation", "无关系区、0 relation", "missing", {})
    add("A-16", "主轨·搭建七步", "第3步 关系", "L467-473 / L104",
        "关系门禁 _relation_reviews.jsonl 显式判读放行，断言指纹匹配",
        "文件不存在", "文件不存在", "missing",
        {"d_has_file": D["has"]["_relation_reviews.jsonl"], "e_has_file": E["has"]["_relation_reviews.jsonl"]})
    add("A-17", "主轨·搭建七步", "第4步 证据", "L373-387 / L99-105",
        f"证据 {M['declared']['evidence_columns']} 列：{M['evidence_columns']}",
        "无 evidence/ 目录、无 9 列表；只有 candidate-ledger.jsonl 与逐字引文校验",
        "无 evidence/ 目录、无 9 列表；候选 json 只有 section/line/anchor",
        "missing", {"manual_9_cols": M["evidence_columns"]})
    add("A-18", "主轨·搭建七步", "第4步 证据", "L389-399",
        f"claim_scope {M['declared']['claim_scope_levels']} 级（{M['claim_scopes']}），单源一律封顶 source_backed",
        "无 claim_scope 字段", "无 claim_scope 字段", "missing", {})
    add("A-19", "主轨·搭建七步", "第4步 证据", "L401-412",
        f"independence_group {M['declared']['independence_groups']} 组（{M['independence_groups']}），同组不算独立第二来源",
        "无独立性分组；S1/S2 是两个独立 doc-id，无 work_id 归并",
        "只在候选 json 记 source_path/sha256，无独立性组",
        "missing", {})
    add("A-20", "主轨·搭建七步", "第4步 证据", "L414-429 / L178",
        "状态派生：逐陈述→字段→整卡取最低；confidence 由缺口与独立性决定",
        f"state_honesty 有 {D['state_markers_count']} 个不确定性标记；manifest.status=blocked（人工语义占位）",
        "无 status.py、无派生状态", "partial", {})
    add("A-21", "主轨·搭建七步", "第4步 证据", "L431-439 / L100-104",
        "语义判读三件套：_review.yml / _claim_reviews.jsonl / _support_bundles.yml",
        "三文件均不存在", "三文件均不存在", "missing",
        {"d": {k: D["has"][k] for k in ("_review.yml", "_claim_reviews.jsonl", "_support_bundles.yml")},
         "e": {k: E["has"][k] for k in ("_review.yml", "_claim_reviews.jsonl", "_support_bundles.yml")}})

    # ---------- 辅轨 B：§十一 实操清单第 1–4 步 ----------
    add("B-01", "辅轨·实操清单", "第1步 登记来源", "L586-600 / L86",
        "全局 02-sources/registry.yml：kind / path / original_path / work_id / independence_group",
        "02-sources/<doc-id>/source-registry.json 每章一份；无 registry.yml、work_id、independence_group、kind",
        "无 registry.yml；候选 json 只记 source_path / source_sha256 / line_count",
        "missing", {"d_registry": D["has"]["registry.yml"], "e_registry": E["has"]["registry.yml"],
                    "d_doc_ids": D["doc_ids"]})
    add("B-02", "辅轨·实操清单", "第1步 登记来源", "L600 / L406",
        "检查点：同一著作不同章节共用 work_id 与独立性组（book_<work_id>）",
        "S1/S2 为两个独立 doc-id；跨章观察只登记共现线索，未归并同一著作",
        "只处理 chapter-1，无跨章登记", "missing", {})
    add("B-03", "辅轨·实操清单", "第2步 转写检查", "L602-610 / L131 / L889",
        "verify_fullmd.py 检查覆盖 + 收尾疑点，逐条处置并保留行号与修订依据",
        "verify_fullmd.py 不存在；7/8 项质检缺陷登记在 source-registry.json，但无逐疑点结论",
        "verify_fullmd.py 不存在；chapter-1-prehistory-type-review.md 记录提取缺口，无逐条处置结论",
        "missing", {"d_verify_fullmd": D["has"]["verify_fullmd.py"],
                    "e_verify_fullmd": E["has"]["verify_fullmd.py"]})
    add("B-04", "辅轨·实操清单", "第3步 阅读提炼", "L612-619 / L679-732",
        "提示词 1（发现对象）→ 2（消歧/角色/类型/准入四问）→ 3（建卡：14 元数据 + 五节 + 9 列证据表）",
        "agent-reading-notes.json 只登记『观察到的提及』（73 + 332 条），mention_kind 为文本形式、与类型无关；0 建卡",
        f"做了 {E['candidates_count']} 项类型候选 + {E['discovery_signal_count']} 条边界信号，较接近但无角色/准入/建卡",
        "partial", {"d_note": "停在门禁 blocked 在手册里不算错（pending 不建卡），但手册要求逐对象 admit/pending/reject",
                    "e_field_proposals": E["field_proposals"]})
    add("B-05", "辅轨·实操清单", "第3步 阅读提炼", "L619 / L118 / L285",
        "分类账 04-processing/catalog/ 逐对象 admit/reject/pending；reject 记 mention 表",
        "无 catalog、无 mention 表；405 候选统一 undetermined",
        "processing/ 下只有 chapter-1/ 与审阅记录，无 catalog/mention",
        "missing", {})
    add("B-06", "辅轨·实操清单", "第4步 登记证据", "L621-625 / L734-749",
        "按卡片陈述逐条登记 9 列证据；原书 original_quote 逐字必填，claim_scope 不越级",
        "0 张卡、0 条证据表", "0 张卡、0 条证据表", "missing", {})

    # ---------- 横向 C ----------
    add("C-01", "横向·结构与治理", "全局", "L56-142",
        f"六个工作区：01-rules / 02-sources / 03-knowledge / 04-processing / 05-scripts / 06-ui-preview",
        "4 个目录且编号错位：03-processing（手册为 04-processing）、04-knowledge（手册为 03-knowledge）",
        "4 个目录：knowledge-types / processing / scripts / tests（无 01-rules、03-knowledge、05-scripts）",
        "partial", {"manual_workspaces": M["declared"]["workspaces"]})
    add("C-02", "横向·结构与治理", "全局", "L62-83 / L1017-1032 / L5",
        f"规则正文以 01-rules/ 为准（手册称 {M['declared']['rule_files']} 个文件）",
        "无 01-rules/；事实源是 COPYS 空模板契约",
        "无 01-rules/；事实源是 INFO-KU 字段说明",
        "missing", {"manual_named_rule_files": M["rule_files_named"],
                    "count_named": len(M["rule_files_named"]),
                    "missing_in_e_kb": rule_missing,
                    "missing_count": len(rule_missing),
                    "found_in_e_kb": {k: v for k, v in rule_presence.items() if v},
                    "note": "手册自述配套规则文件在 01-rules/（称 25 个；脚本从 §3.1 目录树抓到具名 20 个，另有 06-*.md 通配项未计入）。E 盘知识库中这 20 个具名文件全部不存在。本脚本只核对手册具名文件，不编造其内容。"})
    add("C-03", "横向·结构与治理", "全局", "L124-139 / L875-897",
        f"05-scripts/ 共 {M['declared']['scripts']} 个脚本，含 status/index/graph/structure_build/check_pipeline/semantic_review/validate/verify_fullmd",
        "6 个自写脚本，均非手册点名的 8 个核心脚本；用 verify_* 自建复验替代",
        "3 个脚本 + 3 个测试；无手册点名的核心脚本",
        "missing", {"manual_named_scripts": M["script_files_named"],
                    "script_named_count": len(M["script_files_named"]),
                    "script_note": "手册称 23 个；脚本从 §3.1 目录树抓到具名 14 个，其余为 test_*.py 等通配或未逐行列出项，故 14 ≠ 23 属口径差异，不是缺口数。",
                    "script_missing_in_e_kb": script_missing,
                    "script_missing_count": len(script_missing),
                    "d_has": {k: D["has"].get(k) for k in ("status.py", "index.py", "graph.py", "structure_build.py", "check_pipeline.py", "semantic_review.py", "validate.py", "verify_fullmd.py")},
                    "e_has": {k: E["has"].get(k) for k in ("status.py", "index.py", "graph.py", "structure_build.py", "check_pipeline.py", "semantic_review.py", "validate.py", "verify_fullmd.py")}})
    add("C-04", "横向·结构与治理", "全局", "L675-852 / L578",
        f"提示词 1–10 模板（手册共 {len(M['numbering_systems']['prompt_templates'])} 条）可直接复制给 Agent",
        "未使用；改为自建 compact-v4 字段与候选 schema",
        "未使用；改为自建候选 manifest 与启发式发现器",
        "missing", {"prompt_titles": [x["title"] for x in M["numbering_systems"]["prompt_templates"]],
                    "manual_self_inconsistency": M["manual_self_inconsistency"]})
    add("C-05", "横向·结构与治理", "全局", "L518-527 / L654-662",
        "修改后必做：status → index → graph → structure_build → unittest → check_pipeline",
        "有 verify_ku_types / verify_processing_package / audit_* 自建复验，非 unittest + check_pipeline",
        "有 unittest + node --test 测试，但无 check_pipeline 统一只读检查",
        "partial", {"e_test_files": E["test_files"]})
    add("C-06", "横向·结构与治理", "全局", "L486 / L557 / L664",
        "知识发现：攒够 20 个新 KU，Agent 触发增量发现（Topic→Theme→Dimension→Domain）",
        f"0 KU 实例 → 按门槛未到，不算缺漏；层级值全 pending_source",
        "0 正式知识元 → 同样未到门槛",
        "aligned", {})
    add("C-07", "横向·事实源", "全局", "L903 / L930",
        "手册最小完整示例即《世界设计史》第 17 章（亨利·福特），说明手册就是本项目的领域权威标尺",
        f"事实源是 E:/知识库/COPYS（信息可视化史空模板），与手册不同源",
        "事实源是 E:/知识库/知识元分析/INFO-KU（信息可视化史成稿），与手册不同源",
        "conflict", {"manual_example": M["worked_example"],
                     "i_volume_ch17_pdf": sorted(p.name for p in (args.manual.parent / "世界设计史/世界设计史I_章节切分").glob("*17*.pdf"))})

    # ---------- 手册直接裁决的 4 个悬置决策 ----------
    decisions = [
        {"id": "D-01", "pending": "是否引入 family / archive 等类型",
         "manual_ruling": "§4.1 十五类中第 2 类『家族』、第 11 类『档案』为独立类型；另有政治主体/文明/文化/建筑/观念",
         "manual_lines": "L215-231", "status": "手册已裁决，前四步却悬置 4 轮"},
        {"id": "D-02", "pending": "描述是否双语",
         "manual_ruling": "§5.3 内容五节首节『## 描述 中英双语，语义对应』；提示词 3 要求『描述（中英双语）』",
         "manual_lines": "L329 / L724", "status": "手册已裁决，前四步却悬置 4 轮"},
        {"id": "D-03", "pending": "关系是否外置",
         "manual_ruling": "§5.1『一条信息只在一个层…一律进关系层，不进内容』；§7.2 关系在卡末『## 关系』区；§3.1 另有 relations.json 派生",
         "manual_lines": "L303 / L453-465 / L113", "status": "手册已裁决，前四步却悬置 4 轮"},
        {"id": "D-04", "pending": "验证字段是否必填",
         "manual_ruling": "§5.2『evidence_status / confidence 派生，不手填』；且 14 项元数据外不得新增字段",
         "manual_lines": "L319-320 / L324", "status": "手册已裁决，且前四步实际做法相反（列为必填）"},
    ]

    counts: dict[str, int] = {}
    for c in checks:
        counts[c["verdict"]] = counts.get(c["verdict"], 0) + 1

    report = {
        "audit_version": 1,
        "question": "以老师手册为标尺，自查前四步操作流程缺少了什么",
        "independence_note": "标尺从手册正文正则提取；被测数据从文件直接读取；未 import 本项目任何其他脚本，规避 F-01 自证循环。",
        "manual": {k: M[k] for k in (
            "path", "sha256", "line_count", "declared", "types", "metadata",
            "metadata_mandatory", "metadata_derived", "content_sections",
            "evidence_columns", "claim_scopes", "independence_groups",
            "admission_questions", "roles", "decision_steps",
            "numbering_systems", "rule_files_named", "script_files_named",
            "manual_self_inconsistency", "worked_example")},
        "step_numbering_ambiguity": {
            "note": "手册内部并存四套步骤编号，『前四步』无唯一映射，故双轨自查，不硬猜。",
            "systems": {
                k: {"count": len(v) if isinstance(v, list) else v,
                    "first": (v[0]["text"] if isinstance(v, list) and v and isinstance(v[0], dict) and "text" in v[0]
                              else (v[0]["title"] if isinstance(v, list) and v and isinstance(v[0], dict) else None))}
                for k, v in M["numbering_systems"].items()
            },
            "primary_track": "§1.1 搭建七步前四步：分类 / 字段 / 关系 / 证据（L27-35）",
            "secondary_track": "§十一 实操清单第 1–4 步：登记来源 / 转写检查 / 阅读提炼 / 登记证据（L586-625）",
            "conclusion": "两轨结论收敛到同一批缺失契约，故歧义不影响缺漏判定。",
        },
        "actual_baseline": {"d_my_agent": D, "e_my_agent": E},
        "checks": checks,
        "decisions_resolved_by_manual": decisions,
        "counts": dict(sorted(counts.items())),
        "total_checks": len(checks),
        "manual_artifact_presence": {
            "rule_files_named_count": len(M["rule_files_named"]),
            "rule_files_missing_count": len(rule_missing),
            "script_files_named_count": len(M["script_files_named"]),
            "script_files_missing_count": len(script_missing),
            "rule_files_found": {k: v for k, v in rule_presence.items() if v},
            "script_files_found": {k: v for k, v in script_presence.items() if v},
        },
        "invariants": {
            "d_authority_hashes": D["authority_hashes"],
            "d_ku_instances": D["ku_instances"],
            "e_read_only": True,
            "manual_read_only": True,
            "no_import_of_project_scripts": True,
            "scope": "只记录不修复：新增报告与只读脚本；未改 E 盘、未重跑 adapt、未改 config/ku-types.json 与 01-domain/ku-types.md",
        },
    }

    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8", newline="\n")

    print(f"manual: {M['path']} | sha256={M['sha256'][:12]} | lines={M['line_count']}")
    print(f"manual declared: {M['declared']}")
    print(f"D: {len(D['unit_types'])} types / {len(D['required_fields'])} required / {D['file_count']} files / {D['ku_instances']} KU")
    print(f"E: {len(E['unit_types'])} types / {len(E['required_metadata'])} required / {E['file_count']} files / {E['candidates_count']} candidates")
    print(f"checks: {len(checks)} -> {dict(sorted(counts.items()))}")
    print(f"missing manual 15-class types (both agents): {d_missing}")
    print(f"output: {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
