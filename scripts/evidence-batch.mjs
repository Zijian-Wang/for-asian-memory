import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'

const schema = JSON.parse(readFileSync(new URL('../public/research/evidence-batch-v1.schema.json', import.meta.url)))
const validate = addFormats(new Ajv2020({ strict: true })).compile(schema)
const hostname = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,62}$/
const privateSuffix = /(?:^|\.)(?:localhost|local|internal|lan|home|corp|test|invalid|onion)$/
const tracking = new Set(['fbclid', 'gclid', 'dclid', 'msclkid', 'igshid'])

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

function orderedFields(record) {
  return Object.fromEntries(Object.keys(record).sort().map(key => [key, record[key]]))
}

function normalizedText(value) {
  return value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
}

function comparisonUrl(value) {
  const url = new URL(value)
  url.hash = ''
  const xStatus = /(^|\.)(?:twitter|x)\.com$/.test(url.hostname) && /\/status\/\d+\/?$/.test(url.pathname)
  const instagram = /(^|\.)instagram\.com$/.test(url.hostname)
  const params = url.search.slice(1).split('&').filter(part => {
    const key = new URLSearchParams(part).keys().next().value?.toLowerCase() || ''
    return !key.startsWith('utm_') && !tracking.has(key) &&
      !(instagram && key === 'igsh') && !(xStatus && (key === 's' || key === 't'))
  })
  url.search = params.join('&')
  return url.href
}

export function candidateDetails(payload) {
  const source = comparisonUrl(payload.source_url)
  const corroboration = [...new Set(payload.corroborating_urls.map(comparisonUrl))].sort().filter(link => link !== source)
  return {
    actor: normalizedText(payload.actor),
    type: payload.action_type,
    date: payload.action_date,
    urls: new Set([source, ...corroboration]),
    fingerprint: digest(orderedFields({ ...payload, source_url: source, corroborating_urls: corroboration }))
  }
}

function prepareRecord(input, kind, path) {
  const source = canonicalUrl(input.source_url, path + '.source_url')
  const links = input.corroborating_urls.map((link, index) => canonicalUrl(link, `${path}.corroborating_urls[${index}]`))
  if (links.includes(source) || new Set(links).size !== links.length) {
    throw Error(path + '.corroborating_urls must contain distinct links apart from source_url')
  }
  const payload = orderedFields({ ...input, source_url: source, corroborating_urls: links.sort() })
  const details = kind === 'candidate' ? candidateDetails(payload) : null
  const seed = details?.fingerprint ?? digest(['1', kind, normalizedText(input.actor), input.action_type,
    input.action_date, source, normalizedText(input.summary_zh)])
  return {
    kind,
    recordId: kind + '-' + seed,
    revisionId: digest(payload),
    details,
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
