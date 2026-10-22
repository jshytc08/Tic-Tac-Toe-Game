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

- X opens round one; the opening player alternates after every completed round, including draws. Players keep their marks and scores, even when names change or match.
- Local mode alternates two players; computer mode makes you X and the computer O.
- Easy chooses random legal moves. Medium mixes random moves with perfect play. Hard uses minimax and cannot be beaten.
- Undo reverses the last move and any resulting score while preserving the round's starter. Against the computer, it returns to your previous decision, including when a reply is pending. A computer opening move stays on the board; undo is available after your first move.
- Restart clears an unfinished round without changing scores or its starter. Next round keeps completed scores and alternates the starter. Reset match clears scores and the board after confirmation, with X opening again.
- Changing opponent or difficulty begins a fresh match. Names remain.
- Board buttons work with Tab, Enter, and Space. Results are announced through a live status region; reset uses a native keyboard-accessible dialog.

Names, settings, scores, and the current round are saved in this browser's local storage. No account, analytics, or server receives them. Corrupt data resets safely; blocked storage falls back to an in-memory session. Tabs maintain separate in-memory matches; the last save wins on reload. Clear browser site data to remove the saved match.

## Verification

```sh
npx playwright install chromium
npm run check
```

This checks formatting, runs Node game/storage tests, builds production assets, and runs Chromium integration, keyboard, automated accessibility, and viewport checks. Individual commands: `npm test`, `npm run build`, and `npm run test:e2e` (build first). Use `npm run format` to format sources. Screenshots are written to ignored `test-results/`. Automated accessibility checks supplement manual keyboard and visual review; they do not certify every assistive technology.

See [architecture and maintenance](docs/ARCHITECTURE.md), [change history](CHANGELOG.md), and [agent workflow](AGENTS.md).

Tooling reference: [Vite's official getting-started guide](https://vite.dev/guide/).
