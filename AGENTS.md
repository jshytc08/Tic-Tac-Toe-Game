# Project instructions

## Scope and design

Keep this a lightweight static tic-tac-toe app. Preserve stable X/O identities, reversible scoring, keyboard play, and optional browser persistence. Read `docs/ARCHITECTURE.md` before changing state transitions, computer scheduling, or storage. Use `README.md` for setup and verification.

## Implementation and checks

Keep rules independent of the DOM in `src/game.js`; add regression coverage when changing behavior. Use semantic HTML, local assets, visible focus, and reduced-motion support. Render user names as text. Run `npm run check` before completion; install Chromium with `npx playwright install chromium` if required. For UI changes inspect desktop/mobile screenshots and keyboard flows. Report any checks that could not run.

## Automatic local commits

After completing authorized work and passing relevant checks, automatically create a local commit. Review `git diff`, stage only task-related files by explicit path, then review `git diff --cached` before committing. Respect ignored files, secrets, unrelated changes, and the existing Git identity. Report the commit hash and checks in the final response. If checks fail, fix them or report the blocker before committing. Never push, publish, amend, or rewrite history without explicit user authorization.

## Documentation

Update README for user-facing behavior/setup changes, architecture notes for changed invariants, and CHANGELOG for meaningful releases. Keep these instructions focused on repository-specific decisions.

## Graphify

When the user invokes `/graphify`, read the installed graphify skill before acting. If a knowledge graph exists, use it for repository queries before rebuilding it.

## Project Context

For project status, session history, related work, or "save progress", read the Project Context routing file at `C:/Users/DESKTOP/Documents/Personal Projects/Project Context/AGENTS.md` and follow its route for this workspace. Keep these workspace instructions in effect.
