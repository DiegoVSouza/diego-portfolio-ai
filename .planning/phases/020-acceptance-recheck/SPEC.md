# Specification

Re-run the existing P07 acceptance gates on the current commit to close what can be closed locally for accessibility, PT/EN paths and performance, and list what needs a device or a specific screen reader.

Acceptance: `python scripts/check_full.py` (fast checks, build, bundle budget, browser e2e with axe on EN and PT routes) exits 0 with output saved; the 18 user-modified screenshots are restored byte-for-byte; the automated AI reader (`scripts/a11y-reader.mjs`) result is reported as automated review only. Device FPS and a human screen-reader pass stay open with the environment they need.
