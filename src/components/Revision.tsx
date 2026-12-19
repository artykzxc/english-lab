import { useState } from 'react'
import { ArrowRight, Check, History, PencilLine, Printer } from 'lucide-react'
import type { Attempt, DatedVersion, RevisionDraft } from '../engine/model.ts'
import { byTask } from '../content/exercises.ts'
import { revised, writingKey, when } from '../engine/progress.ts'
import { editDraft, saveRevision, versions } from '../engine/revisions.ts'
import { ready } from '../engine/check.ts'
import { WritingTips } from './Exercises.tsx'
import { useApp } from './context.tsx'
import { Russian } from './ui.tsx'
import { Changes, OwnVoice } from './Changes.tsx'

const followUps = [
  'Change the day or the weather. Which word tells us when?',
  'Compare different things. Can you explain the spelling?',
  'Swap the people. What happens to each pronoun?',
  'Add a detail. Which part of speech is it?',
  'Choose a different family. Did the meaning change?',
  'Change the time. Which verb form do you need now?',
  'Turn the idea into a question or a negative.',
]

function HistoryView({list}:{list:DatedVersion[]}) {
  const [from,setFrom]=useState(0)
  const [to,setTo]=useState(list.length-1)
  return <div className="version-view flow">
    <div className="tools">
      <label className="field compact"><span>Compare from</span>
        <select value={from} onChange={e=>setFrom(+e.target.value)}>
          {list.map((v,i)=><option key={i} value={i} disabled={i>=to}>V{i+1} · {when(v.at)}</option>)}
        </select>
      </label>
      <label className="field compact"><span>Compare to</span>
        <select value={to} onChange={e=>setTo(+e.target.value)}>
          {list.map((v,i)=><option key={i} value={i} disabled={i<=from}>V{i+1} · {when(v.at)}</option>)}
        </select>
      </label>
    </div>
    <Changes before={list[from].answer} after={list[to].answer} labels={['V'+(from+1),'V'+(to+1)]} voice/>
    <ol className="version-list">
      {list.map((v,i)=><li key={i}>
        <b>V{i+1} · {i===0?'Original':when(v.at)}</b>
        <p>{v.answer}</p>{v.reason && <p className="muted">{v.reason}</p>}
      </li>)}
    </ol>
  </div>
}

export function RevisionEditor({row}: {row:Attempt}) {
  const {data,setData} = useApp()
  const task=byTask.get(row.task)!
  const copy=revised(data,row)
  const list=versions(data,row)
  const last=list.at(-1)!
  const key=writingKey(row)
  const draft=data.revisionDrafts?.[key]
  const [editing,setEditing]=useState(false)
  const [comparing,setComparing]=useState(false)
  const {answer,reason}=draft ?? {answer:last.answer,reason:''}
  const update=(patch:Partial<RevisionDraft>)=>setData(p=>editDraft(p,row,{answer,reason,...patch}))
  const available=ready(task,answer)&&answer.trim()!==last.answer
  return <div className="revision">
    {copy && <div className="revision-saved">
      <div className="eyebrow">My revision · V{list.length} · {when(copy.at)}</div>
      <div className="inline"><p>{copy.answer}</p><OwnVoice text={copy.answer}/></div>
      {copy.reason && <p className="muted">Why I changed it · {copy.reason}</p>}
    </div>}
    <div className="actions">
      {!editing && <button className="text-link" onClick={()=>setEditing(true)}>
        <PencilLine size={15}/>{draft?'Resume revision':copy?'Revise again':'Revise & explain'}
      </button>}
      {!editing && <a className="text-link" href={'#/workbook/defence/'+key}><Printer size={16}/>Discussion sheet</a>}
      {copy && <button className="text-link" aria-expanded={comparing} onClick={()=>setComparing(!comparing)}>
        <History size={16}/>{comparing?'Hide history':'Compare versions'} · {list.length}
      </button>}
    </div>
    {comparing && <HistoryView list={list} key={list.length}/>}
    {editing && <form className="flow" onSubmit={e=>{
      e.preventDefault()
      if(!available)return
      const at=Date.now()
      setData(p=>saveRevision(p,row,{answer,reason},at))
      setEditing(false)
    }}>
      <p>{followUps[task.unit-1]}<Russian>Исправь ошибку или измени смысл. Все версии останутся в истории.</Russian></p>
      <label className="field"><span>New version</span><textarea value={answer} onChange={e=>update({answer:e.target.value})} maxLength={300}/></label>
      {available && <>
        <Changes before={last.answer} after={answer} labels={['V'+list.length,'Draft']}/>
        <WritingTips task={task} value={answer} revision/>
      </>}
      <label className="field"><span>Why did you change it? · optional</span>
        <input value={reason} placeholder="Explain in English or Russian…" maxLength={180} onChange={e=>update({reason:e.target.value})}/></label>
      <div className="actions">
        <button type="submit" className="btn primary" disabled={!available}><Check size={17}/>Save revision</button>
        <button type="button" className="btn secondary" onClick={()=>setEditing(false)}>Close</button>
        {draft && <button type="button" className="btn ghost" onClick={()=>{setData(p=>editDraft(p,row));setEditing(false)}}>Discard draft</button>}
      </div>
      <p className="muted small-text">Drafts are saved on this device. A new version keeps the original score and still needs teacher review.</p>
    </form>}
  </div>
}

export function RevisionSlide({items}: {items:Attempt[]}) {
  const {data}=useApp()
  const [index,setIndex]=useState(0)
  const [reveal,setReveal]=useState(false)
  const [compare,setCompare]=useState(false)
  const row=items[index]
  const task=byTask.get(row.task)!
  const copy=revised(data,row)!
  const list=versions(data,row)
  return <div className="revision-slide flow">
    <div className="row">
      <label className="field compact"><span>My work</span>
        <select value={index} onChange={e=>{setReveal(false);setCompare(false);setIndex(+e.target.value)}}>
          {items.map((r,i)=><option key={i} value={i}>Module 0{byTask.get(r.task)!.unit} · {when(r.at)} · #{i+1}</option>)}
        </select>
      </label>
      {reveal && <button className="btn secondary" onClick={()=>setCompare(!compare)}>{compare?'Show first & last':'Compare versions'} · {list.length}</button>}
    </div>
    <p>{task.prompt}</p>
    {compare ? <HistoryView list={list} key={index}/> : <>
      <div className="panel">
        <div className="eyebrow">First version</div>
        <div className="inline"><h2>{row.answer}</h2><OwnVoice text={row.answer}/></div>
      </div>
      {!reveal?<button className="btn primary" onClick={()=>setReveal(true)}>Show my revision<ArrowRight/></button>:
        <div className="revision-saved">
          <div className="eyebrow">My revision · V{list.length}</div>
          <div className="inline"><h2>{copy.answer}</h2><OwnVoice text={copy.answer}/></div>
          {copy.reason&&<p>{copy.reason}</p>}
        </div>}
    </>}
  </div>
}
