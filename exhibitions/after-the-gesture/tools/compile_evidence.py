#!/usr/bin/env python3
"""Preserve exact encounter manifests and resolve coverage by retained source hash.

The artwork files need no Python or browser-test dependencies. This build tool
uses the same authenticated artifact reader as the gallery collector. Archived
manifests are stored losslessly as deterministic gzip files; the summary never
counts a superseded source or an opening-only survey as functional qualification.
"""
from __future__ import annotations
import argparse
import gzip
import hashlib
import io
import json
import os
from pathlib import Path
import subprocess
import zipfile
import collect_gallery as collector

ROOT = Path(__file__).resolve().parents[1]
BASE = "79f8ce21884125179d5106976edf2714322e5920"
PREFIX = "exhibitions/after-the-gesture/"
STATIC = "works/narrative/parallax_commons.html"
WORKS = (
    "works/living/borrowed_rooms.html", "works/living/the_dividing_ridge.html",
    "works/living/the_unfinished_canopy.html", "works/material/the_plate_remembers.html",
    "works/material/a_country_of_sediment.html", "works/material/the_mending_line.html",
    "works/narrative/the_unsaid.html", STATIC, "works/narrative/rooms_for_leaving.html",
)

def sha(data):
    return hashlib.sha256(data).hexdigest()

def title(file):
    return Path(file).stem.replace("_", " ").title()

def clean_case(row):
    return (row.get("status") == "passed" and row.get("checks")
            and all(check.get("pass") is True for check in row["checks"])
            and not any(row.get(field) for field in
                        ("errors", "consoleErrors", "remoteRequests", "pageErrors")))

def compact(row, record, manifest):
    return {
        "file": row["file"], "sha256": row.get("sha256") or manifest.get("sources", {}).get(row["file"], {}).get("sha256"),
        "engine": row.get("engine") or manifest.get("engine"), "version": row.get("version") or manifest.get("version"),
        "viewport": row.get("viewport") or manifest.get("viewport"), "status": row.get("status"),
        "isolated": row.get("isolated"), "functional_replay": row.get("functionalReplay"),
        "checks": [{"label": item.get("label"), "pass": item.get("pass")}
                   for item in row.get("checks", [])],
        "snapshots": [{"label": item.get("label"), "path": item.get("path"),
                       "artPath": item.get("artPath")} for item in row.get("snapshots", [])],
        "evidence": record,
    }

def verify_history():
    repository = ROOT.parents[1]
    lines = subprocess.check_output(
        ["git", "ls-tree", "-r", BASE], cwd=repository, text=True).splitlines()
    records = []
    for line in lines:
        metadata, file = line.split("\t", 1)
        expected = metadata.split()[2]
        data = (repository / file).read_bytes()
        actual = hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()
        if actual != expected:
            raise RuntimeError("Historical file changed: " + file)
        records.append({"file": file, "git_blob": actual})
    if len(records) != 144:
        raise RuntimeError("Unexpected historical baseline size")
    return records

