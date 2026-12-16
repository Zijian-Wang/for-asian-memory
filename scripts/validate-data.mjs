import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const domainPattern = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/
const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/
const nonempty = value => typeof value === 'string' && !!value.trim()
const date = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && new Date(value).toJSON()?.slice(0, 10) === value

function url(value) {
  if (!nonempty(value) || !/^https?:\/\//i.test(value) || /[\s\\]/.test(value)) return false
  try {
    const u = new URL(value)
    return !u.username && !u.password && domainPattern.test(u.hostname)
  } catch {
    return false
  }
}

function archiveUrlMatches(archiveUrl, sourceUrl) {
  return url(archiveUrl)
    && /^https:\/\/web\.archive\.org\/web\/(\*|\d{14})\//.test(archiveUrl)
    && archiveUrl.split('/').slice(5).join('/') === sourceUrl
}

function createHelpers() {
  const errors = []
  const check = (ok, path) => { if (!ok) errors.push(path) }
  function list(value, path, fn) {
    check(Array.isArray(value) && value.length > 0, path)
    if (Array.isArray(value)) value.forEach((item, i) => fn(item, path + '[' + i + ']'))
  }
  function translated(item, path, ...keys) {
    for (const key of keys) for (const lang of ['en', 'zh', 'ko']) {
      check(nonempty(item?.[key]?.[lang]), path + '.' + key + '.' + lang)
    }
  }
  function translatedSelf(item, path) {
    for (const lang of ['en', 'zh', 'ko']) {
      check(nonempty(item?.[lang]), path + '.' + lang)
    }
  }
  return { errors, check, list, translated, translatedSelf }
}

export function validate(data) {
  const ids = new Set()
  const { errors, check, list, translated } = createHelpers()
  check(data?.schemaVersion === '1.0.0', 'schemaVersion')
  check(date(data?.updatedAt), 'updatedAt')
  list(data?.entities, 'entities', (e, p) => {
    check(nonempty(e?.id) && slugPattern.test(e.id) && !ids.has(e.id), p + '.id (unique slug)')
    ids.add(e?.id)
    check(['person', 'politician', 'brand'].includes(e?.category), p + '.category')
    check(['support', 'context', 'watch'].includes(e?.stance), p + '.stance')
    check(typeof e?.featured === 'boolean', p + '.featured')
    if (e?.media !== undefined) {
      const m = e.media
      const mp = p + '.media'
      check(nonempty(m?.src) && m.src.startsWith('./media/') && !m.src.includes('..') && !/\s/.test(m.src), mp + '.src')
      check(['portrait', 'logo', 'document'].includes(m?.kind), mp + '.kind')
      translated(m, mp, 'alt')
      check(nonempty(m?.credit), mp + '.credit')
      check(nonempty(m?.license), mp + '.license')
      check(url(m?.licenseUrl), mp + '.licenseUrl')
      check(url(m?.sourceUrl), mp + '.sourceUrl')
    }
    translated(e, p, 'names', 'roles', 'summary')
    list(e?.keywords, p + '.keywords', (k, q) => check(nonempty(k), q))
    list(e?.interestLinks, p + '.interestLinks', (l, q) => {
      check(['brand', 'company', 'bill', 'org', 'work', 'alternative'].includes(l?.type), q + '.type')
      translated(l, q, 'label', 'detail')
      check(url(l?.url), q + '.url')
      if (['brand', 'company', 'alternative'].includes(l?.type) || l?.domains !== undefined) {
        list(l.domains, q + '.domains', (d, r) => check(nonempty(d) && domainPattern.test(d), r))
      }
    })
    list(e?.records, p + '.records', (r, q) => {
      check(date(r?.date), q + '.date')
      check(['statement', 'vote', 'legislation', 'testimony', 'funding', 'court'].includes(r?.type), q + '.type')
      translated(r, q, 'title', 'fact')
      check(nonempty(r?.sourceName), q + '.sourceName')
      check(url(r?.sourceUrl), q + '.sourceUrl')
      check(archiveUrlMatches(r?.archiveUrl, r?.sourceUrl), q + '.archiveUrl')
    })
    list(e?.actions, p + '.actions', (a, q) => {
      check(['copy_message', 'external'].includes(a?.kind), q + '.kind')
      translated(a, q, 'label')
      if (a?.kind === 'copy_message' || a?.template !== undefined) translated(a, q, 'template')
      if (a?.kind === 'external' || a?.url !== undefined) check(url(a.url), q + '.url')
    })
  })
  return errors
}

export function validateHistory(data, knownArchiveIds = null) {
  const chapterIds = new Set()
  const archiveIdSet = knownArchiveIds instanceof Set
    ? knownArchiveIds
    : Array.isArray(knownArchiveIds)
      ? new Set(knownArchiveIds)
      : knownArchiveIds?.entities
        ? new Set(knownArchiveIds.entities.map(e => e?.id).filter(Boolean))
        : null

  const { errors, check, list, translated, translatedSelf } = createHelpers()
  check(data?.schemaVersion === '1.0.0', 'schemaVersion')
  check(date(data?.updatedAt), 'updatedAt')
  check(nonempty(data?.project), 'project')
  check(nonempty(data?.license), 'license')
  translated(data?.intro, 'intro', 'eyebrow', 'title', 'lead')

  list(data?.chapters, 'chapters', (c, p) => {
    check(nonempty(c?.id) && slugPattern.test(c.id) && !chapterIds.has(c.id), p + '.id (unique slug)')
    chapterIds.add(c?.id)
    check(nonempty(c?.period), p + '.period')
    translated(c, p, 'title', 'subtitle', 'summary')

    const citationIds = new Set()
    list(c?.citations, p + '.citations', (cit, q) => {
      const validId = Number.isInteger(cit?.id) && cit.id > 0 && !citationIds.has(cit.id)
      check(validId, q + '.id (unique positive integer)')
      if (Number.isInteger(cit?.id)) citationIds.add(cit.id)
      check(nonempty(cit?.label), q + '.label')
      check(nonempty(cit?.sourceName), q + '.sourceName')
      check(url(cit?.url), q + '.url')
      check(archiveUrlMatches(cit?.archiveUrl, cit?.url), q + '.archiveUrl')
    })

    list(c?.sections, p + '.sections', (s, q) => {
      translated(s, q, 'heading')
      list(s?.paragraphs, q + '.paragraphs', (par, r) => {
        translatedSelf(par, r)
        list(par?.citations, r + '.citations', (cid, cp) => {
          check(Number.isInteger(cid) && citationIds.has(cid), cp + ' (existing citation id)')
        })
      })
      if (s?.marginNote !== undefined) {
        translated(s.marginNote, q + '.marginNote', 'label', 'text')
      }
      if (s?.primaryExcerpt !== undefined) {
        translated(s.primaryExcerpt, q + '.primaryExcerpt', 'quote', 'attribution')
        check(url(s.primaryExcerpt?.sourceUrl), q + '.primaryExcerpt.sourceUrl')
      }
    })

    check(Array.isArray(c?.relatedArchiveIds), p + '.relatedArchiveIds')
    if (Array.isArray(c?.relatedArchiveIds)) {
      c.relatedArchiveIds.forEach((aid, i) => {
        const ap = p + '.relatedArchiveIds[' + i + ']'
        check(nonempty(aid) && slugPattern.test(aid), ap)
        if (archiveIdSet) {
          check(archiveIdSet.has(aid), ap + ' (must exist in memory.json)')
        }
      })
    }
  })

  return errors
}

export function validateCases(data) {
  const caseIds = new Set()
  const { errors, check, list, translated } = createHelpers()
  check(data?.schemaVersion === '1.0.0', 'schemaVersion')
  check(date(data?.updatedAt), 'updatedAt')
  check(nonempty(data?.project), 'project')
  check(nonempty(data?.license), 'license')

  list(data?.cases, 'cases', (c, p) => {
    check(nonempty(c?.id) && slugPattern.test(c.id) && !caseIds.has(c.id), p + '.id (unique slug)')
    caseIds.add(c?.id)
    check(['active', 'archived'].includes(c?.status), p + '.status')
    check(nonempty(c?.dateRange), p + '.dateRange')
    translated(c, p, 'location', 'title', 'subtitle', 'overview')

    if (c?.supportFund !== undefined) {
      const sf = c.supportFund
      const sfp = p + '.supportFund'
      translated(sf, sfp, 'title', 'note')
      check(nonempty(sf?.organizer), sfp + '.organizer')
      check(url(sf?.url), sfp + '.url')
      check(nonempty(sf?.corroborationName), sfp + '.corroborationName')
      check(url(sf?.corroborationUrl), sfp + '.corroborationUrl')
    }

    list(c?.timeline, p + '.timeline', (t, q) => {
      check(date(t?.date), q + '.date')
      translated(t, q, 'title', 'fact')
      check(nonempty(t?.sourceName), q + '.sourceName')
      check(url(t?.sourceUrl), q + '.sourceUrl')
      check(archiveUrlMatches(t?.archiveUrl, t?.sourceUrl), q + '.archiveUrl')
    })

    const responseIds = new Set()
    list(c?.responses, p + '.responses', (r, q) => {
      check(nonempty(r?.id) && slugPattern.test(r.id) && !responseIds.has(r.id), q + '.id (unique slug)')
      responseIds.add(r?.id)
      check(['x_statement', 'official', 'donation_aid', 'community_org'].includes(r?.kind), q + '.kind')
      check(date(r?.date), q + '.date')
      translated(r, q, 'name', 'role', 'fact')
      check(typeof r?.handle === 'string', q + '.handle')
      check(nonempty(r?.primarySource?.label), q + '.primarySource.label')
      check(url(r?.primarySource?.url), q + '.primarySource.url')
      check(archiveUrlMatches(r?.primarySource?.archiveUrl, r?.primarySource?.url), q + '.primarySource.archiveUrl')
      if (r?.corroboration !== undefined) {
        check(nonempty(r.corroboration?.label), q + '.corroboration.label')
        check(url(r.corroboration?.url), q + '.corroboration.url')
      }
      check(['two_source', 'primary_only'].includes(r?.verificationLevel), q + '.verificationLevel')
      if (r?.verificationLevel === 'two_source') {
        check(r?.corroboration !== undefined, q + '.corroboration (required for two_source)')
      }
      if (r?.media !== undefined) {
        const m = r.media
        const mp = q + '.media'
        check(nonempty(m?.src) && m.src.startsWith('./media/') && !m.src.includes('..') && !/\s/.test(m.src), mp + '.src')
        check(nonempty(m?.credit), mp + '.credit')
        check(nonempty(m?.license), mp + '.license')
        check(url(m?.licenseUrl), mp + '.licenseUrl')
        check(url(m?.sourceUrl), mp + '.sourceUrl')
      }
    })
  })

  return errors
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2]) {
    const file = process.argv[2]
    const data = JSON.parse(readFileSync(file, 'utf8'))
    const isHistory = Array.isArray(data?.chapters)
    const isCases = Array.isArray(data?.cases)
    const errors = isHistory ? validateHistory(data) : isCases ? validateCases(data) : validate(data)
    if (errors.length) {
      console.error('Invalid fields:\n' + errors.join('\n'))
      process.exitCode = 1
    } else if (isHistory) {
      console.log('OK history:', data.chapters.length, 'chapters,', data.chapters.flatMap(c => c.citations).length, 'citations')
    } else if (isCases) {
      console.log('OK cases:', data.cases.length, 'cases,', data.cases.flatMap(c => c.timeline).length, 'milestones,', data.cases.flatMap(c => c.responses).length, 'responses')
    } else {
      const counts = ['support', 'context', 'watch'].map(s => s + ' ' + data.entities.filter(e => e.stance === s).length)
      console.log('OK memory:', data.entities.length, 'profiles,', data.entities.flatMap(e => e.records).length, 'records,', counts.join(', '))
    }
  } else {
    const memoryFile = new URL('../public/data/memory.json', import.meta.url)
    const historyFile = new URL('../public/data/history.json', import.meta.url)
    const casesFile = new URL('../public/data/cases.json', import.meta.url)
    const memoryData = JSON.parse(readFileSync(memoryFile, 'utf8'))
    const historyData = JSON.parse(readFileSync(historyFile, 'utf8'))
    const casesData = JSON.parse(readFileSync(casesFile, 'utf8'))
    const memoryErrors = validate(memoryData)
    const memoryIds = new Set((memoryData?.entities || []).map(e => e?.id).filter(Boolean))
    const historyErrors = validateHistory(historyData, memoryIds)
    const casesErrors = validateCases(casesData)

    if (memoryErrors.length || historyErrors.length || casesErrors.length) {
      if (memoryErrors.length) console.error('Invalid memory.json fields:\n' + memoryErrors.join('\n'))
      if (historyErrors.length) console.error('Invalid history.json fields:\n' + historyErrors.join('\n'))
      if (casesErrors.length) console.error('Invalid cases.json fields:\n' + casesErrors.join('\n'))
      process.exitCode = 1
    } else {
      const counts = ['support', 'context', 'watch'].map(s => s + ' ' + memoryData.entities.filter(e => e.stance === s).length)
      console.log('OK memory:', memoryData.entities.length, 'profiles,', memoryData.entities.flatMap(e => e.records).length, 'records,', counts.join(', '))
      console.log('OK history:', historyData.chapters.length, 'chapters,', historyData.chapters.flatMap(c => c.citations).length, 'citations')
      console.log('OK cases:', casesData.cases.length, 'cases,', casesData.cases.flatMap(c => c.timeline).length, 'milestones,', casesData.cases.flatMap(c => c.responses).length, 'responses')
    }
  }
}
