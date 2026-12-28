# Verify

Status: COMPLETE. Published on 2026-12-28 from a clean clone of `f877d8b`.

| Check | Result | Evidence |
|---|---|---|
| Full gate on the published commit: fast gate and build, plus the browser tests in 3 workers on that same build | exit 0: 132 unit tests, budget, 65 browser tests, 2 skipped | `artifacts/evidence/agents-quality-025/check-full.txt` |
| Catalog, evidence and flow checks next to the sibling repositories | PASS | not saved separately |
| Pages deploy | https://85b9d884.diego-portfolio-ai.pages.dev | `deploy.txt` |
| Public pages | 22 addresses return 200, all 16 case pages without a raw token; the four values on the agents page in both languages | `public-check.txt` |

The first gate run failed one browser test: its locator for the PT link also matched the new code link ("prompts"). The locator now uses the exact name and the whole gate ran again.

A first publish of `629f48b` (`deploy-1.txt`, `public-check-1.txt`) showed a raw evidence token in the failure gallery of the agents page. The foundation page already had the same defect, in its summary and gallery. `f877d8b` fills the values in every case text, adds a test for all cases in both languages, and was published over it. The change to `src/pages/Case.tsx` and `src/app.test.tsx` was outside the planned paths and is recorded here.

Limits: the values are development evidence on synthetic tickets, marked by an AI reviewer. The page says that quality is not approved.
