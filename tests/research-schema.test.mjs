import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'

const schema = JSON.parse(readFileSync(new URL('../public/research/evidence-batch-v1.schema.json', import.meta.url)))
const validate = addFormats(new Ajv2020({ strict: true })).compile(schema)

const candidate = {
  actor: 'Example Civic Group',
  account: 'Example Civic Group',
  action_type: 'organized',
  action_date: '2024-02-29',
  source_published_at: '2024-03-01T09:00:00-05:00',
  checked_at: '2026-01-10T15:00:00Z',
  source_url: 'https://example.org/events/forum',
  corroborating_urls: ['https://example.com/notice', 'https://example.net/forum'],
  evidence_excerpt: 'We organized the community forum.',
  summary_zh: '该团体组织了社区论坛。',
  limitations: ['The statement does not establish the number of attendees.']
}

const lead = {
  actor: 'Example Civic Group',
  account: null,
  action_type: 'spoke',
  action_date: null,
  source_published_at: null,
  checked_at: '2026-01-10T15:00:00Z',
  source_url: null,
  corroborating_urls: ['https://example.com/report'],
  evidence_excerpt: null,
  summary_zh: '有报道称该团体发言，尚未看到原始记录。',
  limitations: ['Only a secondary account was accessible.']
}

const emptyBatch = { schema_version: '1', candidates: [], leads: [] }

test('research schema accepts empty batches, corroborated actions, and leads with unknowns', () => {
  assert.equal(validate(emptyBatch), true)
  assert.equal(validate({ ...emptyBatch, candidates: [candidate], leads: [lead] }), true)
  const undated = { ...candidate, action_date: null, source_published_at: '2024-03-01' }
  assert.equal(validate({ ...emptyBatch, candidates: [undated] }), true)
})

test('research schema rejects unsupported versions, missing arrays, and extra properties', () => {
  for (const value of [
    { ...emptyBatch, schema_version: 1 },
    { ...emptyBatch, schema_version: '2' },
    { schema_version: '1', candidates: [] },
    { ...emptyBatch, leads: null },
    { ...emptyBatch, status: 'published' }
  ]) {
    assert.equal(validate(value), false, JSON.stringify(value))
  }
})

test('research schema rejects lead-only evidence and malformed candidate fields', () => {
  assert.equal(validate({ ...emptyBatch, candidates: [lead] }), false)

  for (const invalid of [
    { source_url: null },
    { source_url: 'http://example.org/public' },
    { source_url: 'https://name@example.org/public' },
    { source_url: 'https://localhost/public' },
    { source_url: 'https://example.org/%zz' },
    { evidence_excerpt: null },
    { actor: '  ' },
    { summary_zh: '\n' },
    { action_type: 'supporter' },
    { action_date: undefined },
    { action_date: '2025-02-29' },
    { source_published_at: '2026-02-30' },
    { checked_at: '2026-01-10' },
    { checked_at: '2026-01-10T15:00:00' },
    { corroborating_urls: ['https://example.org/forum', 'https://example.org/forum'] },
    { corroborating_urls: ['https://example.org/a b'] },
    { limitations: '' },
    { email: 'editor@example.org' }
  ]) {
    const value = { ...candidate, ...invalid }
    assert.equal(validate({ ...emptyBatch, candidates: [value] }), false, Object.keys(invalid).join())
  }
})

test('research schema rejects malformed lead pointers and missing check times', () => {
  assert.equal(validate({ ...emptyBatch, leads: [{ ...lead, source_url: '/forum' }] }), false)
  assert.equal(validate({ ...emptyBatch, leads: [{ ...lead, checked_at: null }] }), false)
})
