"""Встраивает содержимое assets/icons/sprite.svg в HTML-страницы HW4.

Спрайт остаётся отдельным файлом-источником, но каждая страница получает его
копию сразу после <body>, между маркерами:

    <!-- sprite:start -->
    <svg class="svg-sprite" ...>...</svg>
    <!-- sprite:end -->

Повторный запуск обновляет встроенный спрайт, не трогая остальную разметку.
"""

from __future__ import annotations

import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SPRITE = ROOT / "assets" / "icons" / "sprite.svg"
PAGES = sorted(ROOT.glob("*.html"))
START, END = "<!-- sprite:start -->", "<!-- sprite:end -->"


def local_name(tag: str) -> str:
    return tag.rsplit("}", 1)[-1]


def children(element: ET.Element, name: str) -> list[ET.Element]:
    return [child for child in element if local_name(child.tag) == name]


def sprite_markup() -> str:
    root = ET.parse(SPRITE).getroot()
    lines = ['<svg class="svg-sprite" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">']
    for symbol in children(root, "symbol"):
        sid = symbol.attrib["id"]
        lines.append(f'  <symbol id="{sid}" viewBox="{symbol.attrib["viewBox"]}">')
        for path in children(symbol, "path"):
            extra = "".join(
                f' {key}="{path.attrib[key]}"' for key in path.attrib if key != "d"
            )
            lines.append(f'    <path d="{path.attrib["d"]}"{extra} />')
        lines.append("  </symbol>")
    lines.append("</svg>")
    return "\n".join(lines)


def inline(page: Path, block: str) -> None:
    text = page.read_text(encoding="utf-8")
    if START in text and END in text:
        pattern = re.compile(re.escape(START) + r".*?" + re.escape(END), re.S)
        indented = "\n".join("    " + line for line in block.split("\n"))
        text = pattern.sub(lambda _: f"{START}\n{indented}\n    {END}", text)
    else:
        anchor = "<body"
        body_open = text.index(">", text.index(anchor)) + 1
        indented = "\n".join("    " + line for line in block.split("\n"))
        text = (
            text[:body_open]
            + f"\n    {START}\n{indented}\n    {END}"
            + text[body_open:]
        )
    page.write_text(text, encoding="utf-8", newline="\n")


def main() -> int:
    block = sprite_markup()
    for page in PAGES:
        inline(page, block)
        print("inlined sprite ->", page.name)
    return 0


if __name__ == "__main__":
    sys.exit(main())
