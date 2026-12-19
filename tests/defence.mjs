import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { withApp } from '../scripts/chromium.mjs'
import { empty, parseProgress, storageKey } from '../src/engine/storage.ts'
import { writingKey, ownWork } from '../src/engine/progress.ts'
import { defencePath,slides } from '../src/engine/presentation.ts'
import { byTask } from '../src/content/exercises.ts'
import { discussion } from '../src/content/discussion.ts'
import { ids } from '../src/engine/model.ts'

const button=(page,name)=>page.getByRole('button',{name,exact:true})
const state=async page=>parseProgress(await page.evaluate(k=>localStorage.getItem(k),storageKey))
const click=(page,name)=>button(page,name).click()

async function printOne(page,url) {
  const data=empty()
  const row={task:'studio-6-3',at:1200,verdict:'pending',answer:'I '+'W'.repeat(298),reason:'Ж'.repeat(180)}
  data.attempts=[row,{task:'studio-1-1',at:1100,verdict:'pending',answer:'A private sentence.'}]
  data.revisions={[writingKey(row)]:{at:1400,answer:'B '+'W'.repeat(298),reason:'W'.repeat(180),
    earlier:[{answer:'We chose the best photo.',at:1300,reason:'The first revision.'}]}}
  data.settings.russian=true
  await page.goto(url)
  await page.locator('.home-hero').waitFor()
  await page.evaluate(([key,data])=>localStorage.setItem(key,JSON.stringify(data)),[storageKey,data])
  await page.reload()
  await page.goto(url+'#/portfolio')
  await page.getByRole('link',{name:'Discussion sheet'}).first().click()
  await page.locator('.oral-sheet').waitFor()
  const sheet=page.locator('.sheet')
  assert.equal(await sheet.count(),1)
  assert.doesNotMatch(await sheet.innerText(),/private sentence|first revision/i)
  await page.emulateMedia({media:'print'})
  await page.evaluate(()=>document.fonts.ready)
  const room=await page.evaluate(()=>{
    const sheet=document.querySelector('.sheet')
    const end=document.querySelector('.oral-sheet .print-bottom').getBoundingClientRect().bottom
    const foot=sheet.querySelector('footer').getBoundingClientRect().top
    return [Math.round(foot-end),sheet.clientWidth-sheet.scrollWidth]
  })
  assert(room.every(d=>d>=0),'Discussion sheet overflow '+room)
  await page.pdf({path:'artifacts/discussion-long.pdf',preferCSSPageSize:true,printBackground:true})
  await page.emulateMedia({media:'screen'})
  await page.getByRole('combobox',{name:'Revision to print'}).selectOption('1')
  await page.getByText(/The first revision/).waitFor()
  await page.goto(url+'#/workbook/defence/not-a-submission')
  await page.getByText('Writing sample unavailable').waitFor()
  assert.equal(await page.locator('.sheet').count(),0)
  await page.goto(url+'#/workbook')
  await page.locator('.sheet').first().waitFor()
  await page.emulateMedia({media:'print'})
  assert(await page.evaluate(()=>Array.from(document.querySelectorAll('.student-work')).every(work=>
    work.getBoundingClientRect().bottom<=work.nextElementSibling.getBoundingClientRect().top)))
  await page.emulateMedia({media:'screen'})
  console.log('Selected A4 sheet, longest writing, reasons, version switch, invalid link and isolation OK')
}

async function shortDefence(page,url) {
  await page.goto(url+'#/teacher')
  await page.locator('.slide-title').waitFor()
  const before=await page.evaluate(k=>localStorage.getItem(k),storageKey)
  await click(page,'Short defence')
  await click(page,'Focus on Verb Journey')
  const focus=6, path=defencePath(focus)
  for(let step=1;step<path.length;step++) {
    if(step!==1)await page.keyboard.press('ArrowRight')
    const index=path[step]
    await page.locator('section.slide-'+slides[index].kind).waitFor()
    assert.match(await button(page,'Slide list').innerText(),new RegExp('0'+(step+1)+' / 9'))
    if(step===2){
      await page.keyboard.press('d')
      await page.locator('.discussion-content').getByText(discussion(index,focus).ask.en).waitFor()
      await page.getByText('Listen for',{exact:true}).click()
      await page.getByText(discussion(index,focus).listen.en).waitFor()
      await page.screenshot({path:'artifacts/short-discuss.png'})
      await page.keyboard.press('Escape')
    }
    if(step===3){
      await click(page,'Live board')
      assert.equal(await page.locator('dialog.live-board select').first().inputValue(),'6')
      await click(page,'Back to slide')
    }
    if(step===5) assert.equal(await page.getByRole('combobox',{name:'Module',exact:true}).inputValue(),'6')
    if(step===6) await page.locator('.question-copy').filter({hasText:byTask.get('practice-6-9').prompt}).waitFor()
  }
  await click(page,'Slide list')
  await click(page,'All 22 slides')
  await click(page,'01 English Lab')
  await click(page,'Exit teacher mode')
  await page.locator('.home-hero').waitFor()
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),storageKey),before)
  console.log('Nine-step topic defence, board handoff, prompts, focused practice and full deck return OK')
}

