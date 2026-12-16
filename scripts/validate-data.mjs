import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const domainPattern = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/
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

export function validate(data) {
  const ids = new Set()
  const errors = []
  const check = (ok, path) => { if (!ok) errors.push(path) }
  function list(value, path, fn) {
    check(Array.isArray(value) && value.length, path)
    if (Array.isArray(value)) value.forEach((item, i) => fn(item, path + '[' + i + ']'))
  }
  function translated(item, path, ...keys) {
    for (const key of keys) for (const lang of ['en', 'zh', 'ko']) {
      check(nonempty(item?.[key]?.[lang]), path + '.' + key + '.' + lang)
    }
  }
  check(data?.schemaVersion === '1.0.0', 'schemaVersion')
  check(date(data?.updatedAt), 'updatedAt')
  list(data?.entities, 'entities', (e, p) => {
    check(nonempty(e?.id) && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id) && !ids.has(e.id), p+'.id (unique slug)')
    ids.add(e?.id)
    check(['person','politician','brand'].includes(e?.category), p+'.category')
    check(['support','context','watch'].includes(e?.stance), p+'.stance')
    check(typeof e?.featured === 'boolean', p+'.featured')
    translated(e,p,'names','roles','summary')
    list(e?.keywords,p+'.keywords',(k,q) => check(nonempty(k),q))
    list(e?.interestLinks,p+'.interestLinks',(l,q) => {
      check(['brand','company','bill','org','work','alternative'].includes(l?.type), q+'.type')
      translated(l,q,'label','detail')
      check(url(l?.url),q+'.url')
      if (['brand','company','alternative'].includes(l?.type) || l?.domains !== undefined) {
        list(l.domains,q+'.domains',(d,r) => check(nonempty(d) && domainPattern.test(d),r))
      }
    })
    list(e?.records,p+'.records',(r,q) => {
      check(date(r?.date),q+'.date')
      check(['statement','vote','legislation','testimony','funding','court'].includes(r?.type),q+'.type')
      translated(r,q,'title','fact')
      check(nonempty(r?.sourceName),q+'.sourceName')
      check(url(r?.sourceUrl),q+'.sourceUrl')
      check(url(r?.archiveUrl) && /^https:\/\/web\.archive\.org\/web\/(\*|\d{14})\//.test(r.archiveUrl)
        && r.archiveUrl.split('/').slice(5).join('/') === r.sourceUrl,q+'.archiveUrl')
    })
    list(e?.actions,p+'.actions',(a,q) => {
      check(['copy_message','external'].includes(a?.kind),q+'.kind')
      translated(a,q,'label')
      if (a?.kind === 'copy_message' || a?.template !== undefined) translated(a,q,'template')
      if (a?.kind === 'external' || a?.url !== undefined) check(url(a.url),q+'.url')
    })
  })
  return errors
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2] || new URL('../public/data/memory.json',import.meta.url)
  const data = JSON.parse(readFileSync(file,'utf8'))
  const errors = validate(data)
  if (errors.length) {
    console.error('Invalid fields:\n' + errors.join('\n'))
    process.exitCode = 1
  } else {
    const counts = ['support','context','watch'].map(s => s+' '+data.entities.filter(e=>e.stance===s).length)
    console.log('OK', data.entities.length, 'profiles,',data.entities.flatMap(e=>e.records).length,'records,',counts.join(', '))
  }
}
