"""Read the newest version from CHANGELOG.md.

Usage: release_notes.py CHANGELOG.md [OUTPUT_FOLDER]
       release_notes.py CHANGELOG.md --newer-than OLD_CHANGELOG.md

With an output folder, writes version.txt, title.txt and notes.md there.
Without one, it only checks that the newest entry can be read.
With --newer-than, it also checks that the newest version is higher than the
newest one in the old changelog.
"""
import re
import sys
from pathlib import Path

HEADING = re.compile(r"^## (\d+\.\d+\.\d+): (\S.*)$")


def newest(path):
    """Check every heading, then return the newest version's number, heading and notes."""
    text = Path(path).read_text(encoding="utf-8")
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

    return versions[0]


def main():
    number, match, notes = newest(sys.argv[1])
    print(f"Newest version: {match[1]}: {match[2]}")
    if sys.argv[2:3] == ["--newer-than"]:
        old_number, old, _ = newest(sys.argv[3])
        if number <= old_number:
            sys.exit(
                f"::error::Every merge into main needs a new release number. CHANGELOG.md still starts at {match[1]}, "
                f"and main is at {old[1]}. Ask Nick which number to use, then add it to the top."
            )
    elif len(sys.argv) > 2:
        out = Path(sys.argv[2])
        (out / "version.txt").write_text(match[1], encoding="utf-8")
        (out / "title.txt").write_text(f"{match[1]}: {match[2]}", encoding="utf-8")
        (out / "notes.md").write_text(notes + "\n", encoding="utf-8")


main()
