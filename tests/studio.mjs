import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { ids } from '../src/engine/model.ts'
import { stories,stages } from '../src/content/stories.ts'
import { parseProgress,storageKey } from '../src/engine/storage.ts'

export async function studioChecks(browser,url) {
  await mkdir('artifacts',{recursive:true})
  const page = await browser.newPage({viewport:{width:1366,height:830},reducedMotion:'reduce'})
  const errors=[]
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>errors.push(e.message))
  const btn=name=>page.getByRole('button',{name,exact:true})
  const saved=async()=>parseProgress(await page.evaluate(k=>localStorage.getItem(k),storageKey))
  const widthCheck=async note=>{
    await page.evaluate(()=>document.fonts.ready)
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    if (overflow>0) errors.push(note+' overflows by '+overflow)
  }
  await page.goto(url+'#/sentence')
  await page.getByRole('link',{name:/Writing Studio/}).first().click()
  await page.locator('.studio-workshop h1').getByText('A picnic by the lake').waitFor()
  for (const id of ids) {
    await page.getByLabel('Choose a scene').selectOption(String(id))
    const story=stories[id]
    await page.locator('.studio-heading h1').filter({hasText:story.title}).waitFor()
    for(const [i,view] of story.views.entries()){
      await btn(view).click()
      await page.getByRole('img',{name:story.observations[i].en}).waitFor()
      if(i===id%3) await page.screenshot({path:'artifacts/writing-'+id+'.png',fullPage:true})
      await widthCheck('Scene '+id+' / '+i)
    }
  }
  assert.equal(await page.getByLabel('My sentence').inputValue(),'')
  await page.getByLabel('Choose a scene').selectOption('1')
  await page.getByLabel('My sentence').fill('It is sunny today.')
  const why=page.getByPlaceholder('My explanation in English or Russian · optional')
  await why.fill('I used it because the weather needs a subject in English.')
  await page.reload()
  assert.match(await why.inputValue(),/needs a subject/)
  await btn('Check my draft').click()
  await btn('Mark the words').click()
  const labels=page.getByRole('group',{name:'Mark your own sentence'})
  await labels.getByRole('button',{name:'It',exact:true}).click()
  await btn('Verb').click()
  await labels.getByRole('button',{name:'is',exact:true}).click()
  assert.equal(await labels.locator('[data-pen]').count(),2)
  await btn('Save to portfolio').click()
  await page.getByText('Saved for teacher review').waitFor()
  let p=await saved()
  assert.equal(p.attempts.length,1)
  assert.equal(p.attempts[0].verdict,'pending')
  assert.match(p.attempts[0].reason,/weather/)
  assert.deepEqual(p.reasonDrafts,{})
  assert.deepEqual(p.notes,{})
  await page.getByRole('link',{name:'Next · Change'}).click()
  await page.getByRole('img',{name:stories[1].observations[1].en}).waitFor()
  assert.equal(await page.getByLabel('My sentence').inputValue(),'')
  await page.getByLabel('My sentence').fill('It were rainy yesterday.')
  await btn('Check my draft').click()
  await page.locator('.writing-tips mark').filter({hasText:'It were'}).waitFor()
  await page.locator('.change-after ins').getByText('rainy').waitFor()
  await btn('Russian explanations').click()
  await btn('Dark theme').click()
  await btn('Need a few words?').click()
  await page.setViewportSize({width:390,height:800})
  await widthCheck('Dark, RU self-check')
  await page.screenshot({path:'artifacts/writing-ru-mobile.png',fullPage:true})
  await page.setViewportSize({width:320,height:800})
  for(const n of ids) {
    await page.goto(url+'#/sentence/studio/'+n+'/3')
    await page.locator('.story-prompt h3').filter({hasText:stories[n].tasks[2].prompt.en}).waitFor()
    await widthCheck('RU connected writing '+n)
    assert.equal(await page.getByLabel('My sentence').inputValue(),'')
  }
  await page.getByRole('link',{name:new RegExp(stages[3])}).click()
  await page.getByText(/Write one sentence from your own life/).waitFor()
  p=await saved()
  assert.equal(p.notes['studio-1-2'],'It were rainy yesterday.')
  assert.deepEqual(errors,[])
  console.log('Writing Studio: all scenes, own words, revision clues, explanations, persistent drafts, dark and mobile OK')
  await page.close()
}
