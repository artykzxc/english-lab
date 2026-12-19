import { mkdir } from 'node:fs/promises'
import { empty, storageKey } from '../src/engine/storage.ts'
import { practice } from '../src/content/exercises.ts'
import { withApp } from './chromium.mjs'

export async function verifyPrint(browser, url) {
  await mkdir('artifacts',{recursive:true})
  const page = await browser.newPage({reducedMotion:'reduce'})
  page.setDefaultTimeout(5000)
  const data = empty()
  data.settings.russian=true
  await page.goto(url)
  const layout = async () => {
    await page.evaluate(({data,storageKey})=>localStorage.setItem(storageKey,JSON.stringify(data)),{data,storageKey})
    await page.emulateMedia({media:'print'})
    await page.goto(url+'#/workbook')
    await page.reload()
    await page.locator('.sheet').first().waitFor()
    await page.evaluate(()=>document.fonts.ready)
    return page.evaluate(()=>Array.from(document.querySelectorAll('.sheet'),(sheet,i)=>{
      const frame=sheet.querySelector('.sheet-content').getBoundingClientRect()
      const end=Math.max(...Array.from(sheet.querySelectorAll('.sheet-content *')).map(el=>el.getBoundingClientRect().bottom))
      const width = sheet.scrollWidth-sheet.clientWidth
      return {page:i+1,left:Math.round(frame.bottom-end),width}
    }))
  }
  const pages = await layout()
  await page.pdf({path:'artifacts/English-Lab-Workbook.pdf',preferCSSPageSize:true,printBackground:true,tagged:true})
  await page.emulateMedia({media:'screen'})
  await page.setViewportSize({width:390,height:830})
  await page.screenshot({path:'artifacts/print-390.png'})
  Object.assign(data.settings,{teacher:'М'.repeat(70),group:'W'.repeat(34),institution:'Ш'.repeat(70),date:'2026-12-19'})
  const task = practice.find(t=>t.format==='Write').id
  data.attempts = Array.from({length:14},(_,i)=>({task,answer:'A '+'W'.repeat(i<7?298:82),verdict:'pending',at:Date.now()+i}))
  data.revisions=Object.fromEntries(data.attempts.map(row=>[row.task+'@'+row.at,{at:row.at,answer:'B '+'W'.repeat(298),reason:'Ж'.repeat(180)}]))
  const stress = await layout()
  const bad = arr=>arr.filter(row=>row.left < -1 || row.width>1)
  console.log('A4 preview:',pages.length,'sheets. Spare pixels:',pages.map(i=>i.left).join(' '))
  console.log('A4 stress:',stress.length,'sheets. Overflow:',bad(stress))
  await page.close()
  return [...bad(pages),...bad(stress)]
}

if (import.meta.main) {
  await withApp(async (browser,url)=>{
    const issues=await verifyPrint(browser,url)
    if(issues.length) throw new Error('Workbook overflow '+JSON.stringify(issues))
  })
}
