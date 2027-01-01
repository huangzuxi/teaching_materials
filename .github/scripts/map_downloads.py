"""Add download links under each map on the built website.

Usage: map_downloads.py SITE_FOLDER BASE_PATH

Each map (a PNG on its own line in a README or page) gets two downloads: the
original, and a smaller file made here with pngquant. The smaller files only
exist on the website, so the repository holds each map once.

A list item such as <li data-map="/path/map.png">Name</li> gets the same two
downloads beside its name, without showing the map. The home page uses this.
"""
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import unquote, urljoin

SITE = Path(sys.argv[1]).resolve()
BASE = sys.argv[2].rstrip("/") + "/"
MAP = re.compile(r'<p><img [^>]*?src="([^"]+\.png)"[^>]*></p>')
CHOICE = re.compile(r'<li data-map="([^"]+\.png)">([^<]+)</li>')


def size(path):
    kb = path.stat().st_size / 1000
    return f"{kb / 1000:.1f} MB" if kb >= 1000 else f"{kb:.0f} KB"


def links(src, page, about=""):
    """The two links for one map. Makes its smaller file the first time."""
    url = urljoin(BASE + page.relative_to(SITE).as_posix(), src)
    original = SITE / unquote(url)[len(BASE):]
    small = original.with_name(original.stem + "-small.png")
    if not small.exists():
        subprocess.run(["pngquant", "--speed", "1", "--output", small, original], check=True)
    # Every subject has a concept-map.png, so name the saved file after its subject too.
    folder = "years-7-to-12" if original.parent == SITE else original.parent.name.lower()
    name = f"{folder}-{original.stem}"
    if folder.startswith("progression-maps"):
        name = f"{original.stem}-progression-map"
    label = f' aria-label="{about}, {{}}"' if about else ""
    big, little = f"Original ({size(original)})", f"Smaller file ({size(small)})"
    return (
        f'<a href="{url}" download="{name}.png"{label.format(big)}>{big}</a> '
        f'<a href="{url[:-4]}-small.png" download="{name}-small.png"{label.format(little)}>{little}</a>'
    )


def downloads(src, page):
    return f'<p class="downloads">Download this map: {links(src, page)}</p>'


def choice(src, name, page):
    return f'<li><span>{name}</span> <span class="downloads">{links(src, page, name)}</span></li>'


count = 0
for page in sorted(SITE.rglob("*.html")):
    text = page.read_text(encoding="utf-8")
    text, found = MAP.subn(lambda m: m[0] + "\n" + downloads(m[1], page), text)
    text, chosen = CHOICE.subn(lambda m: choice(m[1], m[2], page), text)
    found += chosen
    if found:
        page.write_text(text, encoding="utf-8")
        count += found
if not count:
    sys.exit("::error::No maps were found, so no download links were added.")
print(f"Added download links for {count} maps.")
