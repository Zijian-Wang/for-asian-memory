# For Asian Memory

An independent, trilingual public archive of Asian American community memory, public records, and practical resources. The initial public dataset is a curated starter, not a comprehensive record or an endorsement by any organization cited.

## Run locally

Node.js 22.13 or later is required for the test SQLite module.

```sh
npm ci
npm test
npm run test:browser # uses an installed Google Chrome and a local, test-only server
npm run dev
```

The browser test uses a temporary SQLite database and a simulated challenge service. It does not post to production. Without a private database binding and configured Turnstile, live submissions remain disabled rather than claiming acceptance. Do not use test challenge keys on production.

## Deployment and editorial review

The public directory is `public/`; Cloudflare Pages Functions are under `functions/`. The submission endpoint needs a private D1 binding named `SUBMISSIONS_DB`, both SQL migrations and the `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` settings. Bind the secret via Cloudflare secrets, never in source control. Restrict the widget to the intended hostname. Submissions enter a private pending queue, with contact email stored separately; review and publication are separate. Source links are links to original material, and a Wayback link opens a capture search, not a verified archival snapshot.

### Production release and submission checks

Wrangler uses the selected config file as the Pages configuration. The checked-in `wrangler.jsonc` has no submission bindings. A production deploy using it as-is can remove the site variable and D1 binding, leaving `GET /api/submit` at HTTP 503 with `error: "configuration"`. [Cloudflare Pages configuration](https://developers.cloudflare.com/pages/functions/wrangler-configuration/#source-of-truth)

1. In a separate release worktree at the reviewed commit, prepare the ignored `wrangler.prod.jsonc` from `wrangler.jsonc`. Set top-level `vars.TURNSTILE_SITE_KEY` to the existing production widget's site key and add the existing intake database to top-level `d1_databases` as `SUBMISSIONS_DB`. Keep `TURNSTILE_SECRET_KEY` in Pages Production secrets and confirm the widget allows the production hostname. [Pages bindings](https://developers.cloudflare.com/pages/functions/bindings/)
2. Create `.wrangler/deploy/config.json` containing `{"configPath":"../../wrangler.prod.jsonc"}`. Wrangler requires the redirected file to use top-level settings. Use this worktree exclusively for production. Check both migration names, `0001_submissions.sql` and `0002_intake.sql`, with a read-only `SELECT` from `d1_migrations` on the intended database. For a configuration-only recovery, compare the release files with the active deployment's full asset manifest, including any files carried over from that deployment. For an approved production release, run `npm run deploy -- --branch main` from the prepared worktree. [Wrangler configuration redirect](https://developers.cloudflare.com/workers/wrangler/configuration/#generated-wrangler-configuration) · [D1 SQL queries](https://developers.cloudflare.com/d1/best-practices/query-d1/)
3. In Pages, confirm the new canonical production deployment has the expected commit, site variable, encrypted secret, and D1 binding. Make an anonymous `GET /api/submit` against the production URL and check for HTTP 200, `ok: true`, and a nonempty `siteKey`. The GET checks binding presence. Use `npm run test:browser` to exercise submission behavior locally, and keep production verification free of test submissions. [Pages deployment metadata](https://developers.cloudflare.com/api/pages/deployments/methods/get/)

The optional local research helper is a bounded public-source discovery step. Never give it raw submissions, email, or credentials. Do not automatically publish model results.

Only the original project code is covered by [MIT + NO CLAUDE 1.0](LICENSE). Data, documentation, media and third-party materials retain their own terms. The portrait of Daniel Dae Kim is by Philip Romano, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [source](https://commons.wikimedia.org/wiki/File:DanielDaeKim-byPhilipRomano.jpg), resized for the site; it and other third-party material are not covered by the code license.
