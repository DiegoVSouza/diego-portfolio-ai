# Plan

1. Hash and back up the 18 modified screenshots to a scratch directory.
2. The first gate run found the catalog stale after sibling P05 phase 038 and P03 phase 027 changed their feature records; run `npm run catalog:gen` and review the generated diff (data only).
3. Run `python scripts/check_full.py`; save output and exit code to `artifacts/evidence/acceptance-recheck-020/`.
4. Restore the screenshots and compare hashes; also restore any tracked file the gate rewrote that was clean before.
5. Write VERIFY with what each gate covers; commit.

allowed_write_paths: `.planning/phases/020-acceptance-recheck/**`, `src/data/catalog.generated.json`, `artifacts/evidence/acceptance-recheck-020/**`, ignored build outputs, scratch backups.

forbidden_changes: source, hand-edited content, Pages publication, the user's screenshots (restored after the gate).
