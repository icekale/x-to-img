#!/usr/bin/env python3
"""Build the extension ZIP and userscript for a GitHub release."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


SOURCE_ONLY = {"README.md", "make-icons.py", "prepare.sh"}
VERSION_PATTERN = re.compile(r"^// @version\s+(\d+(?:\.\d+){0,3})\s*$", re.MULTILINE)
HTML_REFERENCE_PATTERN = re.compile(r"(?:src|href)=\"([^\"]+)\"")


def git(root: Path, *arguments: str) -> bytes:
    return subprocess.check_output(["git", *arguments], cwd=root)


def read_version(root: Path) -> str:
    manifest = json.loads((root / "extension" / "manifest.json").read_text(encoding="utf-8"))
    version = manifest.get("version")
    if not isinstance(version, str) or not re.fullmatch(r"\d+(?:\.\d+){0,3}", version):
        raise SystemExit("extension/manifest.json has no valid version")
    for path in (root / "x-to-img.user.js", root / "extension" / "x-to-img.user.js"):
        match = VERSION_PATTERN.search(path.read_text(encoding="utf-8"))
        if not match or match.group(1) != version:
            raise SystemExit(f"{path} does not use version {version}")
    readme = (root / "README.md").read_text(encoding="utf-8")
    if not re.search(rf"^\*\*v{re.escape(version)}\b", readme, re.MULTILINE):
        raise SystemExit(f"README.md does not use version {version}")
    return version


def runtime_files(root: Path) -> list[Path]:
    extension = root / "extension"
    paths = []
    for path in extension.rglob("*"):
        if not path.is_file():
            continue
        relative = path.relative_to(extension).as_posix()
        if relative in SOURCE_ONLY:
            continue
        if path.suffix.lower() in {".md", ".py", ".sh"}:
            raise SystemExit(f"Unexpected source file in extension package: {relative}")
        paths.append(path)
    return sorted(paths, key=lambda path: path.relative_to(extension).as_posix())


def check_references(root: Path, files: list[Path]) -> None:
    extension = root / "extension"
    names = {path.relative_to(extension).as_posix() for path in files}
    manifest = json.loads((extension / "manifest.json").read_text(encoding="utf-8"))
    references = {manifest["options_page"], manifest["action"]["default_popup"], manifest["background"]["service_worker"]}
    references.update(manifest["icons"].values())
    references.update(manifest["action"]["default_icon"].values())
    for group in manifest["content_scripts"]:
        references.update(group["js"])
        references.update(group.get("css", []))
    for name in (manifest["options_page"], manifest["action"]["default_popup"]):
        references.update(HTML_REFERENCE_PATTERN.findall((extension / name).read_text(encoding="utf-8")))
    missing = sorted(references - names)
    if missing:
        raise SystemExit(f"Extension package is missing referenced files: {', '.join(missing)}")


def write_assets(root: Path, tag: str, output: Path) -> dict[str, object]:
    version = read_version(root)
    if tag.removeprefix("v") != version:
        raise SystemExit(f"Release tag {tag} does not match version {version}")
    if not re.fullmatch(r"[A-Za-z0-9._-]+", tag):
        raise SystemExit(f"Release tag contains unsupported filename characters: {tag}")
    files = runtime_files(root)
    check_references(root, files)
    output.mkdir(parents=True, exist_ok=True)
    script = root / "x-to-img.user.js"
    script_asset = output / "x-to-img.user.js"
    script_asset.write_bytes(script.read_bytes())
    archive_asset = output / f"x-to-img-extension-{tag}.zip"
    archive_asset.unlink(missing_ok=True)
    epoch = int(git(root, "show", "-s", "--format=%ct", "HEAD"))
    timestamp = datetime.fromtimestamp(max(epoch, 315532800), timezone.utc).timetuple()[:6]
    extension = root / "extension"
    with ZipFile(archive_asset, "x", compression=ZIP_DEFLATED, compresslevel=9) as archive:
        for path in files:
            name = path.relative_to(extension).as_posix()
            entry = ZipInfo(name, date_time=timestamp)
            entry.compress_type = ZIP_DEFLATED
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, path.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
    assets = {}
    for path in (archive_asset, script_asset):
        assets[path.name] = {"bytes": path.stat().st_size, "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}
    return {"version": version, "tag": tag, "extensionFiles": len(files), "assets": assets}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--tag", required=True, help="Release tag, such as v0.37.2")
    parser.add_argument("--output-dir", type=Path, required=True)
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    print(json.dumps(write_assets(root, args.tag, args.output_dir), ensure_ascii=False, sort_keys=True))


if __name__ == "__main__":
    main()
