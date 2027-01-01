"""Read the newest version from CHANGELOG.md.

Usage: release_notes.py CHANGELOG.md [OUTPUT_FOLDER]

With an output folder, writes version.txt, title.txt and notes.md there.
Without one, it only checks that the newest entry can be read.
"""
import re
import sys
from pathlib import Path

HEADING = re.compile(r"^## (\d+\.\d+\.\d+): (\S.*)$")


def main():
    text = Path(sys.argv[1]).read_text(encoding="utf-8")
    entries = re.split(r"^(?=## )", text, flags=re.MULTILINE)[1:]
    if not entries:
        sys.exit("::error::CHANGELOG.md has no version headings.")

    versions = []
    for entry in entries:
        heading, _, notes = entry.partition("\n")
        match = HEADING.match(heading.rstrip())
        if not match:
            sys.exit(f'::error::Write changelog headings like "## 0.1.2: Short title", not "{heading}".')
        if not notes.strip():
            sys.exit(f"::error::Version {match[1]} has no notes in CHANGELOG.md.")
        versions.append((tuple(map(int, match[1].split("."))), match, notes.strip()))

    numbers = [v[0] for v in versions]
    if numbers != sorted(set(numbers), reverse=True):
        sys.exit("::error::Put the newest version first in CHANGELOG.md, with no repeated numbers.")

    _, match, notes = versions[0]
    print(f"Newest version: {match[1]}: {match[2]}")
    if len(sys.argv) > 2:
        out = Path(sys.argv[2])
        (out / "version.txt").write_text(match[1], encoding="utf-8")
        (out / "title.txt").write_text(f"{match[1]}: {match[2]}", encoding="utf-8")
        (out / "notes.md").write_text(notes + "\n", encoding="utf-8")


main()
