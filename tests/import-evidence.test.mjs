import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../scripts/import-evidence.mjs', import.meta.url))
const candidate = {
  actor: 'Example Community Group',
  account: null,
  action_type: 'organized',
  action_date: '2024-02-29',
  source_published_at: '2024-03-01',
  checked_at: '2024-03-05T10:00:00Z',
  source_url: 'https://example.org/archive?record=42',
  corroborating_urls: ['https://example.net/archive/42'],
  evidence_excerpt: 'The group organized the forum.',
  summary_zh: '该团体组织了论坛。',
  limitations: ['示例材料。']
}
const lead = {
  actor: 'Example Community Group',
  account: null,
  action_type: 'organized',
  action_date: null,
  source_published_at: null,
  checked_at: '2024-03-05T10:00:00Z',
  source_url: null,
  corroborating_urls: [],
  evidence_excerpt: null,
  summary_zh: '进一步查找论坛记录。',
  limitations: ['尚无原始链接。']
}
const batch = (candidates = [candidate], leads = [lead]) => ({ schema_version: '1', candidates, leads })

function setup(t) {
  const directory = mkdtempSync(join(tmpdir(), 'fam-evidence-test-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  const path = join(directory, 'queue.sqlite')
  const batchPath = join(directory, 'batch.json')
  const decisionsPath = join(directory, 'decisions.json')
  const argsFor = decisions => {
    if (!decisions) return []
    writeFileSync(decisionsPath, JSON.stringify(decisions))
    return ['--reconcile', decisionsPath]
  }
  const run = (input, ...args) => spawnSync(process.execPath, [cli, '-', ...args], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    encoding: 'utf8',
    timeout: 5000
  })
  const preview = (input, decisions) => {
    writeFileSync(batchPath, JSON.stringify(input))
    return spawnSync(process.execPath, [cli, batchPath, '--db', path, ...argsFor(decisions)], {
      encoding: 'utf8', timeout: 5000
    })
  }
  const apply = (input, decisions) => run(input, '--db', path, '--apply', ...argsFor(decisions))
  const open = () => {
    const database = new DatabaseSync(path)
    t.after(() => database.close())
    return database
  }
  return { path, preview, apply, open, run }
}

function success(result) {
  assert.equal(result.status, 0, result.stderr)
  return JSON.parse(result.stdout)
}

test('CLI defaults to dry-run and reports stable IDs without creating a database', t => {
  const { path, preview, run } = setup(t)
  const result = success(preview(batch()))
  assert.equal(result.mode, 'dry_run')
  assert.equal(existsSync(path), false)
  assert.deepEqual(result, success(run(batch())))
  assert.deepEqual(result.records.map(row => row.disposition), ['insert', 'insert'])
  assert.match(result.records[0].record_id, /^candidate-[a-f0-9]{64}$/)
  assert.match(result.records[1].record_id, /^lead-[a-f0-9]{64}$/)
  assert.equal(run(batch(), '--apply').status, 1)
  assert.equal(run(batch(), '--remote', '--apply').status, 1)
  assert.equal(existsSync(path), false)
})

test('CLI rejects the entire malformed batch before creating or touching SQLite', t => {
  const { path, apply } = setup(t)
  const invalid = [
    '{oops',
    { ...batch(), schema_version: '2' },
    { ...batch(), status: 'approved' },
    ...[
      { status: 'approved' },
      { source_url: null },
      { source_url: 'http://example.org/archive' },
      { source_url: 'https://localhost/archive' },
      { source_url: 'https://example.org/%zz' },
      { source_url: 'https://a:b@example.org/archive' },
      { action_date: '2025-02-29' },
      { checked_at: '2024-02-31T10:00:00Z' },
      { corroborating_urls: [candidate.source_url] }
    ].map(fields => batch([candidate, { ...candidate, ...fields }]))
  ]
  for (const input of invalid) assert.equal(apply(input).status, 1)
  assert.equal(existsSync(path), false)
  success(apply(batch()))
  const before = readFileSync(path)
  for (const input of invalid) assert.equal(apply(input).status, 1)
  assert.deepEqual(readFileSync(path), before)
})

test('dry-run leaves a WAL-mode file and its directory untouched', t => {
  const { path, preview, apply } = setup(t)
  success(apply(batch()))
  const database = new DatabaseSync(path)
  database.exec('PRAGMA journal_mode = WAL')
  database.close()
  const before = readFileSync(path)
  const result = preview(batch())
  assert.equal(result.status, 1)
  assert.match(result.stderr, /rollback journal mode/)
  assert.deepEqual(readFileSync(path), before)
  assert.equal(existsSync(path + '-wal'), false)
  assert.equal(existsSync(path + '-shm'), false)
})

test('apply records pending candidates and separate leads, then deduplicates reimport', t => {
  const { path, preview, apply, open } = setup(t)
  const newAction = { ...candidate, action_date: '2024-03-01', source_url: 'https://example.org/report', corroborating_urls: [] }
  const undated = { ...candidate, actor: 'Another Example Group', action_date: null }
  const input = batch([candidate, newAction, undated, candidate])
  const original = success(preview(input)).records
  assert.deepEqual(original.map(row => row.disposition), ['insert', 'insert', 'insert', 'duplicate', 'insert'])
  assert.deepEqual(success(apply(input)).records, original)
  const database = open()
  const queued = database.prepare('SELECT * FROM intake_queue ORDER BY id').all()
  assert.equal(queued.length, 3)
  assert.deepEqual(queued.map(row => row.id), original.slice(0, 3).map(row => row.record_id).sort())
  for (const row of queued) {
    assert.equal(row.status, 'pending_review')
    assert.equal(row.fact, candidate.summary_zh)
    assert.ok([candidate.source_url, newAction.source_url].includes(row.source_url))
    assert.equal(row.lang, 'zh')
  }
  const provenance = database.prepare('SELECT * FROM research_intake_evidence ORDER BY kind, intake_id').all()
  assert.equal(provenance.length, 4)
  assert.equal(provenance[3].intake_id, null)
  assert.equal(provenance[3].kind, 'lead')
  assert.ok(provenance.every(row => row.status === 'pending_review'))
  assert.equal(JSON.parse(provenance[3].payload_json).source_url, null)
  assert.equal(database.prepare('SELECT COUNT(*) AS n FROM intake_contact').get().n, 0)
  assert.equal(database.prepare('SELECT COUNT(*) AS n FROM submissions').get().n, 0)
  const before = readFileSync(path)
  assert.ok(success(preview(input)).records.every(row => row.disposition === 'duplicate'))
  assert.deepEqual(readFileSync(path), before)
  assert.ok(success(apply(input)).records.every(row => row.disposition === 'duplicate'))
  assert.deepEqual(database.prepare('SELECT * FROM research_intake_evidence ORDER BY kind, intake_id').all(), provenance)
})

test('new provenance appends while the existing reviewer decision and human submission survive', t => {
  const { path, preview, apply, open } = setup(t)
  const database = open()
  for (const name of ['0001_submissions.sql', '0002_intake.sql']) {
    database.exec(readFileSync(new URL('../migrations/' + name, import.meta.url), 'utf8'))
  }
  database.exec(`
    INSERT INTO intake_queue (id, status, source_url, fact, lang, dedupe_key, submitted_at)
    VALUES ('human', 'rejected', 'https://example.org/archive?record=42', 'Human submission', 'en', 'human', '2024-03-05');
    INSERT INTO intake_contact (submission_id, email) VALUES ('human', 'review@example.org');
  `)
  const before = readFileSync(path)
  assert.equal(success(preview(batch())).records[0].disposition, 'insert')
  assert.deepEqual(readFileSync(path), before)
  const id = success(apply(batch())).records[0].record_id
  database.prepare("UPDATE intake_queue SET status = 'approved' WHERE id = ?").run(id)
  database.prepare("UPDATE research_intake_evidence SET status = 'approved' WHERE record_id = ?").run(id)
  const queue = database.prepare('SELECT * FROM intake_queue ORDER BY id').all()
  const paraphrase = { ...candidate, summary_zh: '该团体是本次论坛的主办方。' }
  const [paraphrased] = success(preview(batch([paraphrase], []))).records
  assert.equal(paraphrased.disposition, 'reconcile')
  assert.deepEqual(paraphrased.matches, [id])
  const revised = {
    ...paraphrase,
    checked_at: '2024-03-06T10:00:00Z',
    corroborating_urls: ['https://example.com/report/42', ...candidate.corroborating_urls],
    limitations: ['论坛增加了独立佐证。']
  }
  const input = batch([revised, { ...revised, corroborating_urls: [...revised.corroborating_urls].reverse() }], [])
  const [unresolved] = success(preview(input)).records
  assert.equal(unresolved.disposition, 'reconcile')
  assert.deepEqual(unresolved.matches, [id])
  const beforeReconciliation = readFileSync(path)
  const blocked = apply(input)
  assert.equal(blocked.status, 1)
  assert.equal(JSON.parse(blocked.stdout).mode, 'blocked')
  assert.deepEqual(readFileSync(path), beforeReconciliation)
  const decisions = { [unresolved.revision_id]: id }
  const planned = success(preview(input, decisions)).records
  assert.deepEqual(planned.map(row => [row.record_id, row.disposition]), [[id, 'append'], [id, 'duplicate']])
  assert.deepEqual(success(apply(input, decisions)).records, planned)
  assert.ok(success(apply(input)).records.every(row => row.disposition === 'duplicate' && row.record_id === id))
  assert.deepEqual(database.prepare('SELECT * FROM intake_queue ORDER BY id').all(), queue)
  assert.equal(database.prepare('SELECT email FROM intake_contact WHERE submission_id = ?').get('human').email, 'review@example.org')
  const stored = database.prepare('SELECT status, payload_json FROM research_intake_evidence WHERE record_id = ?')
    .all(id).map(row => ({ status: row.status, payload: JSON.parse(row.payload_json) }))
  const approved = stored.find(row => row.status === 'approved')
  const pending = stored.find(row => row.status === 'pending_review')
  assert.equal(stored.length, 2)
  assert.equal(approved.payload.checked_at, candidate.checked_at)
  assert.equal(pending.payload.checked_at, revised.checked_at)
  assert.equal(pending.payload.summary_zh, revised.summary_zh)
  assert.equal(pending.payload.corroborating_urls.length, 2)
})

test('different primary platforms require explicit attachment and preserve both sources', t => {
  const { apply, preview, open, path } = setup(t)
  const original = { ...candidate, source_url: 'https://x.com/example/status/42', corroborating_urls: [] }
  const alternate = {
    ...original,
    source_url: 'https://www.instagram.com/p/abc42/',
    evidence_excerpt: 'We held the community forum on Thursday.',
    summary_zh: '该团体周四举办了社区论坛。'
  }
  const id = success(apply(batch([original], []))).records[0].record_id
  const input = batch([alternate])
  const before = readFileSync(path)
  const [unresolved] = success(preview(input)).records
  assert.equal(unresolved.disposition, 'reconcile')
  assert.deepEqual(unresolved.matches, [id])
  assert.equal(apply(input).status, 1)
  const stale = apply(input, { [unresolved.revision_id]: 'candidate-' + '0'.repeat(64) })
  assert.equal(stale.status, 1)
  assert.equal(JSON.parse(stale.stdout).records[0].reason, 'unknown_candidate')
  assert.deepEqual(readFileSync(path), before)
  const attached = success(apply(input, { [unresolved.revision_id]: id })).records[0]
  assert.equal(attached.record_id, id)
  assert.equal(attached.disposition, 'append')
  const shared = batch([
    { ...original, source_url: original.source_url + '?s=20&t=example' },
    { ...alternate, source_url: alternate.source_url + '?igsh=example' }
  ], [])
  assert.ok(success(apply(shared)).records.every(row => row.disposition === 'duplicate' && row.record_id === id))
  const db = open()
  assert.equal(db.prepare('SELECT count(*) AS n FROM intake_queue').get().n, 1)
  const links = db.prepare("SELECT json_extract(payload_json, '$.source_url') AS url FROM research_intake_evidence WHERE record_id = ?")
    .all(id).map(row => row.url)
  assert.deepEqual(links.sort(), [original.source_url, alternate.source_url].sort())
})

test('operators can confirm two distinct same-day actions in an otherwise blocked batch', t => {
  const { apply, preview, open, path } = setup(t)
  const second = {
    ...candidate,
    source_url: 'https://example.org/archive?record=43',
    corroborating_urls: [],
    evidence_excerpt: 'The group organized the afternoon food distribution.',
    summary_zh: '该团体组织了下午的食物发放。'
  }
  const input = batch([candidate, second], [])
  const [first, unresolved] = success(preview(input)).records
  assert.equal(first.disposition, 'insert')
  assert.equal(unresolved.disposition, 'reconcile')
  assert.deepEqual(unresolved.matches, [first.record_id])
  assert.equal(apply(input).status, 1)
  assert.equal(existsSync(path), false)
  const decisions = { [unresolved.revision_id]: 'new' }
  const inserted = success(apply(input, decisions)).records
  assert.deepEqual(inserted.map(row => row.disposition), ['insert', 'insert'])
  assert.notEqual(inserted[0].record_id, inserted[1].record_id)
  assert.ok(success(apply(input, decisions)).records.every(row => row.disposition === 'duplicate'))
  const database = open()
  assert.equal(database.prepare('SELECT count(*) AS n FROM intake_queue').get().n, 2)
  const [followUp] = success(preview(batch([{ ...second, checked_at: '2024-03-06T10:00:00Z' }], []))).records
  assert.equal(followUp.disposition, 'reconcile')
  assert.deepEqual(followUp.matches, inserted.map(row => row.record_id).sort())
})

test('tracking parameters and fragments do not create another action or discard identifying queries', t => {
  const { apply, preview, open } = setup(t)
  const original = { ...candidate, source_url: candidate.source_url + '&utm_source=share#first' }
  const seeded = success(apply(batch([original], []))).records[0]
  const variant = { ...original, source_url: candidate.source_url + '&fbclid=example#second' }
  const repeated = success(apply(batch([variant], []))).records[0]
  assert.equal(repeated.disposition, 'duplicate')
  assert.equal(repeated.record_id, seeded.record_id)
  assert.equal(repeated.revision_id, seeded.revision_id)
  const otherItem = { ...variant, source_url: variant.source_url.replace('record=42', 'record=43') }
  const changed = success(preview(batch([otherItem], []))).records[0]
  assert.equal(changed.disposition, 'reconcile')
  assert.deepEqual(changed.matches, [seeded.record_id])
  const database = open()
  const rows = database.prepare('SELECT payload_json FROM research_intake_evidence').all()
  assert.deepEqual(rows.map(row => JSON.parse(row.payload_json).source_url), [original.source_url])
})

test('a database write error rolls back all earlier candidate and provenance writes', t => {
  const { apply, open } = setup(t)
  success(apply(batch([candidate], [])))
  const database = open()
  database.exec(`
    CREATE TRIGGER reject_lead BEFORE INSERT ON research_intake_evidence
    WHEN NEW.kind = 'lead' BEGIN SELECT RAISE(ABORT, 'test failure'); END;
  `)
  const failed = apply(batch([{
    ...candidate, action_type: 'spoke', source_url: 'https://example.org/archive?record=44', corroborating_urls: []
  }]))
  assert.equal(failed.status, 1)
  assert.match(failed.stderr, /Could not process the local SQLite database/)
  assert.equal(database.prepare('SELECT COUNT(*) AS n FROM intake_queue').get().n, 1)
  assert.equal(database.prepare('SELECT COUNT(*) AS n FROM research_intake_evidence').get().n, 1)
})
