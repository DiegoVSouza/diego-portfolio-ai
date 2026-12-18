# Verification

Status: COMPLETE locally (2026-12-18). Not published; device FPS not measured.

## What changed

- Portrait screens run the scene (the `max-aspect-ratio: 1/1` gate in `SceneHost.tsx` is gone).
- Below 1200 px the cards stay in the page flow at full width; every stop after the first opens a 62svh window onto the city above its card (`src/styles/site.css`). The first stop does not move when the scene starts.
- Below 1200 px the scene no longer hangs, hides or makes cards inert, hides no board panel and never draws the second (traffic) WebGL canvas (`releaseCards` in `scene.ts`). Before, at 1000–1199 px and on landscape phones, cards in the flow could be set `inert` by the scene.
- Touch or narrow screens cap the pixel ratio at 1.0 (was 1.25) and skip the 606 KB `building-sample-013.glb`.
- Portrait widens the vertical FOV (58° to at most 80°) so the avenue fits across.
- Below 1200 px only the Motion switch is shown over the cards; quality stays automatic and half-tone keeps its stored choice and the h key.

## Checks

| Check | Threshold | Result | Evidence |
|---|---|---|---|
| Baseline: portrait | — | scene off (gate) | `artifacts/evidence/mobile-3d-021/baseline.json`, `baseline-portrait.png` |
| Baseline: landscape 915×412, CPU 4x | recorded | p50 10.0 ms, p95 20.1 ms, 80.1 fps mean | `baseline.json` |
| Baseline: portrait forced on | recorded | p50 10.0 ms, p95 20.0 ms; city hidden behind full-width cards | `baseline-forced.json`, `baseline-forced-portrait.png` |
| After: portrait 412×915, CPU 4x | p50 <= 33 ms, p95 <= 50 ms | p50 10.0 ms, p95 10.1 ms, 99.4 fps mean | `after.json` |
| After: landscape, CPU 4x | same | p50 10.0 ms, p95 10.1 ms, 98.2 fps mean | `after.json` |
| City visible through the window; card readable; no inert card | visual + assertion | PASS | `window-portrait.png`, `card-portrait.png`, `e2e/mobile-perf.spec.ts` |
| Full gate (`python scripts/check_full.py`): 130 unit, 65 browser incl. axe EN/PT at 360/1000, bundle | exit 0 | PASS; worst route 69.5/100 KB gzip | `check-full.txt`, `check-full-exit-code.txt` |
| User-modified screenshots | restored byte for byte | 18/18 identical | this session |
| Device FPS on a real phone | owner reading | NOT MEASURED | — |
| Pages publish (owner go 2026-12-18) | build, deploy and compare exit 0 | PASS; 122 files matched, 0 differed at https://diego-portfolio-ai.pages.dev | `publish-build.txt`, `publish-deploy.txt`, `publish-compare.txt` |

All frame times are emulated: Playwright Chrome, Pixel 7 profile, CPU throttled 4x over CDP, host GPU (NVIDIA RTX 5060 Ti through ANGLE D3D11). They show the CPU path, not a phone GPU; the GPU-side savings (pixel ratio 1.0, one WebGL context, no 606 KB model) are by construction, not measured. `SCENE-005` stays `DEVICE_FPS_NOT_MEASURED`, and the feature record names the publish evidence.

Lighthouse mobile was not re-run in this phase.
