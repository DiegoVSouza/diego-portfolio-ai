# Verify

Status: COMPLETE. No republication needed: the dirty-tree flag did not change what is served.

| Check | Result | Evidence |
|---|---|---|
| Clean build of `debec05` | PASS, exit 0, 29 pages prerendered | `artifacts/evidence/deploy-provenance-019/clean-build.txt` |
| Clean `dist/` vs uploaded `dist/` | IDENTICAL, 124 files by SHA-256 | `clean-vs-deployed-dist.txt`, `clean-build.sha256` |
| Uploaded `dist/` vs production | 122 matched, 0 differed (3 Pages config/manifest files not served as files), exit 0 | `compare-production.txt` |
| Dirty screenshots in `dist/` | 0 of 18 | `dirty-files-in-dist.txt` |
| Fast gate | PASS, exit 0 | `check-fast.txt`, `check-fast-exit-code.txt` |
| Catalog and evidence records | `catalog: PASS`, `evidence: PASS (24 records)` | `catalog-check.txt` |

Limits: production comparison was made on 2026-12-08 against the stable alias; Pages edge caching could in principle serve an older build, but every byte matched the 018 build. The worktree shares `node_modules` with the working copy, so dependency versions are those of `package-lock.json` as installed.
