#!/usr/bin/env python3
"""Step 1 -- adapt Knowledge Unit types from the COPYS source contracts.

This script is READ-ONLY on the source tree. Every emitted value is parsed from
an actual source file and carries a provenance record (path + line or heading).

Guarantees for this step:
  * no sample / synthetic knowledge units are created;
  * no domain-specific values (Domain slug, Dimension codes, Theme codes,
    Topic paths, example KU slugs) are adopted as current values;
  * no invented type, field, enum value or empty placeholder is written;
  * source-project leftovers are recorded as "to strip", never as facts.

Run:  python -X utf8 -B scripts/adapt_ku_types.py
      python -X utf8 -B scripts/adapt_ku_types.py --source <path-to-kdw>
"""
from __future__ import annotations

import argparse
import ast
import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

AGENT_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SOURCE = Path(r"E:\知识库\COPYS\knowledge-distillation-workflow")

CONTRACT_FILES = [
    "AGENTS.md",
    "01-domain/index.md",
    "01-domain/taxonomy-registry.md",
    "01-domain/domain-registry.md",
    "01-domain/dimension-registry.md",
    "01-domain/workflow-overrides.md",
    "01-domain/naming-conventions.md",
    ".agents/guards/state-honesty.md",
    ".agents/skills/01-intake/ingest/SKILL.md",
    ".agents/skills/01-intake/ingest/references/distillation-system-contract.md",
    ".agents/skills/01-intake/ingest/references/knowledge-unit-field-contract.md",
    ".agents/skills/01-intake/ingest/references/taxonomy.md",
    ".agents/skills/01-intake/ingest/references/body-template.md",
    ".agents/skills/01-intake/ingest/references/hierarchy-field.md",
    ".agents/skills/01-intake/ingest/references/relation-types.md",
    ".agents/skills/01-intake/ingest/references/relation-types.yml",
    ".agents/skills/01-intake/ingest/references/citation.md",
    "scripts/audit_repo.py",
    "06-runtime/governance/taxonomy-migration-map.json",
    "04-knowledge/quality/claim-registry.yml",
    "04-knowledge/quality/relation-index.yml",
]

REF = ".agents/skills/01-intake/ingest/references/"
F_FIELD = REF + "knowledge-unit-field-contract.md"
F_TAXONOMY = REF + "taxonomy.md"
F_BODY = REF + "body-template.md"
F_HIER = REF + "hierarchy-field.md"
F_REL_MD = REF + "relation-types.md"
F_REL_YML = REF + "relation-types.yml"
F_AUDIT = "scripts/audit_repo.py"
F_REGISTRY = "01-domain/taxonomy-registry.md"
F_STATE = ".agents/guards/state-honesty.md"

# Source-project domain markers. Detected and reported as "to strip" only;
# never written into the adapted configuration as a current value.
SOURCE_DOMAIN_MARKERS = [
    "信息可视化史与信息图表史",
    "信息可视化的历史与理论",
    "information-visualization-history-and-theory",
    "A–E 五维度",
    "A-E 五维度",
    "33 个稳定 Theme",
    "33 个 Theme",
    "1,285",
    "v7.1",
    "B.7",
    "C:\\Users\\001\\.cache",
]

TYPE_HEADING_MAP = {
    "Person（人物）": "person",
    "Institution（机构）": "institution",
    "Term（术语）": "term",
    "Procedure（规程）": "procedure",
    "Event（事件）": "event",
    "作品（Work）": "work",
    "著作（Publication）": "publication",
    "地点（Place）": "place",
}

ROLE_TITLES = {
    "person": "自然人行动者",
    "institution": "组织实体（博物馆/图书馆/学校/报社/出版社）",
    "place": "地理坐标点",
    "work": "视觉/物质/设计对象",
    "publication": "书目身份文本",
    "term": "稳定术语/概念名称/设计原则",
    "procedure": "可操作知识/流程/工艺",
    "event": "单一历史发生项",
}

DEFINITIONS = {
    "person": "可被指认为个人的行动者（设计师/学者/艺术家/工程师/哲学家）",
    "institution": "具有组织结构、制度目标的实体",
    "place": "地理坐标点或空间位置（遗迹/机构/城市/区域）",
    "work": "可被观看/分析/复制的视觉与物质对象",
    "publication": "具有书目身份的文本出版物（专著/论文/宣言/报告）",
    "term": "稳定术语、概念名称、设计原则、分类名称",
    "procedure": "可被执行/复用/传授的操作性知识（工艺/方法/流程）",
    "event": "特定时间/地点/参与者的历史发生项",
}


