"""Add download links under each map on the built website.

Usage: map_downloads.py SITE_FOLDER BASE_PATH

Each map (a PNG on its own line in a README or page) gets two downloads: the
original, and a smaller file made here with pngquant. The smaller files only
exist on the website, so the repository holds each map once.
"""
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import unquote, urljoin

SITE = Path(sys.argv[1]).resolve()
BASE = sys.argv[2].rstrip("/") + "/"
MAP = re.compile(r'<p><img [^>]*?src="([^"]+\.png)"[^>]*></p>')


def size(path):
    kb = path.stat().st_size / 1000
    return f"{kb / 1000:.1f} MB" if kb >= 1000 else f"{kb:.0f} KB"


def downloads(src, page):
    """The links for one map. Makes its smaller file the first time."""
    url = urljoin(BASE + page.relative_to(SITE).as_posix(), src)
    original = SITE / unquote(url)[len(BASE):]
    small = original.with_name(original.stem + "-small.png")
    if not small.exists():
        subprocess.run(["pngquant", "--speed", "1", "--output", small, original], check=True)
    # Every subject has a concept-map.png, so name the saved file after its subject too.
    folder = "years-7-to-12" if original.parent == SITE else original.parent.name.lower()
    name = f"{folder}-{original.stem}"
    return (
        '<p class="downloads">Download this map: '
        f'<a href="{url}" download="{name}.png">Original ({size(original)})</a> '
        f'<a href="{url[:-4]}-small.png" download="{name}-small.png">Smaller file ({size(small)})</a></p>'
    )


count = 0
for page in sorted(SITE.rglob("*.html")):
    text = page.read_text(encoding="utf-8")
    text, found = MAP.subn(lambda m: m[0] + "\n" + downloads(m[1], page), text)
    if found:
        page.write_text(text, encoding="utf-8")
        count += found
if not count:
    sys.exit("::error::No maps were found, so no download links were added.")
print(f"Added download links under {count} maps.")
