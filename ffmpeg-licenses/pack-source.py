#!/usr/bin/env python3
"""Assemble the downloadable source from pinned Git objects on Linux.
Requires Python 3.9+, Git, GNU tar and xz. No upstream scripts run here.
"""
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
NAME = "ffmpeg-core-0.12.10-source"
SOURCES = json.loads((HERE / "sources.json").read_text())


def snapshot(dest, item):
    """Use git checkout so even export-ignored scripts such as opus/update_version survive."""
    repo, commit = item["repo"], item["commit"]
    if not re.fullmatch(r"[\w.-]+/[\w.-]+", repo) or not re.fullmatch("[0-9a-f]{40}", commit):
        raise ValueError(item)
    dest.mkdir(parents=True, exist_ok=True)

    def git(*args):
        subprocess.run(["git", "-c", "core.autocrlf=false", *args], cwd=dest, check=True)

    git("init", "-q")
    git("fetch", "-q", "--depth=1", "--no-tags", f"https://github.com/{repo}.git", commit)
    exclusions = [":(exclude)" + path for path in item.get("exclude", [])]
    git("checkout", "-q", commit, "--", *item.get("include", ["."]), *exclusions)
    shutil.rmtree(dest / ".git")


def local_recipe(root):
    """Substitute the packaged sources for the network checkouts in the upstream recipe."""
    recipe = (root / "ffmpeg.wasm/Dockerfile").read_text().splitlines()
    result = ["# Local source variant of ffmpeg.wasm/Dockerfile, prepared 2026-12-24.",
              "# All component sources come from this archive."]
    for line in recipe[1:]:
        if line.startswith("ADD https://github.com/"):
            name = line.split()[1].split(".git#")[0].rsplit("/", 1)[1].lower()
            if name not in SOURCES:
                raise ValueError(line)
            line = f"COPY {name}/ /src/"
        elif line.startswith("RUN git clone --recursive "):
            line = "COPY zimg/ /src/"
        elif line.startswith("COPY build/") or line.startswith("COPY src/"):
            line = line.replace("COPY ", "COPY ffmpeg.wasm/", 1)
        elif line.startswith("RUN embuilder build "):
            result.extend(["COPY sdl2/ /local/SDL/", "ENV EMCC_LOCAL_PORTS=sdl2=/local/SDL"])
        result.append(line.rstrip())
    data = "\n".join(result) + "\n"
    if data.count("/ /src/") != 16 or "git clone" in data or "ADD https" in data:
        raise ValueError("Review upstream dependency changes")
    (root / "Dockerfile.local").write_text(data)


def main():
    with tempfile.TemporaryDirectory() as scratch:
        root = Path(scratch) / NAME
        for name, item in SOURCES.items():
            print("Collecting", name, item["commit"], flush=True)
            snapshot(root / name, item)
        local_recipe(root)
        for name in ["BUILD.txt", "sources.json", "GPL-2.0.txt", "LGPL-2.1.txt",
                     "MIT.txt", "NOTICE.txt", "DEPENDENCIES.txt", "pack-source.py"]:
            shutil.copyfile(HERE / name, root / name)
        # Stable order, ownership, modes and timestamps independent of the host.
        tar = Path(scratch) / (NAME + ".tar")
        subprocess.run(["tar", "--sort=name", "--format=gnu", "--mtime=@1736244000", "--owner=0",
                        "--group=0", "--numeric-owner", "--mode=u+rwX,go+rX,go-w",
                        "-cf", tar, "-C", scratch, NAME], check=True)
        subprocess.run(["xz", "-T1", "-6", tar], check=True)
        archive = HERE / (NAME + ".tar.xz")
        shutil.move(str(tar) + ".xz", archive)
        print(hashlib.sha256(archive.read_bytes()).hexdigest(), archive.name)


if __name__ == "__main__":
    main()
