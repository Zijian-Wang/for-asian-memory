# Import research evidence for local review

Run `npm ci` and use Node.js 22.13 or later. Use a private working directory outside the public site, and keep research batches and SQLite files in that directory. Prepare the batch using the [research guide](../public/research/index.html) and the [v1 schema](../public/research/evidence-batch-v1.schema.json). The operator who prepared the batch verifies public access, attribution, and what each source supports.

```sh
node scripts/import-evidence.mjs /private/work/batch.json
node scripts/import-evidence.mjs /private/work/batch.json --db /private/work/intake.sqlite
node scripts/import-evidence.mjs /private/work/batch.json --db /private/work/intake.sqlite --apply
```

The first command validates and previews the batch. The second also compares it with an existing local review file. Both are dry runs and leave the file system untouched. A database preview requires SQLite's default rollback journal mode to avoid creating write-ahead log sidecar files. Use `-` in place of the input path to read UTF-8 JSON from stdin. Input is limited to 1 MiB.

Apply reruns the checks and opens an explicit local SQLite path. It initializes an empty review database from the repository migrations and commits each valid batch as a single transaction. The importer has no network operations. The report lists record and revision IDs in input order, with `insert`, `append`, or `duplicate` for each item. Reports omit excerpts and other source text.

## Local review

New candidates enter `intake_queue` with status `pending_review`. Each candidate's `record_id` is its queue ID. The `research_intake_evidence` table stores the structured source and revision history. Each new revision starts as `pending_review`, including revisions for actions with an existing decision. Leads have `kind = 'lead'` and a null `intake_id`. Review them separately and prepare an explicit candidate record if a direct public source later establishes the action.

An import identifies an action by its normalized actor, action type, occurrence date, primary permalink, and normalized Chinese summary. Keep those fields stable when adding corroboration to the same action. The specific summary also distinguishes different actions of the same type covered by one source. A revised identity can create another item, so editors reconcile changes to those fields during review. Changing provenance within a stable identity adds a revision and preserves the queue row and its decision. Reimporting the same revision skips it. The order of corroborating links has no effect on deduplication.

The private database uses the same queue schema as the web form, with an extra evidence table. SQLite applies the checked-in SQL migrations directly. Wrangler tracks migrations and persistence in its own local D1 state. Keep the operator SQLite file separate from that state.

```sql
SELECT q.id, q.status AS action_status, e.revision_id, e.imported_at, e.payload_json
FROM intake_queue AS q JOIN research_intake_evidence AS e ON e.intake_id = q.id
WHERE e.status = 'pending_review'
ORDER BY q.submitted_at, e.imported_at;

SELECT record_id, revision_id, imported_at, payload_json
FROM research_intake_evidence
WHERE kind = 'lead' AND status = 'pending_review'
ORDER BY imported_at;
```
