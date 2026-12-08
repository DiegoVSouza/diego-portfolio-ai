# Plan

1. `git worktree add --detach <scratch>/p07-clean debec05`, junction `node_modules`, `npm run build`; hash both `dist/` trees (excluding `.vite/`) and diff.
2. `python scripts/compare-deployed.py dist https://diego-portfolio-ai.pages.dev` (new read-only tool).
3. Hash each dirty screenshot and search `dist/` for it.
4. Run `npm run catalog:check` and `npm run evidence:check`.
5. Save outputs and exit codes in `artifacts/evidence/deploy-provenance-019/`; write VERIFY; commit; remove the worktree.

allowed_write_paths: `.planning/phases/019-deploy-provenance/**`, `artifacts/evidence/deploy-provenance-019/**`, `scripts/compare-deployed.py`, `docs/harness/progress.md`.

forbidden_changes: Pages publication, the 18 user-modified screenshots, sibling projects, catalog content.
