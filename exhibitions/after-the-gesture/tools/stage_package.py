#!/usr/bin/env python3
"""Stage a qualified package on a new isolated branch for curatorial review.

Run only in the separate packaging workflow after its read-only build succeeds.
No browser tooling runs with the staging job's repository write permission.
"""
from __future__ import annotations
import hashlib
import io
import os
from pathlib import Path, PurePosixPath
import re
import stat
import subprocess
import zipfile
import collect_gallery as collector

ROOT = Path(__file__).resolve().parents[1]
REPOSITORY = ROOT.parents[1]
PREFIX = "exhibitions/after-the-gesture/"
BASE = "79f8ce21884125179d5106976edf2714322e5920"

def digest(data):
    return hashlib.sha256(data).hexdigest()

def required(name, pattern):
    value = os.environ.get(name, "")
    if not re.fullmatch(pattern, value):
        raise RuntimeError("Invalid staging input: " + name)
    return value

def git(*arguments):
    return subprocess.check_output(["git", *arguments], cwd=REPOSITORY, text=True).strip()

def main():
    token = os.environ.get("AUTOART_ARTIFACT_TOKEN", "")
    if not token:
        raise RuntimeError("An artifact token is required")
    artifact_id = int(required("AUTOART_PACKAGE_ARTIFACT_ID", r"[0-9]+"))
    artifact_digest = required("AUTOART_PACKAGE_ARTIFACT_DIGEST", r"(?:sha256:)?[a-f0-9]{64}").removeprefix("sha256:")
    package_digest = required("AUTOART_PACKAGE_SHA256", r"[a-f0-9]{64}")
    run_id = required("GITHUB_RUN_ID", r"[0-9]+")
    attempt = required("GITHUB_RUN_ATTEMPT", r"[0-9]+")
    branch = "exhibition/interactive-renaissance-001-build-" + run_id + "-" + attempt
    metadata = collector.artifact_metadata(artifact_id, token)
    run = metadata.get("workflow_run") or {}
    if str(run.get("id")) != run_id or run.get("head_sha") != os.environ.get("GITHUB_SHA"):
        raise RuntimeError("Package artifact is not from this exact workflow run")
    declared = (metadata.get("digest") or "").removeprefix("sha256:")
    if declared and declared != artifact_digest:
        raise RuntimeError("Package artifact metadata differs from the build output")
    outer_bytes = collector.artifact_zip(artifact_id, token)
    if digest(outer_bytes) != artifact_digest:
        raise RuntimeError("Package artifact archive digest differs")
    with zipfile.ZipFile(io.BytesIO(outer_bytes)) as outer:
        names = [item.filename for item in outer.infolist() if not item.is_dir()]
        if sorted(names) != ["SHA256.txt", "after-the-gesture.zip"]:
            raise RuntimeError("Unexpected packaging artifact contents")
        package = collector.zip_member(outer, "after-the-gesture.zip", 128 * 1024 * 1024, "delivery package")
        checksum = collector.zip_member(outer, "SHA256.txt", 512, "package checksum")
    if digest(package) != package_digest or checksum.decode("ascii") != package_digest + "  after-the-gesture.zip\n":
        raise RuntimeError("Inner package checksum differs")
    originals = {p.relative_to(ROOT).as_posix(): p.read_bytes()
                 for p in (ROOT / "works").glob("*/*.html")}
    if len(originals) != 9:
        raise RuntimeError("Expected nine original artwork sources")
    entries, total = {}, 0
    with zipfile.ZipFile(io.BytesIO(package)) as bundle:
        for entry in bundle.infolist():
            if entry.is_dir():
                raise RuntimeError("Unexpected directory entry in deterministic package")
            relative = collector.relative(entry.filename, "package member")
            if not relative.parts or relative.parts[0] != "after-the-gesture" or len(relative.parts) < 2:
                raise RuntimeError("Package member leaves the exhibition")
            target_name = PurePosixPath(*relative.parts[1:]).as_posix()
            if target_name in entries or target_name == "after-the-gesture.zip":
                raise RuntimeError("Duplicate or recursive package member")
            if stat.S_ISLNK(entry.external_attr >> 16) or entry.flag_bits & 1:
                raise RuntimeError("Unsupported package entry")
            total += entry.file_size
            if total > 256 * 1024 * 1024 or entry.file_size > 64 * 1024 * 1024:
                raise RuntimeError("Package exceeds the bounded exhibition size")
            entries[target_name] = collector.zip_member(bundle, entry.filename, 64 * 1024 * 1024, "package member")
    for file, source in originals.items():
        if entries.get(file) != source:
            raise RuntimeError("Staged package changes a retained artwork: " + file)
    if {name for name in entries if name.startswith("works/") and name.endswith(".html")} != set(originals):
        raise RuntimeError("Staged package changes the retained work list")
    for name, data in entries.items():
        target = collector.local_path(ROOT, name, "package destination")
        if target.is_symlink():
            raise RuntimeError("Package destination is a symbolic link")
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    (ROOT / "after-the-gesture.zip").write_bytes(package)
    historical = git("ls-tree", "-r", BASE).splitlines()
    if len(historical) != 144:
        raise RuntimeError("Historical baseline size differs")
    for line in historical:
        description, file = line.split("\t", 1)
        if git("hash-object", "--", file) != description.split()[2]:
            raise RuntimeError("Historical file changed: " + file)
    subprocess.run(["git", "checkout", "-b", branch], cwd=REPOSITORY, check=True)
    subprocess.run(["git", "add", "--", PREFIX], cwd=REPOSITORY, check=True)
    changed = git("diff", "--cached", "--name-only").splitlines()
    if not changed or any(not file.startswith(PREFIX) for file in changed):
        raise RuntimeError("Staged changes leave the exhibition boundary")
    subprocess.run(["git", "-c", "user.name=github-actions[bot]",
                    "-c", "user.email=41898282+github-actions[bot]@users.noreply.github.com",
                    "commit", "-m", "Stage the qualified After the Gesture exhibition for curatorial review"],
                   cwd=REPOSITORY, check=True)
    commit = git("rev-parse", "HEAD")
    subprocess.run(["git", "push", "origin", "HEAD:refs/heads/" + branch],
                   cwd=REPOSITORY, check=True)
    output = os.environ.get("GITHUB_OUTPUT")
    if output:
        with open(output, "a", encoding="utf-8") as stream:
            stream.write("branch=" + branch + "\ncommit=" + commit + "\n")
    print("Staged " + commit + " on " + branch)
    print("Package SHA-256: " + package_digest)

if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        if isinstance(error, (RuntimeError, collector.CollectionError)):
            print("stage_package: " + str(error))
        else:
            print("stage_package: " + type(error).__name__)
        raise SystemExit(1)
