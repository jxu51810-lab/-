"""KDS 共享库：卡片/证据/判读的读取与派生计算。

边界（手册 §一 铁律）：本模块只做机械解析与派生计算，
不判类型、不判关系方向、不判知识结构。
"""
from __future__ import annotations

import hashlib
import json
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import yaml

ROOT = Path(__file__).resolve().parents[1]
RULES = ROOT / "01-rules"
UNITS = ROOT / "03-knowledge" / "units"
EVIDENCE = ROOT / "03-knowledge" / "evidence"
STRUCTURE = ROOT / "03-knowledge" / "structure"

STATUS_RANK = {
    "unverified": 0,
    "source_backed": 1,
    "partially_verified": 2,
    "externally_verified": 3,
}

CITE_RE = re.compile(r"\[S\d+[^\]]*\]")
FIELD_LINE_RE = re.compile(r"^\*\*(.+?)\*\*\s*[:：]\s*(.+?)\s*$")


def load_yaml(path: Path) -> Any:
    with path.open(encoding="utf-8") as fh:
        return yaml.safe_load(fh)


def taxonomy() -> dict:
    data = load_yaml(RULES / "_taxonomy.yml")
    return {t["id"]: t for t in data["types"]}


def dir_to_type() -> dict:
    return {t["dir"]: t["id"] for t in taxonomy().values()}


def predicates() -> dict:
    data = load_yaml(RULES / "predicates.yml")
    return data


def registry() -> dict:
    return load_yaml(ROOT / "02-sources" / "registry.yml")


def split_frontmatter(raw: str) -> tuple[dict, str]:
    if not raw.startswith("---"):
        return {}, raw
    parts = raw.split("---", 2)
    if len(parts) < 3:
        return {}, raw
    return yaml.safe_load(parts[1]) or {}, parts[2]


def split_sections(body: str) -> dict[str, str]:
    sections: dict[str, list[str]] = {}
    current = "_preamble"
    sections[current] = []
    for line in body.splitlines():
        m = re.match(r"^##\s+(.+?)\s*$", line)
        if m:
            current = m.group(1).strip()
            sections.setdefault(current, [])
            continue
        sections[current].append(line)
    return {k: "\n".join(v).strip() for k, v in sections.items()}


def extract_claims(section_text: str) -> list[dict]:
    """从「知识主体」抽取陈述：`**字段**：内容 [S1，L88]` 形式。"""
    claims = []
    for line in section_text.splitlines():
        m = FIELD_LINE_RE.match(line.strip())
        if not m:
            continue
        field_name, value = m.group(1).strip(), m.group(2).strip()
        cites = CITE_RE.findall(value)
        clean = CITE_RE.sub("", value).strip()
        if not clean:
            continue
        claims.append({"field": field_name, "text": clean, "cites": cites})
    return claims


def claim_id(ku_id: str, field_name: str, text: str) -> str:
    digest = hashlib.sha1(f"{ku_id}|{field_name}|{text}".encode("utf-8")).hexdigest()
    return "claim-" + digest[:16]


@dataclass
class Card:
    path: Path
    meta: dict
    body: str
    sections: dict[str, str]
    claims: list[dict] = field(default_factory=list)

    @property
    def ku_id(self) -> str:
        rel = self.path.relative_to(ROOT / "03-knowledge")
        return rel.with_suffix("").as_posix()

    @property
    def slug(self) -> str:
        return self.path.stem

    @property
    def type_dir(self) -> str:
        return self.path.parent.name

    @property
    def declared_type(self) -> str | None:
        return self.meta.get("type")

    def relations(self) -> list[dict]:
        block = self.sections.get("关系", "")
        out = []
        for line in block.splitlines():
            m = re.match(r"^\s*-\s*(.+?)[：:]\s*(.+)$", line)
            if not m:
                continue
            out.append(
                {
                    "predicate_label": m.group(1).strip(),
                    "target_raw": m.group(2).strip(),
                }
            )
        return out


def load_cards() -> list[Card]:
    cards = []
    for path in sorted(UNITS.rglob("*.md")):
        if path.name.startswith("_"):
            continue
        meta, body = split_frontmatter(path.read_text(encoding="utf-8"))
        sections = split_sections(body)
        card = Card(path=path, meta=meta, body=body, sections=sections)
        card.claims = extract_claims(sections.get("知识主体", ""))
        cards.append(card)
    return cards


EVIDENCE_COLUMNS = [
    "evidence_id",
    "ku_id",
    "field",
    "source_id",
    "source_span",
    "original_quote",
    "claim_scope",
    "independence_group",
    "accessed_date",
]


def parse_pipe_table(text: str) -> list[dict]:
    rows: list[dict] = []
    header: list[str] | None = None
    for line in text.splitlines():
        line = line.strip()
        if not line.startswith("|"):
            continue
        cells = [c.strip() for c in line.strip("|").split("|")]
        if all(re.fullmatch(r":?-{2,}:?", c) for c in cells if c):
            continue
        if header is None:
            header = cells
            continue
        if len(cells) != len(header):
            cells = (cells + [""] * len(header))[: len(header)]
        rows.append(dict(zip(header, cells)))
    return rows


def load_evidence() -> list[dict]:
    rows = []
    for path in sorted(EVIDENCE.rglob("*.md")):
        if path.name.startswith("_"):
            continue
        for row in parse_pipe_table(path.read_text(encoding="utf-8")):
            if not row.get("evidence_id"):
                continue
            row["_file"] = path.relative_to(ROOT).as_posix()
            rows.append(row)
    return rows


def load_review() -> dict:
    path = EVIDENCE / "_review.yml"
    if not path.exists():
        return {}
    return load_yaml(path) or {}


def load_claim_reviews() -> dict:
    path = EVIDENCE / "_claim_reviews.jsonl"
    out = {}
    if not path.exists():
        return out
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        rec = json.loads(line)
        out[rec["claim_id"]] = rec
    return out


def derive_field_status(card: Card, evidence: list[dict], review: dict) -> list[dict]:
    """逐陈述 → 证据 → 字段状态。不读 _claim_reviews（outcome 只影响负面报告）。"""
    results = []
    for claim in card.claims:
        cid = claim_id(card.ku_id, claim["field"], claim["text"])
        evs = [
            e
            for e in evidence
            if e["ku_id"] == card.ku_id and e["field"] == claim["field"]
        ]
        groups, confirmed = set(), 0
        for e in evs:
            r = review.get(e["evidence_id"], {})
            if r.get("reviewed") and r.get("support_review") == "confirmed" and r.get("stance") in {"supports", "partial"}:
                confirmed += 1
                groups.add(e.get("independence_group", ""))
        if not evs or confirmed == 0:
            status = "unverified"
        elif len(groups) >= 2:
            status = "partially_verified"
        else:
            status = "source_backed"
        results.append(
            {
                "claim_id": cid,
                "field": claim["field"],
                "status": status,
                "evidence_ids": [e["evidence_id"] for e in evs],
                "independence_groups": sorted(groups),
            }
        )
    return results


def derive_card_status(field_results: list[dict]) -> tuple[str, str]:
    if not field_results:
        return "unverified", "low"
    worst = min(STATUS_RANK[r["status"]] for r in field_results)
    status = [k for k, v in STATUS_RANK.items() if v == worst][0]
    if worst == 0:
        conf = "low"
    elif worst == 1:
        conf = "medium"
    else:
        conf = "high"
    return status, conf


def dumps(obj: Any) -> str:
    return json.dumps(obj, ensure_ascii=False, indent=2, sort_keys=False)
