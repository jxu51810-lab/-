"""Extract text from a PDF with pypdf and write a line-addressable Markdown file.

This is a machine transcription, not a MinerU extraction. It preserves page
markers and a page-to-line map, but does not reconstruct headings, captions,
tables, or images.
"""

import json
import sys
from pathlib import Path

sys.path.insert(0, r"E:\本地知识库\my-agent\.tools\python-libs")
from pypdf import PdfReader  # noqa: E402


def main() -> int:
    if len(sys.argv) != 4:
        print("usage: extract_pdf_text.py <pdf> <out.md> <page-map.json>")
        return 2

    pdf_path = Path(sys.argv[1])
    out_path = Path(sys.argv[2])
    map_path = Path(sys.argv[3])

    reader = PdfReader(str(pdf_path))
    lines = [
        "# 第3章 古典时期和早期拜占庭",
        "",
        "<!-- 机器转写：pypdf 7.2.0；不是 MinerU，未校对图像、图注与版式。 -->",
        "",
    ]
    page_map = []
    empty_pages = 0

    for page_number, page in enumerate(reader.pages, start=1):
        text = (page.extract_text() or "").replace("\r\n", "\n").replace("\r", "\n").strip()
        start = len(lines) + 1
        lines.append(f"<!-- page {page_number} -->")
        if text:
            lines.extend(text.split("\n"))
        else:
            empty_pages += 1
            lines.append(f"[无可用文本层：第 {page_number} 页]")
        lines.append("")
        end = len(lines)
        page_map.append({"page": page_number, "line_start": start, "line_end": end})

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    map_path.write_text(
        json.dumps(
            {
                "pdf": str(pdf_path),
                "pages": len(reader.pages),
                "empty_text_pages": empty_pages,
                "page_map": page_map,
            },
            ensure_ascii=False,
            indent=2,
        )
        + "\n",
        encoding="utf-8",
        newline="\n",
    )
    print(f"pages={len(reader.pages)} empty_text_pages={empty_pages} lines={len(lines)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
