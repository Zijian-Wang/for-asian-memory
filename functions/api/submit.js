const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } })
const error = (code, status) => json({ ok: false, error: code }, status)

const configured = env => !!(env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY && env.SUBMISSIONS_DB)

export function onRequestGet({ env }) {
  return configured(env) ? json({ ok: true, siteKey: env.TURNSTILE_SITE_KEY }) : error("configuration", 503)
}

function parseFields(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return
  const read = (key, limit, fallback = "") => {
    const value = body[key] ?? fallback
    return typeof value === "string" && value.length <= limit ? value.trim() : null
  }
  const sourceUrl = read("sourceUrl", 2048)
  const fact = read("fact", 2000)
  const email = read("email", 254)
  const lang = read("lang", 2, "en")
  const explicitCorrection = read("correctionFor", 160)
  if (explicitCorrection === null || (explicitCorrection && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(explicitCorrection))) return
  const legacyName = read("entityName", 160)
  if (legacyName === null || read("interestLink", 300) === null) return
  const correctionFor = explicitCorrection || (/^\[Correction\]/i.test(fact || "") ? legacyName || null : null)
  if (!sourceUrl || !fact || email === null || !["en","zh","ko"].includes(lang)) return
  if (email && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return
  if (body.category != null && !["person","politician","brand"].includes(body.category)) return
  if (body.stance != null && !["support","context","watch"].includes(body.stance)) return
  if (body.date != null) {
    if (typeof body.date !== "string") return
    const day = body.date.length === 7 ? body.date + "-01" : body.date
    if (!/^\d{4}-\d\d-\d\d$/.test(day) || new Date(day).toJSON()?.slice(0,10) !== day) return
  }
  if (!/^https?:\/\//i.test(sourceUrl) || /[\s\\]/.test(sourceUrl) || !URL.canParse(sourceUrl)) return
  const url = new URL(sourceUrl)
  const host = url.hostname.toLowerCase().replace(/\.$/, "")
  // A syntactic guard only; a research consumer must separately guard actual network resolution.
  if (url.username || url.password || url.port || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z][a-z0-9-]{0,62})$/.test(host)
    || /(?:^|\.)(?:localhost|local|internal|lan|home|corp|test|invalid|onion)$/.test(host)
    || host.endsWith(".home.arpa")) return
  url.hostname = host
  return { sourceUrl: url.href, fact: legacyName && !explicitCorrection ? legacyName + ": " + fact : fact, email, lang, correctionFor }
}

async function verify(request, secret, token) {
  if (typeof token !== "string" || !token.trim() || token.length > 2048) return false
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST", body: new URLSearchParams({ secret, response: token }),
    signal: AbortSignal.timeout(7000)
  })
  if (!response.ok) throw new Error("Siteverify unavailable")
  const result = await response.json()
  return result.success === true && result.hostname === new URL(request.url).hostname && result.action === "submit"
}

async function save(db, record, email) {
  const {id,status,sourceUrl,fact,lang,correctionFor,submittedAt} = record
  const comparable = new URL(sourceUrl)
  comparable.hash = ""
  const key = JSON.stringify([comparable.href, fact.normalize("NFKC").toLowerCase().replace(/\s+/g, " "), correctionFor])
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key))
  const dedupeKey = Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2, "0")).join("")
  const write = db.prepare(
    "INSERT INTO intake_queue (id,status,source_url,fact,lang,correction_for,dedupe_key,submitted_at) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(dedupe_key) DO NOTHING"
  ).bind(id,status,sourceUrl,fact,lang,correctionFor,dedupeKey,submittedAt)
  const statements = [write]
  if (email) statements.push(db.prepare(
    "INSERT INTO intake_contact (submission_id,email) SELECT id, ? FROM intake_queue WHERE id = ?"
  ).bind(email,id))
  const results = await db.batch(statements)
  if (results.length !== statements.length || results.some(r => !r.success) || !Number.isInteger(results[0].meta?.changes)) throw new Error("D1 insert failed")
  return results[0].meta.changes === 1
}

export async function onRequestPost({ env, request }) {
  if (!/^application\/json(?:;|$)/i.test(request.headers.get("content-type") || "")) return error("content_type", 415)
  if (Number(request.headers.get("content-length")) > 32768) return error("too_large", 413)
  let body
  try {
    const reader = request.body.getReader()
    const decoder = new TextDecoder()
    let raw = "", size = 0
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 32768) {
        await reader.cancel()
        return error("too_large", 413)
      }
      raw += decoder.decode(value, { stream: true })
    }
    body = JSON.parse(raw + decoder.decode())
  } catch {
    return error("invalid_json", 400)
  }
  const fields = parseFields(body)
  if (!fields) return error("invalid_fields", 400)
  if (!configured(env)) return error("configuration", 503)
  try {
    if (!await verify(request, env.TURNSTILE_SECRET_KEY, body["cf-turnstile-response"])) return error("challenge", 403)
  } catch {
    return error("verification_unavailable", 503)
  }

  const { email, ...details } = fields
  const record = { id: crypto.randomUUID(), status: "pending_review", ...details, submittedAt: new Date().toISOString() }
  try {
    if (!await save(env.SUBMISSIONS_DB, record, email)) return error("duplicate", 409)
  } catch {
    return error("queue_unavailable", 503)
  }
  return json({ ok: true, id: record.id, status: record.status }, 201)
}
