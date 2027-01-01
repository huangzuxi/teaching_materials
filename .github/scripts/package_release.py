"""Make the ZIP files that are attached to a release.

Usage: package_release.py VERSION OUTPUT_FOLDER

Makes four ZIPs of the last commit: two for Windows and two for everything else,
each with the original maps or smaller ones. Windows can refuse file paths over
about 260 characters, so its ZIPs have shorter folder names, with the links
between files changed to match. Also writes downloads.md, which says which to pick.
Stops with an error if a link or image in any ZIP does not work. Needs pngquant.
"""
import os
import posixpath
import re
import subprocess
import sys
import zipfile
from pathlib import Path
from urllib.parse import unquote

SHORT = {
    "Victorian-Certificate-of-Education": "VCE",
    "Victorian-Curriculum-F-10-Version-2.0": "F-10",
}
WINDOWS_LIMIT = 140  # Leaves about 120 characters for where the ZIP is extracted.
LINK = re.compile(r"(\]\()(<[^>]+>|[^)\s]+)(\))")
NAV_PATH = re.compile(r"^(\s*path: /)(.+)(/)$", re.MULTILINE)


def read_files():
    """Every file in the last commit, as {path: contents}."""
    listed = subprocess.run(["git", "ls-tree", "-r", "-z", "--name-only", "HEAD"], check=True, capture_output=True)
    names = listed.stdout.decode().split("\0")[:-1]
    return {n: subprocess.run(["git", "show", f"HEAD:{n}"], check=True, capture_output=True).stdout for n in names}


def short_folders(names):
    """{folder: shorter folder}. "Unit-1-Title" becomes "Unit-1", unless two folders would share it."""
    folders = {str(p) for n in names for p in Path(n).parents if str(p) != "."}
    result = {}
    for folder in sorted(folders, key=lambda f: f.count("/")):
        parent, name = posixpath.split(folder)
        number = re.match(r"(Unit|AOS)-\d+(?=-)", name)
        short = SHORT.get(name, name)
        if number:
            siblings = [f for f in folders if posixpath.dirname(f) == parent and posixpath.basename(f).startswith(number[0] + "-")]
            short = number[0] if len(siblings) == 1 else name
        result[folder] = posixpath.join(result.get(parent, ""), short)
    if len(set(result.values())) != len(result):
        sys.exit("::error::Two folders would get the same short name in the Windows ZIP.")
    return result


def links(text):
    """The links to files in this project, as (match, path, heading)."""
    for m in LINK.finditer(text):
        path, hash_, heading = m[2].strip("<>").partition("#")
        if path and not re.match(r"[a-z]+:|\{|/", path):
            yield m, unquote(path), hash_ + heading


def for_windows(files):
    folders = short_folders(files)

    def move(path):
        folder, name = posixpath.split(path)
        return posixpath.join(folders[folder], name) if folder else name

    moved = {}
    for old, data in files.items():
        new = move(old)
        if old.endswith(".md"):
            text, out, at = data.decode(), "", 0
            for m, path, heading in links(text):
                target = posixpath.normpath(posixpath.join(posixpath.dirname(old), path))
                target = folders.get(target) or move(target)
                link = posixpath.relpath(target, posixpath.dirname(new) or ".") + ("/" if path.endswith("/") else "")
                link = f"<{link}{heading}>" if m[2].startswith("<") else link + heading
                out, at = out + text[at:m.start()] + m[1] + link + m[3], m.end()
            data = (out + text[at:]).encode()
        elif old == "_data/navigation.yml":
            data = NAV_PATH.sub(lambda m: m[1] + folders[m[2]] + m[3], data.decode()).encode()
        moved[new] = data
    longest = max(moved, key=len)
    if len(longest) > WINDOWS_LIMIT:
        sys.exit(f"::error::This path is too long for the Windows ZIP ({len(longest)} characters, limit {WINDOWS_LIMIT}): {longest}")
    return moved


def check(files, label):
    known = set(files) | {str(p) for n in files for p in Path(n).parents}
    for name, data in files.items():
        if name.endswith(".md"):
            for _, path, _ in links(data.decode()):
                if posixpath.normpath(posixpath.join(posixpath.dirname(name), path)) not in known:
                    sys.exit(f"::error::In the {label} ZIP, {name} links to something that does not exist: {path}")
    for m in NAV_PATH.finditer(files["_data/navigation.yml"].decode()):
        if m[2] not in known:
            sys.exit(f"::error::In the {label} ZIP, _data/navigation.yml names a folder that does not exist: {m[2]}")


def smaller(data):
    return subprocess.run(["pngquant", "--speed", "1", "-"], input=data, check=True, capture_output=True).stdout


def main():
    version, out = sys.argv[1], Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    original = read_files()
    small = {n: smaller(d) if n.endswith("-map.png") or "-map-" in n and n.endswith(".png") else d for n, d in original.items()}

    rows = []
    for system, label in (("windows", "Windows"), ("mac-and-others", "Mac, iPad, Chromebook, Android or Linux")):
        for maps, files in (("original-maps", original), ("smaller-maps", small)):
            if system == "windows":
                files = for_windows(files)
            check(files, f"{system} {maps}")
            path = out / f"teaching-materials-{version}-{system}-{maps}.zip"
            with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
                for name in sorted(files):
                    z.writestr(name, files[name])
            size = f"{os.path.getsize(path) / 1e6:.1f} MB"
            rows.append(f"| {label} | {maps.replace('-', ' ').capitalize()} | `{path.name}` | {size} |")
            print(f"{path.name}: {size}, {len(files)} files, longest path {max(map(len, files))} characters")

    (out / "downloads.md").write_text("\n".join([
        "", "## Which download to choose", "",
        "| Your device | Maps | File | Size |", "|---|---|---|---|", *rows, "",
        "All four have the same materials. The smaller maps are the same width, with slightly simplified colours. "
        "The Windows files have shorter folder names, because Windows can refuse very long ones.", "",
        'GitHub adds the two "Source code" files by itself. You don\'t need them.', "",
    ]), encoding="utf-8")


main()
