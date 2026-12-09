#!/usr/bin/env python3
"""Collect nine source-bound gallery plates without retaining artifact ZIPs.

Run from any directory:
    python exhibitions/after-the-gesture/tools/collect_gallery.py

The default plan is evidence/selection_plan.json beneath the exhibition.
Its top-level "plates" list contains key, work, artifact_id, archive_sha256,
manifest, engine, viewport, snapshot, caption, background and invitation.
Manifest paths are exact ZIP members; snapshot artwork paths are relative
to their manifest's directory, as written by the native browser runners.

AUTOART_ARTIFACT_TOKEN needs actions:read for techrote/autoart. Authentication
is sent only to fixed api.github.com endpoints. Every redirect is manual;
signed-host requests receive no Authorization header. Tokens, response
bodies and download URLs are never logged or written into provenance.
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import stat
import subprocess
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
import zipfile

REPOSITORY = "techrote/autoart"
API = "https://api.github.com/repos/" + REPOSITORY
MAX_ARCHIVE = 256 * 1024 * 1024
MAX_MANIFEST = 64 * 1024 * 1024
MAX_IMAGE = 32 * 1024 * 1024
MAX_SOURCE = 16 * 1024 * 1024
MAX_PLAN = 512 * 1024
REDIRECTS = {301, 302, 303, 307, 308}


class CollectionError(Exception):
    """A deliberately sanitized error safe to display."""


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, request, file, code, message, headers, newurl):
        return None


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def digest(value, label):
    if not isinstance(value, str):
        raise CollectionError(label + ": missing SHA-256")
    value = value.removeprefix("sha256:").lower()
    if not re.fullmatch(r"[0-9a-f]{64}", value):
        raise CollectionError(label + ": invalid SHA-256")
    return value


def relative(value, label):
    if (not isinstance(value, str) or not value or "\\" in value
            or ":" in value or any(ord(c) < 32 for c in value)):
        raise CollectionError(label + ": invalid relative path")
    path = PurePosixPath(value)
    if (path.is_absolute() or any(p in (".", "..") for p in path.parts)
            or path.as_posix() != value):
        raise CollectionError(label + ": noncanonical relative path")
    return path


def local_path(root, value, label):
    path = root.joinpath(*relative(value, label).parts)
    resolved = path.resolve()
    if resolved != root and root not in resolved.parents:
        raise CollectionError(label + ": path leaves the exhibition")
    return path


def json_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise CollectionError("JSON contains duplicate object keys")
        result[key] = value
    return result


def reject_constant(value):
    raise CollectionError("JSON contains a nonfinite number")


def parse_json(data, label):
    try:
        return json.loads(data.decode("utf-8"), object_pairs_hook=json_object,
                          parse_constant=reject_constant)
    except (UnicodeError, ValueError, CollectionError):
        raise CollectionError(label + ": invalid JSON") from None


def alias(entry, names, label):
    values = [entry[name] for name in names if name in entry]
    if not values or any(value != values[0] for value in values[1:]):
        raise CollectionError(label + ": missing or conflicting selector")
    if not isinstance(values[0], str) or not values[0]:
        raise CollectionError(label + ": selector must be a nonempty string")
    return values[0]


def prepare_plan(document, root):
    entries = document.get("plates") if isinstance(document, dict) else None
    if not isinstance(entries, list) or len(entries) != 9:
        raise CollectionError("selection plan must contain nine plates")
    prepared, keys, works, archives = [], set(), set(), {}
    for entry in entries:
        if not isinstance(entry, dict):
            raise CollectionError("selection plan contains a non-object plate")
        key = entry.get("key")
        if not isinstance(key, str) or not re.fullmatch(r"[a-z][a-z0-9_-]{0,79}", key):
            raise CollectionError("selection plan contains an invalid plate key")
        if key in keys:
            raise CollectionError(key + ": duplicate plate key")
        keys.add(key)
        work = alias(entry, ("work",), key)
        work_path = relative(work, key)
        if not work.startswith("works/") or work_path.suffix != ".html" or work in works:
            raise CollectionError(key + ": work must be a distinct artwork HTML")
        works.add(work)
        artifact_id = entry.get("artifact_id")
        if isinstance(artifact_id, str) and re.fullmatch(r"[1-9][0-9]{0,19}", artifact_id):
            artifact_id = int(artifact_id)
        if type(artifact_id) is not int or artifact_id <= 0:
            raise CollectionError(key + ": invalid artifact ID")
        archive_hash = digest(entry.get("archive_sha256"), key)
        if artifact_id in archives and archives[artifact_id] != archive_hash:
            raise CollectionError(key + ": conflicting hashes for one artifact")
        archives[artifact_id] = archive_hash
        manifest = alias(entry, ("manifest", "manifest_path"), key)
        relative(manifest, key)
        row = {"key": key, "work": work, "artifact_id": artifact_id,
               "archive_sha256": archive_hash, "manifest": manifest,
               "engine": alias(entry, ("engine",), key),
               "viewport": alias(entry, ("viewport", "viewport_name"), key),
               "snapshot": alias(entry, ("snapshot", "snapshot_label", "label"), key)}
        for field in ("caption", "background", "invitation"):
            if not isinstance(entry.get(field), str) or not entry[field].strip():
                raise CollectionError(key + ": missing descriptive field")
            row[field] = entry[field]
        source = local_path(root, work, key)
        if not source.is_file() or source.stat().st_size > MAX_SOURCE:
            raise CollectionError(key + ": missing or oversized artwork source")
        row["_source"] = source.read_bytes()
        prepared.append(row)
    return prepared


def request_once(url, headers):
    # A fresh opener prevents request headers or cookies from crossing hosts.
    request = urllib.request.Request(url, headers=headers, method="GET")
    try:
        return urllib.request.build_opener(NoRedirect()).open(request, timeout=45)
    except urllib.error.HTTPError as response:
        return response
    except (urllib.error.URLError, OSError, ValueError):
        raise CollectionError("artifact network request failed") from None


def read_limited(response, limit, label):
    length = response.headers.get("Content-Length")
    if length and length.isdecimal() and int(length) > limit:
        raise CollectionError(label + ": response exceeds memory limit")
    data = bytearray()
    while True:
        chunk = response.read(min(1024 * 1024, limit - len(data) + 1))
        if not chunk:
            return bytes(data)
        data.extend(chunk)
        if len(data) > limit:
            raise CollectionError(label + ": response exceeds memory limit")


def api_headers(token):
    return {"Authorization": "Bearer " + token,
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "autoart-gallery-collector/1"}


def artifact_metadata(artifact_id, token):
    with request_once(API + "/actions/artifacts/" + str(artifact_id), api_headers(token)) as response:
        if response.getcode() != 200:
            raise CollectionError("artifact metadata HTTP " + str(response.getcode()))
        result = parse_json(read_limited(response, MAX_PLAN, "artifact metadata"), "artifact metadata")
    if not isinstance(result, dict) or result.get("id") != artifact_id:
        raise CollectionError("artifact metadata identity mismatch")
    if result.get("expired"):
        raise CollectionError("selected artifact has expired")
    return result


def safe_https(url):
    try:
        parts = urllib.parse.urlsplit(url)
        good = (parts.scheme == "https" and parts.hostname
                and parts.username is None and parts.password is None
                and parts.port in (None, 443))
    except (ValueError, TypeError):
        good = False
    if not good:
        raise CollectionError("artifact redirect is not usable HTTPS")
    return url


def artifact_zip(artifact_id, token):
    url = API + "/actions/artifacts/" + str(artifact_id) + "/zip"
    headers = api_headers(token)
    for hop in range(6):
        with request_once(url, headers) as response:
            status = response.getcode()
            if status == 200:
                return read_limited(response, MAX_ARCHIVE, "artifact archive")
            if status not in REDIRECTS or hop == 5:
                raise CollectionError("artifact download HTTP " + str(status))
            location = response.headers.get("Location")
            if not location:
                raise CollectionError("artifact redirect has no location")
            url = safe_https(urllib.parse.urljoin(url, location))
        # Never forward the GitHub token, even to a subsequent GitHub redirect.
        headers = {"Accept": "application/octet-stream",
                   "User-Agent": "autoart-gallery-collector/1"}
    raise CollectionError("artifact redirect limit exceeded")


def zip_member(archive, name, limit, label):
    relative(name, label)
    matches = [info for info in archive.infolist() if info.filename == name]
    if len(matches) != 1:
        raise CollectionError(label + ": archive member is missing or ambiguous")
    info = matches[0]
    if (info.is_dir() or stat.S_ISLNK(info.external_attr >> 16)
            or info.flag_bits & 1 or info.file_size > limit):
        raise CollectionError(label + ": unsupported archive member")
    data = archive.read(info)  # ZipFile verifies the member's CRC as it reads.
    if len(data) != info.file_size:
        raise CollectionError(label + ": archive member length mismatch")
    return data


def jpeg_dimensions(data):
    if not data.startswith(b"\xff\xd8\xff") or not data.endswith(b"\xff\xd9"):
        raise CollectionError("selected artwork member is not a complete JPEG")
    position = 2
    starts = {0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7,
              0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF}
    while position + 3 < len(data):
        if data[position] != 0xFF:
            break
        while position < len(data) and data[position] == 0xFF:
            position += 1
        if position >= len(data):
            break
        marker = data[position]
        position += 1
        if marker in (0xD9, 0xDA):
            break
        if marker == 0x01 or 0xD0 <= marker <= 0xD7:
            continue
        if position + 2 > len(data):
            break
        length = int.from_bytes(data[position:position + 2], "big")
        if length < 2 or position + length > len(data):
            break
        if marker in starts and length >= 8:
            height = int.from_bytes(data[position + 3:position + 5], "big")
            width = int.from_bytes(data[position + 5:position + 7], "big")
            if width and height:
                return width, height
            break
        position += length
    raise CollectionError("selected JPEG has no valid frame dimensions")


def select_plate(entry, archive, metadata, archive_size, manifests):
    key, manifest_name = entry["key"], entry["manifest"]
    if manifest_name not in manifests:
        raw = zip_member(archive, manifest_name, MAX_MANIFEST, key)
        manifests[manifest_name] = (raw, parse_json(raw, key))
    raw, manifest = manifests[manifest_name]
    if not isinstance(manifest, dict) or not isinstance(manifest.get("results"), list):
        raise CollectionError(key + ": manifest has no native results")
    cases = [case for case in manifest["results"] if isinstance(case, dict)
             and case.get("file") == entry["work"] and case.get("engine") == entry["engine"]
             and isinstance(case.get("viewport"), dict)
             and case["viewport"].get("name") == entry["viewport"]]
    if len(cases) != 1:
        raise CollectionError(key + ": case selection is missing or ambiguous")
    case = cases[0]
    checks = case.get("checks")
    if (case.get("status") != "passed" or not isinstance(checks, list) or not checks
            or any(not isinstance(c, dict) or c.get("pass") is not True for c in checks)
            or any(case.get(field) for field in ("errors", "consoleErrors", "remoteRequests"))):
        raise CollectionError(key + ": selected case did not pass cleanly")
    source = entry["_source"]
    source_hash = sha256(source)
    if digest(case.get("sha256"), key) != source_hash:
        raise CollectionError(key + ": artwork bytes do not match the selected case")
    declared = manifest.get("sources", {}).get(entry["work"], {})
    if declared and digest(declared.get("sha256"), key) != source_hash:
        raise CollectionError(key + ": manifest source table disagrees with artwork")
    run = metadata.get("workflow_run") or {}
    if run.get("head_sha") and manifest.get("commit") != run["head_sha"]:
        raise CollectionError(key + ": manifest commit differs from artifact workflow")
    snapshots = [s for s in case.get("snapshots", []) if isinstance(s, dict)
                 and s.get("label") == entry["snapshot"]]
    if len(snapshots) != 1:
        raise CollectionError(key + ": snapshot selection is missing or ambiguous")
    snapshot = snapshots[0]
    art_path = relative(snapshot.get("artPath"), key)
    if art_path.suffix.lower() not in (".jpg", ".jpeg"):
        raise CollectionError(key + ": selected snapshot has no artwork JPEG")
    member = (PurePosixPath(manifest_name).parent / art_path).as_posix()
    image = zip_member(archive, member, MAX_IMAGE, key)
    width, height = jpeg_dimensions(image)
    record = {field: entry[field] for field in ("key", "work", "caption", "background", "invitation")}
    record.update({"image": "evidence/plates/" + key + ".jpg",
                   "source_sha256": source_hash, "image_sha256": sha256(image)})
    record["provenance"] = {
        "artifact": {field: metadata.get(field) for field in
                     ("id", "name", "size_in_bytes", "digest", "created_at", "updated_at", "expires_at")},
        "workflow_run": run,
        "archive_sha256": entry["archive_sha256"],
        "archive_bytes": archive_size,
        "manifest": {"path": manifest_name, "sha256": sha256(raw), "bytes": len(raw),
                     "commit": manifest.get("commit"), "phase": manifest.get("phase"),
                     "started": manifest.get("started"), "finished": manifest.get("finished"),
                     "reported_failures": manifest.get("failures")},
        "case": {"file": case["file"], "sha256": case["sha256"], "engine": case["engine"],
                 "version": case.get("version"), "viewport": case["viewport"],
                 "status": case["status"], "passed_checks": len(checks)},
        "snapshot": snapshot,
        "source": {"bytes": len(source), "git_blob_sha1": hashlib.sha1(
            b"blob " + str(len(source)).encode("ascii") + b"\0" + source).hexdigest()},
        "image": {"archive_path": member, "bytes": len(image), "width": width,
                  "height": height, "media_type": "image/jpeg", "bytes_unchanged": True}
    }
    return record, image


def atomic_write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(dir=path.parent, prefix=".gallery-", delete=False) as stream:
            temporary = Path(stream.name)
            stream.write(data)
        os.replace(temporary, path)
    finally:
        if temporary is not None and temporary.exists():
            temporary.unlink()


def checkout_commit(root):
    try:
        result = subprocess.run(["git", "-C", str(root), "rev-parse", "HEAD"],
                                check=True, capture_output=True, text=True, timeout=10)
        commit = result.stdout.strip()
        return commit if re.fullmatch(r"[0-9a-f]{40,64}", commit) else None
    except (OSError, subprocess.SubprocessError):
        return None


def collect(root, plan_name):
    root = root.resolve()
    plan_file = local_path(root, plan_name, "selection plan")
    if not plan_file.is_file() or plan_file.stat().st_size > MAX_PLAN:
        raise CollectionError("selection plan is missing or oversized")
    plan_bytes = plan_file.read_bytes()
    entries = prepare_plan(parse_json(plan_bytes, "selection plan"), root)
    token = os.environ.get("AUTOART_ARTIFACT_TOKEN", "").strip()
    if not token:
        raise CollectionError("AUTOART_ARTIFACT_TOKEN is required")
    groups = {}
    for entry in entries:
        groups.setdefault(entry["artifact_id"], []).append(entry)
    selected = {}
    for artifact_id, group in groups.items():
        metadata = artifact_metadata(artifact_id, token)
        expected = group[0]["archive_sha256"]
        if metadata.get("digest") and digest(metadata["digest"], "artifact metadata") != expected:
            raise CollectionError("artifact metadata digest differs from the plan")
        archive_bytes = artifact_zip(artifact_id, token)
        if sha256(archive_bytes) != expected:
            raise CollectionError("downloaded archive SHA-256 differs from the plan")
        with zipfile.ZipFile(io.BytesIO(archive_bytes)) as archive:
            manifests = {}
            for entry in group:
                selected[entry["key"]] = select_plate(
                    entry, archive, metadata, len(archive_bytes), manifests)
        del archive_bytes  # Only selected JPEGs and provenance survive each group.
    records = [selected[entry["key"]][0] for entry in entries]
    result = {"plates": records, "provenance": {
        "schema_version": 1, "repository": REPOSITORY, "checkout_commit": checkout_commit(root),
        "plan": {"path": plan_name, "sha256": sha256(plan_bytes), "bytes": len(plan_bytes)},
        "collector_sha256": sha256(Path(__file__).read_bytes()),
        "method": "Exact artwork JPEG bytes selected from hash-verified native browser artifacts."
    }}
    output = (json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False) + "\n").encode("utf-8")
    # Validate every destination before writing anything. No ZIP is written to disk.
    destinations = [local_path(root, row["image"], row["key"]) for row in records]
    selection_path = local_path(root, "evidence/selection.json", "selection output")
    for row, destination in zip(records, destinations):
        atomic_write(destination, selected[row["key"]][1])
        if sha256(destination.read_bytes()) != row["image_sha256"]:
            raise CollectionError("written image identity mismatch")
    atomic_write(selection_path, output)  # Publish provenance after all nine images.
    print("Collected 9 verified gallery plates.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1],
                        help="Exhibition directory (defaults to this script's parent directory).")
    parser.add_argument("--plan", default="evidence/selection_plan.json",
                        help="Plan path relative to the exhibition directory.")
    args = parser.parse_args()
    try:
        collect(args.root, args.plan)
    except CollectionError as error:
        print("Gallery collection failed: " + str(error), file=sys.stderr)
        return 1
    except Exception as error:
        # HTTP/ZIP/OS exceptions can contain signed URLs; never display their text.
        print("Gallery collection failed (" + type(error).__name__ + ").", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
