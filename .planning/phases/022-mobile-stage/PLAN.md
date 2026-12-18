# Plan

1. `src/styles/site.css`: replace the phase 021 window rule with the stage and panel rules (tokens only).
2. `src/scene/scene.ts`: measure the stage from the canvas; render at the stage's height; stations at section top minus stage; per-stop hold so the camera rests while the card is read.
3. `e2e/scene.spec.ts`, `e2e/mobile-perf.spec.ts`: assert the layout; screenshots to `artifacts/evidence/mobile-3d-022/`.
4. `python scripts/check_full.py` (back up and restore the user-modified screenshots); VERIFY; commit.
5. Owner go, then build, Pages deploy and `compare-deployed.py`.

allowed_write_paths: `.planning/phases/022-mobile-stage/**`, `src/scene/scene.ts`, `src/styles/site.css`, `e2e/scene.spec.ts`, `e2e/mobile-perf.spec.ts`, `artifacts/evidence/mobile-3d-022/**`, `docs/harness/feature_list.json`, `src/data/catalog.generated.json`.

forbidden_changes: wide-screen layout; content text; color literals or `border-radius`; the user-modified screenshots; publishing without the owner's go.
