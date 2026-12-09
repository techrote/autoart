#!/usr/bin/env python3
"""Build the observed-state gallery from committed evidence, using only the stdlib.

Run from any directory:
    python exhibitions/after-the-gesture/tools/build_gallery.py
    python exhibitions/after-the-gesture/tools/build_gallery.py --check

Input: evidence/selection.json, whose top-level "plates" list has nine records:
key, work, image, source_sha256, image_sha256, caption, background, invitation.
Work and image paths are relative to the exhibition directory. Extra provenance
is retained in the input; it is never rewritten by this helper.

The gallery embeds the original verified JPEG bytes. The overview SVG is a
temporary packaging intermediate under qa-output, not another artwork.
Playwright is not imported or needed here. The optional render_overview.cjs
helper can render that SVG to evidence/exhibition-overview.jpg.
"""

import argparse
import base64
import hashlib
import html
import json
import os
from pathlib import Path, PurePosixPath
import re
import stat
import struct
import sys
import tempfile
import textwrap
from html.parser import HTMLParser

EXPECTED_KEYS = {
    "rooms", "ridge", "canopy", "plate", "sediment",
    "mending", "unsaid", "parallax", "leaving",
}
DIRECTIONS = (
    ("living", "I / Living systems"),
    ("material", "II / Material consequence"),
    ("narrative", "III / Unstable readings"),
)
VOID_TAGS = {
    "area", "base", "br", "col", "embed", "hr", "img",
    "input", "link", "meta", "param", "source", "track", "wbr",
}
OLD_ABOUT = (
    "The small illustrations in this catalogue are gesture studies, not screenshots."
)
NEW_ABOUT = (
    "The plates show observed states reached during browser encounters. "
    "Each work opens afresh; the pictured arrangement records one possible encounter."
)
STYLE_ID = "observed-plate-styles"


class BuildError(Exception):
    pass


class Node:
    def __init__(self, tag, attrs, start, open_end, parent):
        self.tag = tag
        self.attrs = dict(attrs)
        self.start = start
        self.open_end = open_end
        self.close_start = open_end
        self.end = open_end
        self.parent = parent
        self.children = []

    def has_class(self, name):
        return name in (self.attrs.get("class") or "").split()

    def descendants(self):
        for child in self.children:
            yield child
            yield from child.descendants()


class Structure(HTMLParser):
    """Keep original source spans, so unrelated markup is never serialized."""

    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.source = source
        self.line_starts = [0]
        for match in re.finditer("\n", source):
            self.line_starts.append(match.end())
        self.nodes = []
        self.stack = []
        self.feed(source)
        self.close()
        if self.stack:
            raise BuildError("Unclosed HTML elements in gallery: " +
                             ", ".join(n.tag for n in self.stack[-5:]))

    def source_offset(self):
        line, column = self.getpos()
        return self.line_starts[line - 1] + column

    def handle_starttag(self, tag, attrs):
        start = self.source_offset()
        parent = self.stack[-1] if self.stack else None
        node = Node(tag, attrs, start, start + len(self.get_starttag_text()), parent)
        if parent:
            parent.children.append(node)
        self.nodes.append(node)
        if tag not in VOID_TAGS:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID_TAGS:
            self.stack.pop()

    def handle_endtag(self, tag):
        if not self.stack or self.stack[-1].tag != tag:
            raise BuildError("Unexpected closing HTML tag: " + tag)
        node = self.stack.pop()
        node.close_start = self.source_offset()
        closing_end = self.source.find(">", node.close_start)
        if closing_end < 0:
            raise BuildError("Incomplete closing HTML tag: " + tag)
        node.end = closing_end + 1


class TextOnly(HTMLParser):
    def __init__(self, fragment):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.feed(fragment)
        self.close()

    def handle_data(self, data):
        self.parts.append(data)


def plain_text(source, node):
    return " ".join("".join(TextOnly(
        source[node.open_end:node.close_start]
    ).parts).split())


def exactly_one(items, description):
    items = list(items)
    if len(items) != 1:
        raise BuildError("Expected one " + description + "; found " + str(len(items)))
    return items[0]


def ancestors(node):
    current = node.parent
    while current is not None:
        yield current
        current = current.parent


