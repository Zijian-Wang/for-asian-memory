import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'

const schema = JSON.parse(readFileSync(new URL('../public/research/evidence-batch-v1.schema.json', import.meta.url)))
const validate = addFormats(new Ajv2020({ strict: true })).compile(schema)
const hostname = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,62}$/
const privateSuffix = /(?:^|\.)(?:localhost|local|internal|lan|home|corp|test|invalid|onion)$/

function canonicalUrl(value, path) {
  if (value === null) return null
  const url = URL.canParse(value) && new URL(value)
  if (!url || url.protocol !== 'https:' || !hostname.test(url.hostname) || privateSuffix.test(url.hostname) ||
      url.hostname.endsWith('.home.arpa') || url.username || url.password || url.port ||
      /[\s\\]/.test(value)) {
    throw Error(path + ' must be a canonical public HTTPS URL')
  }
  return url.href
}

function digest(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex')
}

function normalizedText(value) {
  return value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
}

function prepareRecord(input, kind, path) {
  const source = canonicalUrl(input.source_url, path + '.source_url')
  const links = input.corroborating_urls.map((link, index) => canonicalUrl(link, `${path}.corroborating_urls[${index}]`))
  if (links.includes(source) || new Set(links).size !== links.length) {
    throw Error(path + '.corroborating_urls must contain distinct links apart from source_url')
  }
  const payload = Object.fromEntries(Object.entries({
    ...input, source_url: source, corroborating_urls: links.sort()
  }).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0))
  const identity = ['1', kind, normalizedText(input.actor), input.action_type,
    input.action_date, source, normalizedText(input.summary_zh)]
  return {
    kind,
    recordId: kind + '-' + digest(identity),
    revisionId: digest(payload),
    payload
  }
}

export function validateBatch(input) {
  if (!validate(input)) {
    const problem = validate.errors[0]
    const where = problem.instancePath || '/'
    const detail = problem.keyword === 'required' ? ` is missing ${problem.params.missingProperty}` : ' is invalid'
    throw Error('Evidence batch ' + where + detail)
  }
  return [
    ...input.candidates.map((record, index) => prepareRecord(record, 'candidate', `candidates[${index}]`)),
    ...input.leads.map((record, index) => prepareRecord(record, 'lead', `leads[${index}]`))
  ]
}
