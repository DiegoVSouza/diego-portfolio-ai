# Verify

Status: COMPLETE for the local gates. Catalog regenerated locally; not published (Pages publish needs owner authorization).

| Check | Result | Evidence |
|---|---|---|
| Full gate, attempt 1 | exit 1 at `catalog:check`: catalog stale after sibling P05 phase 038 and P03 phase 027 changed their records (correct signal) | `artifacts/evidence/acceptance-recheck-020/check-full-attempt1-stale-catalog.txt` |
| Catalog regeneration | data-only diff: P03 `content-safe-telemetry-failures` status/evidence; P05 new `durable-duplicate-delivery`; P05 `real-model-evaluation` wording | `src/data/catalog.generated.json` |
| Full gate, attempt 2 | `check-full: PASS`, exit 0: lint, typecheck, catalog/evidence/flow checks, 130 unit tests, build, budget, 64 browser tests | `check-full.txt`, `check-full-exit-code.txt` |
| Accessibility (automated) | axe with contrast on every route at 360 px and 1000 px; case pages and metro line in both languages; demo page while a real run lights nodes | `check-full.txt` (tests 12, 21, 42, 43, 50) |
| PT/EN | "English and Portuguese link to each other and set the document language"; palette reaches a project in Portuguese | `check-full.txt` (tests 30, 45) |
| Performance budget | worst route `/projects/foundation/` 69.5 KB gzip of 100 KB; scene chunk 173.6 KB of 500 KB | `check-full.txt` line `budget: PASS` |
| AI reader (automated review only, Edge 158.0.4370.61 via Playwright) | 28 routes (14 PT), all HTTP 200, `lang` en / pt-BR, 0 axe violations, 0 unnamed or invisible tab stops, 0 images without alt | `a11y-reader-report.json`, `a11y-reader-report.md`, `a11y-reader-run.txt` |
| User screenshots | 18/18 restored, SHA-256 match | `screenshots-before.sha256`, `screenshots-restored.txt` |

Still open, needs a person or a device: a human screen-reader session (NVDA with Edge on Windows, or VoiceOver with Safari on iOS) on EN and PT home and one case page; frame rate of the 3D scene on a real mid-range phone (`DEVICE_FPS_NOT_MEASURED`). The tracked `artifacts/evidence/a11y-reader/` report was restored; this run's copy is in the phase evidence.