def relative_file(root, name, kind):
    if not isinstance(name, str) or not name or "\\" in name:
        raise BuildError(kind + " must be a nonempty POSIX relative path")
    path = PurePosixPath(name)
    if path.is_absolute() or ".." in path.parts:
        raise BuildError(kind + " must stay within the exhibition: " + name)
    resolved = (root / Path(*path.parts)).resolve()
    try:
        resolved.relative_to(root)
    except ValueError as exc:
        raise BuildError(kind + " escapes the exhibition: " + name) from exc
    if not resolved.is_file():
        raise BuildError(kind + " does not exist: " + name)
    return resolved


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def verified_bytes(path, expected, label):
    if not isinstance(expected, str) or not re.fullmatch(r"[0-9a-fA-F]{64}", expected):
        raise BuildError("Invalid SHA-256 for " + label)
    data = path.read_bytes()
    actual = sha256(data)
    if actual != expected.lower():
        raise BuildError(
            label + " SHA-256 mismatch: expected " + expected.lower() +
            ", found " + actual
        )
    return data


def jpeg_dimensions(data):
    """Read a JPEG frame header without decoding or re-encoding its pixels."""
    if not data.startswith(b"\xff\xd8"):
        raise BuildError("A selected capture is not a JPEG")
    offset = 2
    frame_markers = {
        0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7,
        0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF,
    }
    while offset < len(data):
        if data[offset] != 0xFF:
            raise BuildError("Invalid JPEG marker before its frame header")
        while offset < len(data) and data[offset] == 0xFF:
            offset += 1
        if offset >= len(data):
            break
        marker = data[offset]
        offset += 1
        if marker in (0xD9, 0xDA):
            break
        if marker == 0x01 or 0xD0 <= marker <= 0xD8:
            continue
        if offset + 2 > len(data):
            break
        length = struct.unpack_from(">H", data, offset)[0]
        if length < 2 or offset + length > len(data):
            raise BuildError("Invalid JPEG segment length")
        if marker in frame_markers:
            if length < 8:
                raise BuildError("Incomplete JPEG frame header")
            height, width = struct.unpack_from(">HH", data, offset + 3)
            if not width or not height:
                raise BuildError("Zero-size JPEG capture")
            return width, height
        offset += length
    raise BuildError("No supported JPEG frame header in a selected capture")


