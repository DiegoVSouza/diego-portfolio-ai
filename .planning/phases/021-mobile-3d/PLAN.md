# Plan

1. Add `e2e/mobile-perf.spec.ts` (Pixel 7 emulation, CDP `Emulation.setCPUThrottlingRate` 4, rAF frame-time sampler, scripted scroll; a test-only query flag forces the portrait gate off). Run on the current commit; save `baseline.json`.
2. Profile one throttled run (Chrome trace) to rank the cost: second canvas, post passes, draw calls, model decode. Save summary to `artifacts/evidence/mobile-3d-021/profile.md`.
3. Implement the mobile tier in `src/scene/quality.ts`, `scene.ts`, `post.ts`, `world.ts`, `SceneHost.tsx`, in the order the profile ranks; unit tests for tier selection and portrait framing (fake DOM, no GPU).
4. Re-run `mobile-perf.spec.ts`; save `after.json` and the portrait/landscape screenshots.
5. `npm run catalog:gen`; `python scripts/check_full.py`; save output and exit code.
6. Update SCENE records in `docs/harness/feature_list.json` with emulated numbers only; VERIFY; commit.
7. Owner go, then `npm run build; npx wrangler pages deploy dist --project-name diego-portfolio-ai --branch main`; `python scripts/compare-deployed.py dist https://diego-portfolio-ai.pages.dev`; GET `/`, `/pt/`.

allowed_write_paths: `.planning/phases/021-mobile-3d/**`, `src/scene/**`, `src/styles/**` (scene layout only, still through colagem-ui tokens), `e2e/mobile-perf.spec.ts`, `src/data/catalog.generated.json`, `docs/harness/feature_list.json`, `artifacts/evidence/mobile-3d-021/**`, ignored build outputs.

forbidden_changes: `vendor/colagem-ui-*` and P08; content text; color literals or `border-radius` in this repository; the user-modified screenshots under `artifacts/evidence/model-pass-013/` (back up and restore if a gate rewrites them); publishing without the owner's go.
