# Specification

Make the home 3D city good on phones. Owner, 2026-12-18: "o 3d no mobile ta bem fraco no mobile". Root umbrella: lab-triage phase 004, workstream D.

## Current behavior (read from source, 2026-12-18)

- `src/scene/SceneHost.tsx:34,81,186`: any portrait screen (`max-aspect-ratio: 1/1`) never starts the scene and keeps the level 1 2D background. On a phone held upright, which is how the site is usually opened, there is no 3D at all.
- `src/scene/scene.ts:362,374`: landscape touch devices start one adaptive step down (scale 0.8 of a DPR capped at 1.25); the adaptive loop goes down to 0.5.
- Every frame renders the main WebGL canvas, a second transparent `trafficRenderer` canvas, and a post chain of RenderPass + halftone + finish (`src/scene/post.ts`).
- Ten GLB models (1.6 MB in `assets/game/models/`, `building-sample-013.glb` alone 606 KB) load on idle with no device tier.
- SCENE-005 device FPS is `DEVICE_FPS_NOT_MEASURED`; no mobile frame-rate number exists.

## Goal

A phone in portrait shows the 3D city at a steady frame rate, with legible stop cards, without hurting first paint or the 2D fallback.

## Acceptance

1. **Baseline first.** Before any change, measure on the current build under Playwright Chromium mobile emulation (Pixel 7 viewport 412×915, DPR 2.625, CPU throttle 4x via CDP, GPU unthrottled): frame-time p50/p95 over a scripted 20 s scroll through all stops, in landscape (scene on) and with the portrait gate forced off. Save to `artifacts/evidence/mobile-3d-021/baseline.json`. This is an emulated measurement and is labeled so; it is not device FPS.
2. **Mobile tier** (`quality` gains a `mobile` tier chosen for coarse pointer or narrow viewport):
   - portrait no longer disables the scene; a portrait camera framing keeps the active stop card and its board inside the viewport;
   - DPR cap 1.0, start scale 0.8;
   - traffic drawn in the main canvas or dropped (no second WebGL context);
   - halftone pass kept (it is the look) with a cell size tuned for the small screen; finish pass merged into it if that saves a full-screen pass;
   - lighter set: no `building-sample-013.glb`, fewer instanced buildings and lamps, shadows off;
   - models fetched only after first paint and only on the mobile set.
3. **Thresholds** under the same emulation: frame-time p50 <= 33 ms (30 fps) and p95 <= 50 ms in portrait; if the build misses them after the tier is applied, the portrait gate stays and the phase records the measured numbers instead of claiming success.
4. **Unchanged guarantees:** `simple` mode, `prefers-reduced-motion`, `saveData` and WebGL failure still fall back to level 1; axe and the full e2e suite pass at 360 and 1000 px EN/PT; bundle budget worst route stays <= 100 KB gzip (models are not in the budget, but the mobile set size is reported); Lighthouse mobile performance not lower than the baseline run on the same machine.
5. **Visual check:** screenshots of three stops in portrait (412×915) and landscape (915×412) saved; stop cards readable and not covered by the scene.
6. **Device FPS (optional close of SCENE-005):** if the owner opens the published site on a real phone with the frame meter, the reading is recorded with model, browser and date. Without it SCENE-005 stays `DEVICE_FPS_NOT_MEASURED` and only the emulated numbers are reported.
7. Pages publication of the 021 build happens only after the owner's go; then `scripts/compare-deployed.py`.
