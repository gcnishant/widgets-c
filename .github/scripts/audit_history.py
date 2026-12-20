#!/usr/bin/env python3
"""Review all reachable Git history without printing detected personal data or secrets."""
import argparse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import sys
import tempfile

sys.dont_write_bytecode = True
import check_widgets as checks


def git(root, *args):
    return subprocess.check_output(["git", "-C", str(root), *args])


def inventory(root):
    if git(root, "rev-parse", "--is-shallow-repository").strip() != b"false":
        raise RuntimeError("A complete Git checkout is required")
    commits = git(root, "rev-list", "--all", "HEAD").decode().splitlines()
    versions, special = set(), set()
    for sha in commits:
        for item in git(root, "ls-tree", "-r", "-z", sha).split(b"\0"):
            if not item:
                continue
            info, name = item.split(b"\t", 1)
            mode, kind, oid = info.decode().split()
            path = PurePosixPath(name.decode("utf-8"))
            if path.is_absolute() or ".." in path.parts or ".git" in path.parts:
                raise RuntimeError("Unexpected Git tree path")
            if kind != "blob" or mode not in ("100644", "100755"):
                special.add((mode, oid))
                continue
            versions.add((oid, str(path)))
    return commits, sorted(versions), special


def kind_of(message):
    if message.startswith("email address"):
        return "email address"
    if message.startswith("looks like a phone"):
        return "possible phone number"
    if "latitude" in message or "longitude" in message or "coordinates" in message:
        return "possible personal coordinates"
    if "data.json" in message:
        return "nonempty or invalid personal-data template"
    if "metadata holds" in message:
        return "personal image metadata"
    return "review required"


def safe_location(path):
    # History can contain names we should not publish. Only show normal repository paths.
    if re.fullmatch(r"[A-Za-z0-9_./-]{1,240}", str(path)):
        return str(path)
    return "(path redacted)"


def ocr_image(image):
    result = subprocess.run(["tesseract", str(image), "stdout", "--psm", "11"],
                            stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True,
                            timeout=45, env={**os.environ, "OMP_THREAD_LIMIT": "1"})
    if result.returncode:
        return image, "OCR could not read image"
    text = result.stdout
    if checks.EMAIL_RE.search(text):
        return image, "possible email in image"
    if any(rx.search(text) for rx in checks.PHONE_RES):
        return image, "possible phone number in image"
    return image, None


def scan(root, scratch):
    cfg = json.loads((root / ".github/widget-checks.json").read_text())
    commits, versions, special = inventory(root)
    findings = Counter()

    def finding(category, path, line=None):
        findings[category] += 1
        print(f"REVIEW {category}: {safe_location(path)}" + (f":{line}" if line else ""), flush=True)

    print(f"Reachable commits: {len(commits)}; unique path/blob versions: {len(versions)}", flush=True)
    print(f"Refs checked: {len(git(root, 'for-each-ref', '--format=%(refname)').splitlines())}", flush=True)
    for mode, oid in sorted(special):
        finding("non-regular Git tree object", f"{oid}/{mode}")

    content = scratch / "objects"
    content.mkdir()
    # Separate blob versions by object ID; retain filenames for data.json and secret rules.
    for oid, path in versions:
        target = content / oid / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(git(root, "cat-file", "blob", oid))
    blobs = sorted({oid for oid, _ in versions})
    for oid in blobs:
        report = checks.Report(str(content / oid))
        checks.check_personal(str(content / oid), cfg, report)
        for path, line, message in report.problems["personal"]:
            finding(kind_of(message), f"{oid}/{path}", line)
    print(f"Personal-data checks: {len(blobs)} unique blobs", flush=True)

    metadata = checks.Report(str(content))
    checks.check_screenshots(str(content), cfg, metadata, require_tools=True)
    for path, line, message in metadata.problems["screenshots"]:
        finding(kind_of(message), path, line)
    images = [content / oid / path for oid, path in versions
              if Path(path).suffix.lower() in checks.IMAGE_EXTS]
    print(f"Image metadata checks: {len(images)} image versions", flush=True)

    messages = scratch / "messages"
    messages.mkdir()
    for sha in commits:
        report = checks.Report(str(root))
        checks.check_commits(str(root), cfg, report, sha)
        for _, line, _ in report.problems["commits"]:
            finding("commit identity or message email", sha, line)
        (messages / f"{sha}.txt").write_bytes(git(root, "show", "-s", "--format=%B", sha))
    print(f"Commit identity checks: {len(commits)}", flush=True)

    secret_report = scratch.parent / "redacted-secrets.json"
    result = subprocess.run(["gitleaks", "dir", str(scratch), "--no-banner",
                             "--redact=100", "--ignore-gitleaks-allow",
                             "--report-format=json", "--report-path", str(secret_report)],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if result.returncode not in (0, 1):
        raise RuntimeError("Secret scanner did not complete")
    if secret_report.exists():
        for item in json.loads(secret_report.read_text()) or []:
            filename = Path(item["File"])
            if filename.is_absolute():
                filename = filename.relative_to(scratch)
            finding("secret pattern/" + item["RuleID"], str(filename), item["StartLine"])
    elif result.returncode != 0:
        raise RuntimeError("Secret scanner did not produce a report")
    print("Secret pattern scan completed (all extracted blobs and commit messages)", flush=True)

    with ThreadPoolExecutor(max_workers=2) as executor:
        for image, reason in executor.map(ocr_image, images):
            if reason:
                finding(reason, image.relative_to(content))
    print(f"Image OCR checks: {len(images)} image versions (email/phone patterns only)", flush=True)

    print("Review candidates by category:", json.dumps(dict(sorted(findings.items()))), flush=True)
    print("Automated checks cannot establish absence of every sensitive value or validate image provenance.", flush=True)
    return 1 if findings else 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[2])
    args = parser.parse_args()
    for tool in ("git", "gitleaks", "exiftool", "tesseract"):
        if not shutil.which(tool):
            raise RuntimeError(f"Required tool missing: {tool}")
    with tempfile.TemporaryDirectory(prefix="widget-history-") as tmp:
        scratch = Path(tmp) / "history"
        scratch.mkdir()
        return scan(args.root.resolve(), scratch)


if __name__ == "__main__":
    sys.exit(main())