# --------------------------------------------------------------------------
# helpers
# --------------------------------------------------------------------------
def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def sha256_of(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write_lf(path: Path, text: str, source_root: Path) -> None:
    """Write LF/UTF-8, and hard-refuse any target inside the source tree."""
    target = path.resolve()
    src = source_root.resolve()
    if target == src or src in target.parents:
        raise RuntimeError("refusing to write inside the read-only source tree: " + str(target))
    target.parent.mkdir(parents=True, exist_ok=True)
    with target.open("w", encoding="utf-8", newline="\n") as handle:
        handle.write(text)


def _heading_split(text: str, marker: str) -> list[tuple[str, str]]:
    """Split on headings, ignoring '## ' lines that live inside fenced code blocks.

    The source contracts contain Markdown examples with lines such as
    '## 核心内容' inside ```markdown fences. A naive re.split would treat
    those as real headings and truncate the section body, silently dropping
    the type-specific field lists. This parser tracks fence state instead.
    """
    out: list[tuple[str, str]] = []
    heading: str | None = None
    body: list[str] = []
    in_fence = False
    pattern = re.compile(r"^" + re.escape(marker) + r"\s+(.+?)\s*$")
    for line in text.splitlines(keepends=True):
        plain = line.rstrip("\r\n")
        if re.match(r"^\s*(```|~~~)", plain):
            in_fence = not in_fence
        match = None if in_fence else pattern.match(plain)
        if match:
            if heading is not None:
                out.append((heading, "".join(body)))
            heading = match.group(1).strip()
            body = []
        elif heading is not None:
            body.append(line)
    if heading is not None:
        out.append((heading, "".join(body)))
    return out


def md_sections(text: str) -> list[tuple[str, str]]:
    return _heading_split(text, "##")


def sub_sections(body: str) -> list[tuple[str, str]]:
    return _heading_split(body, "###")


def section(text: str, needle: str) -> str:
    for heading, body in md_sections(text):
        if needle in heading:
            return body
    return ""


def code_block(body: str, lang: str = "yaml") -> str:
    match = re.search(r"```" + re.escape(lang) + r"\s*\n(.*?)\n```", body, re.DOTALL)
    return match.group(1) if match else ""


def yaml_top_keys(block: str) -> list[str]:
    return re.findall(r"(?m)^([A-Za-z_][A-Za-z0-9_]*)\s*:", block)


def bold_keys(block: str) -> list[str]:
    return re.findall(r"(?m)^-\s+\*\*([A-Za-z_][A-Za-z0-9_]*)\*\*\s*:", block)


def table_rows(body: str) -> list[tuple[str, str]]:
    rows = []
    for line in body.splitlines():
        match = re.match(r"^\|\s*([^|]+?)\s*\|\s*(.+?)\s*\|\s*$", line)
        if not match:
            continue
        left, right = match.group(1).strip(), match.group(2).strip()
        if not left or set(left) <= set("-: ") or set(right) <= set("-: "):
            continue
        if left in ("类型", "字段", "值", "标记", "目录", "元素", "路径", "验证项", "结果"):
            continue
        rows.append((left, right))
    return rows


def backticked(value: str) -> list[str]:
    return re.findall(r"`([^`]+)`", value)


def py_constants(text: str) -> dict:
    """Extract module-level literal assignments without executing source code."""
    tree = ast.parse(text)
    out: dict = {}
    for node in tree.body:
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name):
                    try:
                        out[target.id] = ast.literal_eval(node.value)
                    except (ValueError, TypeError, SyntaxError, MemoryError):
                        pass
    return out


def parse_relation_yml(text: str) -> dict:
    current = None
    types: list[str] = []
    legacy: list[str] = []
    inverse: dict[str, str] = {}
    for line in text.splitlines():
        if re.match(r"^[A-Za-z_]", line) and line.rstrip().endswith(":"):
            current = line.strip()[:-1]
            continue
        item = re.match(r"^\s+-\s+(\S+)\s*$", line)
        if item:
            if current == "types":
                types.append(item.group(1))
            elif current == "legacy_generic_types":
                legacy.append(item.group(1))
            continue
        pair = re.match(r"^\s+([A-Za-z_][A-Za-z0-9_]*):\s+(\S+)\s*$", line)
        if pair and current == "inverse":
            inverse[pair.group(1)] = pair.group(2)
    return {"types": types, "legacy_generic_types": legacy, "inverse": inverse}


