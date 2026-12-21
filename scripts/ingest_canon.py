#!/usr/bin/env python3
"""
NOOSPHERIC ARCHIVE // AUTOMATED CANON INGESTION SCRIPT (RO-001)
Extracts verbatim chapters from plain-text or DOCX-exported manuscripts into
modular offline-safe JS files + companion JSON manifest & SHA-256 checksums.
Zero AI rewriting. Preserves exact prose, headers, and order.
"""
import os
import re
import json
import html as html_lib
import hashlib

def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()

def count_words(html_str: str) -> int:
    plain = re.sub(r"<[^>]+>", " ", html_str)
    return len(re.findall(r"\b\w+\b", plain))

def format_paragraphs(para_lines):
    blocks = []
    for line in para_lines:
        s = line.strip()
        if not s:
            continue
        esc = html_lib.escape(s)
        if (s.startswith("+++") or s.startswith("++")) and (
            s.endswith("+++") or s.endswith("++") or "LOG" in s or "SECTION" in s
        ):
            blocks.append(f'<div class="prose-quote">{esc}</div>')
        elif s.startswith(">"):
            blocks.append(f'<div class="prose-quote">{esc}</div>')
        elif s == ". . .":
            blocks.append('<p class="prose-break">• &nbsp; • &nbsp; •</p>')
        else:
            blocks.append(f"<p>{esc}</p>")
    return "\n".join(blocks)

def extract_short_label(full_title: str, part_num: int) -> str:
    if "//" in full_title:
        tail = full_title.split("//")[-1].strip()
        if len(tail) > 54:
            tail = tail[:51].rstrip() + "..."
        return f"Part {part_num}: {tail}"
    return f"Part {part_num}: {full_title[:50]}"

def parse_ss2_raw(raw_text: str):
    lines = raw_text.splitlines()
    part_re = re.compile(r"^Part\s+(\d+):\s*(.+)$")
    parts = []
    cur = None

    for line in lines:
        s = line.strip()
        m = part_re.match(s)
        if m:
            if cur:
                parts.append(cur)
            pnum = int(m.group(1))
            ptitle = m.group(2).strip()
            cid = f"VFB-S02-P{pnum:02d}"
            is_mature = pnum in (4, 21, 26)
            cur = {
                "id": cid,
                "season": "SEASON 2",
                "seasonKey": "ss2",
                "arcNum": 1,
                "arc": "SS2 // VOID-FORGE BASTION — SEASON 2 (UNCENSORED)",
                "partNum": pnum,
                "label": extract_short_label(ptitle, pnum),
                "meta": f"ID: {cid} // SOURCE: SS2 VOID-FORGE BASTION (CANON // UNCENSORED)",
                "title": ptitle,
                "contentWarning": "18+ MATURE" if is_mature else "",
                "lines": [],
            }
            continue
        if cur is not None:
            cur["lines"].append(line)

    if cur:
        parts.append(cur)

    result = []
    for ch in parts:
        html_body = format_paragraphs(ch["lines"])
        result.append({
            "id": ch["id"],
            "season": ch["season"],
            "seasonKey": ch["seasonKey"],
            "arcNum": ch["arcNum"],
            "arc": ch["arc"],
            "partNum": ch["partNum"],
            "label": ch["label"],
            "meta": ch["meta"],
            "title": ch["title"],
            "contentWarning": ch["contentWarning"],
            "wordCount": count_words(html_body),
            "sha256": sha256_text(html_body),
            "html": html_body,
        })
    return result

def write_chapter_js(filepath: str, chapter_obj: dict):
    payload = json.dumps(chapter_obj, ensure_ascii=False, indent=2)
    js_content = (
        f"/* AUTO-GENERATED CANON MODULE // {chapter_obj['id']} // DO NOT EDIT MANUALLY */\n"
        f"window.ARCHIVE_LOAD_CHAPTER({json.dumps(chapter_obj['id'])}, {payload});\n"
    )
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(js_content)

if __name__ == "__main__":
    print("ingest_canon.py ready for batch execution.")
