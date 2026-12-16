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

The optional local research helper is a bounded public-source discovery step. Never give it raw submissions, email, or credentials. Do not automatically publish model results.

Use the [local evidence importer](docs/IMPORT_EVIDENCE.md) to preview a research batch and apply it to a private SQLite review queue.

The public research instructions start at [`/llms.txt`](public/llms.txt). The [research and corrections guide](public/research/index.html) describes public-source collection and the [v1 evidence batch schema](public/research/evidence-batch-v1.schema.json) for editorial review.

Code: MIT. The portrait of Daniel Dae Kim is by Philip Romano, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [source](https://commons.wikimedia.org/wiki/File:DanielDaeKim-byPhilipRomano.jpg), resized for the site; it and other third-party material are not covered by the MIT license.
