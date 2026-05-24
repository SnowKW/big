import re
from pathlib import Path
from typing import Optional, List

import markdown as md_lib

MODULE_ROOT = Path(__file__).resolve().parent.parent
ALLOWED_MODULES = {"big", "more", "different", "long"}


def list_module_files(module: str) -> List[dict]:
    if module not in ALLOWED_MODULES:
        return []
    folder = MODULE_ROOT / module
    if not folder.is_dir():
        return []

    files = []
    for f in sorted(folder.iterdir()):
        if f.is_file() and not f.name.startswith("."):
            ext = f.suffix.lower()
            files.append(
                {
                    "name": f.name,
                    "ext": ext,
                    "is_markdown": ext == ".md",
                }
            )
    return files


def read_markdown_file(module: str, filename: str) -> Optional[dict]:
    if module not in ALLOWED_MODULES:
        return None
    filename = Path(filename).name
    file_path = MODULE_ROOT / module / filename
    if not file_path.is_file() or file_path.suffix.lower() != ".md":
        return None

    raw = file_path.read_text(encoding="utf-8")
    headings = re.findall(r"^#\s+(.+)$", raw, re.MULTILINE)
    title = headings[0].strip() if headings else filename
    html = md_lib.markdown(raw, extensions=["extra", "toc"])
    return {"title": title, "filename": filename, "html": html}


def get_file_path(module: str, filename: str) -> Optional[Path]:
    if module not in ALLOWED_MODULES:
        return None
    filename = Path(filename).name
    file_path = MODULE_ROOT / module / filename
    if not file_path.is_file():
        return None
    return file_path
