import { useState } from 'react'
import { ArrowRight, Check, CircleCheck, Lightbulb, RotateCcw } from 'lucide-react'
import { stories } from '../content/stories.ts'
import { predictions, completeFrame, predictionKey } from '../content/predictions.ts'
import type { UnitId } from '../engine/model.ts'
import { shuffled } from '../engine/check.ts'
import { useApp } from './context.tsx'
import { Both, Russian, Say } from './ui.tsx'
import { StoryFigure } from './Story.tsx'
import '../styles/studio.css'
import '../styles/prediction.css'

function Experiment({unit,view,next,solve,teaching}: {
  unit:UnitId;view:number;next:()=>void;solve:()=>void;teaching:boolean
}) {
  const {frame,choices,hint,why,distractor}=predictions[unit][view]
  const [options]=useState(()=>choices.map(group=>shuffled(group)))
  const [reasons]=useState(()=>shuffled([why,distractor]))
  const [words,setWords]=useState(()=>choices.map(()=>''))
  const [checked,setChecked]=useState(false)
  const [reason,setReason]=useState('')
  const wrong=words.findIndex((s,i)=>s!==choices[i][0])
  const built=checked&&wrong===-1
  const solved=reason===why.en
  const sentence=completeFrame(frame,words)
  return <div className="experiment">
    <div className="eyebrow">{built?(solved?'Explain it aloud':'Why does it work?'):'Predict the missing words'}</div>
    <div className="experiment-text" aria-live="polite">
      {frame.split('___').map((segment,i)=><span key={i}>{segment}
        {i<choices.length&&<b className={checked&&i===wrong?'missed':built?'complete':''}>{words[i]||' '+(i+1)+' '}</b>}</span>)}
      {built&&<Say text={sentence}/>}
    </div>
    {!built?<form onSubmit={e=>{e.preventDefault();if(words.every(Boolean))setChecked(true)}}>
      {options.map((group,i)=><div key={i} className="option-strip" role="group" aria-label={'Gap '+(i+1)}>
        <span>{i+1}</span>
        {group.map(w=><button type="button" key={w} aria-pressed={words[i]===w} onClick={()=>{
          setChecked(false)
          setWords(words.map((prev,j)=>i===j?w:prev))
        }}>{w}</button>)}
      </div>)}
      {checked && <p role="status" className="prediction-hint"><b>Check gap {wrong+1}. </b><Both text={hint}/></p>}
      <button className="btn primary" type="submit" disabled={checked||!words.every(Boolean)}><Check size={17}/>Check the pattern</button>
    </form>:<div className="reason-list" role="group" aria-label="Explain your choice">
      {reasons.map((answer,i)=><button key={i} className={reason===answer.en?(solved?'solved':'missed'):''}
        disabled={solved} onClick={()=>{
          setReason(answer.en)
          if(answer===why)solve()
        }}>
        <span>{answer.en===reason&&solved?<CircleCheck size={18}/>:String.fromCharCode(65+i)}</span>
        <span><Both text={answer}/></span>
      </button>)}
      {reason&&!solved&&<p role="status" className="prediction-hint"><Lightbulb size={17}/> <Both text={hint}/></p>}
      {solved&&<div role="status" className="reason-followup">
        <p>Now say the rule in your own words.<Russian>Теперь объясни правило своими словами.</Russian></p>
        <div className="actions">
          <button className="btn primary small" onClick={next}>{view===2?<><RotateCcw size={16}/>Try again</>:<>Next challenge <ArrowRight size={16}/></>}</button>
          {!teaching && <a className="text-link" href={'#/sentence/studio/'+unit+'/'+(view+1)}>Write your own <ArrowRight size={15}/></a>}
        </div>
      </div>}
    </div>}
  </div>
}

export function PredictionLab({unit,teaching}:{unit:UnitId;teaching:boolean}) {
  const {data,setData}=useApp()
  const solved=data.predictions??[]
  const [view,setView]=useState(()=>{
    const n=predictions[unit].findIndex((_,i)=>!solved.includes(predictionKey(unit,i)))
    return teaching||n===-1?0:n
  })
  const key=predictionKey(unit,view)
  const record=()=>{
    if(teaching)return
    setData(p=>p.predictions?.includes(key)?p:{...p,predictions:[...(p.predictions??[]),key]})
  }
  return <div className={'prediction-lab unit-colour-'+unit}>
    <section className="prediction-scene">
      <div className="row">
        <h3>{stories[unit].title}</h3>
        <div className="experiment-count">{view+1} / 3 {!teaching&&solved.includes(key)&&<CircleCheck size={17} aria-label="Previously completed"/>}</div>
      </div>
      <StoryFigure unit={unit} view={view} onChange={setView}/>
    </section>
    <Experiment key={key} unit={unit} view={view} next={()=>setView((view+1)%3)} solve={record} teaching={teaching}/>
  </div>
}
