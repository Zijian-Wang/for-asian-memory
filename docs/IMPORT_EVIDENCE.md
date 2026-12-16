# Import research evidence for local review

Run `npm ci` and use Node.js 22.13 or later. Use a private working directory outside the public site, and keep research batches and SQLite files in that directory. Prepare the batch using the [research guide](../public/research/index.html) and the [v1 schema](../public/research/evidence-batch-v1.schema.json). The operator who prepared the batch verifies public access, attribution, and what each source supports.

```sh
node scripts/import-evidence.mjs /private/work/batch.json
node scripts/import-evidence.mjs /private/work/batch.json --db /private/work/intake.sqlite
node scripts/import-evidence.mjs /private/work/batch.json --db /private/work/intake.sqlite --apply
```

The first command validates and previews the batch. The second also compares it with an existing local review file. Both are dry runs and leave the file system untouched. A database preview requires SQLite's default rollback journal mode to avoid creating write-ahead log sidecar files. Use `-` in place of the input path to read UTF-8 JSON from stdin. Input is limited to 1 MiB.

Apply reruns the checks and opens an explicit local SQLite path. It initializes an empty review database from the repository migrations and commits each ready batch as a single transaction. The importer has no network operations. The report lists record and revision IDs in input order, with `insert`, `append`, `duplicate`, or `reconcile` for each item. Reports omit excerpts and other source text.

## Reconcile possible matches

A candidate with the same normalized actor is a possible match if it shares a source link or has the same action type and an equal or unknown occurrence date. This also checks earlier candidates in the batch. These signals can describe two separate actions, especially at the same event. Any unresolved `reconcile` entry blocks the entire apply. Its report includes the revision ID and any matching candidate record IDs.

After comparing the evidence, put your decision in a private JSON file keyed by the reported `revision_id`. Use the confirmed `candidate-…` record ID to add a revision to that action, or the string `new` to confirm a separate action. An attachment can refer to a saved candidate or one already planned for insertion earlier in the batch. The decision file belongs with the local batch and SQLite file.

```json
{
  "<revision_id_for_additional_evidence>": "<confirmed_candidate_record_id>",
  "<revision_id_for_a_separate_action>": "new"
}
```

```sh
node scripts/import-evidence.mjs /private/work/batch.json --db /private/work/intake.sqlite --reconcile /private/work/decisions.json
node scripts/import-evidence.mjs /private/work/batch.json --db /private/work/intake.sqlite --reconcile /private/work/decisions.json --apply
```

The saved `record_id` is stable when the primary source or wording changes. A repeat of the same revision is a duplicate. URL comparison ignores fragments and known tracking parameters, preserves other query parameters in order, and keeps the source links in the saved provenance. The order of corroborating links has no effect on deduplication.

## Local review

New candidates enter `intake_queue` with status `pending_review`. Each candidate's `record_id` is its queue ID. The `research_intake_evidence` table stores the structured source and revision history. Each new revision starts as `pending_review`, including revisions for actions with an existing decision. Leads have `kind = 'lead'` and a null `intake_id`. Review them separately and prepare an explicit candidate record if a direct public source later establishes the action.

The private database uses the same queue schema as the web form, with an extra evidence table. SQLite applies the checked-in SQL migrations directly. Wrangler tracks migrations and persistence in its own local D1 state. Keep the operator SQLite file separate from that state. Imported research records are local and have no sync to live D1.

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
