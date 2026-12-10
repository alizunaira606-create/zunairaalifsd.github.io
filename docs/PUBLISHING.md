# Publishing this site to GitHub Pages

The site is a static Vite build. `main` is the branch GitHub Pages deploys from.

## Why the URL currently shows "There isn't a GitHub Pages site here."

That message comes from GitHub, not from the code. It has exactly two causes:

1. **`main` has no site in it.** `main` currently contains only `README.md`
   (commit `6c4d4de`). Everything built so far lives on the working branch, so
   nothing has ever been published.
2. **Pages is not switched on**, or its source is not "GitHub Actions".

Both are one-time steps. After that every push to `main` deploys automatically.

## One-time setup (2 clicks)

1. Open the pull request for the working branch and **merge it into `main`**.
2. Repository → **Settings → Pages → Build and deployment → Source: GitHub Actions**.

   The workflow also passes `enablement: true`, so it will switch this on by
   itself on the first run if you skip the step — but doing it in Settings is
   instant and removes any doubt.
3. Then either wait for the push to `main` to trigger the workflow, or run it by
   hand: **Actions → Deploy to GitHub Pages → Run workflow**.

The first successful run prints the live URL, `https://alizunaira606-create.github.io/`,
in the deployment job.

## What the workflow does

`npm ci` → `npm run media` → `npm run projects` → `npm run build` →
`node scripts/smoke-test.mjs` (84 assertions — the deploy stops if any fails) →
upload `dist/` → deploy.

`public/.nojekyll` is included so GitHub never runs Jekyll over the output and
strips the `assets/` directory.

## Checking it yourself

```bash
curl -sI https://alizunaira606-create.github.io/ | head -3      # expect HTTP/2 200
curl -s  https://alizunaira606-create.github.io/ | grep -o '<title>[^<]*'
```
