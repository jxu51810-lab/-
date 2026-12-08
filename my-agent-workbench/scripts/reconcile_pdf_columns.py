#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""PDF 原件 vs MinerU markdown —— 覆盖缺口核对器（v2，按栏 + k-gram）

问题背景
    《世界设计史》的 PDF 是双栏排版，且存在 block 换栏页
    （左上半→右上半→左下半→右下半）。MinerU 按行序提取，
    会整段丢弃某栏的文本、或把两处不同栏位的句子强行缝合。
    靠肉眼逐章比对不可持续，故做成本脚本。

v1 为何弃用
    v1 用 get_text("blocks") 逐块检测。但该扫描件的文本层是「一行一块」，
    单块归一化后仅约 20 字，被最小长度阈值滤掉，只剩 27 块 / 841 字，
    且把 OCR 噪声（Milfbrd WolpofT vs Milford Wolpoff）误报为缺口。

v2 做法
    1. 按「页 → 栏」把该栏所有文本块合并成一整段（顺序无关紧要，
       因为后续检测不依赖段序）。
    2. 用 k-gram（默认 12 字）在 MinerU 归一化全文里做集合查找，
       逐个位置标记「该字符是否出现在 MinerU 中」。
    3. 连续未覆盖且长度 ≥ min_run（默认 25 字）的区间判为缺口。
       单个 OCR 错字只会造成约 k 字长的未覆盖区，低于阈值，不会误报。
    4. 缺口按字符偏移回溯到 PDF 的块坐标（页码/栏/ y），
       并在 MinerU 中找插入锚点。

归一化
    只保留 中日韩字符 / 英文字母 / 数字，丢弃全部空白与标点，
    消除「，／,」「“／"」等标点差异造成的伪缺口。

边界
    只读、只报告。不修改 PDF 与 markdown，不产出知识元或裁决。
    报告中的 anchor 为字符偏移动算结果，供人工复核，不构成自动修复。

用法
    python reconcile_pdf_columns.py \
        --pdf   "<...>/5第1章史前时代.pdf" \
        --mineru "02-sources/<doc-id>/original.md" \
        --doc-id 2026-mineru-ch01-prehistoric \
        --out reports/pdf-column-reconciliation-ch01.json

退出码
    0 = 核对完成；2 = 输入或依赖错误
