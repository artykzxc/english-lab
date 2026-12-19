import assert from 'node:assert/strict'
import { slides } from '../src/engine/presentation.ts'
import { storageKey } from '../src/engine/storage.ts'

export async function teacherChecks(browser,url) {
  const page = await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce',hasTouch:true})
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(4000)
  await page.goto(url+'#/teacher')
  await page.locator('.slide-title').waitFor()
  const snapshot = await page.evaluate(key=>localStorage.getItem(key),storageKey)
  await page.getByLabel('Enter fullscreen').click()
  await page.waitForFunction(()=>!!document.fullscreenElement)
  await page.getByLabel('Exit fullscreen').click()
  await page.waitForFunction(()=>!document.fullscreenElement)
  for(const width of [1366,390,320]) {
    await page.setViewportSize({width,height:width>500?768:820})
    await page.keyboard.press('Home')
    for(let i=0;i<slides.length;i++){
      if(i) await page.keyboard.press('ArrowRight')
      await page.locator('.deck-indicator button').getByText(String(i+1).padStart(2,'0')+' / '+slides.length).waitFor()
      await page.evaluate(()=>document.fonts.ready)
      const dims = await page.evaluate(()=>{
        const el=document.querySelector('.stage')
        return [el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight,document.documentElement.scrollWidth-innerWidth]
      })
      if(dims[0]>1 || dims[2]>1) errors.push('Slide '+(i+1)+' on '+width+'px: '+dims.join(','))
      if(dims[1]>1 && width>500) console.log('Slide scroll',i+1,dims[1])
      if(width!==320) await page.screenshot({path:'artifacts/teacher-'+(i+1)+'-'+width+'.png'})
    }
  }
  await page.keyboard.press('ArrowLeft')
  await page.locator('section.slide-results').waitFor()
  await page.getByLabel('Slide list').click()
  await page.getByRole('button',{name:/Weather World/}).click()
  await page.locator('.weather-scene').waitFor()
  await page.getByRole('button',{name:'Yesterday',exact:true}).click()
  await page.getByRole('button',{name:'Rainy',exact:true}).click()
  await page.locator('.weather-scene.rainy').waitFor()
  await page.getByLabel('Russian explanations').click()
  assert(await page.locator('.ru').count()>0)
  await page.getByLabel('Russian explanations').click()
  const cdp=await page.context().newCDPSession(page)
  for (const [type,x] of [['touchStart',280],['touchMove',153],['touchMove',50],['touchEnd',0]]){
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:100}]})
  }
  await page.locator('.slide-rule').waitFor()
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),storageKey),snapshot)
  await page.getByLabel('Exit teacher mode').click()
  await page.locator('.home-hero').waitFor()
  await page.close()
  console.log('Teacher Mode: all slides, fullscreen, touch, keys, language and unchanged progress checked')
  return errors
}
