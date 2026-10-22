# Tic Tac Toe

A small browser game for a friend on the same device or a computer opponent. Built with vanilla JavaScript, local CSS, and Vite; no runtime framework, remote fonts, or CDN styles.

The responsive ivory-and-green interface keeps the board, controls, setup, and scores together on desktop and stacks them on mobile. Typography uses the device's system font, with larger mobile inputs to keep editing comfortable.

## Run locally

Use Node.js 22.12+ (Node 24 recommended) and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed in the terminal. For a production build, run `npm run build`; `npm run preview` serves the generated `dist/` folder. Upload that folder to static hosting. Relative build URLs support hosting under a subdirectory. Opening the source HTML directly with `file://` is unsupported.

## Play

- Choose **Rounds per match** from 1–99 (default 5) and select **Apply**. A changed limit starts a fresh match. Blank, fractional, or out-of-range values are rejected.
- Wins and draws each count as one completed round. The player with more wins takes the match; equal wins at the limit produce a match draw. A match ends early when the leader cannot be caught with the remaining rounds.
- A finished match shows the final score and locks moves and undo. **Play again** starts at round one with zero scores, retaining names, opponent, difficulty, and round limit.
- X opens round one; the opening player alternates after every completed round, including draws. Players keep their marks and scores, even when names change or match.
- Local mode alternates two players; computer mode makes you X and the computer O.
- Easy chooses random legal moves. Medium mixes random moves with perfect play. Hard uses minimax and cannot be beaten.
- Before the match ends, undo reverses the last move and any resulting score while preserving the round's starter. Against the computer, it returns to your previous decision, including when a reply is pending. A computer opening move stays on the board; undo is available after your first move.
- Restart clears an unfinished round without changing scores or its starter. Next round keeps completed scores and alternates the starter. Reset match clears scores and the board after confirmation, with X opening again.
- Changing opponent or difficulty begins a fresh match. Names remain.
- Board buttons work with Tab, Enter, and Space. Results are announced through a live status region; reset uses a native keyboard-accessible dialog.

Names, settings, scores, and the current round are saved in this browser's local storage. No account, analytics, or server receives them. Corrupt data resets safely; blocked storage falls back to an in-memory session. Tabs maintain separate in-memory matches; the last save wins on reload. Clear browser site data to remove the saved match.

Older unlimited matches receive a finite limit of at least five rounds, extended to the current round when necessary (up to 99). Existing board moves and scores are retained when valid. Completed-match results are recalculated after reload.

## Verification

```sh
npx playwright install chromium
npm run check
```

This checks formatting, runs Node game/storage tests, builds production assets, and runs Chromium integration, keyboard, automated accessibility, viewport, and GitHub Pages subdirectory checks. Individual commands: `npm test`, `npm run build`, `npm run test:e2e`, and `npm run test:pages` (build before browser tests). Use `npm run format` to format sources. Screenshots are written to ignored `test-results/`. Automated accessibility checks supplement manual keyboard and visual review; they do not certify every assistive technology.

## GitHub Pages

The workflow verifies every change and deploys the tested `dist/` artifact only from the default branch after Pages is configured to use **GitHub Actions**. See [GitHub Pages setup and verification](docs/GITHUB_PAGES.md) for the one-time setup, expected URL, and troubleshooting. Preparing this workflow locally does not push or publish it.

See [architecture and maintenance](docs/ARCHITECTURE.md), [change history](CHANGELOG.md), and [agent workflow](AGENTS.md).

Tooling reference: [Vite's official getting-started guide](https://vite.dev/guide/).
