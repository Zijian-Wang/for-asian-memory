import { closeSync, openSync, readFileSync, readSync } from 'node:fs'
import { resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { parseArgs } from 'node:util'
import { validateBatch } from './evidence-batch.mjs'

const usage = 'Usage: node scripts/import-evidence.mjs <batch.json|-> [--db local.sqlite] [--apply]'
const maxInput = 1024 * 1024
const migrations = ['0001_submissions.sql', '0002_intake.sql', '0003_research_intake.sql']

function readBatch(input) {
  let file
  let raw
  try {
    file = input === '-' ? 0 : openSync(input, 'r')
    const bytes = Buffer.alloc(maxInput + 1)
    let end = 0
    while (end < bytes.length) {
      const size = readSync(file, bytes, end, bytes.length - end, null)
      if (size === 0) break
      end += size
    }
    if (end > maxInput) throw new RangeError()
    raw = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, end))
  } catch (error) {
    if (error instanceof RangeError) throw Error('Batch file exceeds 1 MiB')
    throw Error('Could not read batch as UTF-8')
  } finally {
    if (file !== undefined && input !== '-') closeSync(file)
  }
  try {
    return JSON.parse(raw)
  } catch {
    throw Error('Batch is not valid JSON')
  }
}

function plan(db, records) {
  const stored = db?.prepare(
    'SELECT 1 FROM sqlite_schema WHERE type = ? AND name = ?'
  ).get('table', 'research_intake_evidence')
  const revisions = stored && db.prepare('SELECT revision_id FROM research_intake_evidence WHERE record_id = ?')
  const seen = new Map()
  return records.map(record => {
    const { recordId, revisionId } = record
    if (!seen.has(recordId)) {
      seen.set(recordId, new Set(revisions ? revisions.all(recordId).map(row => row.revision_id) : []))
    }
    const known = seen.get(recordId)
    const disposition = known.has(revisionId) ? 'duplicate' : known.size ? 'append' : 'insert'
    known.add(revisionId)
    return { ...record, disposition }
  })
}

function apply(db, records) {
  db.exec('PRAGMA busy_timeout = 5000')
  db.exec('BEGIN IMMEDIATE')
  try {
    for (const name of migrations) db.exec(readFileSync(new URL('../migrations/' + name, import.meta.url), 'utf8'))
    const changes = plan(db, records)
    const queue = db.prepare(`
      INSERT INTO intake_queue (id, status, source_url, fact, lang, dedupe_key, submitted_at)
      VALUES (?, 'pending_review', ?, ?, 'zh', ?, ?)
    `)
    const evidence = db.prepare(`
      INSERT INTO research_intake_evidence (record_id, revision_id, kind, intake_id, payload_json, imported_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    const now = new Date().toISOString()
    for (const { kind, recordId, revisionId, payload, disposition } of changes) {
      if (disposition === 'duplicate') continue
      const intakeId = kind === 'candidate' ? recordId : null
      if (intakeId && disposition === 'insert') {
        queue.run(intakeId, payload.source_url, payload.summary_zh, 'research:' + intakeId, now)
      }
      evidence.run(recordId, revisionId, kind, intakeId, JSON.stringify(payload), now)
    }
    db.exec('COMMIT')
    return changes
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

function previewable(path) {
  let file
  const format = Buffer.alloc(2)
  try {
    file = openSync(path, 'r')
    readSync(file, format, 0, format.length, 18)
  } catch (error) {
    if (error.code === 'ENOENT') return false
    throw Error('Could not read the local SQLite database')
  } finally {
    if (file !== undefined) closeSync(file)
  }
  // A read-only SQLite connection can create WAL and shared memory files.
  if (format.includes(2)) throw Error('Dry-run requires a local SQLite file in rollback journal mode')
  return true
}

function processBatch(records, path, shouldApply) {
  if (!path || records.length === 0 || (!shouldApply && !previewable(path))) return plan(null, records)
  let db
  try {
    if (shouldApply) process.umask(0o077)
    db = new DatabaseSync(path, { readOnly: !shouldApply })
    if (shouldApply) return apply(db, records)
    db.exec('BEGIN')
    return plan(db, records)
  } catch {
    throw Error('Could not process the local SQLite database')
  } finally {
    db?.close()
  }
}

try {
  let args
  try {
    args = parseArgs({
      options: { db: { type: 'string' }, apply: { type: 'boolean' }, help: { type: 'boolean' } },
      allowPositionals: true
    })
  } catch {
    throw Error(usage)
  }
  const { values, positionals } = args
  if (values.help) {
    console.log(usage)
  } else {
    if (positionals.length !== 1 || (values.apply && !values.db)) throw Error(usage)
    const records = validateBatch(readBatch(positionals[0]))
    const changes = processBatch(records, values.db && resolve(values.db), !!values.apply)
    console.log(JSON.stringify({
      mode: values.apply ? 'apply' : 'dry_run',
      records: changes.map(({ kind, recordId, revisionId, disposition }) => ({
        kind, record_id: recordId, revision_id: revisionId, disposition
      }))
    }, null, 2))
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