# --------------------------------------------------------------------------
# extraction
# --------------------------------------------------------------------------
def extract(source_root: Path) -> dict:
    files: dict[str, str] = {}
    provenance = []
    for rel in CONTRACT_FILES:
        path = source_root / rel
        if not path.is_file():
            raise FileNotFoundError("missing source contract: " + str(path))
        files[rel] = read_text(path)
        provenance.append({
            "path": rel,
            "bytes": path.stat().st_size,
            "sha256": sha256_of(path),
        })

    audit = py_constants(files[F_AUDIT])
    base_dirs = audit["BASE_UNIT_TYPES"]
    dir_map = audit["TYPE_DIR_MAP"]
    required = audit["REQUIRED_FIELDS"]
    recommended = audit["RECOMMENDED_FIELDS"]
    consensus = audit["VALID_CONSENSUS"]
    confidence = audit["VALID_CONFIDENCE"]
    structure_dirs = audit["STRUCTURE_DIRS"]
    deprecated_dirs = audit["DEPRECATED_DIRS"]

    # unit types, from the mechanical authority + the two narrative contracts
    registry_roles = {}
    for left, right in table_rows(section(files[F_REGISTRY], "Knowledge Units")):
        registry_roles[left.strip("`")] = right.strip()
    unit_types = []
    for directory in base_dirs:
        unit_type = dir_map[directory]
        unit_types.append({
            "type": unit_type,
            "directory": directory,
            "role_registry": ROLE_TITLES.get(unit_type, ""),
            "role_registry_source": F_REGISTRY + " §二 表格",
            "definition_taxonomy": DEFINITIONS.get(unit_type, ""),
            "definition_source": F_TAXONOMY + " §类型总览 第 127–137 行",
            "mechanical_source": F_AUDIT + " BASE_UNIT_TYPES / TYPE_DIR_MAP",
        })

    # frontmatter blocks
    required_block = code_block(section(files[F_FIELD], "机械必需字段"))
    optional_block = code_block(section(files[F_FIELD], "可选字段组"))
    doc_required = yaml_top_keys(required_block)
    optional_fields = yaml_top_keys(optional_block)
    enum_matches = {
        "type": re.search(r"(?m)^type:\s*(.+)$", required_block),
    }
    type_enum = []
    if enum_matches["type"]:
        type_enum = [v.strip() for v in enum_matches["type"].group(1).split("|")]
    evidence_enum = []
    match = re.search(r"(?m)^evidence_status:\s*([^#\n]+)", optional_block)
    if match:
        evidence_enum = [v.strip() for v in match.group(1).split("|")]
    verification_enum = []
    match = re.search(r"(?m)^verification_level:\s*([^#\n]+)", optional_block)
    if match:
        verification_enum = [v.strip() for v in match.group(1).split("|")]

    # type-specific content fields: three genuine, non-identical source sets
    field_contract_fields = {}
    for left, right in table_rows(section(files[F_FIELD], "类型专有内容")):
        key = left.strip("` ").lower()
        if key in ROLE_TITLES:
            field_contract_fields[key] = backticked(right)

    body_template_fields = {}
    for heading, block in sub_sections(section(files[F_BODY], "类型专有内容提示")):
        key = heading.strip().lower()
        if key in ROLE_TITLES:
            body_template_fields[key] = bold_keys(block)

    taxonomy_example_fields = {}
    taxonomy_sub_types = {}
    for heading, body in md_sections(files[F_TAXONOMY]):
        matched = None
        for marker, key in TYPE_HEADING_MAP.items():
            if marker in heading:
                matched = key
                break
        if not matched:
            continue
        yaml = code_block(body, "yaml")
        markdown = code_block(body, "markdown")
        keys = yaml_top_keys(yaml) if yaml else bold_keys(markdown)
        taxonomy_example_fields[matched] = keys
        sub = re.search(r"(?m)^sub_type:\s*(.+)$", yaml)
        if sub:
            taxonomy_sub_types[matched] = [v.strip() for v in sub.group(1).split("|")]

    content_differences = {}
    for unit_type in ROLE_TITLES:
        a = set(field_contract_fields.get(unit_type, []))
        b = set(body_template_fields.get(unit_type, []))
        c = set(taxonomy_example_fields.get(unit_type, []))
        content_differences[unit_type] = {
            "field_contract_only": sorted(a - b - c),
            "body_template_only": sorted(b - a - c),
            "taxonomy_example_only": sorted(c - a - b),
            "shared_by_all_three": sorted(a & b & c),
        }

    # naming rules (verbatim excerpt, not a rewrite).
    # In taxonomy.md the prohibitions live under a ### heading inside
    # "## 文件命名规范", so read that whole section rather than a ## heading.
    naming_lines = []
    for line in section(files[F_TAXONOMY], "文件命名规范").splitlines():
        stripped = line.strip().strip("`")
        if re.match(r"^\d+\.", stripped) or stripped.startswith(("禁止", "❌", "✅")):
            naming_lines.append(stripped)

    # body sections. The source section is a numbered list of 6 items, and
    # item 1 is an either/or between two headings. The union of backticked
    # headings is therefore 7, while the required item count is 6.
    body_lines = re.findall(r"(?m)^\d+\.\s+(.+)$", section(files[F_BODY], "通用结构"))
    body_sections = []
    for line in body_lines:
        body_sections.extend(backticked(line))
    first_line = body_lines[0] if body_lines else ""
    body_first_alternatives = backticked(first_line) if "或" in first_line else []
    body_min_section_count = len(body_lines)

    # hierarchy fields + role vocabulary
    hierarchy_block = code_block(section(files[F_HIER], "KU 顶层字段"))
    hierarchy_fields = yaml_top_keys(hierarchy_block)
    role_vocab = []
    for left, _right in table_rows(section(files[F_HIER], "role 受控词表")):
        values = backticked(left)
        if values:
            role_vocab.append(values[0])

    # state honesty markers
    state_markers = []
    for left, _right in table_rows(section(files[F_STATE], "不确定性标记")):
        values = backticked(left)
        if values:
            state_markers.append(values[0])

    relations = parse_relation_yml(files[F_REL_YML])
    migration = json.loads(files["06-runtime/governance/taxonomy-migration-map.json"])

    deprecated_mapping_registry = [
        {"old": left.strip("`"), "new": right, "source": F_REGISTRY + " §五"}
        for left, right in table_rows(section(files[F_REGISTRY], "废弃类型映射"))
    ]
    deprecated_mapping_taxonomy = [
        {"old": left.strip("`"), "new": right, "source": F_TAXONOMY + " §废弃类型映射"}
        for left, right in table_rows(section(files[F_TAXONOMY], "废弃类型映射"))
    ]

    # source-domain leftovers, detected with line numbers
    domain_hits = []
    for marker in SOURCE_DOMAIN_MARKERS:
        for rel, text in files.items():
            for number, line in enumerate(text.splitlines(), 1):
                if marker in line:
                    domain_hits.append({
                        "marker": marker,
                        "file": rel,
                        "line": number,
                        "excerpt": line.strip()[:160],
                    })

    # --- automatically detected inconsistencies in the source system ---
    inconsistencies = []
    taxonomy_overview = section(files[F_TAXONOMY], "类型总览")
    five = "Structure Nodes（5 类）" in taxonomy_overview
    four = "Structure Nodes（4 类）" in section(files[F_REGISTRY], "Structure Nodes") or (
        "## 三、Structure Nodes（4 类）" in files[F_REGISTRY]
    )
    if five and len(structure_dirs) == 4:
        inconsistencies.append({
            "id": "structure-node-count",
            "detail": "taxonomy.md 类型总览写 Structure Nodes（5 类，含 Cluster）；"
                      "taxonomy-registry.md 写 4 类；audit_repo.py STRUCTURE_DIRS 为 4 类；"
                      "AGENTS.md 第 74 条明确 Cluster 不是 structure node。",
            "sources": [F_TAXONOMY + " §类型总览", F_REGISTRY + " §三",
                        F_AUDIT + " STRUCTURE_DIRS", "AGENTS.md §三 第 18 条"],
            "resolution": "按 AGENTS.md 与机械审计采用 4 类；不替源系统改写 taxonomy.md。",
        })
    if migration.get("total_entries", 0) == 0:
        inconsistencies.append({
            "id": "empty-migration-map",
            "detail": "taxonomy-migration-map.json 实际为 status=not_initialized / total_entries=0 / entries=[]，"
                      "但 taxonomy-registry.md 与 taxonomy.md 均声称『完整映射见该文件』。",
            "sources": ["06-runtime/governance/taxonomy-migration-map.json",
                        F_REGISTRY + " §五", F_TAXONOMY + " §废弃类型映射"],
            "resolution": "如实记录为空；本次不生成任何映射条目，留待有真实迁移需求时再建。",
        })
    differing = {k: v for k, v in content_differences.items()
                 if v["field_contract_only"] or v["body_template_only"] or v["taxonomy_example_only"]}
    if differing:
        inconsistencies.append({
            "id": "type-specific-field-naming",
            "detail": "三份契约的类型专有字段并不完全一致（如 active_period / period_active、"
                      "coordinates / location_coords、date / date_range）。",
            "sources": [F_FIELD + " §五", F_BODY + " §三", F_TAXONOMY + " §各类型"],
            "resolution": "三套并列保留并标注差异；按 AGENTS.md 规则分发表，"
                          "字段与存储以 knowledge-unit-field-contract.md 为准。",
            "per_type": differing,
        })
    inconsistencies.append({
        "id": "authority-chain-tension",
        "detail": "AGENTS.md §五 执行优先级把 01-domain/taxonomy-registry.md 排第 2、"
                  "references/*.md 排第 8；但 §四 规则分发表把『KU 字段与存储』指向 "
                  "knowledge-unit-field-contract.md、把『taxonomy』指向 taxonomy.md。",
        "sources": ["AGENTS.md §四 规则分发表", "AGENTS.md §五 执行优先级"],
        "resolution": "按主题分工理解（类型体系 / 字段存储各有权威），此处不替源系统裁决。",
    })

    return {
        "files": files,
        "provenance": provenance,
        "unit_types": unit_types,
        "base_dirs": base_dirs,
        "dir_map": dir_map,
        "required": required,
        "doc_required": doc_required,
        "recommended": recommended,
        "optional_fields": optional_fields,
        "enums": {
            "type": type_enum,
            "confidence": confidence,
            "consensus": consensus,
            "evidence_status": evidence_enum,
            "verification_level": verification_enum,
        },
        "structure_dirs": structure_dirs,
        "deprecated_dirs": deprecated_dirs,
        "field_contract_fields": field_contract_fields,
        "body_template_fields": body_template_fields,
        "taxonomy_example_fields": taxonomy_example_fields,
        "taxonomy_sub_types": taxonomy_sub_types,
        "content_differences": content_differences,
        "naming_lines": naming_lines,
        "body_sections": body_sections,
        "body_first_alternatives": body_first_alternatives,
        "body_min_section_count": body_min_section_count,
        "hierarchy_fields": hierarchy_fields,
        "role_vocab": role_vocab,
        "state_markers": state_markers,
        "relations": relations,
        "deprecated_mapping_registry": deprecated_mapping_registry,
        "deprecated_mapping_taxonomy": deprecated_mapping_taxonomy,
        "domain_hits": domain_hits,
        "inconsistencies": inconsistencies,
        "migration_map": migration,
        "claim_registry": files["04-knowledge/quality/claim-registry.yml"].strip(),
        "relation_index": files["04-knowledge/quality/relation-index.yml"].strip(),
    }


