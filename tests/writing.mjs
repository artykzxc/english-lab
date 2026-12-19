import assert from 'node:assert/strict'
import { withApp } from '../scripts/chromium.mjs'

export async function writingChecks(browser,url) {
  const page = await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'})
  const errors = []
  page.on('pageerror',error=>errors.push(error.message))
  page.setDefaultTimeout(5000)
  const button = name => page.getByRole('button',{name,exact:true})
  await page.goto(url)
  await page.locator('.home-hero').waitFor()
  assert.equal(await page.locator('.home-hero h1').innerText(),'Welcome, User!')
  assert.doesNotMatch(await page.locator('body').innerText(),/Артык|Artyk/i)
  assert.match(await page.locator('.site-footer').innerText(),/Пользователь/)
  await button('Russian explanations').click()
  await page.getByText(/Добро пожаловать, пользователь/).waitFor()
  await page.goto(url+'#/lesson/7/review')
  const field = page.getByRole('textbox',{name:'Your answer'})
  await field.fill('We was happy.')
  await button('Check answer').click()
  await page.locator('.diagnosis mark').getByText('We was').waitFor()
  assert.match(await page.locator('.diagnosis .ru').innerText(),/прошлом/)
  await button('Try again').click()
  assert.equal(await field.inputValue(),'We was happy.')
  await field.fill('We were happy.')
  await button('Check answer').click()
  await page.locator('.feedback.positive').waitFor()
  assert.deepEqual(errors,[])
  console.log('Anonymous home greeting, bilingual feedback and editing in place OK')
  await page.close()
}

if (import.meta.main) await withApp(writingChecks)
