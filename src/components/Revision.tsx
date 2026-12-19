import { useState } from 'react'
import { ArrowRight, Check, PencilLine } from 'lucide-react'
import type { Attempt } from '../engine/model.ts'
import { byTask } from '../content/exercises.ts'
import { revised, writingKey, when } from '../engine/progress.ts'
import { ready } from '../engine/check.ts'
import { WritingTips } from './Exercises.tsx'
import { useApp } from './context.tsx'
import { Russian, Say } from './ui.tsx'

const followUps = [
  'Change the day or the weather. Which word tells us when?',
  'Compare different things. Can you explain the spelling?',
  'Swap the people. What happens to each pronoun?',
  'Add a detail. Which part of speech is it?',
  'Choose a different family. Did the meaning change?',
  'Change the time. Which verb form do you need now?',
  'Turn the idea into a question or a negative.',
]

export function RevisionEditor({row}: {row:Attempt}) {
  const {data,setData} = useApp()
  const task=byTask.get(row.task)!
  const copy=revised(data,row)
  const [answer,setAnswer]=useState(copy?.answer??row.answer)
  const [reason,setReason]=useState(copy?.reason??'')
  const [editing,setEditing]=useState(false)
  const available=ready(task,answer)&&answer.trim()!==row.answer
  return <div className="revision">
    {copy && <div className="revision-saved">
      <div className="eyebrow">My revision · {when(copy.at)}</div>
      <p>{copy.answer}</p>
      {copy.reason && <p className="muted">Why I changed it · {copy.reason}</p>}
    </div>}
    {!editing?<button className="text-link" onClick={()=>setEditing(true)}>
      <PencilLine size={15}/>{copy?'Edit revision':'Revise & explain'}
    </button>:<form className="flow" onSubmit={e=>{
      e.preventDefault()
      if(!available)return
      const next={at:Date.now(),answer:answer.trim(),reason:reason.trim()}
      setData(p=>({...p,revisions:{...p.revisions,[writingKey(row)]:next}}))
      setEditing(false)
    }}>
      <p>{followUps[task.unit-1]}<Russian>Попробуй исправить ошибку или изменить смысл. Исходное предложение останется в работе.</Russian></p>
      <label className="field"><span>New version</span><textarea value={answer} onChange={e=>setAnswer(e.target.value)} maxLength={300}/></label>
      {available && <WritingTips task={task} value={answer}/>}
      <label className="field"><span>Why did you change it? · optional</span>
        <input value={reason} placeholder="Explain in English or Russian…" maxLength={180} onChange={e=>setReason(e.target.value)}/></label>
      <div className="actions">
        <button type="submit" className="btn primary" disabled={!available}><Check size={17}/>Save revision</button>
        <button type="button" className="btn secondary" onClick={()=>{setEditing(false);setAnswer(copy?.answer??row.answer);setReason(copy?.reason??'')}}>Cancel</button>
      </div>
      <p className="muted small-text">This keeps the original and your latest version. It does not change the score or mark the sentence as reviewed.</p>
    </form>}
  </div>
}

export function RevisionSlide({items}: {items:Attempt[]}) {
  const {data,speech}=useApp()
  const [index,setIndex]=useState(0)
  const [reveal,setReveal]=useState(false)
  const row=items[index]
  const task=byTask.get(row.task)!
  const copy=revised(data,row)!
  return <div className="revision-slide flow">
    <label className="field compact"><span>My work</span>
      <select value={index} onChange={e=>{setReveal(false);setIndex(+e.target.value)}}>
        {items.map((r,i)=><option key={i} value={i}>Module 0{byTask.get(r.task)!.unit} · {when(r.at)}</option>)}
      </select>
    </label>
    <p>{task.prompt}</p>
    <div className="panel">
      <div className="eyebrow">First version</div>
      <div className="inline"><h2>{row.answer}</h2>{speech.hasLocalVoice&&!data.settings.voice&&<Say text={row.answer}/>}</div>
    </div>
    {!reveal?<button className="btn primary" onClick={()=>setReveal(true)}>Show my revision<ArrowRight/></button>:
      <div className="revision-saved">
        <div className="eyebrow">My revision</div>
        <h2>{copy.answer}</h2>
        {copy.reason&&<p>{copy.reason}</p>}
      </div>}
  </div>
}