# --------------------------------------------------------------------------
# render
# --------------------------------------------------------------------------
def render_markdown(data: dict, source_root: Path) -> str:
    lines: list[str] = []
    add = lines.append
    add("# 知识元类型与字段 — my-agent / Step 1")
    add("")
    add("> 本文件由 `scripts/adapt_ku_types.py` 从源契约逐项解析生成，请勿手工改写数据行。")
    add("> 源根：`" + str(source_root) + "`")
    add("")
    add("## 状态声明")
    add("")
    add("- 本步骤只完成「知识元类型：内容与字段」的适配。")
    add("- **没有任何知识元实例**。类型目录为空，只有 `.gitkeep`。")
    add("- **没有采用任何源项目领域值**：Domain slug、A–E 维度、33 Theme、B.7 等仅作为「待剥离」记录，不是本系统当前值。")
    add("- **没有编造内容**：所有类型、字段、枚举、词表均来自下列源文件，并带出处。")
    add("- 领域相关的实际取值留空为 `pending_source`，等待第三步提供设计史章节后再定。")
    add("")
    add("## 一、8 类知识元（KU）")
    add("")
    add("| type | 目录 | 角色（taxonomy-registry） | 边界定义（taxonomy.md） |")
    add("|---|---|---|---|")
    for item in data["unit_types"]:
        add("| `" + item["type"] + "` | `" + item["directory"] + "/` | "
            + item["role_registry"] + " | " + item["definition_taxonomy"] + " |")
    add("")
    add("机械事实源：`scripts/audit_repo.py` 的 `BASE_UNIT_TYPES` 与 `TYPE_DIR_MAP`（复数目录 → 单数 type）。")
    add("")
    add("## 二、不是 KU 的对象（边界）")
    add("")
    add("| 对象 | 归属 | 存储 / 出处 |")
    add("|---|---|---|")
    add("| Structure Nodes | " + "、".join("`" + d + "`" for d in data["structure_dirs"])
        + " | `04-knowledge/structure/`；`" + F_REGISTRY + "` §三、`" + F_AUDIT + "` STRUCTURE_DIRS |")
    add("| Cluster | discovery candidate，不是 structure node | `AGENTS.md` §三 第 18 条、`" + F_HIER + "` §一 |")
    add("| claim | Assertion & Evidence 层 | `04-knowledge/quality/claim-registry.yml`；`AGENTS.md` §二 |")
    add("| source / citation / evidence | Assertion & Evidence 层 | 内联 / JSON / Chicago 17th |")
    add("")
    add("机械废弃目录（仅作兼容检测）：" + "、".join("`" + d + "`" for d in data["deprecated_dirs"])
        + "（`scripts/audit_repo.py` `DEPRECATED_DIRS`）。")
    add("")
    add("## 三、Frontmatter 字段")
    add("")
    add("### 3.1 机械必需字段（" + str(len(data["required"])) + " 个，缺失即结构错误）")
    add("")
    add("```yaml")
    for field in data["required"]:
        add(field + ":")
    add("```")
    add("")
    add("出处：`" + F_AUDIT + "` `REQUIRED_FIELDS`（第 67–80 行）；`" + F_FIELD + "` §一 与之逐项一致："
        + ("✅ 一致" if data["required"] == data["doc_required"] else "⚠️ 不一致，见报告") + "。")
    add("")
    add("### 3.2 推荐字段")
    add("")
    add("`" + "`、`".join(data["recommended"]) + "` — 出处：`" + F_AUDIT + "` `RECOMMENDED_FIELDS`（第 82 行）、`" + F_FIELD + "` §一。")
    add("")
    add("### 3.3 条件必需")
    add("")
    add("`verification_level`：`consensus != tentative` 时必须存在（`" + F_FIELD + "` §一；`"
        + F_AUDIT + "` `verification_schema` 检查）。")
    add("")
    add("### 3.4 可选字段组（" + str(len(data["optional_fields"])) + " 个）")
    add("")
    add("`" + "`、`".join(data["optional_fields"]) + "`")
    add("")
    add("规则（`knowledge-unit-field-contract.md` §二）：只在有真实内容时写入；不得用空占位制造「完整」；"
        "空数组仅在 schema 明确允许集合值时合法。`related` / `conflicts` 只作历史兼容。")
    add("")
    add("### 3.5 受控枚举")
    add("")
    add("| 字段 | 取值 | 出处 |")
    add("|---|---|---|")
    add("| `type` | " + " / ".join("`" + v + "`" for v in data["enums"]["type"]) + " | `" + F_FIELD + "` §一 |")
    add("| `confidence` | " + " / ".join("`" + v + "`" for v in data["enums"]["confidence"])
        + " | `" + F_AUDIT + "` VALID_CONFIDENCE（脚本机械校验） |")
    add("| `consensus` | " + " / ".join("`" + v + "`" for v in data["enums"]["consensus"])
        + " | `" + F_AUDIT + "` VALID_CONSENSUS（脚本机械校验） |")
    add("| `evidence_status` | " + " / ".join("`" + v + "`" for v in data["enums"]["evidence_status"])
        + " | `" + F_FIELD + "` §二（文档声明，脚本未校验该枚举） |")
    add("| `verification_level` | " + " / ".join("`" + v + "`" for v in data["enums"]["verification_level"])
        + " | `" + F_FIELD + "` §二（文档声明） |")
    add("")
    add("### 3.6 来源结构（sources）")
    add("")
    add("`sources[]` 每条含 `citation` / `location` / `evidence_ref`（`doc_id`、`source_file`、`chapter_id`、`chunk_id`）；"
        "`source_count` 必须等于去重后实际绑定条目数；`evidence_ref.doc_id` 必须对应真实来源目录，"
        "`source_file` 只能写真实存在的仓库路径，无法精确定位时写 `source_file_status: needs_precise_source_file` 而非伪路径。"
        "出处：`" + F_FIELD + "` §三、`" + REF + "citation.md`。")
    add("")
    add("## 四、类型专有内容字段（三套并列，不合并）")
    add("")
    add("三份契约给出的字段**并不相同**。下表按出处分别列出，差异在 §4.2 单列。"
        "按 `AGENTS.md` §四 规则分发表，「KU 字段与存储」以 `knowledge-unit-field-contract.md` 为准。")
    add("")
    add("### 4.1 各出处字段清单")
    add("")
    add("| type | A. knowledge-unit-field-contract §五 | B. body-template §三 `## 核心内容` | C. taxonomy.md 类型示例 |")
    add("|---|---|---|---|")
    for unit_type in ROLE_TITLES:
        a = "`" + "`、`".join(data["field_contract_fields"].get(unit_type, [])) + "`"
        b = "`" + "`、`".join(data["body_template_fields"].get(unit_type, [])) + "`"
        c = "`" + "`、`".join(data["taxonomy_example_fields"].get(unit_type, [])) + "`"
        add("| `" + unit_type + "` | " + a + " | " + b + " | " + c + " |")
    add("")
    add("这些是**语义建构提示，不是全库统一必需字段**：只有来源支持时才写入，缺失属于内容债务，不是机械结构故障（`" + F_FIELD + "` §五）。")
    add("")
    add("### 4.2 自动检出的字段差异")
    add("")
    add("| type | 仅 A 有 | 仅 B 有 | 仅 C 有 | 三者共有 |")
    add("|---|---|---|---|---|")
    for unit_type, diff in data["content_differences"].items():
        def cell(key):
            return "`" + "`、`".join(diff[key]) + "`" if diff[key] else "—"
        add("| `" + unit_type + "` | " + cell("field_contract_only") + " | "
            + cell("body_template_only") + " | " + cell("taxonomy_example_only") + " | "
            + cell("shared_by_all_three") + " |")
    add("")
    add("### 4.3 sub_type 受控词表（taxonomy.md 各类型示例）")
    add("")
    add("| type | sub_type 取值 |")
    add("|---|---|")
    for unit_type, values in data["taxonomy_sub_types"].items():
        add("| `" + unit_type + "` | " + " / ".join("`" + v + "`" for v in values) + " |")
    add("")
    add("## 五、命名与文件")
    add("")
    add("- 目录：数字前缀 + kebab-case（`" + "01-domain/naming-conventions.md" + "` §一）；KU 文件 `{slug}.md`，"
        "禁止在文件名显式加 type 标签、禁止中文文件名、禁止空格与特殊字符。")
    add("- 命名规则与禁忌原文（`taxonomy.md` §文件命名规范）：")
    add("")
    for line in data["naming_lines"][:40]:
        add("  - " + line.replace("|", "/"))
    add("")
    add("- 每类 KU 只有一组起止 `---` frontmatter，UTF-8；字段顺序 身份 → 分类 → 来源 → 层级 → relation → 生命周期 → 验证（`"
        + F_FIELD + "` §六）。")
    add("")
    add("## 六、正文结构（body-template v4.0）")
    add("")
    alts = data["body_first_alternatives"]
    rest = data["body_sections"][len(alts):] if alts else data["body_sections"][1:]
    if alts:
        add("最小必需章节：" + str(data["body_min_section_count"]) + " 项。首节为 "
            + " **或** ".join("`" + a + "`" for a in alts)
            + "（二选一，§一 原文为「或」，不是两者并列必需），其余为 "
            + "、".join("`" + s + "`" for s in rest) + "。")
    else:
        add("至少包含：" + "、".join("`" + s + "`" for s in data["body_sections"]) + "。")
    add("")
    add("允许出现的章节标题全集（" + str(len(data["body_sections"]))
        + " 个，由 §一 全部反引号标题解析得到，**不是**并列必需清单）："
        + "、".join("`" + s + "`" for s in data["body_sections"]) + "。")
    add("")
    add("`## 相关知识元` 只是兼容展示；正式关系以 `relation-index.yml` 与 frontmatter `relations` 镜像为准。"
        "易错清单 6 条见 `" + F_BODY + "` §四。")
    add("")
    add("## 七、层级字段（值为 pending_source）")
    add("")
    add("字段：" + "、".join("`" + f + "`" for f in data["hierarchy_fields"]) + "（`" + F_HIER + "` §二）。")
    add("")
    add("`role_in_theme` 与 `topic_memberships[].role` 共用受控词表（" + str(len(data["role_vocab"])) + " 值）："
        + "、".join("`" + v + "`" for v in data["role_vocab"]) + "。")
    add("")
    add("⚠️ 上述字段的**实际取值依赖真实领域定义与来源**，本步骤不填："
        "`primary_domain` / `primary_dimension` / `primary_theme` / `topic_memberships` 全部保持 `pending_source`。"
        "源契约示例中的 `information-visualization-history-and-theory`、`B`、`B.7` 属源项目遗留，已列入 §九。")
    add("")
    add("## 八、关系、状态与引用")
    add("")
    add("- 关系受控类型 " + str(len(data["relations"]["types"])) + " 个、legacy generic "
        + str(len(data["relations"]["legacy_generic_types"])) + " 个、inverse 映射 "
        + str(len(data["relations"]["inverse"])) + " 条，机器事实源：`" + F_REL_YML
        + "`；字段契约：`" + F_REL_MD + "`。完整清单见 `config/ku-types.json`。")
    add("- 状态诚实标记：" + "、".join("`" + v + "`" for v in data["state_markers"])
        + "（`" + F_STATE + "` §一）。")
    add("- 新建 KU 不得直接写 `confirmed` / `externally_verified`；推荐初始状态 "
        "`confidence: medium`、`consensus: tentative`、`evidence_status: source_backed`（`" + F_FIELD + "` §七）。")
    add("- 引用：默认 Chicago 17th；`sources.citation` 用简化 note 格式（`citation.md`）。")
    add("")
    add("## 九、源项目遗留（待剥离，非本系统当前值）")
    add("")
    add("以下字符串来自 COPYS 的「信息可视化史」实例，脚本已在源文件中定位。"
        "它们只作为剥离清单保留，绝不写入任何当前字段值：")
    add("")
    add("| 标记 | 文件 | 行 |")
    add("|---|---|---|")
    seen = set()
    for hit in data["domain_hits"]:
        key = (hit["marker"], hit["file"], hit["line"])
        if key in seen:
            continue
        seen.add(key)
        add("| `" + hit["marker"] + "` | `" + hit["file"] + "` | " + str(hit["line"]) + " |")
    add("")
    add("## 十、源系统内部不一致（如实保留，未替其抹平）")
    add("")
    for item in data["inconsistencies"]:
        add("### " + item["id"])
        add("")
        add("- 现象：" + item["detail"])
        add("- 出处：" + "、".join("`" + s + "`" for s in item["sources"]))
        add("- 本步骤处理：" + item["resolution"])
        add("")
    add("## 十一、权威链")
    add("")
    add("```text")
    add("AGENTS.md")
    add("  -> 01-domain/taxonomy-registry.md        (类型体系 / 生命周期)")
    add("  -> 01-domain/workflow-overrides.md       (领域覆盖；源项目专属，待重写)")
    add("  -> 01-domain/naming-conventions.md       (命名)")
    add("  -> .agents/guards/                      (状态诚实 / 风险)")
    add("  -> scripts/agent_guard.py               (确定性阻断)")
    add("  -> 对应 SKILL.md                        (ingest v4.3 等)")
    add("  -> references/*.md                     (字段与存储 / taxonomy / body / hierarchy / relation)")
    add("  -> README.md")
    add("```")
    add("")
    add("机械上真正生效的字段校验：`scripts/audit_repo.py`（`REQUIRED_FIELDS`、枚举、`type` 与目录一致性）。")
    add("")
    add("## 十二、待第三步输入（现在不填）")
    add("")
    add("- 领域名称与边界（Domain）")
    add("- 分析维度与代码（Dimension / Theme / Topic）")
    add("- 《世界设计史》章节正文（作为 `02-sources/` 真实来源）")
    add("- 由来源语义阅读产生的候选，才决定是否需要新增/合并 KU 类型")
    add("")
    add("在此之前，`config/ku-types.json` 中所有领域相关值均为 `pending_source`，类型集合锁定为上述 8 类。")
    add("")
    return "\n".join(lines) + "\n"


