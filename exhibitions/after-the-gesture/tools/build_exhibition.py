#!/usr/bin/env python3
"""Build the portable exhibition and deterministic download package.

Python's standard library is sufficient. The artworks themselves need only a
browser. Sources are embedded as exact UTF-8 strings, never rewritten or wrapped
in an iframe. A saved artwork therefore has the same bytes as its source file.
"""

from __future__ import annotations

import hashlib
import html
import json
import re
import zipfile
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
BASELINE = "79f8ce21884125179d5106976edf2714322e5920"
WORKS = (
    "works/living/borrowed_rooms.html",
    "works/living/the_dividing_ridge.html",
    "works/living/the_unfinished_canopy.html",
    "works/material/the_plate_remembers.html",
    "works/material/a_country_of_sediment.html",
    "works/material/the_mending_line.html",
    "works/narrative/the_unsaid.html",
    "works/narrative/parallax_commons.html",
    "works/narrative/rooms_for_leaving.html",
)
MARKER = "<!-- PORTABLE_PAYLOAD -->"


class Dependencies(HTMLParser):
    """Reject file or network assets that would break an isolated artwork."""

    def __init__(self) -> None:
        super().__init__()
        self.external: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        references: list[str | None] = []
        if tag in {"script", "img", "iframe", "audio", "video", "source"}:
            references.append(values.get("src"))
        if tag == "video":
            references.append(values.get("poster"))
        if tag == "link" and "stylesheet" in (values.get("rel") or "").split():
            references.append(values.get("href"))
        for value in references:
            if value and not value.startswith(("data:", "blob:", "#")):
                self.external.append(value)


def identity(data: bytes) -> dict[str, str | int]:
    prefix = f"blob {len(data)}\0".encode("ascii")
    return {
        "bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
        "git_blob": hashlib.sha1(prefix + data).hexdigest(),
    }


def make_portable(index: str, sources: dict[str, str]) -> str:
    if index.count(MARKER) != 1:
        raise ValueError("The catalogue must contain one portable payload marker")
    documents = {
        file: (ROOT / file).read_text(encoding="utf-8")
        for file in sorted(set(re.findall(r'href=[\"\']([A-Z_]+\.md)[\"\']', index)))
    }

    def add_download(match: re.Match[str]) -> str:
        anchor = match.group(0)
        file = re.search(r'href="(works/[^\"]+\.html)"', anchor).group(1)
        title = re.search(r"<title>(.*?)</title>", sources[file], flags=re.I | re.S).group(1).split(" — ")[0]
        label = html.escape("Save " + html.unescape(title) + " as HTML", quote=True)
        return anchor + f'<a class="save" aria-label="{label}" href="{file}" download="{Path(file).name}">Save HTML ↓</a>'

    opening_files = re.findall(r'<a\b[^>]*class="open"[^>]*href="(works/[^"]+\.html)"[^>]*>', index)
    if len(opening_files) != 9 or set(opening_files) != set(WORKS):
        raise ValueError("Opening links must name each retained work exactly once")
    portable, links = re.subn(r'<a\b[^>]*class="open"[^>]*>.*?</a>', add_download, index)
    if links != 9:
        raise ValueError("The catalogue must offer one opening link for each work")
    portable = re.sub(
        r'<p data-keeping>.*?</p>',
        '<p>Use “Save HTML” to keep any artwork for a new encounter. Move that file to another folder and open it in a browser. '
        'Keep this catalogue open while visiting its artwork tabs. Use Save HTML for a copy you can reopen independently. '
        'Choices last while the artwork remains open. Reloading or its fresh-start control begins again.</p>',
        portable,
    )

    def local_link(match: re.Match[str]) -> str:
        file = match.group(2)
        if file not in sources and file not in documents:
            raise ValueError(f"Unknown local catalogue link: {file}")
        return f'href="#work-opening" data-file="{html.escape(file, quote=True)}"'

    portable = re.sub(r'href=([\"\'])(works/[^\"\']+\.html|[A-Z_]+\.md)\1', local_link, portable)
    # HTML's script tokenizer sees closing tags even in JSON strings. Escaping
    # every less-than character preserves the source after JSON.parse while
    # preventing an embedded artwork from closing its containing data element.
    payload = json.dumps({"version": 1, "works": sources, "documents": documents}, ensure_ascii=False)
    payload = payload.replace("<", "\\u003c").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
    activation = """
<script id="portable-works" type="application/json">PAYLOAD</script>
<script>
(() => {
  'use strict';
  const data = JSON.parse(document.getElementById('portable-works').textContent);
  const urls = new Map();
  // A bounded set of URLs lives with the catalogue. Each visitor-initiated link
  // opens an independent full document; no remote service or parent API exists.
  for (const [file, source] of Object.entries(data.works)) {
    urls.set(file, URL.createObjectURL(new Blob([source], {type:'text/html;charset=utf-8'})));
  }
  for (const [file, source] of Object.entries(data.documents)) {
    urls.set(file, URL.createObjectURL(new Blob([source], {type:'text/plain;charset=utf-8'})));
  }
  for (const link of document.querySelectorAll('a[data-file]')) {
    const url = urls.get(link.dataset.file);
    if (!url) throw new Error('An artwork is missing from the portable exhibition');
    link.href = url;
    if (link.dataset.file.endsWith('.md')) {
      link.download = link.dataset.file;
      link.textContent = 'Save ' + link.textContent.charAt(0).toLowerCase() + link.textContent.slice(1);
    }
  }
  document.documentElement.dataset.portable = 'ready';
  const edition = document.querySelector('[data-edition]');
  if (edition) edition.textContent = 'Portable exhibition · all nine works are contained in this file.';
})();
</script>
""".replace("PAYLOAD", payload)
    return portable.replace(MARKER, activation)