async function deeperLabs(page,url) {
  const course=async id=>{
    await page.goto(url+'#/lesson/'+id+'/explore')
    await page.locator('.lab-'+id).waitFor()
  }
  await course(1)
  await click(page,'Ask a question')
  await click(page,'Yesterday')
  assert.deepEqual(await page.locator('.word-line strong').allTextContents(),['Was','it','sunny','yesterday?'])
  await click(page,'Try without the model')
  await page.getByPlaceholder('Your weather report').fill('Was it sunny yesterday?')
  await click(page,'Check pattern')
  await page.getByText('Your sentence fits this pattern.').waitFor()
  await course(2)
  await page.locator('.pair-choice select').selectOption('1')
  await page.getByRole('slider').first().fill('60')
  await page.getByText(/Tree A is as tall as Tree B/).waitFor()
  await course(3)
  await click(page,'Swap roles')
  assert.deepEqual(await page.locator('.role-changes b').allTextContents(),['I','help','her'])
  await course(4)
  await click(page,'Sentence 4')
  await click(page,'Find a part')
  assert.equal(await page.locator('.anatomy-tokens small').count(),0)
  await click(page,'We')
  await page.locator('.part-info').getByText(/Try again/).waitFor()
  await click(page,'loudly')
  await page.locator('.part-info').getByText(/Yes/).waitFor()
  await course(5)
  await click(page,'everywhere')
  assert.deepEqual(await page.locator('.matrix .active-axis').allTextContents(),['Place','Every'])
  await course(6)
  await click(page,'choose')
  await click(page,'Recall in context')
  const word=page.getByRole('textbox',{name:'Missing verb form'})
  await word.fill('chosen')
  await click(page,'Check form')
  await page.locator('.recall-panel .caution').waitFor()
  await word.fill('chose')
  await click(page,'Check form')
  await click(page,'Next form')
  assert.equal(await word.inputValue(),'')
  await word.fill('chosen')
  await click(page,'Check form')
  await page.locator('.recall-panel .positive').waitFor()
  await course(7)
  await page.locator('.time-picker button').first().click()
  await page.getByRole('combobox',{name:'Subject'}).selectOption('you')
  await click(page,'Question')
  await click(page,'A group')
  await click(page,'Try a short answer')
  const reply=page.getByRole('textbox',{name:'Your short answer'})
  await reply.fill('Yes, I was.')
  await click(page,'Check reply')
  await page.locator('.reply-area .caution').waitFor()
  await reply.fill('No, we weren’t.')
  await click(page,'Check reply')
  await page.locator('.reply-area .positive').waitFor()
  console.log('Interactive weather, tied pair, role exchange, hidden labels, matrix, V2/V3 and group replies OK')
}

async function learner(page,url) {
  await page.goto(url+'#/practice/mixed')
  await page.getByText('1 of 35',{exact:true}).waitFor()
  await page.getByRole('link',{name:'Short set · 7'}).click()
  await page.getByText('1 of 7',{exact:true}).waitFor()
  await page.getByRole('link',{name:'Choose topic & level'}).click()
  await page.getByRole('combobox',{name:'Module',exact:true}).selectOption('1')
  await page.getByRole('combobox',{name:'Difficulty',exact:true}).selectOption('3')
  await page.getByText("Independent writing·Production", { exact: true }).waitFor()
  await page.goto(url+'#/sentence/gap')
  const answer=page.getByRole('textbox',{name:'Your answer'})
  await click(page,'Hint')
  await answer.fill('is')
  await click(page,'Check answer')
  await click(page,'Show one answer')
  await click(page,'Try again')
  await answer.fill('was')
  await click(page,'Check answer')
  await page.locator('.feedback.positive').waitFor()
  assert.deepEqual((await state(page)).attempts.map(r=>r.support),['model','hint'])
  await page.goto(url+'#/progress')
  await page.getByRole('link',{name:'Retry independently'}).click()
  assert.equal(await button(page,'Hint').count(),0)
  await answer.fill('was')
  await click(page,'Check answer')
  await page.locator('.feedback.positive').waitFor()
  await page.goto(url+'#/progress')
  await page.getByText('Practice attempts').waitFor()
  assert.equal(await page.getByRole('link',{name:'Retry independently'}).count(),0)
  await page.goto(url+'#/lesson/2/write')
  await page.getByRole('textbox',{name:'Your sentence'}).fill('My street is quiet.')
  await page.locator('.brief-reminder').waitFor()
  await page.getByRole('textbox',{name:'Your sentence'}).fill('My street is quieter than yours.')
  assert.equal(await page.locator('.brief-reminder').count(),0)
  await page.getByText('Explain my choice · optional').click()
  await page.getByPlaceholder('My reason…').fill('I compared two streets.')
  await click(page,'Save sentence')
  await page.locator('.feedback.positive').waitFor()
  assert.equal(ownWork(await state(page))[0].reason,'I compared two streets.')
  await page.goto(url+'#/portfolio')
  await page.getByRole('link',{name:'Discussion sheet'}).click()
  await page.locator('.oral-sheet').waitFor()
  await page.pdf({path:'artifacts/discussion-example.pdf',preferCSSPageSize:true,printBackground:true})
  console.log('Mixed difficulty, support history, unaided recall and independent explanations OK')
}

export async function defenceChecks(browser,url) {
  await mkdir('artifacts',{recursive:true})
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'})
  const errors=[]
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>errors.push(e.message))
  try {
    await shortDefence(page,url)
    await deeperLabs(page,url)
    await learner(page,url)
    await printOne(page,url)
    await page.setViewportSize({width:320,height:780})
    for (const id of ids){
      await page.goto(url+'#/lesson/'+id+'/explore')
      await page.locator('.lab-'+id).waitFor()
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Lab overflow '+id)
    }
    assert.deepEqual(errors,[])
  } catch(error) {
    await page.screenshot({path:'artifacts/defence-failure.png'})
    throw error
  } finally {await page.close()}
}

if (import.meta.main) await withApp(defenceChecks)
