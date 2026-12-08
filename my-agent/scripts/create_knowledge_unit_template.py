#!/usr/bin/env python3
"""Generate an empty, type-specific knowledge-unit template."""

import argparse
import json
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
SCHEMA_PATH = ROOT / "knowledge-types" / "knowledge-unit-schema.json"


def load_schema() -> dict[str, Any]:
    with SCHEMA_PATH.open("r", encoding="utf-8") as schema_file:
        schema = json.load(schema_file)
    if not isinstance(schema.get("types"), dict) or not schema["types"]:
        raise ValueError(f"Schema has no types: {SCHEMA_PATH}")
    return schema


def render_template(unit_type: str, schema: dict[str, Any]) -> str:
    type_schema = schema["types"].get(unit_type)
    if type_schema is None:
        raise ValueError(f"Unknown knowledge-unit type: {unit_type}")

    metadata = schema["required_metadata"]
    lines = [
        "<!-- 空白模板，不是知识元记录；仅填写有来源支持且适用的内容。 -->",
        f"> 类型模板：{type_schema['label_zh']}（`{unit_type}`）。字段是内容提示，不是全量必填清单。",
        "",
        "---",
    ]
    for field in metadata:
        if field == "type":
            lines.append(f"type: {unit_type}")
        elif field == "sources":
            lines.append("sources: []")
        elif field == "source_count":
            lines.append("source_count: 0")
        else:
            lines.append(f'{field}: ""')
    lines.extend(
        [
            "---",
            "",
            "## 描述",
            "",
            "<依据真实材料说明对象身份与边界；没有材料时保持空白。>",
            "",
            "## 核心内容",
            "",
            f"> 内容重点：{type_schema['content_focus']}。",
            "",
            "| 字段 | 有来源支持的内容 | 来源定位 |",
            "|---|---|---|",
        ]
    )
    lines.extend(f"| `{field}` |  |  |" for field in type_schema["fields"])
    lines.extend(
        [
            "",
            "## 参考文献",
            "",
            "<仅记录实际使用并可追溯的来源；不要虚构引用或定位。>",
            "",
        ]
    )
    return "\n".join(lines)


def main() -> int:
    schema = load_schema()
    parser = argparse.ArgumentParser(
        description="按知识元类型生成空白 Markdown 模板，不生成知识事实。"
    )
    parser.add_argument("type", nargs="?", help="知识元类型")
    parser.add_argument("--output", type=Path, help="模板输出路径")
    parser.add_argument("--force", action="store_true", help="允许覆盖已有文件")
    parser.add_argument("--list-types", action="store_true", help="列出支持的类型")
    args = parser.parse_args()

    if args.list_types:
        for unit_type, details in schema["types"].items():
            print(f"{unit_type}\t{details['label_zh']}")
        return 0

    if args.type is None or args.output is None:
        parser.error("type 和 --output 必须同时提供；也可使用 --list-types")

    if args.type not in schema["types"]:
        parser.error(f"不支持的类型：{args.type}")

    output = args.output.resolve()
    if output.exists() and not args.force:
        parser.error(f"输出文件已存在（如需覆盖请传入 --force）：{output}")

    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(render_template(args.type, schema), encoding="utf-8", newline="\n")
    print(f"已生成空白模板：{output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
