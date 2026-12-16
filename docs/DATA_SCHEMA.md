# Data Schema v1 & Agent Review Contract

**Schema Version:** `1.0.0`  
**License:** `CC-BY-4.0`  
**Validator:** `npm run validate` (`scripts/validate-data.mjs`)  
**Test Suite:** `npm test` (`tests/phase1.test.mjs`)

This document defines the canonical data contract for **For Asian Memory**. All human contributions and automated agent pull requests must satisfy both the machine-enforced schema rules and the editorial/licensing standards below before merge.

---

## 1. Shared Conventions

- **Trilingual Text (`LocalizedText`):** Every user-facing string object must contain non-empty trimmed strings for all three languages:
  ```json
  { "en": "...", "zh": "...", "ko": "..." }
  ```
- **Slugs (`id`):** Lowercase kebab-case matching `/^[a-z0-9]+(-[a-z0-9]+)*$/`, unique within its dataset.
- **Dates:** Strict ISO 8601 calendar dates (`YYYY-MM-DD`) that resolve to a real calendar date.
- **URLs:** Valid `http://` or `https://` URLs with a valid public hostname, no credentials, and no whitespace.
- **Wayback Archive URLs (`archiveUrl`):** Must match `https://web.archive.org/web/*/<exact sourceUrl>` or `https://web.archive.org/web/<14-digit-timestamp>/<exact sourceUrl>`.

---

## 2. `public/data/memory.json` — Contemporary Archive Schema

Stores contemporary people, elected officials/legislation, and organizations/brands with dated primary-source records. Historical eras belong in `history.json`, not `memory.json`.

### Top-Level Fields

| Field | Type | Required | Rule |
|---|---|---|---|
| `schemaVersion` | `string` | Yes | Must be `"1.0.0"`. |
| `updatedAt` | `string` | Yes | Valid `YYYY-MM-DD` date of latest edit. |
| `project` | `string` | Yes | `"For Asian Memory"`. |
| `license` | `string` | Yes | `"CC-BY-4.0"`. |
| `entities` | `Entity[]` | Yes | Non-empty array of archive profiles. |

### `Entity` Object

| Field | Type | Required | Rule |
|---|---|---|---|
| `id` | `string` | Yes | Unique kebab-case slug. |
| `category` | `enum` | Yes | `"person"` \| `"politician"` \| `"brand"`. |
| `stance` | `enum` | Yes | `"support"` \| `"context"` \| `"watch"`. |
| `featured` | `boolean` | Yes | Highlights key profiles in default views. |
| `media` | `Media` | No | Optional local asset metadata (see Section 4). |
| `names` | `LocalizedText` | Yes | Display name in `en`, `zh`, `ko`. |
| `roles` | `LocalizedText` | Yes | Concise role or institutional identifier. |
| `summary` | `LocalizedText` | Yes | Neutral 1–2 sentence factual summary. |
| `keywords` | `string[]` | Yes | Non-empty array of search terms across languages. |
| `interestLinks` | `InterestLink[]` | Yes | Non-empty array of related primary links. |
| `records` | `Record[]` | Yes | Non-empty array of dated, primary-source events. |
| `actions` | `Action[]` | Yes | Non-empty array of constructive reader actions. |

### Nested Objects

- **`InterestLink`:**
  - `type`: `"brand"` \| `"company"` \| `"bill"` \| `"org"` \| `"work"` \| `"alternative"`.
  - `label`: `LocalizedText`, `detail`: `LocalizedText`, `url`: valid URL.
  - `domains`: required non-empty array of valid hostnames whenever `type` is `"brand"`, `"company"`, or `"alternative"` (or whenever the field is present).
- **`Record`:**
  - `date`: valid `YYYY-MM-DD` date matching the cited event or publication.
  - `type`: `"statement"` \| `"vote"` \| `"legislation"` \| `"testimony"` \| `"funding"` \| `"court"`.
  - `title`: `LocalizedText`, `fact`: `LocalizedText`.
  - `sourceName`: non-empty string identifying the publisher/body.
  - `sourceUrl`: primary-source URL.
  - `archiveUrl`: matching Wayback Machine URL for `sourceUrl`.
- **`Action`:**
  - `kind`: `"copy_message"` \| `"external"`.
  - `label`: `LocalizedText`.
  - `template`: `LocalizedText` (required when `kind === "copy_message"` or present).
  - `url`: valid URL (required when `kind === "external"` or present).

---

## 3. `public/data/history.json` — Foundational History Schema

Stores long-form, encyclopedic historical chapters grounded in primary statutes, federal archives, and university research collections.

### Top-Level Fields

| Field | Type | Required | Rule |
|---|---|---|---|
| `schemaVersion` | `string` | Yes | Must be `"1.0.0"`. |
| `updatedAt` | `string` | Yes | Valid `YYYY-MM-DD` date. |
| `project` | `string` | Yes | `"For Asian Memory"`. |
| `license` | `string` | Yes | `"CC-BY-4.0"`. |
| `intro` | `object` | Yes | `{ eyebrow, title, lead }`, each `LocalizedText`. |
| `chapters` | `Chapter[]` | Yes | Non-empty array of historical chapters. |

### `Chapter` Object

