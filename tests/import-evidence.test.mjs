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
  const run = (input, ...args) => spawnSync(process.execPath, [cli, '-', ...args], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    encoding: 'utf8',
    timeout: 5000
  })
  const preview = input => {
    writeFileSync(batchPath, JSON.stringify(input))
    return spawnSync(process.execPath, [cli, batchPath, '--db', path], { encoding: 'utf8', timeout: 5000 })
  }
  const apply = input => run(input, '--db', path, '--apply')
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
  const newAction = { ...candidate, summary_zh: '该团体组织了另一场论坛。' }
  const undated = { ...candidate, action_date: null }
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
    assert.ok([candidate.summary_zh, newAction.summary_zh].includes(row.fact))
    assert.equal(row.source_url, candidate.source_url)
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
  const revised = {
    ...candidate,
    checked_at: '2024-03-06T10:00:00Z',
    corroborating_urls: ['https://example.com/report/42', ...candidate.corroborating_urls],
    limitations: ['论坛增加了独立佐证。']
  }
  const input = batch([revised, { ...revised, corroborating_urls: [...revised.corroborating_urls].reverse() }], [])
  const planned = success(preview(input)).records
  assert.deepEqual(planned.map(row => [row.record_id, row.disposition]), [[id, 'append'], [id, 'duplicate']])
  assert.deepEqual(success(apply(input)).records, planned)
  assert.deepEqual(database.prepare('SELECT * FROM intake_queue ORDER BY id').all(), queue)
  assert.equal(database.prepare('SELECT email FROM intake_contact WHERE submission_id = ?').get('human').email, 'review@example.org')
  const stored = database.prepare('SELECT status, payload_json FROM research_intake_evidence WHERE record_id = ?')
    .all(id).map(row => ({ status: row.status, payload: JSON.parse(row.payload_json) }))
  const approved = stored.find(row => row.status === 'approved')
  const pending = stored.find(row => row.status === 'pending_review')
  assert.equal(stored.length, 2)
  assert.equal(approved.payload.checked_at, candidate.checked_at)
  assert.equal(pending.payload.checked_at, revised.checked_at)
  assert.equal(pending.payload.corroborating_urls.length, 2)
})

test('a database write error rolls back all earlier candidate and provenance writes', t => {
  const { apply, open } = setup(t)
  success(apply(batch([candidate], [])))
  const database = open()
  database.exec(`
    CREATE TRIGGER reject_lead BEFORE INSERT ON research_intake_evidence
    WHEN NEW.kind = 'lead' BEGIN SELECT RAISE(ABORT, 'test failure'); END;
  `)
  const failed = apply(batch([{ ...candidate, action_type: 'spoke' }]))
  assert.equal(failed.status, 1)
  assert.equal(database.prepare('SELECT COUNT(*) AS n FROM intake_queue').get().n, 1)
  assert.equal(database.prepare('SELECT COUNT(*) AS n FROM research_intake_evidence').get().n, 1)
})
