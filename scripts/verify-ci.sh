#!/usr/bin/env bash
# engineering-standard v1: local and CI verification
set -euo pipefail
cd "$(dirname "$0")/.."

python3 - "public" <<'PY'
from html.parser import HTMLParser
from pathlib import Path
from sys import argv
from urllib.parse import unquote, urlsplit

root = Path(argv[1]).resolve()
class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.source = source
        self.tags = set()

    def handle_starttag(self, tag, pairs):
        self.tags.add(tag)
        attrs = dict(pairs)
        url = attrs.get("src") or (attrs.get("href") if tag in ("a", "link") else None)
        if not url:
            return
        parsed = urlsplit(url)
        if parsed.scheme or parsed.netloc or not parsed.path:
            return
        path = unquote(parsed.path)
        target = ((root if path.startswith("/") else self.source.parent) / path.lstrip("/")).resolve()
        if not target.is_relative_to(root):
            raise SystemExit(f"Reference leaves the site in {self.source}: {path}")
        if target.is_dir():
            target /= "index.html"
        if not target.is_file():
            raise SystemExit(f"Missing local file in {self.source}: {path}")

if not (root / "index.html").is_file():
    raise SystemExit("Missing homepage")
for file in root.rglob("*.html"):
    if "node_modules" in file.parts or ".git" in file.parts:
        continue
    page = Page(file)
    page.feed(file.read_text(encoding="utf-8"))
    page.close()
    if not {"html", "title", "body"} <= page.tags:
        raise SystemExit(f"Incomplete page: {file}")
    print(f"Checked {file.relative_to(root)} and its local resources")
PY
git ls-files -z -- 'public/*.js' | while IFS= read -r -d '' file; do
  node --check "$file"
done
