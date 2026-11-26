# Plan

1. Record the pre-existing screenshot hashes and copy those 18 modified artifacts to an ignored lab-local backup.
2. Run `npm run catalog:gen`, inspect the sibling P02 status represented in generated data, then run `python scripts/check_fast.py` and `python scripts/check_full.py`.
3. Save each command's output and exit code under `artifacts/evidence/catalog-p02-v3-018/`.
4. Restore the 18 screenshot files from the verified backup; compare hashes with the pre-run inventory and ensure no screenshot drift remains from this phase.
5. Update P07 progress and catalog/gate/deploy feature evidence, review the staged diff, commit and push.
6. Publish the already-built `dist/` to the existing `diego-portfolio-ai` Pages project with the established Wrangler Direct Upload path, then verify the public English and Portuguese toolkit routes and save command output, exit code, and HTTP results.
7. Commit and push the deployment evidence and final progress record.

allowed_write_paths: `.planning/phases/018-catalog-refresh/**`, `src/content/**`, `src/data/**`, `docs/harness/{progress,feature_list}.md|json`, `artifacts/evidence/catalog-p02-v3-018/**`, ignored build outputs and temporary screenshot backups.

forbidden_changes: sibling source trees, user-modified screenshots except temporary replacement with verified byte-for-byte restoration, secrets, and any model or holdout execution. Pages publication is limited to this reviewed artifact and the existing user authorization.
