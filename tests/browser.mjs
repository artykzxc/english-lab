import {defenceChecks} from './defence.mjs'
import {predictionChecks} from './predictions.mjs'
import {boardChecks} from './live-board.mjs'
import {writingChecks} from './writing.mjs'
import {featureChecks} from './features.mjs'
import {courseChecks} from './course.mjs'
import {offlineChecks} from './offline.mjs'
import {teacherChecks} from './teacher.mjs'
import {verifyPrint} from '../scripts/workbook.mjs'
import { withApp } from '../scripts/chromium.mjs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

await mkdir('artifacts',{recursive:true})
await withApp(async (browser, url) => {
  await offlineChecks(browser)
  await featureChecks(browser,url)
  await writingChecks(browser,url)
  await boardChecks(browser,url)
  await defenceChecks(browser,url)
  await predictionChecks(browser,url)
  await courseChecks(browser,url)
  const page = await browser.newPage({reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror', err=>errors.push(err.message))
  page.on('response', r=> { if(r.status()>=400) errors.push(r.url()) })
  page.setDefaultTimeout(3000)
  await page.goto(url)
  await page.locator('.module-card').first().waitFor()
  assert.equal(await page.locator('.module-card').count(),8)
  for (const width of [1440,1280,1024,768,390,320]) {
    await page.setViewportSize({width,height:900})
    await page.evaluate(()=>document.fonts.ready)
    await page.screenshot({path:'artifacts/home-'+width+'.png'})
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width)
  }
  const routes = ['vocabulary','portfolio','settings','assessment','progress','path','sentence','sentence/order','practice','practice/verbs','grammar/4',...Array.from({length:7},(_,i)=>'lesson/'+(i+1)+'/learn'),'lesson/2/practise','lesson/6/write','lesson/7/review',...Array.from({length:7},(_,i)=>'lesson/'+(i+1)+'/explore')]
  for(const width of [1280,390,320]) {
    await page.setViewportSize({width,height:860})
    for(const route of routes) {
      await page.goto(url+'#/'+route)
      await page.waitForFunction(r => document.querySelector('main')?.classList.contains(r.split('/')[0]) && !!document.querySelector('h1'),route)
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
      const overflow = await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
      if(overflow>0) errors.push(route+' at '+width+' overflows '+overflow)
      if(width!==320) await page.screenshot({path:'artifacts/'+route.replaceAll('/','-')+'-'+width+'.png'})
    }
  }
  errors.push(...await verifyPrint(browser,url))
  errors.push(...await teacherChecks(browser,url))
  assert.deepEqual(errors,[])
  console.log('Home and subdirectory OK')
})