def load_plates(root, selection_path):
    try:
        document = json.loads(selection_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise BuildError("Cannot read selection.json: " + str(exc)) from exc
    if not isinstance(document, dict) or not isinstance(document.get("plates"), list):
        raise BuildError('selection.json must contain a top-level "plates" list')
    entries = document["plates"]
    if len(entries) != 9:
        raise BuildError("Exactly nine selected plates are required")
    records = {}
    used_works = set()
    for entry in entries:
        if not isinstance(entry, dict):
            raise BuildError("Every selected plate must be an object")
        key = entry.get("key")
        if not isinstance(key, str) or key not in EXPECTED_KEYS or key in records:
            raise BuildError("Unknown or repeated plate key: " + str(key))
        work = entry.get("work")
        source_path = relative_file(root, work, key + " work")
        if not work.startswith("works/") or source_path.suffix.lower() != ".html":
            raise BuildError(key + " work must be an HTML file below works/")
        if work in used_works:
            raise BuildError("A work was selected twice: " + work)
        used_works.add(work)
        image_path = relative_file(root, entry.get("image"), key + " image")
        if image_path.suffix.lower() not in (".jpg", ".jpeg"):
            raise BuildError(key + " image must have a JPEG extension")
        verified_bytes(source_path, entry.get("source_sha256"), key + " source")
        data = verified_bytes(image_path, entry.get("image_sha256"), key + " JPEG")
        width, height = jpeg_dimensions(data)
        caption = entry.get("caption")
        if not isinstance(caption, str) or not caption.strip():
            raise BuildError(key + " needs a nonempty plain-text caption")
        background = entry.get("background")
        if not isinstance(background, str) or not re.fullmatch(
                r"#[0-9a-fA-F]{6}", background):
            raise BuildError(key + " background must be a six-digit hexadecimal colour")
        invitation = entry.get("invitation")
        if invitation is None:
            invitation = ""
        if not isinstance(invitation, str):
            raise BuildError(key + " invitation must be plain text or null")
        record = dict(entry)
        record.update(
            caption=caption.strip(), invitation=invitation.strip(),
            background=background.lower(), width=width, height=height,
            data_url="data:image/jpeg;base64," + base64.b64encode(data).decode("ascii"),
        )
        records[key] = record
    if set(records) != EXPECTED_KEYS:
        raise BuildError("The selected keys do not match the nine exhibition works")
    return records


def score_markup(record):
    key = record["key"]
    title = record["title"]
    invitation = (
        '<p class="invitation">' + html.escape(record["invitation"]) + "</p>"
        if record["invitation"] else ""
    )
    return (
        '<details class="score" data-observed-score="' + key + '">'
        '<summary aria-label="A second encounter with ' +
        html.escape(title, quote=True) + '">Another way in</summary>'
        '<p class="state-caption">Shown: ' + html.escape(record["caption"]) + "</p>" +
        invitation + "</details>"
    )


def observed_styles(records):
    backgrounds = "\n".join(
        '.plate[data-art="' + key + '"]{background:' + record["background"] + "}"
        for key, record in records.items()
    )
    return (
        '<style id="' + STYLE_ID + '">\n'
        ".work .score{grid-column:1/-1;margin:14px 0 0;"
        "font:11px/1.65 ui-monospace,monospace;color:var(--muted)}\n"
        ".work .score summary{cursor:pointer;text-decoration:underline;"
        "text-underline-offset:4px}\n"
        ".work .score p{margin:9px 0 0}\n"
        ".work .score .invitation{font-family:Georgia,'Times New Roman',serif;"
        "font-size:14px;line-height:1.6;color:var(--ink)}\n" +
        backgrounds + "\n</style>"
    )


def edit_spans(source, edits):
    ordered = sorted(edits, key=lambda edit: (edit[0], edit[1]))
    previous_end = -1
    for start, end, _ in ordered:
        if start < previous_end or start > end:
            raise BuildError("Overlapping gallery source edits")
        previous_end = end
    for start, end, replacement in reversed(ordered):
        source = source[:start] + replacement + source[end:]
    return source


def link_signature(structure, source):
    return [
        source[node.start:node.open_end]
        for node in structure.nodes if node.tag == "a"
    ]


def build_index(source, records):
    structure = Structure(source)
    edits = []
    ordered_records = []
    if source.count("<!-- PORTABLE_PAYLOAD -->") != 1:
        raise BuildError("The gallery must retain one PORTABLE_PAYLOAD marker")
    original_links = link_signature(structure, source)
    plates = [node for node in structure.nodes
              if node.has_class("plate") and node.attrs.get("data-art")]
    if len(plates) != 9:
        raise BuildError("Expected nine existing .plate[data-art] elements")
    seen = set()
    for plate in plates:
        key = plate.attrs["data-art"]
        if key not in records or key in seen:
            raise BuildError("Unexpected or repeated gallery plate: " + key)
        seen.add(key)
        article = exactly_one(
            (node for node in ancestors(plate)
             if node.tag == "article" and node.has_class("work")),
            "work article for " + key,
        )
        heading = exactly_one(
            (node for node in article.descendants() if node.tag == "h3"),
            "work title for " + key,
        )
        direction = exactly_one(
            (node for node in ancestors(article)
             if node.tag == "section" and node.has_class("room")),
            "direction section for " + key,
        )
        record = records[key]
        record["title"] = plain_text(source, heading)
        record["direction"] = direction.attrs.get("id")
        if not record["title"]:
            raise BuildError("Empty work title: " + key)
        entry_links = [
            node for node in article.descendants()
            if node.tag == "a" and
            (node.has_class("open") or node.has_class("image-link"))
        ]
        if len(entry_links) != 2 or any(
                node.attrs.get("href") != record["work"] for node in entry_links):
            raise BuildError("Selected source does not match gallery links for " + key)
        ordered_records.append(record)
        picture = (
            '<img src="' + record["data_url"] +
            '" alt="" decoding="async" width="' + str(record["width"]) +
            '" height="' + str(record["height"]) +
            '" data-capture-sha256="' + record["image_sha256"].lower() + '">'
            '<span class="caption">Observed state</span>'
        )
        edits.append((plate.open_end, plate.close_start, picture))
        scores = [node for node in article.descendants()
                  if node.tag == "details" and node.has_class("score")]
        if len(scores) > 1:
            raise BuildError("Repeated score disclosure for " + key)
        if scores:
            score = scores[0]
            if score.attrs.get("data-observed-score") != key:
                raise BuildError("Refusing to replace an unowned score for " + key)
            edits.append((score.start, score.end, score_markup(record)))
        else:
            edits.append((article.close_start, article.close_start, score_markup(record)))

    candidates = []
    other_scripts = []
    for node in structure.nodes:
        if node.tag != "script":
            continue
        body = source[node.open_end:node.close_start]
        if ("const shapes={}" in body and "shapes.rooms=svg(" in body and
                "Gesture study" in body and "document.querySelectorAll('[data-art]')" in body):
            candidates.append(node)
        else:
            other_scripts.append(source[node.start:node.end])
    if len(candidates) > 1:
        raise BuildError("More than one initial gesture-study script matched")
    if candidates:
        edits.append((candidates[0].start, candidates[0].end, ""))
    elif not all("data:image/jpeg;base64," in
                 source[plate.open_end:plate.close_start] for plate in plates):
        raise BuildError("Missing initial gesture-study script in an unbuilt gallery")

    about = exactly_one(
        (node for node in structure.nodes if node.tag == "details" and any(
            child.tag == "summary" and plain_text(source, child) == "About this exhibition"
            for child in node.children)),
        "About this exhibition disclosure",
    )
    about_paragraph = exactly_one(
        (node for node in about.children if node.tag == "p" and (
            OLD_ABOUT in source[node.open_end:node.close_start] or
            NEW_ABOUT in source[node.open_end:node.close_start])),
        "observed-state About paragraph",
    )
    old_body = source[about_paragraph.open_end:about_paragraph.close_start]
    edits.append((about_paragraph.open_end, about_paragraph.close_start,
                  old_body.replace(OLD_ABOUT, NEW_ABOUT)))

    style_nodes = [node for node in structure.nodes
                   if node.tag == "style" and node.attrs.get("id") == STYLE_ID]
    if len(style_nodes) > 1:
        raise BuildError("Repeated observed-plate style block")
    styles = observed_styles({record["key"]: record for record in ordered_records})
    if style_nodes:
        edits.append((style_nodes[0].start, style_nodes[0].end, styles))
    else:
        head = exactly_one((n for n in structure.nodes if n.tag == "head"), "head")
        edits.append((head.close_start, head.close_start, styles + "\n"))

    result = edit_spans(source, edits)
    fit_pattern = (
        r"(\.plate\s+svg\s*,\s*\.plate\s+img\s*\{[^}]*\bobject-fit\s*:\s*)"
        r"(?:cover|contain)(\s*;?\s*\})"
    )
    result, count = re.subn(fit_pattern, r"\g<1>contain\g<2>", result, flags=re.S)
    if count != 1:
        raise BuildError("Expected one plate image object-fit rule")
    rebuilt = Structure(result)
    if link_signature(rebuilt, result) != original_links:
        raise BuildError("Gallery links changed during observed-plate build")
    if result.count("<!-- PORTABLE_PAYLOAD -->") != 1:
        raise BuildError("PORTABLE_PAYLOAD marker was changed")
    surviving_scripts = [
        result[node.start:node.end] for node in rebuilt.nodes if node.tag == "script"
    ]
    if surviving_scripts != other_scripts:
        raise BuildError("An unrelated script changed during gallery build")
    final_scores = [
        node for node in rebuilt.nodes
        if node.tag == "details" and node.has_class("score")
    ]
    summaries = [
        exactly_one((child for child in score.children if child.tag == "summary"),
                    "second-encounter summary")
        for score in final_scores
    ]
    labels = [node.attrs.get("aria-label") for node in summaries]
    if len(final_scores) != 9 or len(set(labels)) != 9 or not all(labels):
        raise BuildError("Each score summary needs its own accessible label")
    return result, ordered_records, len(candidates)


def svg_text(x, y, text, size, colour="#222d2a", family="Georgia,serif"):
    return (
        '<text x="' + str(x) + '" y="' + str(y) +
        '" font-family="' + html.escape(family, quote=True) +
        '" font-size="' + str(size) + '" fill="' + colour + '">' +
        html.escape(text) + "</text>"
    )


def build_overview(records):
    width = 1500
    margin = 40
    gap = 22
    card_width = (width - margin * 2 - gap * 2) / 3
    image_height = 220
    y = 124
    body = [
        '<rect width="100%" height="100%" fill="#e9e7df"/>',
        svg_text(margin, 62, "After the Gesture", 48),
        svg_text(margin, 89, "Nine observed states / three independent artistic directions",
                 14, "#626962", "ui-monospace,monospace"),
        '<path d="M40 105H1460" stroke="#8e978e" stroke-width="1"/>',
    ]
    for direction, label in DIRECTIONS:
        row = [record for record in records if record["direction"] == direction]
        if len(row) != 3:
            raise BuildError("Expected three overview works in " + direction)
        captions = [
            textwrap.wrap(" ".join(record["caption"].split()), width=66,
                          break_long_words=True, break_on_hyphens=False)
            for record in row
        ]
        body.append(svg_text(margin, y + 18, label, 19))
        for column, (record, lines) in enumerate(zip(row, captions)):
            x = margin + column * (card_width + gap)
            top = y + 38
            body.append(
                '<rect x="' + str(x) + '" y="' + str(top) +
                '" width="' + str(card_width) + '" height="' + str(image_height) +
                '" fill="' + record["background"] + '"/>'
            )
            body.append(
                '<image data-art="' + record["key"] + '" x="' + str(x) +
                '" y="' + str(top) + '" width="' + str(card_width) +
                '" height="' + str(image_height) +
                '" preserveAspectRatio="xMidYMid meet" href="' + record["data_url"] + '"/>'
            )
            body.append(svg_text(x, y + 284, record["title"], 22))
            for line_number, line in enumerate(lines):
                body.append(svg_text(x, y + 307 + line_number * 17, line, 14, "#4f5d54"))
        y += max(370, 314 + 17 * max(len(lines) for lines in captions))
    height = max(1260, y + 26)
    body.append(svg_text(
        margin, height - 15,
        "Captured encounters. Each independent work opens afresh.",
        12, "#626962", "ui-monospace,monospace",
    ))
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<svg xmlns="http://www.w3.org/2000/svg" width="' + str(width) +
        '" height="' + str(height) + '" viewBox="0 0 ' + str(width) + " " +
        str(height) + '" role="img" aria-labelledby="overview-title overview-description">'
        "<title id=\"overview-title\">After the Gesture — nine observed states</title>"
        "<desc id=\"overview-description\">Three labelled rows of actual captured artwork "
        "states. Each image is displayed in full on its matching background.</desc>" +
        "".join(body) + "</svg>\n"
    ), (width, height)