| Field | Type | Required | Rule |
|---|---|---|---|
| `id` | `string` | Yes | Unique kebab-case slug. |
| `period` | `string` | Yes | Non-empty date range (e.g., `"1863–1869"`). |
| `title` | `LocalizedText` | Yes | Encyclopedic chapter title. |
| `subtitle` | `LocalizedText` | Yes | Scope summary of covered events/laws. |
| `summary` | `LocalizedText` | Yes | Concise neutral overview paragraph. |
| `sections` | `Section[]` | Yes | Non-empty array of structured sections. |
| `citations` | `Citation[]` | Yes | Non-empty array of numbered primary/archival sources. |
| `relatedArchiveIds` | `string[]` | Yes | Array of `memory.json` entity `id`s (cross-checked by validator). |

### `Section` & `Citation` Objects

- **`Section`:**
  - `heading`: `LocalizedText`.
  - `paragraphs`: non-empty array of `{ en, zh, ko, citations: number[] }`. Every integer in `citations` must match an `id` in the chapter's `citations` array.
  - `marginNote` *(optional)*: `{ label: LocalizedText, text: LocalizedText }` for archival context or historiographical notes.
  - `primaryExcerpt` *(optional)*: `{ quote: LocalizedText, attribution: LocalizedText, sourceUrl: URL }` for verbatim primary-source quotations.
- **`Citation`:**
  - `id`: unique positive integer within the chapter (`1, 2, 3, ...`).
  - `label`: non-empty document/collection title.
  - `sourceName`: non-empty archive/institution name.
  - `url`: verifiable primary or archival URL.
  - `archiveUrl`: matching Wayback Machine URL for `url`.

### Editorial Tone Rules (`history.json` & `memory.json`)

1. **Encyclopedic neutrality:** Write in a calm, matter-of-fact, Wikipedia-style register across `en`, `zh`, and `ko`.
2. **Zero sensationalism:** No partisan slogans, rhetorical exaggeration, speculation about motives, or unverified claims.
3. **Primary sources first:** Prioritize statutes, congressional roll calls, court opinions, government archives (National Archives, Library of Congress, GovInfo), university research projects, and first-party organizational announcements.
4. **Scope precision:** Clearly distinguish dates of events from dates of webpages, and distinguish self-reported surveys or proposals from enacted outcomes.

---

## 4. `public/media/` Asset Rules

Local media files live under `public/media/` and are referenced from an entity's optional `media` object:

```json
"media": {
  "src": "./media/daniel-dae-kim.jpg",
  "kind": "portrait",
  "alt": { "en": "Daniel Dae Kim", "zh": "金大贤", "ko": "대니얼 대 킴" },
  "credit": "Philip Romano",
  "license": "CC BY 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
  "sourceUrl": "https://commons.wikimedia.org/wiki/File:DanielDaeKim-byPhilipRomano.jpg"
}
```

### Enforced Rules

- **Path & Naming:** `src` must start with `./media/`, contain no `..` traversal or whitespace, and match the entity slug (e.g., `./media/<entity-id>.jpg` or `.webp`).
- **Allowed `kind` values:** `"portrait"` \| `"logo"` \| `"document"`.
- **Sizing & Format:** Prefer compressed `.jpg` or `.webp` (or clean `.svg` for simple marks), kept under ~200 KB per asset and sized appropriately for web cards (typically 400–800 px on the long edge).
- **Allowed Licenses ONLY:**
  - Public Domain (`Public Domain`, `CC0 1.0`, U.S. Federal Government Work)
  - Creative Commons Attribution (`CC BY 2.0`, `CC BY 3.0`, `CC BY 4.0`)
  - Creative Commons Attribution-ShareAlike (`CC BY-SA 2.0`, `CC BY-SA 3.0`, `CC BY-SA 4.0`)
  - **Rejected:** All-rights-reserved press photos, "fair use" scrapes, CC BY-NC (non-commercial) or CC BY-ND (no-derivatives) assets, and unverified social-media screenshots.
- **Mandatory Attribution:** `credit`, `license`, `licenseUrl`, `sourceUrl`, and trilingual `alt` text are all required whenever `media` is present.

---

## 5. Automated Agent Review Checklist

Before approving or merging any PR that modifies `public/data/memory.json`, `public/data/history.json`, or `public/media/*`, an automated review agent must verify every item below:

1. **Schema & Cross-Reference Gate:** Run `npm test` (which executes `npm run validate` and `node --test tests/*.test.mjs`). Reject if any schema, URL, Wayback format, citation ID, or `relatedArchiveIds` check fails.
2. **Primary-Source Verification:** Confirm every new `sourceUrl` / `url` is a real, authoritative primary or archival source (not a blog aggregator, dead link, or AI-hallucinated URL) and that every stated date, vote count, dollar figure, and quote matches the linked document.
3. **Neutrality & Tone Audit:** Check `summary`, `fact`, `paragraphs`, and `actions.template` across `en`, `zh`, and `ko` for calm, factual, non-sensational language. Reject defamation, harassment calls, or unverifiable generalizations.
4. **Trilingual Parity:** Verify that `en`, `zh`, and `ko` convey the same factual scope without dropped caveats, machine-translation artifacts, or untranslated placeholders.
5. **Media Rights Audit (if `media` or `public/media/*` touched):** Verify the file exists at the exact `src` path, meets size guidelines, carries an allowed license (Public Domain / CC BY / CC BY-SA), and links to a verifiable `sourceUrl` and `licenseUrl`.
6. **Dataset Separation:** Confirm historical eras/events are placed in `history.json` (linked via `relatedArchiveIds` where relevant) and contemporary entities/records are placed in `memory.json`, with `updatedAt` bumped to the current date.
