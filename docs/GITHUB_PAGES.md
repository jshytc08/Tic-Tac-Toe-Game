# GitHub Pages

## One-time setup

This repository is prepared for GitHub Pages but local verification does not publish a site.

1. In [repository Pages settings](https://github.com/jshytc08/Tic-Tac-Toe-Game/settings/pages), select **GitHub Actions** under **Build and deployment → Source**.
2. Push the reviewed commits to the default branch (`main`), or run **Verify and deploy Pages** from the Actions tab on that branch.
3. Wait for both the `check` and `deploy` jobs to succeed. The deployment environment provides the authoritative live URL.

With the current repository name, the expected project URL is `https://jshytc08.github.io/Tic-Tac-Toe-Game/`. This is an expected destination, not confirmation of a live deployment. If a custom domain is configured, use the URL reported by GitHub instead.

## What deploys

`.github/workflows/ci.yml` installs dependencies from the lockfile, checks formatting, runs game/storage/match tests, builds the app, and runs root and project-subdirectory browser tests. Only a successful build on the default branch uploads `dist/` as the Pages artifact. The dependent deploy job uses GitHub's Pages actions, the `github-pages` environment, and scoped Pages/OIDC permissions. Pull requests and other branches verify only.

Upload the generated `dist/` contents; serving repository source from a branch bypasses Vite and will not provide the bundled app. Do not select **Deploy from a branch** for this workflow.

## Paths and local verification

`npm run build` uses Vite's relative base (`./`). Vite rewrites the source script, stylesheet, logo, and favicon URLs for the production artifact. This supports the project subdirectory as well as a root/custom-domain deployment without embedding the owner's name in runtime code. Keep the trailing slash on the project URL.

```sh
npm ci
npx playwright install chromium
npm run check
```

To repeat only the Pages simulation after a build:

```sh
npm run test:pages
```

The test server serves `dist/` strictly under `/Tic-Tac-Toe-Game/`, with no root assets or SPA fallback. Browser checks cover JavaScript/CSS/logo/favicon loading, complete matches, replay, refresh, home navigation, saved settings, computer replies, keyboard input, and mobile overflow. This validates the build locally; it does not test GitHub credentials, repository settings, environment approvals, or a live deployment.

## Troubleshooting

- **Pages configuration fails:** confirm the repository supports Pages and that the publishing source is GitHub Actions. Check `github-pages` environment branch/approval rules.
- **Blank page or missing assets:** deploy `dist/`, inspect the failed request, and keep the relative build base. Do not hand-edit generated files.
- **Old site remains:** check the commit attached to the latest successful Pages deployment. Failed checks prevent publication.
- **Local scores are missing online:** browser storage belongs to an origin; localhost and `github.io` do not share a match. Other project sites on the same GitHub Pages origin use separate storage keys unless they deliberately reuse this app's key.

References: [GitHub custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [Vite static deployment](https://vite.dev/guide/static-deploy.html).
