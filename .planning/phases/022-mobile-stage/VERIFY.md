# Verify

Status: PASS (2026-12-18). Published to Pages after the owner go.

| Check | Result | Evidence |
|---|---|---|
| Sign framed on the stage at stop 02, card in the panel under it | PASS (visual) | `artifacts/evidence/mobile-3d-022/window-portrait.png` |
| Reading further down the card keeps the same sign on the stage | PASS (visual) | `artifacts/evidence/mobile-3d-022/card-portrait.png` |
| Every station: card top >= stage edge; stage 200 px..60% of 800 px; motion switch on the stage | PASS | `e2e/scene.spec.ts` MOBILE-3D (phase 022) |
| Full gate: unit, 65 browser incl. axe EN/PT at 360/1000, budget | exit 0 | `artifacts/evidence/mobile-3d-022/check-full.txt`, `check-full-exit-code.txt` |
| User-modified screenshots | 18/18 restored byte for byte | this session |
| Landscape phone (short screen) | not inspected visually; the stage keeps 46svh | — |
| Device FPS | NOT MEASURED | — |
| Pages publish (owner go 2026-12-18) | check_fast, build, deploy and compare exit 0; 122 files matched, 0 differed; /, /pt/ and both SupportOps case pages 200 | `artifacts/evidence/mobile-3d-022/publish-*.txt` |