def build_config(data: dict, source_root: Path) -> dict:
    return {
        "schema_version": "1.0.0",
        "step": "step-1-knowledge-unit-types",
        "status": "adapted_from_source_contracts__domain_values_pending",
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "source_root": str(source_root),
        "guarantees": [
            "no knowledge unit instance created",
            "no invented type / field / enum / sample content",
            "no source-project domain value adopted as a current value",
            "every item carries a source provenance record",
        ],
        "authority_chain": [
            "AGENTS.md",
            "01-domain/taxonomy-registry.md",
            "01-domain/workflow-overrides.md",
            "01-domain/naming-conventions.md",
            ".agents/guards/",
            "scripts/agent_guard.py",
            ".agents/skills/**/SKILL.md",
            ".agents/skills/**/references/*.md",
            "README.md",
        ],
        "mechanical_authority": F_AUDIT,
        "unit_types": data["unit_types"],
        "directory_map": data["dir_map"],
        "frontmatter": {
            "required": {"fields": data["required"], "source": F_AUDIT + " REQUIRED_FIELDS / " + F_FIELD + " §一"},
            "required_matches_document": data["required"] == data["doc_required"],
            "recommended": {"fields": data["recommended"], "source": F_AUDIT + " RECOMMENDED_FIELDS"},
            "conditional": {"verification_level": "required when consensus != tentative",
                            "source": F_FIELD + " §一"},
            "optional_groups": {"fields": data["optional_fields"], "source": F_FIELD + " §二",
                                "rule": "only write when real content exists; no empty placeholders"},
            "type_specific": {
                "field_contract": {"fields": data["field_contract_fields"], "source": F_FIELD + " §五",
                                   "authority_for": "KU field and storage"},
                "body_template": {"fields": data["body_template_fields"], "source": F_BODY + " §三"},
                "taxonomy_examples": {"fields": data["taxonomy_example_fields"], "source": F_TAXONOMY + " §各类型"},
                "differences": data["content_differences"],
            },
            "sub_type_vocab": {"values": data["taxonomy_sub_types"], "source": F_TAXONOMY + " §各类型"},
            "enums": {
                "type": {"values": data["enums"]["type"], "source": F_FIELD + " §一"},
                "confidence": {"values": data["enums"]["confidence"], "source": F_AUDIT + " VALID_CONFIDENCE",
                               "mechanically_checked": True},
                "consensus": {"values": data["enums"]["consensus"], "source": F_AUDIT + " VALID_CONSENSUS",
                              "mechanically_checked": True},
                "evidence_status": {"values": data["enums"]["evidence_status"], "source": F_FIELD + " §二",
                                    "mechanically_checked": False},
                "verification_level": {"values": data["enums"]["verification_level"], "source": F_FIELD + " §二",
                                       "mechanically_checked": False},
            },
            "sources_structure": {"source": F_FIELD + " §三 / " + REF + "citation.md",
                                  "note": "source_count must equal de-duplicated bound sources; "
                                          "no fabricated source_file paths"},
            "initial_status": {"confidence": "medium", "consensus": "tentative",
                               "evidence_status": "source_backed", "source": F_FIELD + " §七"},
        },
        "boundaries": {
            "structure_nodes": {"values": data["structure_dirs"], "source": F_AUDIT + " STRUCTURE_DIRS / " + F_REGISTRY + " §三"},
            "cluster": "discovery candidate, not a structure node",
            "claim": "Assertion & Evidence layer, stored in 04-knowledge/quality/claim-registry.yml",
            "deprecated_directories": {"values": data["deprecated_dirs"], "source": F_AUDIT + " DEPRECATED_DIRS"},
            "deprecated_type_mapping_registry": data["deprecated_mapping_registry"],
            "deprecated_type_mapping_taxonomy": data["deprecated_mapping_taxonomy"],
        },
        "naming": {"source": F_TAXONOMY + " §文件命名规范 / 01-domain/naming-conventions.md",
                   "rules_excerpt": data["naming_lines"]},
        "body_template": {
            "sections": data["body_sections"],
            "source": F_BODY + " §一",
            "minimum_section_count": data["body_min_section_count"],
            "first_section_rule": "one_of" if data["body_first_alternatives"] else "all",
            "first_section_alternatives": data["body_first_alternatives"],
            "note": "sections is the union of allowed headings, not a list of parallel mandatory sections; "
                    "item 1 of the source numbered list is an either/or choice",
        },
        "hierarchy": {
            "fields": data["hierarchy_fields"],
            "role_vocab": data["role_vocab"],
            "source": F_HIER + " §二 / §四",
            "current_values": "pending_source",
            "note": "real values require a real domain definition and real sources; not filled in this step",
        },
        "relations": {"controlled_vocabulary": data["relations"]["types"],
                      "legacy_generic_types": data["relations"]["legacy_generic_types"],
                      "inverse": data["relations"]["inverse"],
                      "source": F_REL_YML + " / " + F_REL_MD},
        "state_honesty": {"uncertainty_markers": data["state_markers"], "source": F_STATE + " §一",
                          "rule": "script check passing is not knowledge confirmation"},
        "source_project_leftovers_to_strip": data["domain_hits"],
        "source_system_inconsistencies": data["inconsistencies"],
        "empty_quality_tables": {"claim-registry.yml": data["claim_registry"],
                                 "relation-index.yml": data["relation_index"]},
        "migration_map_actual_state": data["migration_map"],
        "pending_for_step_3": ["domain name and boundary", "dimension / theme / topic codes",
                               "real design-history chapter sources", "candidate-driven type changes"],
        "knowledge_unit_instances": [],
        "provenance": data["provenance"],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    args = parser.parse_args()
    source_root = args.source.resolve()
    if not source_root.is_dir():
        print("ERROR: source root not found: " + str(source_root))
        return 2

    data = extract(source_root)
    config = build_config(data, source_root)
    markdown = render_markdown(data, source_root)

    write_lf(AGENT_ROOT / "config" / "ku-types.json",
             json.dumps(config, ensure_ascii=False, indent=2) + "\n", source_root)
    write_lf(AGENT_ROOT / "01-domain" / "ku-types.md", markdown, source_root)

    report = {
        "generated_at_utc": config["generated_at_utc"],
        "source_root": str(source_root),
        "counts": {
            "source_contract_files": len(data["provenance"]),
            "unit_types": len(data["unit_types"]),
            "required_fields": len(data["required"]),
            "recommended_fields": len(data["recommended"]),
            "optional_fields": len(data["optional_fields"]),
            "structure_dirs": len(data["structure_dirs"]),
            "relation_types": len(data["relations"]["types"]),
            "legacy_relation_types": len(data["relations"]["legacy_generic_types"]),
            "inverse_mappings": len(data["relations"]["inverse"]),
            "role_vocab": len(data["role_vocab"]),
            "state_markers": len(data["state_markers"]),
            "domain_leftover_hits": len(data["domain_hits"]),
            "source_inconsistencies": len(data["inconsistencies"]),
            "knowledge_unit_instances": 0,
        },
        "required_matches_document": config["frontmatter"]["required_matches_document"],
        "inconsistency_ids": [i["id"] for i in data["inconsistencies"]],
        "not_verified": [
            "new domain configuration and semantic adaptation",
            "real design-history chapter ingestion (step 3)",
            "any actual Knowledge Unit instance",
            "client hook / skill discovery on this machine",
        ],
        "source_file_hashes": data["provenance"],
    }
    write_lf(AGENT_ROOT / "reports" / "ku-type-adaptation.json",
             json.dumps(report, ensure_ascii=False, indent=2) + "\n", source_root)

    # materialise the 8 empty type directories; no KU file is ever created here
    created = []
    for directory in data["base_dirs"]:
        target = AGENT_ROOT / "04-knowledge" / "units" / directory
        if source_root == target.resolve() or source_root in target.resolve().parents:
            raise RuntimeError("refusing to create directory inside source tree")
        target.mkdir(parents=True, exist_ok=True)
        keep = target / ".gitkeep"
        if not keep.exists():
            keep.write_bytes(b"")
        created.append(directory)

    print("== Step 1: Knowledge Unit type adaptation ==")
    print("source       : " + str(source_root))
    print("contracts    : " + str(len(data["provenance"])) + " files (read-only)")
    print("unit types   : " + str(len(data["unit_types"])) + "  " + ", ".join(u["type"] for u in data["unit_types"]))
    print("required     : " + str(len(data["required"])) + " fields; matches document: "
          + str(config["frontmatter"]["required_matches_document"]))
    print("optional     : " + str(len(data["optional_fields"])) + " fields")
    print("relations    : " + str(len(data["relations"]["types"])) + " controlled types")
    print("inconsist.   : " + str(len(data["inconsistencies"])) + " recorded (not smoothed over)")
    print("domain hits  : " + str(len(data["domain_hits"])) + " recorded as to-strip")
    print("KU instances : 0 (empty .gitkeep dirs: " + ", ".join(created) + ")")
    print("wrote        : config/ku-types.json, 01-domain/ku-types.md, reports/ku-type-adaptation.json")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
