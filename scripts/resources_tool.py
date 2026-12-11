#!/usr/bin/env python3
"""Maintain resources/: add entries to category files and check them for problems.

Each category is a Markdown file in resources/ (e.g. front-end-development.md)
with a '# Title' and '## Subsection' headings containing entries of the form
'- [Name](url) Short description'.

Usage:
  python3 scripts/resources_tool.py categories          # list category files and subsections
  python3 scripts/resources_tool.py check               # format, duplicates and local paths
  python3 scripts/resources_tool.py check --online      # also test each URL over HTTP
  python3 scripts/resources_tool.py add front-end-development "Design" \\
      "https://example.com" "Name" "Short description"

Standard library only.
"""

import argparse
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

RESOURCES = Path(__file__).resolve().parent.parent / "resources"
INDEX = "README.md"

ENTRY_RE = re.compile(r"^- \[(?P<name>[^\]]+)\]\((?P<url>[^)\s]+)\)(?P<desc>.*)$")
LINK_RE = re.compile(r"\[[^\]]*\]\((?P<target>[^)\s]+)\)")
CODE_RE = re.compile(r"`[^`]*`")
HEADING_RE = re.compile(r"^(?P<level>#{1,6})\s+(?P<title>.+?)\s*$")


def category_files():
    return sorted(p for p in RESOURCES.glob("*.md") if p.name != INDEX)


def category_path(category):
    name = category if category.endswith(".md") else f"{category}.md"
    path = RESOURCES / name
    if not path.exists() or path.name == INDEX:
        available = ", ".join(p.stem for p in category_files())
        sys.exit(f"Category not found: {category!r}. Available: {available}")
    return path


def read_lines(path):
    return path.read_text(encoding="utf-8").splitlines()


def rel(path):
    return path.relative_to(RESOURCES.parent)


def check(online):
    problems = []
    seen_urls = {}
    for path in [RESOURCES / INDEX, *category_files()]:
        lines = read_lines(path)
        is_index = path.name == INDEX
        for n, line in enumerate(lines, 1):
            where = f"{rel(path)}:{n}"
            if not is_index and line.startswith("- ["):
                m = ENTRY_RE.match(line)
                if not m:
                    problems.append(
                        f"{where}: malformed entry, expected '- [Name](url) description'"
                    )
                else:
                    url = m.group("url")
                    if not m.group("desc").strip():
                        problems.append(
                            f"{where}: missing description for {m.group('name')!r}"
                        )
                    if url in seen_urls:
                        problems.append(
                            f"{where}: duplicate URL also at {seen_urls[url]}: {url}"
                        )
                    seen_urls.setdefault(url, where)

            for lm in LINK_RE.finditer(CODE_RE.sub("", line)):
                target = lm.group("target")
                if target.startswith(("#", "mailto:", "tel:")):
                    continue
                if re.match(r"^https?://", target):
                    continue
                if target.startswith("./") or not re.match(r"^[a-z]+:", target):
                    local = (path.parent / target.split("#")[0]).resolve()
                    if not local.exists():
                        problems.append(f"{where}: local path does not exist: {target}")
                    continue
                problems.append(f"{where}: unsupported link target: {target}")

    if online:
        for url, where in seen_urls.items():
            if not url.startswith("http"):
                continue
            status = probe(url)
            if status is not None:
                problems.append(f"{where}: {status}: {url}")

    if problems:
        print("\n".join(problems))
        print(f"\n{len(problems)} problem(s) found.")
        return 1
    print(f"OK: {len(seen_urls)} unique links, no problems found.")
    return 0


def probe(url):
    """Return None if the URL responds with <400, else a short error string."""
    req = urllib.request.Request(
        url, method="HEAD", headers={"User-Agent": "resources-tool/1.0"}
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            return None if resp.status < 400 else f"HTTP {resp.status}"
    except urllib.error.HTTPError as e:
        if e.code in (403, 405):  # some servers reject HEAD; retry with GET
            return _probe_get(url)
        return f"HTTP {e.code}"
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        return f"unreachable ({getattr(e, 'reason', e)})"


def _probe_get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "resources-tool/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            return None if resp.status < 400 else f"HTTP {resp.status}"
    except urllib.error.HTTPError as e:
        return f"HTTP {e.code}"
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        return f"unreachable ({getattr(e, 'reason', e)})"


def add(category, subsection, url, name, description):
    path = category_path(category)
    lines = read_lines(path)
    wanted = subsection.lstrip("#").strip().lower()

    sub_idx = None
    for i, line in enumerate(lines):
        m = HEADING_RE.match(line)
        if m and m.group("level") == "##" and m.group("title").lower() == wanted:
            sub_idx = i
            break
    if sub_idx is None:
        sys.exit(f"Subsection {subsection!r} not found in {rel(path)}")

    insert_at = sub_idx + 1
    for i in range(sub_idx + 1, len(lines)):
        if HEADING_RE.match(lines[i]):
            break
        if lines[i].startswith("- ["):
            insert_at = i + 1
    if insert_at == sub_idx + 1:  # empty subsection: keep a blank line after heading
        lines.insert(insert_at, "")
        insert_at += 1

    entry = f"- [{name}]({url}) {description}".rstrip()
    lines.insert(insert_at, entry)
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Added to {rel(path)} > {subsection} (line {insert_at + 1}): {entry}")
    return 0


def categories():
    for path in category_files():
        print(f"{path.stem}")
        for n, line in enumerate(read_lines(path), 1):
            m = HEADING_RE.match(line)
            if m and m.group("level") == "##":
                print(f"  L{n}: {m.group('title')}")
    return 0


def main():
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_check = sub.add_parser("check", help="validate entries and links")
    p_check.add_argument(
        "--online", action="store_true", help="also test URLs over HTTP"
    )

    p_add = sub.add_parser("add", help="add an entry under a category subsection")
    p_add.add_argument("category", help="category file name, e.g. 'roadmaps'")
    p_add.add_argument("subsection", help="'## ' heading title, e.g. 'Design'")
    p_add.add_argument("url")
    p_add.add_argument("name")
    p_add.add_argument("description")

    sub.add_parser("categories", help="list category files and subsections")

    args = parser.parse_args()
    if args.cmd == "check":
        return check(args.online)
    if args.cmd == "add":
        return add(
            args.category, args.subsection, args.url, args.name, args.description
        )
    return categories()


if __name__ == "__main__":
    sys.exit(main())
