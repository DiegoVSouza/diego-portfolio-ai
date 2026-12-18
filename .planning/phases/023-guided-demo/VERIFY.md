# Verification

Status: PASS locally.

- The status function test verifies that legacy account entries and unrelated fields are excluded.
- The browser test verifies one set of credentials and a single console link. The tour stays operable by keyboard.
- `python scripts/check_full.py` exited 0 in an isolated worktree with the phase changes. The browser suite passed 65 tests and skipped the two measurement-only cases. See `artifacts/evidence/guided-demo-023/check-full.txt` and `check-full-exit-code.txt`.
- Hosted verification depends on the isolated identity, the P05 and P06 releases, and the Pages demo account configuration.
