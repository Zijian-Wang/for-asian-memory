import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validate, validateHistory, validateCases } from '../scripts/validate-data.mjs'

const data = JSON.parse(readFileSync(new URL('../public/data/memory.json', import.meta.url)))
const historyData = JSON.parse(readFileSync(new URL('../public/data/history.json', import.meta.url)))
const casesData = JSON.parse(readFileSync(new URL('../public/data/cases.json', import.meta.url)))

test('published memory.json, history.json, and cases.json pass schema and cross-reference validation', () => {
  assert.deepEqual(validate(data), [])
  const memoryIds = new Set(data.entities.map(e => e.id))
  assert.deepEqual(validateHistory(historyData, memoryIds), [])
  assert.deepEqual(validateCases(casesData), [])
})

test('validator reports nested failures without accepting partial translations', () => {
  const copy = structuredClone(data)
  const [a, b] = copy.entities
  b.id = a.id
  a.interestLinks[0].type = 'brand'
  delete a.interestLinks[0].domains
  a.records[0].fact.ko = ' '
  a.records[0].date = '2025-02-29'
  a.records[0].archiveUrl = b.records[0].archiveUrl
  a.actions[0].template.zh = ''
  a.actions[1].url = 'javascript:alert(1)'
  a.category = 'other'
  const errors = validate(copy)
  for (const field of ['id', 'domains', 'fact.ko', 'date', 'archiveUrl', 'template.zh', 'url', 'category']) {
    assert.ok(errors.some(x => x.includes('.' + field)), field)
  }
  assert.ok(validate(null).length)
})

test('validator validates optional media object when present', () => {
  const copy = structuredClone(data)
  const withMedia = copy.entities.find(e => e.media)
  assert.ok(withMedia, 'expected at least one entity with media')
  withMedia.media.src = 'https://example.com/photo.jpg'
  withMedia.media.kind = 'banner'
  withMedia.media.alt.ko = ''
  withMedia.media.credit = '   '
  withMedia.media.license = ''
  withMedia.media.licenseUrl = 'not-a-url'
  withMedia.media.sourceUrl = 'ftp://example.com/file'

  const errors = validate(copy)
  for (const field of ['media.src', 'media.kind', 'media.alt.ko', 'media.credit', 'media.license', 'media.licenseUrl', 'media.sourceUrl']) {
    assert.ok(errors.some(x => x.includes(field)), field)
  }
})

test('validateHistory reports schema, citation, translation, and cross-reference failures', () => {
  const copy = structuredClone(historyData)
  copy.intro.title.zh = ''
  const [ch0, ch1] = copy.chapters
  ch1.id = ch0.id
  ch0.period = ''
  ch0.sections[0].paragraphs[0].ko = ' '
  ch0.sections[0].paragraphs[0].citations = [999]
  ch0.sections[0].marginNote.text.en = ''
  const excerptSection = ch0.sections.find(s => s.primaryExcerpt)
  assert.ok(excerptSection, 'expected a section with primaryExcerpt')
  excerptSection.primaryExcerpt.sourceUrl = 'javascript:void(0)'
  ch0.citations[0].archiveUrl = 'https://web.archive.org/web/*/https://example.com/wrong'
  ch0.relatedArchiveIds = ['non-existent-entity']

  const memoryIds = new Set(data.entities.map(e => e.id))
  const errors = validateHistory(copy, memoryIds)
  for (const expected of [
    'intro.title.zh',
    '.id (unique slug)',
    '.period',
    'paragraphs[0].ko',
    'citations[0] (existing citation id)',
    'marginNote.text.en',
    'primaryExcerpt.sourceUrl',
    '.archiveUrl',
    'relatedArchiveIds[0] (must exist in memory.json)'
  ]) {
    assert.ok(errors.some(x => x.includes(expected)), expected)
  }
  assert.ok(validateHistory(null).length)
})

test('validateCases reports schema, timeline, response, corroboration, and media failures', () => {
  const copy = structuredClone(casesData)
  const c0 = copy.cases[0]
  c0.overview.ko = ' '
  c0.supportFund.url = 'javascript:alert(1)'
  c0.timeline[0].date = '2026-02-30'
  c0.timeline[0].archiveUrl = 'https://web.archive.org/web/*/https://example.com/mismatch'

  const [r0, r1] = c0.responses
  r1.id = r0.id
  r0.kind = 'rumor'
  r0.primarySource.archiveUrl = 'https://example.com/not-archive'
  r0.verificationLevel = 'two_source'
  delete r0.corroboration

  const withMedia = c0.responses.find(r => r.media)
  assert.ok(withMedia, 'expected at least one response with media')
  withMedia.media.src = '../secret.jpg'
  withMedia.media.licenseUrl = 'not-a-url'

  const errors = validateCases(copy)
  for (const expected of [
    'overview.ko',
    'supportFund.url',
    'timeline[0].date',
    'timeline[0].archiveUrl',
    '.id (unique slug)',
    '.kind',
    'primarySource.archiveUrl',
    '.corroboration (required for two_source)',
    'media.src',
    'media.licenseUrl'
  ]) {
    assert.ok(errors.some(x => x.includes(expected)), expected)
  }
  assert.ok(validateCases(null).length)
})
