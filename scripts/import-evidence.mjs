import { closeSync, existsSync, openSync, readFileSync, readSync } from 'node:fs'
import { resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { parseArgs } from 'node:util'
import { validateBatch } from './evidence-batch.mjs'
import { plan, readDecisions } from './evidence-import-plan.mjs'

const usage = 'Usage: node scripts/import-evidence.mjs <batch.json|-> [--db local.sqlite] [--reconcile decisions.json] [--apply]'
const maxInput = 1024 * 1024
const migrations = ['0001_submissions.sql', '0002_intake.sql', '0003_research_intake.sql']

function readJson(input, label) {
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
    if (error instanceof RangeError) throw Error(label + ' exceeds 1 MiB')
    throw Error('Could not read ' + label.toLowerCase() + ' as UTF-8')
  } finally {
    if (file !== undefined && input !== '-') closeSync(file)
  }
  try {
    return JSON.parse(raw)
  } catch {
    throw Error(label + ' is not valid JSON')
  }
}

const needsReconciliation = changes => changes.some(change => change.disposition === 'reconcile')

function apply(db, records, decisions) {
  db.exec('PRAGMA busy_timeout = 5000')
  db.exec('BEGIN IMMEDIATE')
  try {
    const changes = plan(db, records, decisions)
    if (needsReconciliation(changes)) {
      db.exec('ROLLBACK')
      return changes
    }
    for (const name of migrations) db.exec(readFileSync(new URL('../migrations/' + name, import.meta.url), 'utf8'))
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

function processBatch(records, decisions, path, shouldApply) {
  if (!path || records.length === 0 || (!shouldApply && !previewable(path))) return plan(null, records, decisions)
  if (shouldApply && !existsSync(path)) {
    const changes = plan(null, records, decisions)
    if (needsReconciliation(changes)) return changes
  }
  let db
  try {
    if (shouldApply) process.umask(0o077)
    db = new DatabaseSync(path, { readOnly: !shouldApply })
    if (shouldApply) return apply(db, records, decisions)
    db.exec('BEGIN')
    return plan(db, records, decisions)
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
      options: {
        db: { type: 'string' }, reconcile: { type: 'string' }, apply: { type: 'boolean' }, help: { type: 'boolean' }
      },
      allowPositionals: true
    })
  } catch {
    throw Error(usage)
  }
  const { values, positionals } = args
  if (values.help) {
    console.log(usage)
  } else {
    if (positionals.length !== 1 || (values.apply && !values.db) || values.reconcile === '-') throw Error(usage)
    const records = validateBatch(readJson(positionals[0], 'Batch'))
    const decisions = values.reconcile ? readDecisions(readJson(values.reconcile, 'Reconciliation file'), records) : new Map()
    const changes = processBatch(records, decisions, values.db && resolve(values.db), !!values.apply)
    const blocked = values.apply && needsReconciliation(changes)
    console.log(JSON.stringify({
      mode: blocked ? 'blocked' : values.apply ? 'apply' : 'dry_run',
      records: changes.map(({ kind, recordId, revisionId, disposition, matches, reason }) => ({
        kind, record_id: recordId, revision_id: revisionId, disposition, matches, reason
      }))
    }, null, 2))
    if (blocked) process.exitCode = 1
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