def main() -> None:
    actual = {file.relative_to(ROOT).as_posix() for file in (ROOT / "works").glob("*/*.html")}
    if actual != set(WORKS):
        raise ValueError(f"Expected exactly the nine retained artwork sources: {sorted(actual)}")

    sources: dict[str, str] = {}
    records: list[dict[str, str | int]] = []
    for file in WORKS:
        data = (ROOT / file).read_bytes()
        source = data.decode("utf-8")
        parser = Dependencies()
        parser.feed(source)
        if parser.external:
            raise ValueError(f"{file} depends on external assets: {parser.external}")
        css = "\n".join(re.findall(r"<style\b[^>]*>(.*?)</style>", source, flags=re.I | re.S))
        for reference in re.findall(r"\burl\(([^)]*)\)", css, flags=re.I):
            value = reference.strip("\"' \t\r\n")
            if value and not value.startswith(("data:", "#")):
                raise ValueError(f"CSS URL dependency in {file}: {value}")
        title = re.search(r"<title>(.*?)</title>", source, flags=re.I | re.S)
        if not title:
            raise ValueError(f"Missing document title: {file}")
        sources[file] = source
        records.append({"file": file, "title": html.unescape(title.group(1)), **identity(data)})

    index = (ROOT / "index.html").read_text(encoding="utf-8")
    portable = make_portable(index, sources)
    (ROOT / "exhibition.html").write_text(portable, encoding="utf-8", newline="")
    manifest = {
        "exhibition": "INTERACTIVE-EXHIBITION-RENAISSANCE-001",
        "title": "After the Gesture",
        "anthology_base": BASELINE,
        "artworks": records,
        "catalogues": {
            file: identity((ROOT / file).read_bytes())
            for file in ("index.html", "exhibition.html")
        },
        "rebuild": "python3 tools/build_exhibition.py",
    }
    (ROOT / "source_manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    archive = ROOT / "after-the-gesture.zip"
    files = sorted(
        file for file in ROOT.rglob("*")
        if file.is_file() and file != archive
        and not any(part.startswith(".") or part in {"__pycache__", "qa-output", "node_modules"} for part in file.relative_to(ROOT).parts)
    )
    with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as bundle:
        for file in files:
            entry = zipfile.ZipInfo("after-the-gesture/" + file.relative_to(ROOT).as_posix(), date_time=(1980, 1, 1, 0, 0, 0))
            entry.compress_type = zipfile.ZIP_DEFLATED
            entry.external_attr = 0o100644 << 16
            bundle.writestr(entry, file.read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    print(json.dumps({
        "artworks": len(records),
        "portable_bytes": (ROOT / "exhibition.html").stat().st_size,
        "archive_bytes": archive.stat().st_size,
        "archive_sha256": hashlib.sha256(archive.read_bytes()).hexdigest(),
    }, indent=2))


if __name__ == "__main__":
    main()
