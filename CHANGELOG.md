# Changelog

## 2.1.1 — 2026-10-22

- Added verified-artifact GitHub Pages deployment on the default branch, with pull requests restricted to checks.
- Added strict production-subdirectory browser coverage for assets, complete matches, persistence, computer play, and mobile layout.
- Documented Pages setup, relative build paths, and deployment troubleshooting.

## 2.1.0 — 2026-10-22

- Added configurable 1–99 round matches, early clinching, final winners/draws, locked finished matches, and replay with retained preferences.
- Added round-limit validation, saved-match migration, and match-flow regression tests, including keyboard locking and pending computer cancellation.
- Replaced Little Games Club branding with Tic Tac Toe and a shared board logo/favicon.

## 2.0.2 — 2026-10-22

- Refined the ivory-and-green interface with consistent system typography, readable form controls, balanced spacing, and quieter borders and shadows.
- Reorganized the game into a compact board panel with setup and scores alongside it on desktop, and stacked panels on mobile.
- Removed oversized promotional headings and redundant decorative labels; retained keyboard focus, reduced-motion support, and all game behavior.

## 2.0.1 — 2026-10-22

- Fixed the hard-coded X starter: completed rounds now alternate opening players while keeping player marks and scores stable.
- Preserved starters during restart, undo, and reload, including computer-first rounds and legacy saved matches.
- Added regression coverage for alternating starts and exhaustive hard-computer play from either starter.

## 2.0.0 — 2026-10-22

- Replaced fixed-size CDN-styled UI with responsive local styles, semantic buttons, labeled settings, live status, and a native reset dialog.
- Fixed score ownership with duplicate/edited names, terminal undo, stale turn indicators, and automatic role swapping.
- Added computer play with three difficulties, draw scores, explicit round controls, and validated browser persistence.
- Added pure game rules, regression and browser tests, reproducible npm tooling, CI, and project documentation.