"""

from __future__ import annotations

import argparse
import bisect
import json
import re
import sys
from pathlib import Path

# ---------------------------------------------------------------- 依赖


def load_pymupdf():
    try:
        import pymupdf  # 1.24+ 新包名
        return pymupdf
    except ImportError:
        pass
    try:
        import fitz  # 旧包名
        return fitz
    except ImportError:
        sys.exit("错误：需要 pymupdf。请用带 pymupdf 的解释器运行，或 pip install pymupdf")


# ---------------------------------------------------------------- 归一化

_DROP = re.compile(r"[^\u4e00-\u9fff\u3400-\u4dbfA-Za-z0-9]")


def norm(text: str) -> str:
    return _DROP.sub("", text)


# 页眉页脚：不参与检测
_NOISE_LINE = [
    re.compile(r"^世界设计史\s*\d?$"),
    re.compile(r"^第\s*\d+\s*章\s*\S*$"),
    re.compile(r"^\d{1,4}$"),
]
# 图注 / 版权行：措辞与 MinerU 差异大，单独剔除避免伪缺口
_CAPTION_HINT = re.compile(r"^(图\s*\d|版权信息|Z\s*\d|Fig)")

KGRAM = 12
MIN_RUN = 25


# ---------------------------------------------------------------- MinerU 侧


class MineruText:
    def __init__(self, path: Path):
        self.path = path
        self.lines = path.read_text(encoding="utf-8").splitlines()
        chunks, self.line_starts, offset = [], [], 0
        for idx, line in enumerate(self.lines, start=1):
            n = norm(line)
            if n:
                self.line_starts.append((offset, idx))
                chunks.append(n)
                offset += len(n)
        self.norm = "".join(chunks)
        self._offsets = [x[0] for x in self.line_starts]
        self.kg = {
            self.norm[i : i + KGRAM] for i in range(max(0, len(self.norm) - KGRAM + 1))
        }

    def find(self, needle: str) -> int:
        return self.norm.find(needle)

    def offset_to_line(self, offset: int) -> int:
        if not self._offsets:
            return 0
        i = max(bisect.bisect_right(self._offsets, offset) - 1, 0)
        return self.line_starts[i][1]

    def snippet(self, offset: int, width: int = 36) -> str:
        lo = max(0, offset - width // 2)
        return self.norm[lo : lo + width]


# ---------------------------------------------------------------- PDF 侧


def build_columns(pdf_path: Path):
    """按「页 → 栏」合并文本块，返回列级条目。

    每个条目记录其包含的块（含 y 坐标），以便缺口回溯定位。
    """
    fitz = load_pymupdf()
    doc = fitz.open(str(pdf_path))
    cols = []
    for pno in range(doc.page_count):
        page = doc[pno]
        mid = page.rect.width / 2.0
        raw = [b for b in page.get_text("blocks") if b[6] == 0 and b[4].strip()]
        for side, sel in (
            ("left", [b for b in raw if (b[0] + b[2]) / 2.0 < mid]),
            ("right", [b for b in raw if (b[0] + b[2]) / 2.0 >= mid]),
        ):
            sel.sort(key=lambda b: (b[1], b[0]))
            pieces, spans = [], []  # spans: (start, end, y, raw_text)
            cursor = 0
            for b in sel:
                text = b[4].replace("\n", "").strip()
                if not text:
                    continue
                if any(p.match(text) for p in _NOISE_LINE):
                    continue
                if _CAPTION_HINT.match(text):
                    continue
                n = norm(text)
                if not n:
                    continue
                pieces.append(n)
                spans.append((cursor, cursor + len(n), round(b[1], 1), text))
                cursor += len(n)
            if not pieces:
                continue
            cols.append(
                {
                    "page": pno + 1,
                    "column": side,
                    "norm": "".join(pieces),
                    "spans": spans,
                }
            )
    doc.close()
    return cols


# ---------------------------------------------------------------- 检测


def page_layout(pdf_path: Path):
    """输出每页左右栏的 y 范围，并标出「栏中部孤立短标题」这一换栏征兆。

    为什么不用「满页双栏」当判据：正常正文页本来就是满页双栏，
    该判据会把几乎所有页都标红（实测第1章 6 页、第2章 15 页），失去区分度。

    真正的换栏征兆是：某栏的**中部或下部**出现孤立短标题块。
    正常小节标题出现在栏首或段落之间；而分块换栏页（如第 9 页）
    会把「•参考文献」「文献综述」压在左栏 y=506 / 543，
    其上方仍是上一内容块（洞穴绘画）的正文——这才是可判的异常。
    """
    fitz = load_pymupdf()
    doc = fitz.open(str(pdf_path))
    rows = []
    for pno in range(doc.page_count):
        page = doc[pno]
        mid, height = page.rect.width / 2.0, page.rect.height
        raw = [b for b in page.get_text("blocks") if b[6] == 0 and b[4].strip()]

        def side_info(bs):
            bs = sorted(bs, key=lambda b: (b[1], b[0]))
            if not bs:
                return None
            ys = [b[1] for b in bs]
            suspects = []
            for idx, b in enumerate(bs):
                t = b[4].replace("\n", "").strip()
                n = norm(t)
                if not n or len(n) >= 15:
                    continue
                if b[1] < height * 0.45 or b[1] > height * 0.92:
                    continue
                if any(p.match(t) for p in _NOISE_LINE):
                    continue
                if _CAPTION_HINT.match(t):
                    continue
                # 行末残块排除：以标点开头（跨行被切断的尾部）
                if re.match(r"^[。，、；：？！）)]", t):
                    continue
                # 信号一：带项目符号/井号的标题
                is_symbol_title = bool(re.match(r"^[•·\-#]", t))
                # 信号二：无标点纯词，且**前一块以句末标点收尾**（段落边界）
                prev_body_ended = False
                if idx > 0:
                    prev_t = bs[idx - 1][4].replace("\n", "").strip()
                    prev_body_ended = bool(re.search(r"[。！？；]$", prev_t))
                is_plain_title = (
                    is_symbol_title
                    or (
                        prev_body_ended
                        and 3 <= len(n) <= 12
                        and not re.search(r"[。，、；：？！（）()“”「」]", t)
                    )
                )
                if is_plain_title:
                    suspects.append({"y": round(b[1], 1), "text": t})
            return {
                "y_min": round(min(ys), 1),
                "y_max": round(max(ys), 1),
                "blocks": len(bs),
                "mid_column_short_blocks": suspects,
            }

        l = side_info([b for b in raw if (b[0] + b[2]) / 2.0 < mid])
        r = side_info([b for b in raw if (b[0] + b[2]) / 2.0 >= mid])
        suspects = []
        for side, info in (("left", l), ("right", r)):
            if info:
                for s in info["mid_column_short_blocks"]:
                    suspects.append({"column": side, **s})
        hint = None
        if suspects:
            hint = (
                "栏中部出现孤立短标题块（"
                + "、".join(f"{s['column']}@{s['y']}「{s['text'][:12]}」" for s in suspects)
                + "）：该页可能是分块换栏，阅读序不一定是「左栏读完读右栏」，需人工确认"
            )
        rows.append(
            {
                "page": pno + 1,
                "page_height": round(height, 1),
                "left": l,
                "right": r,
                "hint": hint,
            }
        )
    doc.close()
    return rows


def uncovered_runs(col_norm: str, kg: set[str], k: int = KGRAM, min_run: int = MIN_RUN):
    """返回未覆盖区间列表 [(lo, hi), ...]，仅保留长度 >= min_run 的。"""
    n = len(col_norm)
    if n < k:
        return []
    covered = bytearray(n)
    for i in range(n - k + 1):
        if col_norm[i : i + k] in kg:
            covered[i : i + k] = b"\x01" * k
    runs, i = [], 0
    while i < n:
        if not covered[i]:
            j = i
            while j < n and not covered[j]:
                j += 1
            if j - i >= min_run:
                runs.append((i, j))
            i = j
        else:
            i += 1
    return runs


def blocks_for_range(col: dict, lo: int, hi: int):
    out = []
    for (s, e, y, text) in col["spans"]:
        if e <= lo or s >= hi:
            continue
        out.append({"y": y, "text_head": text[:28]})
    return out


def locate_anchor(col_norm: str, lo: int, hi: int, m: MineruText):
    """为缺口找 MinerU 中的插入位置。

    先用缺口前文（lo 之前最多 15 字）定位 → 说明「此处之后缺」；
    再用缺口后文（hi 之后最多 15 字）定位 → 说明「此处之前应接」。
    """
    info = {}
    pre = col_norm[max(0, lo - 15) : lo]
    if len(pre) >= 8:
        off = m.find(pre)
        if off >= 0:
            info["prev_context_ends_at_line"] = m.offset_to_line(off + len(pre) - 1)
            info["prev_context_snippet"] = m.snippet(off + len(pre) - 1)
    post = col_norm[hi : hi + 15]
    if len(post) >= 8:
        off = m.find(post)
        if off >= 0:
            info["next_context_starts_at_line"] = m.offset_to_line(off)
            info["next_context_snippet"] = m.snippet(off)
    if not info:
        info["note"] = "前后文在 MinerU 中均未命中，需人工翻查 PDF"
    return info


def run(pdf_path: Path, mineru_path: Path, doc_id: str):
    m = MineruText(mineru_path)
    cols = build_columns(pdf_path)

    gaps = []
    total_chars = 0
    for col in cols:
        total_chars += len(col["norm"])
        for lo, hi in uncovered_runs(col["norm"], m.kg):
            gaps.append(
                {
                    "pdf_page": col["page"],
                    "pdf_column": col["column"],
                    "char_offset_in_column": lo,
                    "missing_chars": hi - lo,
                    "missing_text": col["norm"][lo:hi],
                    "pdf_blocks_spanned": blocks_for_range(col, lo, hi),
                    "anchor": locate_anchor(col["norm"], lo, hi, m),
                }
            )

    fitz = load_pymupdf()
    doc = fitz.open(str(pdf_path))
    pages = doc.page_count
    doc.close()

    missing_total = sum(g["missing_chars"] for g in gaps)
    return {
        "doc_id": doc_id,
        "pdf": {"path": str(pdf_path), "pages": pages},
        "mineru": {
            "path": str(mineru_path),
            "norm_chars": len(m.norm),
            "lines": len(m.lines),
        },
        "params": {"kgram": KGRAM, "min_run_chars": MIN_RUN},
        "summary": {
            "columns_checked": len(cols),
            "gaps_found": len(gaps),
            "pdf_norm_chars": total_chars,
            "missing_norm_chars": missing_total,
            "coverage_ratio": round(1 - missing_total / total_chars, 4) if total_chars else None,
        },
        "gaps": sorted(gaps, key=lambda g: -g["missing_chars"]),
        "layout_map": page_layout(pdf_path),
        "boundary_note": (
            "只读核对结果，不含知识元、claim、relation 或语义裁决。"
            "missing_text 为 PDF 原件归一化后的逐字片段，未改写、未润色。"
            "anchor 由字符偏移动算，仅供人工定位，不构成自动修复。"
            "图注、版权行、页眉页码已剔除，不参与检测。"
            "注意：gaps 只覆盖「文本丢失」；「错位/缝合」不在此列，"
            "须结合 layout_map 中 hint 非空的页人工复核。"
        ),
    }


# ---------------------------------------------------------------- CLI


def main(argv=None):
    ap = argparse.ArgumentParser(description="PDF 原件 vs MinerU markdown 覆盖缺口核对（v2）")
    ap.add_argument("--pdf", required=True)
    ap.add_argument("--mineru", required=True)
    ap.add_argument("--doc-id", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args(argv)

    pdf_path, mineru_path = Path(args.pdf), Path(args.mineru)
    for p in (pdf_path, mineru_path):
        if not p.exists():
            sys.exit(f"错误：找不到输入文件 {p}")

    report = run(pdf_path, mineru_path, args.doc_id)

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    s = report["summary"]
    print(f"[{report['doc_id']}] 栏 {s['columns_checked']} 个，缺口 {s['gaps_found']} 处")
    print(
        f"  PDF 归一化 {s['pdf_norm_chars']} 字，"
        f"MinerU 缺失 {s['missing_norm_chars']} 字，覆盖率 {s['coverage_ratio']}"
    )
    for g in report["gaps"]:
        a = g["anchor"]
        pos = (
            a.get("prev_context_ends_at_line")
            or a.get("next_context_starts_at_line")
            or "?"
        )
        print(
            f"  - p{g['pdf_page']}/{g['pdf_column']} 缺 {g['missing_chars']} 字 "
            f"→ MinerU 定位行 {pos}"
        )
        print(f"      {g['missing_text'][:60]}")
    print(f"报告：{out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
