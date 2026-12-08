#!/usr/bin/env python3
"""从 my-agent 的真实文件抽取知识图谱数据，输出 reports/graph-data.json。

只读：不修改 knowledge/ 下任何文件。
不编造：所有节点、边、计数都来自磁盘上的卡片、结构层与关系层文件。
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UNITS = ROOT / "knowledge" / "units"
STRUCT = ROOT / "knowledge" / "structure"
RELS = ROOT / "knowledge" / "relations" / "relations.json"
EVID = ROOT / "knowledge" / "evidence"
OUT = ROOT / "reports" / "graph-data.json"


def frontmatter(text):
    m = re.match(r"^---\r?\n([\s\S]*?)\r?\n---", text)
    return m.group(1) if m else ""


def fget(block, key):
    m = re.search(rf'^{key}:\s*"?(.*?)"?\s*$', block, re.M)
    return m.group(1).strip().strip('"') if m else None


# ---------- 1) 知识元 ----------
cards = []
for path in sorted(UNITS.glob("*/*.md")):
    if path.name == "README.md":
        continue
    text = path.read_text(encoding="utf-8")
    fm = frontmatter(text)
    ku = "units/" + path.parent.name + "/" + path.stem
    span = None
    m = re.search(r"evidence_ref:([\s\S]*?)(?:\n[a-z_]+:|\Z)", fm)
    if m:
        span = re.search(r'source_span:\s*"(.*?)"', m.group(1))
        span = span.group(1) if span else None
    if not span:
        c = re.search(r'citation:\s*"(.*?)"', fm)
        span = c.group(1) if c else "—"
    desc = ""
    md = re.search(r"## 描述\s*\n+\*\*中文：\*\*\s*(.+)", text)
    if md:
        desc = re.sub(r"\[S1[^\]]*\]", "", md.group(1)).strip()
    cards.append({
        "id": ku,
        "dir": path.parent.name,
        "slug": path.stem,
        "title": fget(fm, "title") or path.stem,
        "name_en": fget(fm, "name_en") or "",
        "type": fget(fm, "type") or "?",
        "evidence_status": fget(fm, "evidence_status") or "?",
        "confidence": fget(fm, "confidence") or "?",
        "created": fget(fm, "created") or "",
        "updated": fget(fm, "updated") or "",
        # 章节来源：模板页眉据此显示覆盖范围，避免把「第 1–3 章」写死在第 4 章入库后过时
        "chapter": (re.search(r'chapter_id:\s*"([^"]+)"', fm).group(1)
                    if re.search(r'chapter_id:\s*"([^"]+)"', fm) else ""),
        "span": span,
        "desc": desc[:220],
    })

# ---------- 2) 结构层 ----------
def parse_members(path, key):
    """解析 `- <key>: "id"` 后面跟的 note/role。"""
    text = path.read_text(encoding="utf-8")
    fm = frontmatter(text)
    out = []
    cur = None
    for line in fm.split("\n"):
        m = re.match(rf'^\s*-\s*{key}:\s*"(.*?)"\s*$', line)
        if m:
            cur = {"id": m.group(1), "note": "", "role": ""}
            out.append(cur)
            continue
        if cur is None:
            continue
        m = re.match(r'^\s+(role|note):\s*"(.*?)"\s*$', line)
        if m:
            cur[m.group(1)] = m.group(2)
    return out


topics = []
for path in sorted((STRUCT / "topics").glob("*.md")):
    fm = frontmatter(path.read_text(encoding="utf-8"))
    text = path.read_text(encoding="utf-8")
    rq = re.search(r"## 研究问题\s*\n+(.+)", text)
    topics.append({
        "id": fget(fm, "id"),
        "title": fget(fm, "title"),
        "layer": "topic",
        "research_question": rq.group(1).strip() if rq else "",
        "members": parse_members(path, "ku"),
    })

themes = []
for path in sorted((STRUCT / "themes").glob("*.md")):
    fm = frontmatter(path.read_text(encoding="utf-8"))
    themes.append({
        "id": fget(fm, "id"),
        "title": fget(fm, "title"),
        "layer": "theme",
        "members": parse_members(path, "id"),
    })

dims = []
for path in sorted((STRUCT / "dimensions").glob("*.md")):
    fm = frontmatter(path.read_text(encoding="utf-8"))
    dims.append({
        "id": fget(fm, "id"),
        "title": fget(fm, "title"),
        "layer": "dimension",
        "members": parse_members(path, "id"),
    })

domains = []
for path in sorted((STRUCT / "domains").glob("*.md")):
    fm = frontmatter(path.read_text(encoding="utf-8"))
    domains.append({
        "id": fget(fm, "id"),
        "title": fget(fm, "title"),
        "layer": "domain",
        "members": parse_members(path, "id"),
    })

# ---------- 3) 关系层 ----------
rel = json.loads(RELS.read_text(encoding="utf-8"))
edges = [{
    "id": e["relation_id"],
    "s": e["subject"],
    "p": e["predicate"],
    "o": e["object"],
    "scope": e.get("claim_scope", ""),
    "confidence": e.get("confidence", ""),
    "span": e.get("source_span", ""),
    "source": e.get("source_id", ""),
    "evidence": e.get("evidence", ""),
} for e in rel["edges"]]

# ---------- 4) 证据行数 ----------
ev_count = {}
for path in EVID.glob("**/*.md"):
    for line in path.read_text(encoding="utf-8").split("\n"):
        if line.startswith("| evd-"):
            cells = [c.strip() for c in line.split("|")[1:-1]]
            if len(cells) >= 2:
                ev_count[cells[1]] = ev_count.get(cells[1], 0) + 1
for c in cards:
    c["evidence_count"] = ev_count.get(c["id"], 0)

# ---------- 5) 归属关系：每张卡的主归属 + 辅助归属 ----------
card_ids = {c["id"] for c in cards}
topic_ids = {t["id"] for t in topics}
member_of = {}   # ku -> [topic_id]
for t in topics:
    for m in t["members"]:
        if m["id"] not in card_ids:
            continue
        member_of.setdefault(m["id"], []).append(t["id"])

primary = {}
aux = []
for ku, ts in member_of.items():
    primary[ku] = ts[0]
    for extra in ts[1:]:
        aux.append({"ku": ku, "topic": extra})

unmounted = sorted(card_ids - set(member_of))

# 关系端点缺失自检
dangling = [e for e in edges if e["s"] not in card_ids or e["o"] not in card_ids]

# 生成日期从卡片自身的 updated 派生，不写死：写死的日期在图谱顶栏显示，加章后不会自己变。
# 取全库最晚的 updated（不是运行时间），因为本图谱描述的是这批卡片，不是这次运行。
latest_updated = max((c.get("updated") or "" for c in cards), default="") or "unknown"

data = {
    "generated": latest_updated,
    "source_root": "my-agent/knowledge",
    "domain": domains[0] if domains else None,
    "dimensions": dims,
    "themes": themes,
    "topics": topics,
    "cards": cards,
    "edges": edges,
    "primary": primary,
    "aux": aux,
    "unmounted": unmounted,
    "stats": {
        "cards": len(cards),
        "topics": len(topics),
        "themes": len(themes),
        "dimensions": len(dims),
        "domains": len(domains),
        "edges": len(edges),
        "memberships": sum(len(v) for v in member_of.values()),
        "aux": len(aux),
        "unmounted": len(unmounted),
        "evidence_rows": sum(ev_count.values()),
        "chapters": sorted({c["chapter"] for c in cards if c["chapter"]}),
        "by_type": {t: sum(1 for c in cards if c["type"] == t)
                    for t in sorted({c["type"] for c in cards})},
        "dangling_edges": len(dangling),
    },
}

OUT.parent.mkdir(exist_ok=True)
OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")

print(json.dumps(data["stats"], ensure_ascii=False, indent=1))
print("topics:", [(t["title"], len(t["members"])) for t in topics])
print("dangling edges:", [(e["id"]) for e in dangling])
if unmounted:
    print("未挂载:", unmounted)
