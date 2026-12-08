#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""候选裁决工作表生成器（机械准备，不含裁决）

职责边界（重要）
    本脚本只做「机械准备」，不做任何语义裁决：
      - 提取候选原文、行号、上下文
      - 按 mention_kind 机械分组
      - 检测完全同名的疑似重复
    不判断某候选是否构成知识元、属于哪一类、标准名称是什么。
    「类型建议」列只是 mention_kind → 8 类 的机械映射提示，
    明确标注为非结论，裁决权在人。

输入
    --doc-id     文档标识（对应 02-sources/<doc-id>/ 与 03-processing/<doc-id>/）
    --ledger     候选账本路径（默认 03-processing/<doc-id>/candidate-ledger.jsonl）
    --original   原文快照路径（默认 02-sources/<doc-id>/original.md）
    --out-md     输出 markdown 工作表
    --out-json   输出机读工作表（后续可回填裁决）

输出
    Markdown：便于逐条阅读与批注
    JSON    ：便于脚本回填裁决结果（decision 字段留空待填）

用法
    python build_review_sheet.py --doc-id 2026-mineru-ch01-prehistoric \
        --out-md 04-knowledge/review/ch01-candidate-review-sheet.md \
        --out-json 04-knowledge/review/ch01-candidate-review.json
"""

from __future__ import annotations

import argparse
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

# mention_kind → 8 类 的机械映射提示（非裁决）
KIND_HINT = {
    "proper_noun": "person / institution / place / work / publication（需人判）",
    "quoted_term": "term（待确认是否为设计史专有概念）",
    "dated_statement": "event（待确认是否为独立事件）",
    "bibliographic_entry": "publication（书目条目，待确认是否入 KU）",
    "procedure_term": "procedure（待确认是否为工艺过程）",
    "heading_text": "通常非 KU（章节标题）",
    "figure_reference": "通常非 KU（图引用）",
}

GROUP_ORDER = [
    ("proper_noun", "A · 专名（proper_noun）"),
    ("quoted_term", "B · 引号术语（quoted_term）"),
    ("dated_statement", "C · 年代陈述（dated_statement）"),
    ("bibliographic_entry", "D · 书目条目（bibliographic_entry）"),
    ("procedure_term", "E · 过程术语（procedure_term）"),
    ("heading_text", "F · 标题文本（heading_text）"),
    ("figure_reference", "G · 图引用（figure_reference）"),
]

_PUNCT = re.compile(r"[\s，。、；：？！“”‘’（）()《》〈〉·\-—…,.!?:;\"']")


def norm_key(s: str) -> str:
    return _PUNCT.sub("", s).lower()


def load(ledger: Path, original: Path):
    rows = [json.loads(l) for l in ledger.read_text(encoding="utf-8").splitlines() if l.strip()]
    lines = original.read_text(encoding="utf-8").splitlines()
    return rows, lines


def context_of(lines, line_no: int, before: int = 34, after: int = 34) -> str:
    """取该行前后文，用于人工判断该提及的实际含义。"""
    idx = line_no - 1
    if idx < 0 or idx >= len(lines):
        return ""
    cur = lines[idx]
    prev = lines[idx - 1] if idx > 0 else ""
    nxt = lines[idx + 1] if idx + 1 < len(lines) else ""
    ctx = (prev[-before:] if prev else "") + "⟨" + cur + "⟩" + (nxt[:after] if nxt else "")
    return ctx.replace("|", "｜")


def build(rows, lines):
    # 机械重复检测：归一化后同名
    by_key = defaultdict(list)
    for r in rows:
        q = r["payload"].get("observed_quote") or ""
        by_key[norm_key(q)].append(r["candidate_id"])
    dup_map = {cid: ids for ids in by_key.values() if len(ids) > 1 for cid in ids}

    items = []
    for r in rows:
        p = r["payload"]
        ref = (r.get("evidence_refs") or [{}])[0]
        ln = ref.get("line_start") or p.get("source_line")
        kind = p.get("mention_kind") or "unknown"
        quote = p.get("observed_quote") or ""
        items.append(
            {
                "candidate_id": r["candidate_id"],
                "source_line": ln,
                "mention_kind": kind,
                "observed_quote": quote,
                "context": context_of(lines, ln) if isinstance(ln, int) else "",
                "kind_hint": KIND_HINT.get(kind, "未映射（需人判）"),
                "possible_duplicate_of": [x for x in dup_map.get(r["candidate_id"], []) if x != r["candidate_id"]] or None,
                "decision": {
                    "verdict": None,          # ku / not_ku / merge_into
                    "ku_type": None,
                    "canonical_name_zh": None,
                    "canonical_name_en": None,
                    "merge_into": None,
                    "note": None,
                    "decided_by": None,
                    "decided_at": None,
                },
            }
        )
    return items


def to_markdown(doc_id: str, items, kind_counts) -> str:
    out = []
    out.append(f"# 候选裁决工作表 · {doc_id}")
    out.append("")
    out.append("> 本表由 `scripts/build_review_sheet.py` 机械生成，**不含任何裁决**。")
    out.append("> 「类型提示」列只是 `mention_kind → 8 类` 的机械映射，**不是结论**。")
    out.append("> 裁决请填在 JSON 的 `decision` 字段，或直接在表内批注。")
    out.append("")
    out.append(f"- 候选总数：**{len(items)}**")
    out.append(
        "- 按 mention_kind 分布："
        + "、".join(f"{k} {v}" for k, v in kind_counts.most_common())
    )
    dup = [i for i in items if i["possible_duplicate_of"]]
    out.append(f"- 机械检测到的完全同名候选：**{len(dup)}** 条（仅同名，未判是否同一实体）")
    out.append("")
    out.append("## 裁决用词表")
    out.append("")
    out.append("| verifier 填 | 含义 |")
    out.append("|---|---|")
    out.append("| `ku` | 构成知识元，须填 ku_type 与规范名 |")
    out.append("| `not_ku` | 不构成知识元（标题、泛指、纯图引用等） |")
    out.append("| `merge_into` | 与既有候选同一实体，须填 merge_into |")
    out.append("")
    out.append("`ku_type` 取值限定 8 类：person / institution / place / work / publication / term / procedure / event")
    out.append("")

    groups = defaultdict(list)
    for it in items:
        groups[it["mention_kind"]].append(it)

    for key, title in GROUP_ORDER:
        g = groups.get(key)
        if not g:
            continue
        out.append(f"## {title} · {len(g)} 条")
        out.append("")
        out.append("| # | ID | 行 | 原文 | 上下文 | 类型提示 | 同名 | 裁决 |")
        out.append("|---|---|---|---|---|---|---|---|")
        for n, it in enumerate(g, 1):
            q = it["observed_quote"].replace("|", "｜")
            ctx = it["context"].replace("|", "｜")
            if len(ctx) > 92:
                ctx = ctx[:92] + "…"
            dup = ", ".join(it["possible_duplicate_of"]) if it["possible_duplicate_of"] else ""
            out.append(
                f"| {n} | {it['candidate_id']} | L{it['source_line']} | {q} | {ctx} | {it['kind_hint']} | {dup} |  |"
            )
        out.append("")

    # 未分组的 kind
    other = {k: v for k, v in groups.items() if k not in dict(GROUP_ORDER)}
    for key, g in other.items():
        out.append(f"## 其他 · {key} · {len(g)} 条")
        out.append("")
        out.append("| # | ID | 行 | 原文 | 上下文 | 类型提示 | 同名 | 裁决 |")
        out.append("|---|---|---|---|---|---|---|---|")
        for n, it in enumerate(g, 1):
            out.append(
                f"| {n} | {it['candidate_id']} | L{it['source_line']} | "
                f"{it['observed_quote'].replace('|','｜')} | | 未映射 | |  |"
            )
        out.append("")

    out.append("---")
    out.append("")
    out.append("## 边界声明")
    out.append("")
    out.append("- 本表所有内容均为原文提及的机械整理，**没有一条被认定为知识元**。")
    out.append("- `possible_duplicate_of` 仅表示归一化后字面完全相同，**不代表同一实体**；")
    out.append("  中英文对译（如「能人」/「Homo habilis」）不会被此规则检出，需人工判断。")
    out.append("- 本表不修改任何 `02-sources/` 或 `03-processing/` 下的已冻结工件。")
    return "\n".join(out) + "\n"


def main(argv=None):
    ap = argparse.ArgumentParser(description="生成候选裁决工作表（机械准备）")
    ap.add_argument("--doc-id", required=True)
    ap.add_argument("--ledger", default=None)
    ap.add_argument("--original", default=None)
    ap.add_argument("--out-md", required=True)
    ap.add_argument("--out-json", required=True)
    args = ap.parse_args(argv)

    root = Path(__file__).resolve().parent.parent
    ledger = Path(args.ledger) if args.ledger else root / "03-processing" / args.doc_id / "candidate-ledger.jsonl"
    original = Path(args.original) if args.original else root / "02-sources" / args.doc_id / "original.md"

    for p in (ledger, original):
        if not p.exists():
            raise SystemExit(f"错误：找不到 {p}")

    rows, lines = load(ledger, original)
    items = build(rows, lines)
    kind_counts = Counter(i["mention_kind"] for i in items)

    md = to_markdown(args.doc_id, items, kind_counts)
    out_md, out_json = Path(args.out_md), Path(args.out_json)
    out_md.parent.mkdir(parents=True, exist_ok=True)
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_md.write_text(md, encoding="utf-8")

    payload = {
        "doc_id": args.doc_id,
        "generated_by": "scripts/build_review_sheet.py",
        "generated_at_note": "机械准备工件，不含裁决",
        "candidate_total": len(items),
        "kind_counts": dict(kind_counts),
        "boundary_note": (
            "本文件为机械整理，decision 字段全部为 null。"
            "kind_hint 仅为 mention_kind 到 8 类的机械映射提示，不构成类型裁决。"
        ),
        "items": items,
    }
    out_json.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"[{args.doc_id}] 候选 {len(items)} 条 → {out_md.name} / {out_json.name}")
    print("  mention_kind:", dict(kind_counts))
    print(f"  同名候选: {sum(1 for i in items if i['possible_duplicate_of'])} 条")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
