import re
from pathlib import Path
from typing import Optional

import markdown as md_lib

CONTENT_ROOT = Path(__file__).resolve().parent.parent / "content"

ALLOWED_MODULES = {"big", "more", "different", "long"}


def read_posts(module: str) -> list[dict]:
    folder = CONTENT_ROOT / module
    if not folder.is_dir():
        return []

    posts = []
    for f in sorted(folder.glob("*.md")):
        raw = f.read_text(encoding="utf-8")
        title = ""
        summary = ""

        headings = re.findall(r"^#\s+(.+)$", raw, re.MULTILINE)
        if headings:
            title = headings[0].strip()

        body_start = 0
        heading_match = re.search(r"^#\s+.+$", raw, re.MULTILINE)
        if heading_match:
            body_start = heading_match.end()
        body = raw[body_start:].strip()

        if body:
            paragraphs = [p.strip() for p in body.split("\n\n") if p.strip()]
            if paragraphs:
                summary = paragraphs[0].replace("\n", " ").strip()
                if len(summary) > 200:
                    summary = summary[:200] + "..."

        posts.append(
            {
                "id": int(f.stem.split("-")[0]) if f.stem.split("-")[0].isdigit() else hash(str(f)),
                "title": title or f.stem,
                "summary": summary,
                "slug": f.stem,
            }
        )

    return posts


def read_post_content(module: str, slug: str) -> Optional[dict]:
    if module not in ALLOWED_MODULES:
        return None

    slug = Path(slug).name
    file_path = CONTENT_ROOT / module / f"{slug}.md"
    if not file_path.is_file():
        return None

    raw = file_path.read_text(encoding="utf-8")

    headings = re.findall(r"^#\s+(.+)$", raw, re.MULTILINE)
    title = headings[0].strip() if headings else slug

    html = md_lib.markdown(raw, extensions=["extra", "toc"])

    return {"title": title, "slug": slug, "html": html}
