import { stat } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { serve, address } from '../scripts/start.mjs'

export async function offlineChecks(browser) {
  const server=await serve(0,":memory:")
  const home='http://'+address+':'+server.address().port+'/'
  try {
    const url=home
    const page = await browser.newPage({reducedMotion:'reduce'})
    page.setDefaultTimeout(4000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('requestfailed',r=>errors.push(r.url().slice(0,150)))
    await page.route(/^https?:/,route=>{
      if(route.request().url().startsWith(home)) return route.continue()
      errors.push(route.request().url())
      return route.abort()
    })
    // Only the loopback server is permitted by the route above.
    await page.goto(url)
    await page.locator('.module-card').first().waitFor()
    assert.equal(await page.locator('.module-card').count(),8)
    assert(await page.evaluate(async()=>{
      await document.fonts.ready
      return document.fonts.check('600 32px "Lora Variable"') && [...document.images].every(img=>img.naturalWidth>0)
    }))
    await page.getByRole('link',{name:'Start learning'}).click()
    await page.getByRole('button',{name:'Mark as studied & explore'}).click()
    await page.getByRole('button',{name:'Snowy', exact:true}).click()
    await page.getByRole('button',{name:'Yesterday',exact:true}).click()
    assert.match(await page.locator('.word-line').innerText(),/snowy/)
    await page.waitForFunction(()=>!localStorage.getItem("english-lab.academic.v1.pending"))
    await page.evaluate(()=>localStorage.clear())
    await page.reload()
    await page.locator('.lab').waitFor()
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("english-lab.academic.v1"))?.done.includes('1-Learn'))
    if (await page.locator('meta[name=english-lab-voice]').count()){
      const sizes=[]
      await page.getByRole('link',{name:'Settings',exact:true}).first().click()
      for(const speed of ['Normal','Slow']){
        await page.getByRole('button',{name:speed,exact:true}).click()
        const [response]=await Promise.all([page.waitForResponse(r=>r.url().endsWith('/api/speech')),page.getByRole('button',{name:'Test voice'}).click()])
        assert.equal(response.status(),200)
        const bytes=await response.body()
        assert.equal(bytes.subarray(0,4).toString(),'RIFF')
        sizes.push(bytes.length)
        await page.locator('button[aria-label="Test voice"][data-playing=false]').waitFor({timeout:12000})
        assert.equal(await page.locator('.toast').count(),0)
      }
      assert(sizes[0]>10000 && sizes[1]>sizes[0],'slow audio is longer')
      console.log('Local Alba voice playback: normal/slow WAV sizes',sizes)
    }
    await page.getByRole('link',{name:'Teacher Mode'}).first().click()
    await page.locator('.slide-title').waitFor()
    await page.getByLabel('Exit teacher mode').click()
    await page.getByRole('link',{name:'Portfolio', exact:true}).click()
    const [result]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:'Blank PDF'}).click()])
    assert.equal(result.suggestedFilename(),'English-Lab-Workbook.pdf')
    assert.equal((await stat(await result.path())).size,(await stat('public/English-Lab-Workbook.pdf')).size)
    await page.getByText('Preview & print').click()
    await page.locator('.book-cover').waitFor()
    assert.equal(await page.locator('.sheet').count(),31)
    await page.getByLabel('Next page').click()
    await page.locator('.contents').waitFor()
    await page.getByRole('link',{name:'Portfolio'}).click()
    await page.getByRole('link',{name:'English Lab home'}).click()
    await page.getByText('Quick practice').click()
    await page.locator('.question-copy').waitFor()
    assert.deepEqual(errors,[])
    await page.close()
    console.log('Device '+url.split(':')[0]+' · lessons, offline assets, presentation, print, PDF, practice OK')
  } finally {
    server.close()
  }
}