def check_current(rows, expected, sources):
    found = {}
    for row, evidence, manifest in rows:
        file = row.get("file")
        if file not in sources or not clean_case(row):
            continue
        recorded = row.get("sha256") or manifest.get("sources", {}).get(file, {}).get("sha256")
        if recorded != sources[file]["sha256"]:
            continue
        kind = evidence["kind"]
        viewport = row.get("viewport") or manifest.get("viewport") or {}
        if kind == "functional":
            if row.get("functionalReplay") is not True:
                continue
            if (file.startswith("works/") or file == "exhibition.html") and row.get("isolated") is not True:
                continue
            key = (file, row.get("engine"), viewport.get("name"))
        elif kind == "curated":
            key = (file, viewport.get("name"))
        else:
            key = (file,)
        if key in expected:
            found[key] = compact(row, evidence, manifest)
    if set(found) != expected:
        missing = sorted(expected - set(found))
        raise RuntimeError("Retained-source coverage missing: " + repr(missing))
    return [found[key] for key in sorted(found)]

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--catalogue-manifest", type=Path, required=True)
    args = parser.parse_args()
    token = os.environ.get("AUTOART_ARTIFACT_TOKEN", "").strip()
    if not token:
        raise RuntimeError("AUTOART_ARTIFACT_TOKEN is required")
    inventory = json.loads((ROOT / "evidence/archive_sources.json").read_text())
    sources = {}
    for file in WORKS:
        data = (ROOT / file).read_bytes()
        sources[file] = {"sha256": sha(data), "bytes": len(data),
                         "git_blob": hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()}
    historical = verify_history()
    evidence_dir = ROOT / "evidence/manifests"
    evidence_dir.mkdir(parents=True, exist_ok=True)
    manifest_records, rows = [], []
    for source in inventory["archives"]:
        artifact_id, expected = source["artifact_id"], source["archive_sha256"]
        metadata = collector.artifact_metadata(artifact_id, token)
        declared = metadata.get("digest", "").removeprefix("sha256:")
        if declared and declared != expected:
            raise RuntimeError("Artifact metadata identity mismatch")
        archive_bytes = collector.artifact_zip(artifact_id, token)
        if sha(archive_bytes) != expected:
            raise RuntimeError("Artifact archive identity mismatch")
        run = metadata.get("workflow_run") or {}
        with zipfile.ZipFile(io.BytesIO(archive_bytes)) as archive:
            for spec in source["manifests"]:
                member = spec["path"]
                raw = collector.zip_member(archive, member, 64 * 1024 * 1024, "encounter manifest")
                manifest = collector.parse_json(raw, "encounter manifest")
                if run.get("head_sha") and manifest.get("commit") and manifest["commit"] != run["head_sha"]:
                    raise RuntimeError("Manifest and workflow commit differ")
                filename = str(artifact_id) + "-" + member.replace("/", "-") + ".gz"
                target = evidence_dir / filename
                compressed = gzip.compress(raw, compresslevel=9, mtime=0)
                target.write_bytes(compressed)
                record = {
                    "kind": spec["kind"], "artifact_id": artifact_id,
                    "archive_sha256": expected, "workflow_run": run,
                    "run_url": "https://github.com/techrote/autoart/actions/runs/" + str(run["id"]),
                    "member": member, "raw_sha256": sha(raw), "raw_bytes": len(raw),
                    "preserved": target.relative_to(ROOT).as_posix(),
                    "preserved_sha256": sha(compressed), "commit": manifest.get("commit"),
                    "phase": manifest.get("phase"), "started": manifest.get("started"),
                    "finished": manifest.get("finished"),
                    "reported_failures": manifest.get("failures"),
                    "recorded_cases": len(manifest.get("results", [])),
                }
                manifest_records.append(record)
                rows.extend((row, record, manifest) for row in manifest.get("results", [])
                            if isinstance(row, dict))
        del archive_bytes

    functional_expected = {(file, engine, viewport) for file in WORKS
                           for engine in ("chromium", "firefox") for viewport in ("desktop", "mobile")}
    curated_expected = {(file, viewport) for file in WORKS for viewport in ("desktop", "mobile-2x")}
    motion_expected = {(file,) for file in WORKS if file != STATIC}
    functional = check_current([r for r in rows if r[1]["kind"] == "functional"], functional_expected, sources)
    curated = check_current([r for r in rows if r[1]["kind"] == "curated"], curated_expected, sources)
    motion = check_current([r for r in rows if r[1]["kind"] == "motion"], motion_expected, sources)
    counter_expected = {(file,) for file in WORKS if file.startswith("works/narrative/")}
    counter = check_current([r for r in rows if r[1]["kind"] == "counter"], counter_expected, sources)

    raw = args.catalogue_manifest.read_bytes()
    catalogue_manifest = json.loads(raw)
    catalogue_sources = {file: {"sha256": sha((ROOT / file).read_bytes())}
                         for file in ("index.html", "exhibition.html")}
    generated_record = {"kind": "functional", "member": args.catalogue_manifest.name,
                        "raw_sha256": sha(raw), "workflow_commit": os.environ.get("GITHUB_SHA"),
                        "checkout_commit": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
                        "note": "Generated catalogue checked before its build commit; actual source hashes identify the tested bytes."}
    cat_expected = {(file, engine, viewport) for file in catalogue_sources
                    for engine in ("chromium", "firefox") for viewport in ("desktop", "mobile")}
    catalogue = check_current([(row, generated_record, catalogue_manifest)
                               for row in catalogue_manifest["results"]], cat_expected, catalogue_sources)
    if catalogue_manifest.get("failures") != 0:
        raise RuntimeError("The generated catalogue qualification failed")
    (evidence_dir / "generated-catalogue.json.gz").write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))
    generated_record["preserved"] = "evidence/manifests/generated-catalogue.json.gz"

    result = {
        "exhibition": "INTERACTIVE-EXHIBITION-RENAISSANCE-001",
        "baseline": {"commit": BASE, "historical_files_checked": len(historical), "files": historical},
        "retained_sources": sources, "archived_manifests": manifest_records,
        "coverage": {"functional": functional, "motion": motion, "curated": curated, "counter": counter, "catalogue": catalogue},
        "counts": {"functional_cases": len(functional), "motion_cases": len(motion),
                   "curated_cases": len(curated), "counter_cases": len(counter), "catalogue_cases": len(catalogue),
                   "functional_checks": sum(len(r["checks"]) for r in functional),
                   "motion_checks": sum(len(r["checks"]) for r in motion),
                   "curated_checks": sum(len(r["checks"]) for r in curated),
                   "counter_checks": sum(len(r["checks"]) for r in counter),
                   "catalogue_checks": sum(len(r["checks"]) for r in catalogue)},
        "limits": [
            "Current coverage is matched by exact artwork SHA-256, not merely by title or a successful workflow.",
            "Opening-only surveys and superseded artwork sources do not count toward functional coverage.",
            "Browser viewports and pointer replays are emulated, not physical-device certification.",
            "Motion frames sample actual time; they are not a continuous video or a frame-rate benchmark.",
            "Source-model investigations are described separately in the paired artwork notes.",
            "Raw manifests are preserved losslessly. Selected gallery JPEGs are retained; other historical images remain in the original time-limited Actions artifacts."
        ],
    }
    (ROOT / "evidence/qualification.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    table = []
    for file in WORKS:
        selected = [row for row in functional if row["file"] == file]
        current = sources[file]
        table.append("| [" + title(file) + "](" + file + ") | 4 / 4 | " +
                     str(sum(len(row["checks"]) for row in selected)) + " | " + current["sha256"][:16] + "… |")
    counts = result["counts"]
    report = """# After the Gesture — verification record

This record resolves evidence against the **exact retained HTML sources**. It does not treat a successful opening, an older source, or an unrelated successful job as qualification for the delivered work.

## Retained-source coverage

- **36 functional artwork cases:** all nine independent files in Chromium and Firefox, at desktop 1440 × 900 and mobile-sized 390 × 844 viewports.
- **8 actual-clock motion encounters:** every moving work; Parallax Commons is intentionally still between gestures.
- **18 curated second encounters:** every work at desktop 1× and an emulated 390 × 844 layout at device scale factor 2.
- **3 contrary narrative readings:** an early three-word seal, six initial views kept without shifting, and a stay before departure.
- **8 generated-catalogue cases:** ordinary and portable editions in both engines and both standard layouts.
- **144 historical file identities:** every baseline Git blob remains exact.

The functional encounters include additional 280-pixel layouts, relevant native controls, changed states, hold, resize preservation, reset and exports where supplied. The catalogue also checks its intermediate 680-pixel card layout and all three cross-direction routes. Each artwork is copied into an otherwise empty directory. The portable catalogue is also qualified as a literal single file; its opened works and individual downloads preserve their exact source bytes.

| Retained work | Engine/layout cases | Functional checks | SHA-256 prefix |
|---|---:|---:|---|
""" + "\n".join(table) + """

The complete hashes, individual check labels, browser versions, viewports, source records and original run references are in [qualification.json](evidence/qualification.json). The source map and catalogue identities are also in [source_manifest.json](source_manifest.json).

The aggregate matched counts are **""" + str(counts["functional_checks"]) + """ functional checks, """ + str(counts["motion_checks"]) + """ motion checks, """ + str(counts["curated_checks"]) + """ curated checks and """ + str(counts["catalogue_checks"]) + """ catalogue checks**. Counts describe this verification record; visual quality was judged separately in the [curatorial review](CURATORIAL_REVIEW.md).

## Evidence that changed the work

| Encounter | Finding and response |
|---|---|
| [Opening survey](https://github.com/techrote/autoart/actions/runs/48188422909) | Forty opening cases passed their limited checks. Independent image review nevertheless rejected collapsed mobile canvases. |
| [First full encounters](https://github.com/techrote/autoart/actions/runs/48189962127) | Twenty-seven cases passed and thirteen failed. Source defects included disappearing room territories and focus handling; other failures identified inadequate witnesses. |
| [Revised encounters](https://github.com/techrote/autoart/actions/runs/48192529629) | Thirty-eight of forty cases passed. Two Firefox rain-position checks used a tolerance smaller than ordinary CSS-pixel rounding; the later witness measures that rounding explicitly. |
| [First portable and temporal encounter](https://github.com/techrote/autoart/actions/runs/48196608074) | The catalogue run stopped on download handling; the separate eight-work actual-clock motion review completed. |
| [Revised material and isolated-file encounter](https://github.com/techrote/autoart/actions/runs/48201038596) | All thirty-six artwork cases, four ordinary gallery cases and four Ridge study cases passed. Four portable verification cases stopped at a missing physical review file in the QA checkout, after their artwork opens/downloads. Synchronizing the complete delivery tree fixed that packaging defect. |
| [Adopted Ridge and second encounters](https://github.com/techrote/autoart/actions/runs/48206000210) | All twelve selected normal cases, eighteen second encounters and two current-source motion encounters passed. |
| [Final Rooms wording](https://github.com/techrote/autoart/actions/runs/48209009348) | Four functional cases, two curated encounters and one actual-clock motion encounter passed for the exact final two-line label revision. |

The later [contrary readings](https://github.com/techrote/autoart/actions/runs/48221404167) passed forty-two additional case checks against the unchanged narrative sources. Their direct images and full manifest are retained under evidence/counter-readings/. Independent visual review promoted the early three-word Unsaid seal to the gallery; the earlier nine-word plate and its provenance remain alongside the contrary readings.

The selected gallery images are exact JPEG bytes from recorded encounters. [selection.json](evidence/selection.json) binds every one to its archive digest, source hash, case, snapshot and image identity. The gallery builder refuses a preview from a different artwork source.

## Preserved records and reproduction

Original encounter manifests, including adverse and incomplete records, are kept losslessly under [evidence/manifests](evidence/manifests). Their raw and compressed identities are listed in qualification.json. Selected gallery plates and the overview are retained in the exhibition. Other historical screenshots and PNG exports remain in their original Actions artifacts, whose retention period is finite.

The generated catalogue is checked after construction and before its build commit. Its actual HTML hashes identify the tested bytes. Adding this record and the compressed evidence does not change those HTML files. The final package rebuild verifies that identity.

The optional browser replay scripts are under verification/. They require Playwright 1.62.1 with Chromium and Firefox in a separate test environment. They are not runtime dependencies of any artwork. The source-only, offline works need only a browser.

The paired notes distinguish extracted source-model investigations from actual browser replays. Motion evidence consists of sampled frames with state and timing observations; it is neither continuous video nor a frame-rate benchmark. The narrow layouts use browser emulation and dispatched inputs. No claim of physical-device or universal-browser certification is made.

## Anthology boundary

The frozen baseline is commit **79f8ce21884125179d5106976edf2714322e5920**. Its 144 exact files comprise 48 artworks, 48 companion notes, 46 critique identities, the root README and AGENTS. The delivery adds only exhibitions/after-the-gesture/. No ordinary publication slot or historical filename is consumed.

Browser qualification runs on the separate QA branch. Packaging stages its generated result on a fresh isolated build branch for the parent to review and integrate. Neither operation schedules or performs a serial publication, and no exhibition workflow is included in the delivery tree.
"""
    (ROOT / "VALIDATION.md").write_text(report, encoding="utf-8")
    print(json.dumps({"matched": counts, "historical_files": len(historical),
                      "preserved_manifests": len(manifest_records) + 1}))

if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        # Artifact readers sanitize network failures; do not expose URLs or tokens.
        if isinstance(error, (RuntimeError, collector.CollectionError)):
            print("compile_evidence: " + str(error))
        else:
            print("compile_evidence: " + type(error).__name__)
        raise SystemExit(1)
