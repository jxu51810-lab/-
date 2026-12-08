"""validate.py — 卡片格式校验（手册 §14、§08-quality）

校验：类型/子类/元数据/内容节/来源登记/关系谓词受控/domain-range/双向一致性。
只校验契约，不判类型对错、不判关系成立与否。
用法：python 05-scripts/validate.py [--quiet]
退出码：0 = 无 error；1 = 有 error
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _kds  # noqa: E402

REQUIRED_META = ["title", "name_en", "type", "sources", "created", "updated"]
REQUIRED_SECTIONS = ["描述", "知识主体", "来源语境", "关系"]
LINK_RE = re.compile(r"\[([^\]]+)\]\(([^)]+)\)")


def check() -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warns: list[str] = []
    types = _kds.taxonomy()
    dir2type = _kds.dir_to_type()
    reg = _kds.registry()["sources"]
    pdata = _kds.predicates()
    preds = pdata["predicates"]

    fwd = {v["label"]: k for k, v in preds.items() if v.get("label")}
    rev = {v["inverse_label"]: k for k, v in preds.items() if v.get("inverse_label") and not v.get("reflexive")}

    cards = _kds.load_cards()
    by_slug = {c.slug: c for c in cards}
    asserted: dict[tuple, str] = {}

    for card in cards:
        where = card.ku_id

        for key in REQUIRED_META:
            if key not in card.meta or card.meta[key] in (None, "", []):
                errors.append(f"{where}: 缺少必填元数据 `{key}`")

        t = card.declared_type
        if t and t not in types:
            errors.append(f"{where}: `type: {t}` 不在 15 类内")
        expected = dir2type.get(card.type_dir)
        if t and expected and t != expected:
            errors.append(f"{where}: type 与目录不一致（目录应放 {expected}）")

        for src in card.meta.get("sources") or []:
            for key in ("citation", "location", "doc_id"):
                if not src.get(key):
                    errors.append(f"{where}: sources[] 缺少 `{key}`")
            doc_id = src.get("doc_id")
            if doc_id and doc_id not in reg:
                errors.append(f"{where}: 来源 `{doc_id}` 未在 registry.yml 登记")

        for name in REQUIRED_SECTIONS:
            if name not in card.sections:
                errors.append(f"{where}: 缺少内容节 `## {name}`")

        desc = card.sections.get("描述", "")
        if desc and not ("**中文：**" in desc and "**English:**" in desc):
            warns.append(f"{where}: 描述节未见中英双语标记")

        if card.meta.get("sub_type"):
            warns.append(f"{where}: 填了 sub_type，但受控子类表缺失（G-03），该值不可校验")

        for rel in card.relations():
            label = rel["predicate_label"]
            if label in fwd:
                pred, subject, obj = fwd[label], card.ku_id, None
            elif label in rev:
                pred, subject, obj = rev[label], None, card.ku_id
            else:
                errors.append(f"{where}: 关系谓词「{label}」未列入 predicates.yml（G-01）")
                continue

            spec = preds[pred]
            if not spec.get("enabled", True):
                errors.append(f"{where}: 谓词 `{pred}` 已停用，不得使用")
                continue

            m = LINK_RE.search(rel["target_raw"])
            if not m:
                errors.append(f"{where}: 关系「{label}」缺少指向对方卡的链接")
                continue
            target = by_slug.get(Path(m.group(2)).stem)
            if target is None:
                errors.append(f"{where}: 关系「{label}」的目标卡 `{m.group(2)}` 不存在")
                continue

            s = card if subject else target
            o = target if subject else card
            if s.declared_type not in spec["domain"]:
                errors.append(
                    f"{where}: `{pred}` 主体类型 {s.declared_type} 不在 domain {spec['domain']}"
                )
            if o.declared_type not in spec["range"]:
                errors.append(
                    f"{where}: `{pred}` 客体类型 {o.declared_type} 不在 range {spec['range']}"
                )
            asserted[(s.ku_id, pred, o.ku_id)] = where

            if not re.search(r"\[S\d+[，,]\s*L\d+\]", rel["target_raw"]):
                warns.append(f"{where}: 关系「{label}」行末无来源引注")

    # 双向一致性：同一对节点以同一谓词互指，说明两端都写了正向标签
    for (s, p, o) in list(asserted):
        if (o, p, s) in asserted and s != o:
            errors.append(
                f"关系双向冲突：{s} 与 {o} 以 `{p}` 互指；应一端写正向标签、一端写反向标签"
            )

    return errors, warns


def main() -> int:
    errors, warns = check()
    quiet = "--quiet" in sys.argv
    if not quiet:
        for w in warns:
            print(f"WARN  {w}")
    for e in errors:
        print(f"ERROR {e}")
    print(f"\nvalidate: {len(errors)} error / {len(warns)} warning")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
