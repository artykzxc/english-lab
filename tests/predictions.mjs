import assert from 'node:assert/strict'
import { ids } from '../src/engine/model.ts'
import { predictions } from '../src/content/predictions.ts'
import { storageKey,parseProgress } from '../src/engine/storage.ts'

export async function predictionChecks(browser,url) {
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(5000)
  const read=()=>page.evaluate(key=>localStorage.getItem(key),storageKey)
  const click=(name,root=page)=>root.getByRole('button',{name,exact:true}).click()
  const checkWidth=async label=>{
    await page.evaluate(()=>document.fonts.ready)
    const over=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    if(over>0)errors.push(label+' overflows by '+over)
  }
  const solve=async (t,mistake,shot)=>{
    const gap=i=>page.getByRole('group',{name:'Gap '+(i+1),exact:true})
    const before=await read()
    for(const [i,group] of t.choices.entries()) await click(group[i===0&&mistake?1:0],gap(i))
    if (mistake) {
      await click('Check the pattern')
      await page.locator('.prediction-hint').waitFor()
      assert.equal(await page.locator('.reason-list').count(),0)
      assert.equal(await read(),before)
      await click(t.choices[0][0],gap(0))
    }
    await click('Check the pattern')
    await page.locator('.reason-list').waitFor()
    if (mistake) {
      await page.locator('.reason-list button').filter({hasText:t.distractor.en}).click()
      await page.locator('.prediction-hint').waitFor()
      assert.equal(await read(),before)
    }
    await page.locator('.reason-list button').filter({hasText:t.why.en}).click()
    await page.locator('.reason-followup').waitFor()
    if (shot) await page.screenshot({path:'artifacts/'+shot+'.png',fullPage:true})
  }
  await page.goto(url+'#/lesson/1/explore')
  await click('Predict & explain')
  for (const unit of ids) {
    if(unit!==1)await page.goto(url+'#/lesson/'+unit+'/explore/predict')
    await page.locator('.prediction-lab').waitFor()
    for(const [i,t] of predictions[unit].entries()) {
      if (i!==0) await click('Next challenge')
      await solve(t,i===0,i===2?'prediction-'+unit:'')
    }
    assert.equal(parseProgress(await read()).predictions.length,unit*3)
  }
  await page.goto(url+'#/progress')
  await page.getByText('Predict & explain · 21 / 21').waitFor()
  const before=await read()
  await page.goto(url+'#/teacher')
  await click('Slide list')
  await click('12 Indefinite Universe')
  await click('Predict & explain')
  await solve(predictions[5][0],true,'prediction-deck')
  assert.equal(await read(),before)
  await click('Russian explanations')
  await page.setViewportSize({width:320,height:760})
  await checkWidth('Small deck prediction')
  await click('Exit teacher mode')
  await page.locator('.home-hero').waitFor()
  await click('Russian explanations')
  for(const unit of ids){
    await page.goto(url+'#/lesson/'+unit+'/explore/predict')
    await page.locator('.prediction-lab').waitFor()
    await page.locator('.story-views button').last().click()
    await checkWidth('Small experiment '+unit)
  }
  assert.deepEqual(errors,[])
  console.log('All 21 prediction and explanation challenges, retries, independent tracking and teacher isolation OK')
  await page.close()
}
