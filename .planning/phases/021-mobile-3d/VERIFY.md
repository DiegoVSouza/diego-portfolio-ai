# Verification

Status: PENDING. Spec written 2026-12-18.

| Check | Threshold | Result | Evidence |
|---|---|---|---|
| Baseline emulated frame time, landscape and forced portrait | recorded | PENDING | `artifacts/evidence/mobile-3d-021/baseline.json` |
| Profile ranking | recorded | PENDING | `profile.md` |
| Portrait scene on, emulated p50 / p95 | <= 33 ms / <= 50 ms | PENDING | `after.json` |
| Fallbacks (simple, reduced motion, saveData, no WebGL) | level 1 shown | PENDING | e2e |
| Full gate (axe EN/PT 360/1000, e2e, budget) | exit 0 | PENDING | `check-full.txt` |
| Lighthouse mobile performance | >= baseline | PENDING | — |
| Device FPS on a real phone | owner reading | NOT MEASURED | — |
| Pages publish matches dist | 0 diffs | PENDING (owner go) | — |
