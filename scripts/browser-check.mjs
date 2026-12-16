import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir,readFile } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { onRequestGet, onRequestPost } from '../functions/api/submit.js'

const db = new DatabaseSync(':memory:')
for (const name of ['0001_submissions.sql','0002_intake.sql']) {
  db.exec(await readFile(new URL('../migrations/'+name, import.meta.url), 'utf8'))
}
const env = {TURNSTILE_SITE_KEY:'test-not-a-real-key', TURNSTILE_SECRET_KEY:'test-not-a-real-secret',
  SUBMISSIONS_DB:{
    prepare: sql => ({bind: (...args) => () => ({success:true,meta:{changes:db.prepare(sql).run(...args).changes}})}),
    batch: async statements => {
      db.exec('BEGIN')
      try {
        const results = statements.map(run=>run())
        db.exec('COMMIT')
        return results
      } catch (e) { db.exec('ROLLBACK'); throw e }
    }
  }
}
const originalFetch = globalThis.fetch
let baseURL
globalThis.fetch = async (url, options) => {
  assert.equal(url,'https://challenges.cloudflare.com/turnstile/v0/siteverify')
  assert.equal(options.body.get('secret'),env.TURNSTILE_SECRET_KEY)
  return Response.json({
    success: options.body.get('response') === 'test-token', hostname: new URL(baseURL).hostname, action:'submit'
  })
}
const root = resolve('public')
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.jpg':'image/jpeg','.txt':'text/plain; charset=utf-8'}
const httpServer = createServer(async (req,res)=>{
  try {
    const url = new URL(req.url,baseURL)
    if (url.pathname === '/api/submit') {
      const fields=[]
      for await (const buf of req) fields.push(buf)
      const request = new Request(url,{method:req.method,headers:req.headers,
        ...(req.method==='POST'?{body:Buffer.concat(fields)}:{})})
      const reply = req.method==='POST' ? await onRequestPost({env,request}) : onRequestGet({env})
      res.writeHead(reply.status,Object.fromEntries(reply.headers))
      return res.end(Buffer.from(await reply.arrayBuffer()))
    }
    const pathname = decodeURIComponent(url.pathname)
    const path = resolve(root, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname))
    if (!path.startsWith(root+sep)) return res.writeHead(404).end()
    const content = await readFile(path)
    res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream'})
    res.end(content)
  } catch { res.writeHead(404).end() }
})
await new Promise(resolve => httpServer.listen(0,'127.0.0.1',resolve))
baseURL = 'http://127.0.0.1:'+httpServer.address().port
function allowTestChallenge(route) {
  return route.fulfill({contentType:'application/javascript',body:`window.turnstile={
    render(selector,options){
      document.querySelector(selector).innerHTML='<input type="hidden" name="cf-turnstile-response" value="test-token">'
      options.callback()
      return 1
    },
    reset(){},remove(){}
  }`})
}

