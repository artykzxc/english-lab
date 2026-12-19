import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { exam,forUnit } from '../src/content/exercises.ts'
import { tokens } from '../src/engine/check.ts'
import { ids } from '../src/engine/model.ts'
import { storageKey,parseProgress } from '../src/engine/storage.ts'
import { total,ownWork,courseStats } from '../src/engine/progress.ts'

const sample = ['It is bright and sunny today.','Our street is longer than yours.','She helps us.','Blue birds sing.','Is anybody at home?','They chose a new story.','I was at home yesterday.']
const button=(p,name)=>p.getByRole('button',{name,exact:true})
const state=async page=>parseProgress(await page.evaluate(key=>localStorage.getItem(key),storageKey))
async function answer(page,task,wrong=false) {
  const key=task.answers[0]
  const form=page.locator('.task-form')
  await form.locator('h3').filter({hasText:task.prompt}).waitFor()
  if(task.format==='Write'){
    await form.getByRole('textbox').fill(sample[task.unit-1])
  }else if(task.format==='Choice'){
    await form.locator('label').filter({hasText:wrong?task.options[1]:key}).filter({has:page.locator('input[value="'+(wrong?task.options[1]:key)+'"]')}).click()
  }else if(task.format==='Order'){
    for(const word of tokens(task)){
      const options = form.locator('.bank button:enabled')
      const words=await options.allTextContents()
      const index=words.indexOf(word)
      assert(index>=0,word+' not found')
      await options.nth(index).click()
    }
  }else if(task.pairs){
    for(const [left,right] of task.pairs) await form.getByRole('combobox',{name:left,exact:true}).selectOption(right)
  }else await form.getByRole('textbox').fill(wrong?'wrong response':key)
}
async function solve(page,task,wrong=false) {
  await answer(page,task,wrong)
  const form=page.locator('.task-form')
  await form.locator('.btn.primary').click()
  if(wrong) {
    await form.locator('.feedback.caution').waitFor()
    await button(page,'Show one answer').click()
    await button(page,'Try again').click()
    return
  }
  await form.locator('.feedback.positive').waitFor()
  await form.locator('.btn.primary').click()
}

