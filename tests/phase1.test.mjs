import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validate } from '../scripts/validate-data.mjs'

const data = JSON.parse(readFileSync(new URL('../public/data/memory.json',import.meta.url)))
test('validator reports nested failures without accepting partial translations', () => {
  const copy = structuredClone(data)
  const [a,b] = copy.entities
  b.id = a.id
  a.interestLinks[0].type = "brand"
  delete a.interestLinks[0].domains
  a.records[0].fact.ko = ' '
  a.records[0].date = '2025-02-29'
  a.records[0].archiveUrl = b.records[0].archiveUrl
  a.actions[0].template.zh = ''
  a.actions[1].url = 'javascript:alert(1)'
  a.category = 'other'
  const errors = validate(copy)
  for (const field of ['id','domains','fact.ko','date','archiveUrl','template.zh','url','category']) {
    assert.ok(errors.some(x=>x.includes('.'+field)), field)
  }
  assert.ok(validate(null).length)
})
