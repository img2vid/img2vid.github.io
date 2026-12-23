#!/usr/bin/env python3
"""Check the public source bundle and each installed copy against npm.
Run from a checkout with Python 3.9+. Use --offline to skip npm.
"""
import argparse
import base64
import hashlib
import io
import json
from pathlib import Path
import re
import tarfile
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
ARCHIVE = "ffmpeg-core-0.12.10-source.tar.xz"
# npm registry dist.integrity values. Do not trust an unpinned registry response.
INTEGRITY = {
  "core@0.12.10": "sha512-dzNplnn2Nxle2c2i2rrDhqcB19q9cglCkWnoMTDN9Q9l3PvdjZWd1HfSPjCNWc/p8Q3CT+Es9fWOR0UhAeYQZA==",
  "core@0.12.9": "sha512-nvkst/Y9OZtTkKhK53zUrIwmu5Ot+4NvXFOcl/CLQxrJwv22s4+tEMRaB24aa3UlTJoFi0H9+6vzqcBHoDGkZA==",
  "core@0.11.0": "sha512-9Tt/+2PMpkGPXUK8n6He9G8Y+qR6qmCPSCw9iEKZxHHOvJ9BE/r0Fccj+YgDZTlyu6rXxc9x6EqCaFBIt7qzjA==",
  "ffmpeg@0.12.6": "sha512-4CuXDaqrCga5qBwVtiDDR45y65OGPYZd7VzwGCGz3QLdrQH7xaLYEjU19XL4DTCL0WnTSH8752b8Atyb1SiiLw==",
  "ffmpeg@0.12.7": "sha512-Uw9h1tNU4/Q4YRrgBKvnKiH5gpL+nl8h4HRfvSK0K93MqVOan6Qs3Lj82l9i1qj6xQLPramXw0Wl6g65W4pfnA==",
  "ffmpeg@0.12.10": "sha512-lVtk8PW8e+NUzGZhPTWj2P1J4/NyuCrbDD3O9IGpSeLYtUZKBqZO8CNj1WYGghep/MXoM8e1qVY1GztTkf8YYQ==",
  "util@0.12.1": "sha512-10jjfAKWaDyb8+nAkijcsi9wgz/y26LOc1NKJradNMyCIl6usQcBbhkjX5qhALrSBcOy6TOeksunTYa+a03qNQ=="
}
CORE = ("core@0.12.10", "core@0.12.9")
PACKAGES = {
    "ffmpeg-core.wasm": CORE,
    "ffmpeg-core.js": CORE,
    "ffmpeg-core.worker.js": ("core@0.11.0",),
    "ffmpeg.js": ("ffmpeg@0.12.7",),
    "ffmpeg.min.js": ("ffmpeg@0.12.7",),
    "videoresizer/ffmpeg.js": ("ffmpeg@0.12.6",),
    "814.ffmpeg.js": ("ffmpeg@0.12.10",),
    "index.js": ("util@0.12.1",),
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_archive():
    digest = hashlib.sha256((HERE / ARCHIVE).read_bytes()).hexdigest()
    require((HERE / "SHA256SUMS").read_text().strip() == f"{digest}  {ARCHIVE}",
            "Wrong source archive checksum")
    page = (HERE / "index.html").read_text()
    require(f'href="{ARCHIVE}"' in page and digest in page, "Update the public download")
    # Inspect entries in one pass without unpacking anything into the checkout.
    prefix = ARCHIVE.removesuffix(".tar.xz") + "/"
    mirror = {"sources.json", "BUILD.txt", "NOTICE.txt", "DEPENDENCIES.txt",
              "pack-source.py", "GPL-2.0.txt", "LGPL-2.1.txt", "MIT.txt"}
    required = set(mirror) | {"Dockerfile.local", "ffmpeg/configure", "ffmpeg/libavcodec/avcodec.c",
        "ffmpeg.wasm/Dockerfile", "ffmpeg.wasm/Makefile", "ffmpeg.wasm/src/fftools/ffmpeg.c",
        "ffmpeg.wasm/src/fftools/ffprobe.c", "ffmpeg.wasm/src/bind/ffmpeg/bind.js",
        "ffmpeg.wasm/build/ffmpeg.sh", "ffmpeg.wasm/build/ffmpeg-wasm.sh",
        "emscripten/src/library_workerfs.js", "sdl2/src/SDL.c", "js/legacy-pthread/src/worker.js"}
    manifest = json.loads((HERE / "sources.json").read_text())
    found = set()
    with tarfile.open(HERE / ARCHIVE, "r|xz") as bundle:
        for entry in bundle:
            if not entry.isfile():
                continue
            require(entry.name.startswith(prefix) and ".." not in Path(entry.name).parts,
                    f"Unexpected archive path {entry.name}")
            name = entry.name[len(prefix):]
            found.add(name)
            if name in mirror:
                require(bundle.extractfile(entry).read() == (HERE / name).read_bytes(),
                        f"Repack the updated {name}")
    require(required <= found, f"Missing source files: {sorted(required - found)}")
    for directory in manifest:
        require(any(p.startswith(directory + "/") for p in found), f"Missing {directory}")
    return {"archive": ARCHIVE, "sha256": digest, "files": len(found), "revisions": len(manifest)}


def npm_files(package):
    name, version = package.split("@")
    url = f"https://registry.npmjs.org/@ffmpeg/{name}/-/{name}-{version}.tgz"
    with urlopen(url, timeout=90) as response:
        data = response.read()
    integrity = "sha512-" + base64.b64encode(hashlib.sha512(data).digest()).decode()
    require(integrity == INTEGRITY[package], f"Registry checksum failed for {package}")
    with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as archive:
        prefix = "package/dist/" if package == "core@0.11.0" else "package/dist/umd/"
        return {entry.name[len(prefix):]: archive.extractfile(entry).read()
                for entry in archive if entry.isfile() and entry.name.startswith(prefix)}


def verify(offline):
    report = {"source": check_archive(), "npm_checked": not offline, "runtime": []}
    packages = {}
    files = sorted(p for p in ROOT.rglob("*") if p.is_file() and ".git" not in p.parts
                   and (p == ROOT / "index.js" or re.fullmatch(r"(?:\d+\.)?ffmpeg[.-].*", p.name))
                   and p.suffix in {".js", ".wasm"})
    for path in files:
        relative = path.relative_to(ROOT).as_posix()
        versions = PACKAGES.get(relative) or PACKAGES[path.name]
        data = path.read_bytes()
        sha = hashlib.sha256(data).hexdigest()
        if versions == CORE:
            require(f"{sha}  {path.name}" in (HERE / "BUILD.txt").read_text(),
                    f"Core changed without a source update: {relative}")
        if path.name == "ffmpeg.min.js":
            header, separator, data = data.partition(b"*/\n")
            require(separator and header.startswith(b"/**") and b"@ffmpeg/ffmpeg@0.12.7/" in header,
                    f"Unexpected jsDelivr header: {relative}")
        if path.name == "ffmpeg-core.worker.js":
            data += b"\n"  # Only the final newline differs from the 0.11.0 helper.
        if not offline:
            for version in versions:
                if version not in packages:
                    packages[version] = npm_files(version)
                filename = path.name.replace("ffmpeg.min.js", "ffmpeg.js")
                require(packages[version][filename] == data, f"{relative} differs from {version}")
        report["runtime"].append({"file": relative, "sha256": sha, "packages": versions})
    require({p.name for p in files} >= {Path(key).name for key in PACKAGES}, "Missing runtime file")
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--offline", action="store_true", help="Check archive and core hashes only")
    print(json.dumps(verify(parser.parse_args().offline), indent=2))