const out = resolve(process.env.OUTPUT_DIR || '.wrangler/screenshots')
await mkdir(out,{recursive:true})
const browser = await chromium.launch({channel:'chrome'})
try {
  const docs = await browser.newPage({baseURL, javaScriptEnabled: false})
  await docs.route('**/*', route => new URL(route.request().url()).origin === baseURL
    ? route.continue() : route.abort())
  assert.equal((await docs.goto('/')).status(), 200)
  await docs.getByRole('contentinfo').getByRole('link', {name: 'Research guide'}).click()
  assert.equal(new URL(docs.url()).pathname, '/research/')
  assert.equal(await docs.locator('main h1').textContent(), 'Research and corrections')

  const promptResponse = await docs.goto('/contributor-prompt.txt')
  assert.equal(promptResponse.status(), 200)
  assert.match(promptResponse.headers()['content-type'], /^text\/plain\b/)
  const promptText = (await promptResponse.text()).trimEnd()
  const docsUrls = promptText.match(/^https:\/\/for-asian-memory\.pages\.dev\/\S*$/gm) ?? []
  assert.deepEqual(docsUrls, [
    'https://for-asian-memory.pages.dev/research/',
    'https://for-asian-memory.pages.dev/llms.txt'
  ])
  for (const url of docsUrls) {
    const {pathname} = new URL(url)
    const response = await docs.goto(pathname)
    assert.equal(response.status(), 200)
    if (pathname === '/llms.txt') {
      assert.match(response.headers()['content-type'], /^text\/plain\b/)
      assert.match(await response.text(), /^# For Asian Memory\n/)
    } else {
      assert.equal(await docs.locator('main h1').textContent(), 'Research and corrections')
    }
  }
  await docs.close()
  console.log('Homepage and contributor prompt discovery passed without JavaScript')

  for (const width of [1440,390,320]) {
    const mobile = width < 600
    const p = await browser.newPage({baseURL, viewport:{width,height:mobile?844:960},isMobile:mobile,hasTouch:mobile,locale:'en-US'})
    p.setDefaultTimeout(15000)
    await p.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,r=>r.abort())
    await p.route(/https:\/\/(platform\.twitter\.com|cdn\.syndication\.twimg\.com|www\.instagram\.com)\//,r=>r.abort())
    await p.route('https://challenges.cloudflare.com/**',allowTestChallenge)
    const errors = []
    p.on('pageerror',e=>errors.push(e.message))
    const shot = async name => {
      await p.evaluate(()=>document.fonts.ready)
      await p.screenshot({path:resolve(out,width+'-'+name+'.png'),animations:'disabled'})
      const overflow = await p.evaluate(()=>Array.from(document.querySelectorAll('html,.drawer-body,.modal,.card,.feed-card,.case-hero,.case-support-box,.topbar-actions,.search-shell')).filter(x=>x.clientWidth && x.scrollWidth>x.clientWidth+1).map(x=>x.className||x.tagName))
      assert.deepEqual(overflow,[])
    }
    const casesJson = JSON.parse(await readFile('public/data/cases.json','utf8'))
    const expectedResponses = (casesJson.cases.find(c=>c.id==='jacky-liang') || casesJson.cases[0]).responses.length
    await p.goto('/',{waitUntil:'domcontentloaded'})
    await p.waitForSelector('.case-hero')
    await p.waitForSelector('.feed-card')
    const initialFeedCount = await p.locator('.feed-card').count()
    assert.ok(initialFeedCount >= Math.min(6, expectedResponses) && initialFeedCount <= expectedResponses)
    const loadMore = p.locator('[data-role=load-more]')
    if (await loadMore.isVisible()) {
      await loadMore.click()
      assert.ok(await p.locator('.feed-card').count() > initialFeedCount)
    }
    await shot('home')
    await p.click('[data-view=history]')
    await p.waitForSelector('.history-chapter')
    assert.equal(await p.locator('.history-chapter').count(), JSON.parse(await readFile('public/data/history.json','utf8')).chapters.length)
    await shot('history')
    await p.click('[data-view=archive]')
    await p.waitForSelector('.card')
    assert.equal(await p.locator('.card').count(), JSON.parse(await readFile('public/data/memory.json','utf8')).entities.length)
    await p.keyboard.press('/')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'searchInput')
    for (const [lang,q,id] of [['en','金大贤','daniel-dae-kim'],['zh','대니얼 대 킴','daniel-dae-kim'],['ko','Daniel Dae Kim','daniel-dae-kim']]) {
      await p.click('[data-lang='+lang+']')
      await p.fill('#searchInput',q)
      assert.equal(await p.locator('.card').count(),1)
      assert.equal(await p.locator('html').getAttribute('lang'),lang)
      await shot(lang)
      await p.click('[data-entity-id='+id+']')
      assert.equal(new URL(p.url()).hash,'#entity/'+id)
      await p.reload({waitUntil:'domcontentloaded'})
      await p.waitForSelector('#drawerTitle')
      await shot('drawer-'+lang)
      const [download]=await Promise.all([p.waitForEvent('download'),p.click('#downloadCardBtn')])
      const file = resolve(out,width+'-'+download.suggestedFilename())
      await download.saveAs(file)
      const buf=await readFile(file)
      assert.equal(buf.toString('ascii',1,4),'PNG')
      assert.deepEqual([buf.readUInt32BE(16),buf.readUInt32BE(20)],[1200,630])
      await p.keyboard.press('Escape')
      assert.equal(await p.isVisible('#detailOverlay'),false)
    }
    await p.fill('#searchInput','Daniel Dae Kim')
    await p.click('[data-entity-id=daniel-dae-kim]')
    await p.click('#requestCorrectionBtn')
    await shot('submit')
    if (!mobile) {
      await p.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', {
          value: {writeText: async text => { window.copiedAgentPrompt = text }}
        })
      })
      await p.click('#copyAgentPromptBtn')
      assert.equal(await p.evaluate(() => window.copiedAgentPrompt), promptText)
      console.log('Copied contributor prompt matches the static prompt')
    }
    await p.fill('[name=fact]','Private local integration fixture '+width)
    await p.fill('[name=email]','private@example.org')
    await p.fill('[name=sourceUrl]','https://example.org/document')
    const [r]=await Promise.all([p.waitForResponse(r=>r.request().method()==='POST'),p.click('#submitBtn')])
    assert.equal(r.status(),201)
    const saved = await r.json()
    assert.equal(saved.status,'pending_review')
    assert.ok(!JSON.stringify(saved).includes('private@example.org'))
    assert.equal(db.prepare('SELECT correction_for FROM intake_queue WHERE id=?').get(saved.id).correction_for,'daniel-dae-kim')
    assert.equal(db.prepare('SELECT email FROM intake_contact WHERE submission_id=?').get(saved.id).email,'private@example.org')
    await p.waitForSelector('#submitResult:not(.error)')
    await shot('receipt')
    await p.click('#closeSubmitBtn')
    await p.click('#clearSearchBtn')
    await p.click('[data-stance=support]')
    await p.click('[data-cat=person]')
    assert.ok(await p.locator('.card').count()>=1)
    if (!mobile) {
      await p.click('[data-stance=all]')
      await p.click('[data-cat=all]')
      const ids=await p.locator('.card').evaluateAll(cards=>cards.map(c=>c.dataset.entityId))
      await p.evaluate(()=>{
        const fill = CanvasRenderingContext2D.prototype.fillText
        window.badLines = []
        HTMLAnchorElement.prototype.click = function () {
          window.cardImage = new Image()
          window.cardImage.src = this.href
          window.cardFile = this.download
        }
        CanvasRenderingContext2D.prototype.fillText = function (text,x,y,...rest) {
          const metrics=this.measureText(text)
          if (text.endsWith('…') || x+metrics.actualBoundingBoxRight>1146 || y+metrics.actualBoundingBoxDescent>610 || /^[。，、！？]/u.test(text)) {
            window.badLines.push([location.hash,text])
          }
          return fill.call(this,text,x,y,...rest)
        }
      })
      for (const lang of ['en','zh','ko']) {
        await p.click('[data-lang='+lang+']')
        for (const id of ids) {
          await p.locator('.card[data-entity-id='+id+']').evaluate(el=>el.click())
          const image = await p.locator('#downloadCardBtn').evaluate(async el=>{
            el.click()
            await window.cardImage.decode()
            return [window.cardFile,window.cardImage.width,window.cardImage.height]
          })
          assert.deepEqual(image,['asian-memory-'+id+'-'+lang+'.png',1200,630])
          await p.keyboard.press('Escape')
        }
      }
      assert.deepEqual(await p.evaluate(()=>window.badLines),[])
      console.log(ids.length*3,'fact cards checked')
      await p.route('**/api/submit',route=>route.request().method()==='GET'
        ? route.fulfill({json:{ok:true,siteKey:'test'}})
        : route.fulfill({status:403,json:{ok:false,error:'challenge'}}))
      await p.click('#openSubmitBtn')
      await p.fill('[name=sourceUrl]','https://example.org/fixture')
      await p.fill('[name=fact]','Challenge failure test')
      const [post]=await Promise.all([p.waitForRequest(r=>r.method()==='POST'),p.click('#submitBtn')])
      assert.equal(post.postDataJSON()['cf-turnstile-response'],'test-token')
      await p.waitForSelector('#submitResult.error')
      assert.ok(!(await p.innerText('#submitResult')).includes('test-token'))
      assert.ok(await p.inputValue('[name=fact]'))
    }
    assert.deepEqual(errors,[])
    console.log(width,'passed')
    await p.close()
  }
} finally {
  await browser.close()
  globalThis.fetch=originalFetch
  db.close()
  await new Promise(resolve=>httpServer.close(resolve))
}
