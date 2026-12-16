import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { onRequestGet, onRequestPost } from '../functions/api/submit.js'

const example = { fact:'Who did what', sourceUrl:'https://example.org/doc', 'cf-turnstile-response':'test-token' }
function send(body,env={}) {
  const request = new Request('https://archive.example/api/submit',{
    method:'POST',body:typeof body === 'string'? body:JSON.stringify(body),headers:{'Content-Type':'application/json'}
  })
  return onRequestPost({request,env})
}
function setup(t) {
  const db = new DatabaseSync(':memory:')
  t.after(()=>db.close())
  for (const m of ['0001_submissions.sql','0002_intake.sql']) {
    db.exec(readFileSync(new URL('../migrations/'+m,import.meta.url),'utf8'))
  }
  const binding = {
    prepare: sql => ({bind: (...args) => () => ({success:true,meta:{changes:db.prepare(sql).run(...args).changes}})}),
    batch: async statements => {
      db.exec('BEGIN')
      try {
        const results=statements.map(run=>run())
        db.exec('COMMIT')
        return results
      } catch (e) {db.exec('ROLLBACK');throw e}
    }
  }
  return {db,env:{TURNSTILE_SECRET_KEY:'test-secret',TURNSTILE_SITE_KEY:'public',SUBMISSIONS_DB:binding}}
}
const pass={success:true,hostname:'archive.example',action:'submit'}

test('unbound preview and webhook-only fail closed',async()=>{
  assert.equal((await send(example)).status,503)
  assert.equal((await send(example,{MODERATION_WEBHOOK_URL:'https://example.org/hook'})).status,503)
  assert.equal(onRequestGet({env:{}}).status,503)
})
test('malformed, oversized, and nonpublic inputs are rejected',async()=>{
  const invalid=[
    {fact:' '},{fact:'a'.repeat(2001)},{lang:'de'},{email:'not-email'},{correctionFor:'Not a slug'},
    {date:'2025-02-29'},{date:'2025-13'},{category:'x'},{interestLink:4},
    ...['javascript:alert(1)','https://user:pw@example.org/','http://10.0.0.1','http://2130706433',
      'https://[::1]','https://localhost','https://nas.local','https://app.home.arpa','https://service.internal']
      .map(sourceUrl=>({sourceUrl}))
  ]
  for(const bad of [null,{},'{',...invalid.map(x=>({...example,...x}))]) assert.equal((await send(bad)).status,400)
  assert.equal((await send(' '.repeat(33000))).status,413)
})
test('challenge must match site and action before storing anything',async t=>{
  const {db,env}=setup(t)
  const tokenless={...example,'cf-turnstile-response':undefined}
  assert.deepEqual(await onRequestGet({env}).json(),{ok:true,siteKey:'public'})
  assert.equal((await send(tokenless,env)).status,403)
  let response
  const verifier=t.mock.method(globalThis,'fetch',async (url,init)=>{
    assert.equal(url,'https://challenges.cloudflare.com/turnstile/v0/siteverify')
    assert.equal(init.body.get('response'),'test-token')
    return Response.json(response)
  })
  for(response of [{success:false},{...pass,hostname:'wrong.org'},{...pass,action:'wrong'}]) assert.equal((await send(example,env)).status,403)
  verifier.mock.mockImplementation(async()=>{throw new Error()})
  assert.equal((await send(example,env)).status,503)
  assert.equal(db.prepare('SELECT count(*) n FROM intake_queue').get().n,0)
})
test('persists pending record, separates contact and rejects normalized duplicate',async t=>{
  const {db,env}=setup(t)
  t.mock.method(globalThis,'fetch',async()=>Response.json(pass))
  const res=await send({...example,email:'review@example.org',correctionFor:'archive-item',lang:'zh'},env)
  assert.equal(res.status,201)
  const body=await res.json()
  assert.equal(body.status,'pending_review')
  assert.ok(!JSON.stringify(body).includes('review@'))
  const row=db.prepare('SELECT * FROM intake_queue').get()
  assert.equal(row.id,body.id)
  assert.equal(row.correction_for,'archive-item')
  assert.ok(!JSON.stringify(row).includes('test-token'))
  assert.ok(!JSON.stringify(row).includes('review@'))
  assert.equal(db.prepare('SELECT email FROM intake_contact').get().email,'review@example.org')
  const duplicate=await send({...example,sourceUrl:example.sourceUrl+'#quote',fact:'Who  did WHAT',correctionFor:'archive-item'},env)
  assert.equal(duplicate.status,409)
  assert.equal(db.prepare('SELECT count(*) n FROM intake_queue').get().n,1)
  assert.equal((await send({...example,fact:'Another documented claim'},env)).status,201)
  assert.equal(db.prepare('SELECT count(*) n FROM intake_contact').get().n,1)
})
test('failed database writes cannot claim acceptance',async t=>{
  const {env}=setup(t)
  t.mock.method(globalThis,'fetch',async()=>Response.json(pass))
  env.SUBMISSIONS_DB.batch=async()=>{throw Error('db unavailable')}
  assert.equal((await send(example,env)).status,503)
})
