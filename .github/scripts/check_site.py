"""Check the built website before it is published.

Usage: check_site.py SITE_FOLDER BASE_PATH

Stops the publish if a page has no title or heading, or if a link, image, font,
style sheet or script on this website does not exist. Warns about pages that
cannot be reached from the home page. Links to other websites are not checked,
because another website being down should not stop ours from updating.
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

SITE = Path(sys.argv[1]).resolve()
BASE = sys.argv[2].rstrip("/") + "/"
HOST = "https://huangzuxi.github.io"


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.ids, self.title, self.h1, self._in = [], set(), "", "", None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.ids.update(v for v in (attrs.get("id"), attrs.get("name")) if v)
        for name in ("href", "src"):
            if attrs.get(name) is not None:
                self.links.append(attrs[name])
        if tag in ("title", "h1"):
            self._in = tag

    def handle_endtag(self, tag):
        if tag == self._in:
            self._in = None

    def handle_data(self, data):
        if self._in == "title":
            self.title += data
        elif self._in == "h1":
            self.h1 += data


def url_of(path):
    url = BASE + path.relative_to(SITE).as_posix()
    return url.removesuffix("index.html")


def find(url_path):
    """The built file that GitHub Pages serves for a path, or None."""
    if not (url_path + "/").startswith(BASE):
        return None
    target = SITE / url_path[len(BASE):]
    for option in (target, target / "index.html", target.with_name(target.name + ".html")):
        if option.is_file():
            return option
    return None


def main():
    pages = {}
    for path in sorted(SITE.rglob("*.html")):
        pages[path] = Page()
        pages[path].feed(path.read_text(encoding="utf-8"))

    home = SITE / "index.html"
    if home not in pages:
        sys.exit("::error::The website has no home page.")

    problems, leads_to = [], {}

    def check(source, link):
        full = urlsplit(urljoin(HOST + url_of(source), link.strip()))
        if f"{full.scheme}://{full.netloc}" != HOST or not (full.path + "/").startswith(BASE):
            return
        target = find(unquote(full.path))
        if target is None:
            problems.append(f"{url_of(source)} links to something that does not exist: {link}")
            return
        leads_to.setdefault(source, set()).add(target)
        fragment = unquote(full.fragment)
        if fragment and target in pages and fragment not in pages[target].ids:
            problems.append(f"{url_of(source)} links to a heading that does not exist: {link}")

    for path, page in pages.items():
        if not page.title.strip():
            problems.append(f"{url_of(path)} has no title")
        if not page.h1.strip():
            problems.append(f"{url_of(path)} has no main heading")
        for link in page.links:
            check(path, link)
    for path in SITE.rglob("*.css"):
        for link in re.findall(r"url\(\s*['\"]?([^'\")]+)", path.read_text(encoding="utf-8")):
            check(path, link)

    seen, queue = {home}, [home]
    while queue:
        for target in leads_to.get(queue.pop(), ()):
            if target in pages and target not in seen:
                seen.add(target)
                queue.append(target)
    # Folders above the subjects have pages but no tab, on purpose, so skip those.
    above = {folder for path in seen for folder in path.parent.parents}
    for path in pages:
        if path not in seen and path.parent not in above:
            print(f"::warning::{url_of(path)} cannot be reached from the home page. Does _data/navigation.yml need updating?")

    for problem in problems:
        print(f"::error::{problem}")
    if problems:
        sys.exit(1)
    print(f"Checked {len(pages)} pages. All links within the website work.")


main()
