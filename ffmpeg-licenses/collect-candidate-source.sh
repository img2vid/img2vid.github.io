#!/usr/bin/env bash
# Candidate collection only. Does not establish corresponding source.
set -euo pipefail
out="$(realpath -m "${1:-ffmpeg-source-candidate}")"
mkdir -p "$out"
test ! -e "$out/commits.tsv" || { echo "Use a new output directory" >&2; exit 1; }
printf 'component\trequested_ref\tresolved_commit\n' > "$out/commits.tsv"
clone() {
  local name="$1" url="$2" ref="$3"
  git clone --quiet --depth 1 --branch "$ref" --recurse-submodules --shallow-submodules "$url" "$out/$name"
  printf '%s\t%s\t%s\n' "$name" "$ref" "$(git -C "$out/$name" rev-parse HEAD)" >> "$out/commits.tsv"
  git -C "$out/$name" submodule status --recursive > "$out/$name-submodules.txt"
}
clone ffmpeg-wasm https://github.com/ffmpegwasm/ffmpeg.wasm.git v0.12.10
clone ffmpeg https://github.com/FFmpeg/FFmpeg.git n5.1.4
clone x264 https://github.com/ffmpegwasm/x264.git 4-cores
clone x265 https://github.com/ffmpegwasm/x265.git 3.4
clone libvpx https://github.com/ffmpegwasm/libvpx.git v1.13.1
clone lame https://github.com/ffmpegwasm/lame.git master
clone ogg https://github.com/ffmpegwasm/Ogg.git v1.3.4
clone theora https://github.com/ffmpegwasm/theora.git v1.1.1
clone opus https://github.com/ffmpegwasm/opus.git v1.3.1
clone vorbis https://github.com/ffmpegwasm/vorbis.git v1.3.3
clone zlib https://github.com/ffmpegwasm/zlib.git v1.2.11
clone libwebp https://github.com/ffmpegwasm/libwebp.git v1.3.2
clone freetype2 https://github.com/ffmpegwasm/freetype2.git VER-2-10-4
clone fribidi https://github.com/fribidi/fribidi.git v1.0.9
clone harfbuzz https://github.com/harfbuzz/harfbuzz.git 5.2.0
clone libass https://github.com/libass/libass.git 0.15.0
clone zimg https://github.com/sekrit-twc/zimg.git release-3.0.5
clone emscripten https://github.com/emscripten-core/emscripten.git 3.1.40
printf '%s\n' 'UNVERIFIED CANDIDATE: mutable branch heads may differ from original builds; not a corresponding-source offer.' > "$out/README.txt"
tar --exclude=.git -czf "$out.tar.gz" -C "$(dirname "$out")" "$(basename "$out")"