def atomic_write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    mode = stat.S_IMODE(path.stat().st_mode) if path.exists() else 0o644
    descriptor, temporary = tempfile.mkstemp(prefix="." + path.name + ".", dir=path.parent)
    try:
        with os.fdopen(descriptor, "w", encoding="utf-8", newline="") as stream:
            stream.write(text)
        os.chmod(temporary, mode)
        os.replace(temporary, path)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)


def option_path(root, value):
    path = Path(value).expanduser()
    return path.resolve() if path.is_absolute() else (root / path).resolve()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--selection", default="evidence/selection.json")
    parser.add_argument("--index", default="index.html")
    parser.add_argument("--overview", default="qa-output/exhibition-overview.svg")
    parser.add_argument("--check", action="store_true",
                        help="verify identities and that index.html is already reproducibly built; write nothing")
    args = parser.parse_args()
    root = args.root.expanduser().resolve()
    selection_path = option_path(root, args.selection)
    index_path = option_path(root, args.index)
    overview_path = option_path(root, args.overview)
    if "qa-output" not in overview_path.parts or overview_path.suffix.lower() != ".svg":
        raise BuildError("The temporary overview SVG must be under a qa-output directory")
    if index_path.suffix.lower() != ".html":
        raise BuildError("The gallery output must be HTML")
    records = load_plates(root, selection_path)
    source = index_path.read_text(encoding="utf-8")
    result, ordered_records, removed_scripts = build_index(source, records)
    overview, dimensions = build_overview(ordered_records)
    if args.check:
        if result != source:
            raise BuildError("Gallery differs from its verified observed-state build")
    else:
        # Every identity and generated document has been checked before writing.
        atomic_write(overview_path, overview)
        atomic_write(index_path, result)
    print(json.dumps({
        "mode": "check" if args.check else "build",
        "plates": len(ordered_records),
        "verified_sources": len(records),
        "verified_jpegs": len(records),
        "index": str(index_path),
        "index_sha256": sha256(result.encode("utf-8")),
        "overview": str(overview_path),
        "overview_dimensions": list(dimensions),
        "removed_initial_gesture_scripts": removed_scripts,
    }, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except (BuildError, OSError) as error:
        print("build_gallery: " + str(error), file=sys.stderr)
        raise SystemExit(1)
