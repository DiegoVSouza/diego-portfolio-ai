# Specification

Phase 018 published with Wrangler `--commit-dirty=true` because 18 pre-existing modified screenshots under `artifacts/evidence/` were preserved outside the commit. Decide, from evidence, whether the served site differs from what commit `debec05` builds, and whether the catalog still matches the sibling feature records.

Acceptance:

1. A clean build of `debec05` (detached worktree, no untracked files) is compared file by file with the local `dist/` that was uploaded.
2. Every served file of production `https://diego-portfolio-ai.pages.dev` is compared with that `dist/` (read-only GET).
3. None of the 18 dirty screenshots is part of `dist/`.
4. `catalog:check` and `evidence:check` pass against the current sibling records.
5. Republication is recommended only if 1–4 find a difference.