async function explore(page,id) {
  if (id===1){
    await button(page,'Yesterday').click()
    await button(page,'Windy').click()
    await page.getByText('Try without the model').click()
    await page.getByPlaceholder('Your weather report').fill('Yesterday it was windy.')
    await button(page,'Check pattern').click()
    await page.getByText('Your sentence fits this pattern.').waitFor()
  }
  if (id===2){
    await button(page,'Temperature').click()
    await page.getByRole('slider').first().fill('98')
    await page.locator('.lab-example').getByText('Town B is colder than Town A.').or(page.locator('.lab-example').filter({hasText:'Town B is colder than Town A.'})).first().waitFor()
    await page.locator('.form-track button').last().click()
    assert.match(await page.locator('.lab-example').textContent(),/coldest/)
  }
  if (id===3) {
    await button(page,'Swap roles').click()
    await page.getByLabel('Action',{exact:true}).selectOption('know')
    assert.deepEqual(await page.locator('.word-tile strong').allTextContents(),['I','know','her.'])
  }
  if (id===4) {
    await page.locator('.anatomy-tokens button').nth(6).click()
    await page.getByText(/Describes the music/).waitFor()
    await button(page,'Sentence 2').click()
    await page.locator('.anatomy-tokens button').nth(4).click()
    assert.match(await page.locator('.part-info').textContent(),/Adverb/)
  }
  if (id===5){
    await button(page,'Situations').click()
    await button(page,'something').click()
    await page.getByText(/Try a person/).waitFor()
    await button(page,'somebody').click()
    await button(page,'Next scene').click()
    await button(page,'nothing').click()
  }
  if (id===6){
    await button(page,'choose').click()
    await page.locator('.form-track button').last().click()
    assert.match(await page.locator('.lab-example').textContent(),/have chosen/)
  }
  if (id===7){
    await page.locator('.time-picker button').first().click()
    await button(page,'Negative').click()
    assert.match(await page.locator('.word-line').textContent(),/weren't/)
    await button(page,'Question').click()
    assert.equal(await page.locator('.word-line strong').first().innerText(),'Were')
  }
  await button(page,'Continue to practice').click()
}

export async function courseChecks(browser,url) {
  const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:1280,height:860}})
  page.setDefaultTimeout(4500)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url)
  await page.getByRole('link',{name:'Start learning'}).click()
  for(const id of ids) {
    assert(page.url().endsWith('#/lesson/'+id+'/learn'))
    await button(page,'Mark as studied & explore').click()
    await explore(page,id)
    const tasks=forUnit(id)
    if(id===1) await solve(page,tasks[0],true)
    for(const i of [0,1,2,3,7,4,5,6]) await solve(page,tasks[i])
    await page.getByText('Module complete',{exact:true}).waitFor()
    assert.equal((await state(page)).done.length,id*5)
    if(id!==7) await page.getByRole('link',{name:'Next module'}).click()
  }
  const p=await state(page)
  assert.equal(courseStats(p).percent,100)
  assert.equal(p.attempts.length,57)
  assert.deepEqual(total(p.attempts),{correct:49,wrong:1,pending:7,checked:50,percent:98})
  console.log('All seven modules and 35 lesson steps completed. Retry and 7 original submissions recorded.')
  await page.getByRole('link',{name:'Final assessment',exact:true}).click()
  await button(page,'Start assessment').click()
  for(const [i,q] of exam.entries()){
    await answer(page,q,i===1)
    assert.equal(await page.locator('.feedback,.hint,.answer-model,.writing-tips').count(),0)
    if(i===10){
      await page.getByRole('link',{name:'Save & exit'}).click()
      await button(page,'Resume assessment').waitFor()
      await page.reload()
      await button(page,'Resume assessment').click()
      await page.getByText(q.prompt,{exact:true}).waitFor()
      assert.equal(await page.locator('.task-form input').inputValue(),q.answers[0])
    }
    if(i<exam.length-1) await button(page,'Next').click()
  }
  await button(page,'Submit assessment').click()
  await button(page,'Cancel').click()
  await button(page,'Submit assessment').click()
  await button(page,'Submit').click()
  await page.getByText('Assessment results').waitFor()
  await page.reload()
  await page.getByText('Assessment results').waitFor()
  const after=await state(page)
  assert.equal(after.draft,undefined)
  assert.deepEqual(total(after.exams[0].responses),{correct:34,wrong:1,pending:7,checked:35,percent:97})
  assert.equal(ownWork(after).length,14)
  await page.screenshot({path:'artifacts/results.png'})
  await page.getByRole('link',{name:'Review unresolved mistakes'}).click()
  await solve(page,exam[1])
  await page.goto(url+'#/progress')
  await page.getByText('No unresolved mistakes.').waitFor()
  const [download]=await Promise.all([page.waitForEvent('download'),button(page,'Export progress').click()])
  const json=await readFile(await download.path(),'utf8')
  assert.equal(parseProgress(json).exams.length,1)
  await button(page,'Reset').click()
  await button(page,'Cancel').click()
  assert.equal((await state(page)).exams.length,1)
  await button(page,'Reset').click()
  await button(page,'Reset everything').click()
  await page.getByText('No attempts in this view.').waitFor()
  assert.equal((await state(page)).attempts.length,0)
  const file=page.locator('input[type=file]')
  await file.setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')})
  await page.getByText(/This file cannot be imported/).waitFor()
  await file.setInputFiles({name:'progress.json',mimeType:'application/json',buffer:Buffer.from(json)})
  await button(page,'Replace and import').click()
  await page.locator('.history-row').first().waitFor()
  assert.equal((await state(page)).exams.length,1)
  await page.goto(url+'#/workbook')
  await page.locator('.sheet').first().waitFor()
  assert.equal(await page.locator('.student-work>div').count(),14)
  assert.match(await page.locator('.sheet').allTextContents().then(arr=>arr.join(' ')),/34 \/ 35 correct/)
  console.log('All 42 assessment tasks, saved draft, 34/35 + 7 pending, history, export/import/reset and customised workbook OK')
  assert.deepEqual(errors,[])
  await page.close()
}
