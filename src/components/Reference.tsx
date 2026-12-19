import { useState } from 'react'
import { degrees, pronouns } from '../content/tables.ts'
import { examples } from '../content/examples.ts'
import { be, titleCase } from '../engine/sentences.ts'
import { Say, Russian, Sentence } from './ui.tsx'

function highlight(base:string,form:string) {
  if (form.includes(' ')) {
    const [change,root]=form.split(' ')
    return <><em>{change}</em> {root}</>
  }
  let i=0
  while (i<base.length && base[i]===form[i]) i++
  return <>{form.slice(0,i)}<em>{form.slice(i)}</em></>
}
function Spelling() {
  const [index,setIndex]=useState(7)
  const [base,comp,sup,translation,tip]=degrees[index]
  return <section className="reference">
    <h3>How the word changes</h3>
    <p className="muted">Choose a word. The new letters are underlined.<Russian>Выбери слово. Подчёркнуты изменившиеся буквы.</Russian></p>
    <div className="row">
      <label className="field"><span>Base word</span>
        <select value={index} onChange={e=>setIndex(+e.target.value)}>
          {degrees.map(([base],i)=><option key={base} value={i}>{base}</option>)}
        </select>
      </label>
      <Say text={[base,comp,sup].join(', ')} label="Hear all forms"/>
    </div>
    <div className="changes" key={base} aria-live="polite">
      <div><small>Positive</small><b>{base}</b></div>
      <div><small>Comparative</small><b>{highlight(base,comp)}</b></div>
      <div><small>Superlative</small><b>{highlight(base,sup)}</b></div>
    </div>
    <p>{tip}<Russian>{translation}</Russian></p>
    <Sentence example={examples[2][index]}/>
  </section>
}

export function Reference({id}: {id:number}) {
  if (id===2) return <Spelling/>
  if (id===3) return <section className="reference">
    <h3>Subject and object pairs</h3>
    <table>
      <thead><tr><th>Subject</th><th>Object</th><th>Object in use</th></tr></thead>
      <tbody>{pronouns.map(([s,o,sr,or],i)=><tr key={s}>
        <td><b>{s}</b><Russian>{sr}</Russian></td>
        <td><b>{o}</b><Russian>{or}</Russian></td>
        <td>{examples[3][2*i+1].en}</td>
      </tr>)}</tbody>
    </table>
  </section>
  if (id===7) return <section className="reference">
    <h3>Be · agreement</h3>
    <table><thead><tr><th>Subject</th><th>Now</th><th>Past</th><th>Negative</th><th>Question</th></tr></thead>
      <tbody>{pronouns.map(([s])=>{
        const past = be(s,true)
        return <tr key={s}><td>{s}</td><td>{be(s,false)}</td><td><b>{past}</b></td>
          <td>{past}n’t</td><td>{titleCase(past)} {s}…?</td></tr>
      })}</tbody>
    </table>
  </section>
  return null
}
