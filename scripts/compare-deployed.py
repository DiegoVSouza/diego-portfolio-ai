"""Compare every file in a local Pages build directory with the bytes served by a deployed origin.

Read-only: it only issues GET requests. Pages serves `index.html` for clean URLs, so `foo/index.html` is fetched as
`foo/`. Pages also strips the `.html` extension, so `foo.html` is fetched as `foo`. The summary prints one line per
file and a final count; exit code 0 means every file matched.
"""

from __future__ import annotations

import hashlib
import sys
import urllib.error
import urllib.request
from pathlib import Path


def served_path(relative: str) -> str:
    if relative == "index.html":
        return "/"
    if relative.endswith("/index.html"):
        return "/" + relative[: -len("index.html")]
    if relative.endswith(".html"):
        return "/" + relative[: -len(".html")]
    return "/" + relative


def fetch(url: str) -> bytes | None:
    request = urllib.request.Request(url, headers={"User-Agent": "p07-provenance-check", "Accept-Encoding": "identity"})
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return response.read()
    except urllib.error.HTTPError as error:
        return f"HTTP {error.code}".encode()


def main() -> int:
    root = Path(sys.argv[1])
    origin = sys.argv[2].rstrip("/")
    skip = {"_headers", "_redirects", "_routes.json"}
    matched = differed = 0
    for path in sorted(p for p in root.rglob("*") if p.is_file()):
        relative = path.relative_to(root).as_posix()
        if relative in skip or relative.startswith(".vite/"):
            print(f"SKIP {relative} (Pages configuration or build manifest, not served as a file)")
            continue
        local = hashlib.sha256(path.read_bytes()).hexdigest()
        body = fetch(origin + served_path(relative))
        remote = hashlib.sha256(body).hexdigest() if body is not None else "none"
        if local == remote:
            matched += 1
            print(f"MATCH {relative} {local[:16]}")
        else:
            differed += 1
            print(f"DIFF {relative} local={local[:16]} served={remote[:16]} bytes={len(body or b'')}")
    print(f"SUMMARY matched={matched} differed={differed} origin={origin}")
    return 0 if differed == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
