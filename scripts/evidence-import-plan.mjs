import { candidateDetails } from './evidence-batch.mjs'

export function readDecisions(input, records) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw Error('Reconciliation file must be an object keyed by candidate revision ID')
  }
  const revisions = new Set(records.filter(record => record.kind === 'candidate').map(record => record.revisionId))
  const decisions = Object.entries(input)
  if (decisions.some(([revision, decision]) => !revisions.has(revision) ||
      (decision !== 'new' && (typeof decision !== 'string' || !/^candidate-[a-f0-9]{64}$/.test(decision))))) {
    throw Error('Each reconciliation must map a candidate revision in this batch to "new" or a candidate record ID')
  }
  return new Map(decisions)
}

function possibleMatch(a, b) {
  const overlappingDate = a.date === b.date || a.date === null || b.date === null
  return (a.type === b.type && overlappingDate) || [...a.urls].some(url => b.urls.has(url))
}

function candidatePlan(record, decision, previous, knownIds) {
  const { details } = record
  const earlier = previous.get(details.actor) ?? []
  const exact = earlier.filter(entry => entry.details.fingerprint === details.fingerprint)
  const exactIds = [...new Set(exact.map(entry => entry.recordId))]
  const duplicate = id => ({
    ...record, recordId: id, revisionId: exact.find(entry => entry.recordId === id).revisionId, disposition: 'duplicate'
  })
  const pending = (matches, reason) => ({
    ...record, recordId: null, disposition: 'reconcile', matches: matches.sort(), reason
  })
  if (decision && decision !== 'new') {
    if (!knownIds.has(decision)) return pending([], 'unknown_candidate')
    if (exactIds.length > 0 && !exactIds.includes(decision)) return pending(exactIds, 'revision_already_linked')
    if (exactIds.includes(decision)) return duplicate(decision)
    return { ...record, recordId: decision, disposition: 'append' }
  }
  if (exactIds.length === 1) return duplicate(exactIds[0])
  if (exactIds.length > 1) return pending(exactIds, 'multiple_identical_revisions')
  if (decision !== 'new') {
    const matches = [...new Set(earlier.filter(entry => possibleMatch(details, entry.details)).map(entry => entry.recordId))]
    if (matches.length) return pending(matches, 'possible_same_action')
  }
  return { ...record, disposition: 'insert' }
}

export function plan(db, records, decisions) {
  const stored = db?.prepare(
    'SELECT 1 FROM sqlite_schema WHERE type = ? AND name = ?'
  ).get('table', 'research_intake_evidence')
  const candidates = new Map()
  const knownIds = new Set()
  const leadRevisions = stored && db.prepare('SELECT revision_id FROM research_intake_evidence WHERE record_id = ?')
  const leads = new Map()
  const remember = (recordId, revisionId, details) => {
    if (!candidates.has(details.actor)) candidates.set(details.actor, [])
    candidates.get(details.actor).push({ details, recordId, revisionId })
    knownIds.add(recordId)
  }
  if (stored && records.some(record => record.kind === 'candidate')) {
    const rows = db.prepare(`
      SELECT record_id, revision_id, payload_json FROM research_intake_evidence WHERE kind = ? ORDER BY record_id, revision_id
    `)
    for (const row of rows.iterate('candidate')) {
      remember(row.record_id, row.revision_id, candidateDetails(JSON.parse(row.payload_json)))
    }
  }
  return records.map(record => {
    const { recordId, revisionId } = record
    if (record.kind === 'candidate') {
      const change = candidatePlan(record, decisions.get(revisionId), candidates, knownIds)
      if (change.disposition === 'insert' || change.disposition === 'append') {
        remember(change.recordId, revisionId, record.details)
      }
      return change
    }
    if (!leads.has(recordId)) {
      leads.set(recordId, new Set(leadRevisions ? leadRevisions.all(recordId).map(row => row.revision_id) : []))
    }
    const known = leads.get(recordId)
    const disposition = known.has(revisionId) ? 'duplicate' : known.size ? 'append' : 'insert'
    known.add(revisionId)
    return { ...record, disposition }
  })
}
