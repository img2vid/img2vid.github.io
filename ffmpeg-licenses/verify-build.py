#!/usr/bin/env python3
"""Compare locally vendored FFmpeg files to official npm tarballs.
Run from a checkout with internet access: python3 ffmpeg-licenses/verify-build.py
Does not modify the site. A match identifies a package; it does not prove
that every linked dependency's corresponding source is available.
"""
import hashlib, io, json, pathlib, re, sys, tarfile, urllib.parse, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
PATHS = [p for p in ROOT.rglob('*') if p.is_file() and '.git' not in p.parts
         and (p.name in {'ffmpeg.js','ffmpeg.min.js','814.ffmpeg.js','ffmpeg-core.js','ffmpeg-core.worker.js','ffmpeg-core.wasm'} or p == ROOT/'index.js')]
def get(url):
    with urllib.request.urlopen(url, timeout=60) as response:
        return response.read()
def normalized(data):
    # Only remove the known jsDelivr-generated header and line-ending differences.
    return re.sub(rb'^/\*\*\s*\n \* Skipped minification because.*?\*/\s*', b'', data, count=1, flags=re.S).replace(b'\r\n', b'\n')
def digest(data):
    return hashlib.sha256(data).hexdigest()
local = {}
for p in PATHS:
    raw=p.read_bytes()
    key=(p.name.replace('ffmpeg.min.js','ffmpeg.js'),digest(raw if p.suffix=='.wasm' else normalized(raw)))
    local.setdefault(key,[]).append(str(p.relative_to(ROOT)))
matches={}
for name in ['@ffmpeg/core-mt','@ffmpeg/core','@ffmpeg/ffmpeg','@ffmpeg/util']:
    meta=json.loads(get('https://registry.npmjs.org/'+urllib.parse.quote(name,safe='')))
    versions=[v for v in meta['versions'] if re.fullmatch(r'0\.12\.\d+',v)]
    versions.sort(key=lambda v:tuple(map(int,v.split('.'))),reverse=True)
    for v in versions:
        manifest=meta['versions'][v]
        try:
            raw=get(manifest['dist']['tarball'])
            with tarfile.open(fileobj=io.BytesIO(raw),mode='r:gz') as tar:
                for member in tar:
                    if not member.isfile() or '/dist/umd/' not in member.name: continue
                    filename=member.name.rsplit('/',1)[-1]
                    if filename not in {k[0] for k in local}: continue
                    data=tar.extractfile(member).read()
                    key=(filename,digest(data if filename.endswith('.wasm') else normalized(data)))
                    if key in local:
                        match={'package':name,'version':v,'gitHead':manifest.get('gitHead'),'path':member.name,'sha256':key[1]}
                        matches.setdefault(key,[]).append(match)
        except Exception as e:
            print(f'{name}@{v}: {e}',file=sys.stderr)
        if all(k in matches for k in local): break
    if all(k in matches for k in local): break
report=[{'files':paths,'normalized_sha256':key[1],'matches':matches.get(key,[])} for key,paths in local.items()]
print(json.dumps(report,indent=2))
sys.exit(0 if all(x['matches'] for x in report) else 1)
