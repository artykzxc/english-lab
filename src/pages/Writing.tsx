import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Eye, FilePenLine, Lightbulb, NotebookPen, PencilLine, Search } from 'lucide-react'
import { stories, stages, storyTask, type Stage } from '../content/stories.ts'
import { byTask } from '../content/exercises.ts'
import { getUnit } from '../content/course.ts'
import { ids, pad } from '../engine/model.ts'
import { ready } from '../engine/check.ts'
import { revised } from '../engine/progress.ts'
import { go, useApp } from '../components/context.tsx'
import { Both, Russian } from '../components/ui.tsx'
import { WritingTips } from '../components/Exercises.tsx'
import { StoryFigure, StoryPrompt } from '../components/Story.tsx'
import { Annotation } from '../components/Annotation.tsx'
import { Changes, OwnVoice } from '../components/Changes.tsx'
import '../styles/studio.css'

export default function Writing({args}:{args:string[]}) {
  const {data,setData}=useApp()
  const unit=ids.find(n=>String(n)===args[1])??1
  const step=(['1','2','3','4'].includes(args[2])?Number(args[2])-1:0) as Stage
  const story=stories[unit]
  const challenge=storyTask(unit,step)
  const id='studio-'+unit+'-'+(step+1)
  const task=byTask.get(id)!
  const [view,setView]=useState<number>(step===3?0:step)
  const [preview,setPreview]=useState(false)
  const [submitted,setSubmitted]=useState(false)
  const [annotate,setAnnotate]=useState(false)
  const [help,setHelp]=useState(false)
  const field=useRef<HTMLTextAreaElement>(null)
  const readBack=useRef<HTMLDivElement>(null)
  const saved=data.attempts.find(r=>r.task===id)
  const previous=step>0&&step<3 ? data.attempts.find(r=>r.task==='studio-'+unit+'-'+step) : undefined
  const priorText=previous ? revised(data,previous)?.answer??previous.answer : ''
  const text=submitted&&saved?saved.answer:data.notes[id]??''
  const reason=submitted&&saved?saved.reason??'':data.reasonDrafts?.[id]??''
  const canRead=ready(task,text)
  const path=(i:number)=>'#/sentence/studio/'+unit+'/'+(i+1)
  const update=(value:string)=>{
    setPreview(false)
    setData(p=>({...p,notes:{...p.notes,[id]:value}}))
  }
  const save=()=>{
    if (!canRead||submitted) return
    const at=Date.now()
    setData(p=>{
      const notes={...p.notes}
      const reasonDrafts={...p.reasonDrafts}
      delete notes[id]
      delete reasonDrafts[id]
      const entry={task:id,answer:text.trim(),verdict:'pending' as const,reason:reason.trim(),at}
      return {...p,notes,reasonDrafts,attempts:[entry,...p.attempts]}
    })
    setSubmitted(true)
  }
  useEffect(()=>{
    if(submitted||preview) readBack.current?.scrollIntoView({block:'nearest'})
  },[submitted,preview])
  return <div className={'studio-workshop unit-colour-'+unit}>
    <header className="studio-heading">
      <div>
        <a className="text-link" href="#/sentence"><ArrowLeft size={16}/>Sentence Laboratory</a>
        <div className="eyebrow">Writing Studio · Scene {pad(unit)}</div>
        <h1>{story.title}</h1>
      </div>
      <label className="field"><span>Choose a scene</span>
        <select value={unit} onChange={e=>go('sentence/studio/'+e.target.value+'/1')}>
          {ids.map(n=><option key={n} value={n}>{pad(n)} · {getUnit(n).title}</option>)}
        </select>
      </label>
    </header>
    <nav className="studio-path" aria-label="Writing stages">
      {stages.map((label,i)=>{
        const current='studio-'+unit+'-'+(i+1)
        const done=data.attempts.some(r=>r.task===current)
        const draft=!!(data.notes[current]?.trim()||data.reasonDrafts?.[current]?.trim())
        return <a key={label} href={path(i)} aria-current={step===i?'step':undefined}>
          <span>{draft?<FilePenLine size={16} aria-label="Draft"/>:done?<Check size={16} aria-label="Submitted"/>:i+1}</span>{label}
        </a>
      })}
    </nav>
    <div className="studio-layout">
      <section className="scene-desk panel">
        <p className="studio-intro"><Both text={step===3?getUnit(unit).goal:story.context}/></p>
        <StoryFigure unit={unit} view={view} onChange={setView}/>
        <button className="word-clues" aria-expanded={help} onClick={()=>setHelp(!help)}>
          <Lightbulb size={17}/> {help?'Hide word bank':'Need a few words?'} <ChevronDown size={16}/>
        </button>
        {help && <div className="word-bank">
          {challenge.clues.map(c=><span key={c}>{c}</span>)}
          <small className="muted">Choose the forms yourself.<Russian>Нужную форму слова выбери сам.</Russian></small>
        </div>}
        {priorText&&<details className="last-written">
          <summary>My previous step</summary><p>{priorText}</p>
        </details>}
        {saved && !submitted && <details className="last-written"><summary>My last submission</summary>
          <p>{revised(data,saved)?.answer??saved.answer}</p>
          <a className="text-link" href="#/portfolio">Revise it in Portfolio <ArrowRight size={15}/></a>
        </details>}
      </section>
      <section className="writing-desk panel flow">
        <StoryPrompt unit={unit} step={step}/>
        {!submitted ? <>
          <div>
            <label className="manuscript">
              <span className="field-label">My sentence</span>
              <textarea value={text} ref={field} maxLength={300} spellCheck={false} autoComplete="off" autoCorrect="off"
                onChange={e=>update(e.target.value)} placeholder="Write in English…"/>
            </label>
            <div className="row small-text muted"><span>At least two words · drafts saved locally</span><span>{text.length}/300</span></div>
          </div>
          <div className="row">
            <button className="text-link" onClick={()=>setPreview(!preview)} disabled={!canRead} aria-expanded={preview}>
              <Search size={16}/>{preview?'Close self-check':'Check my draft'}
            </button>
            {canRead && <OwnVoice text={text}/>}
          </div>
          {preview&&canRead&& <div ref={readBack} className="read-back flow">
            <WritingTips task={task} value={text}/>
            <button className="text-link" aria-expanded={annotate} onClick={()=>setAnnotate(!annotate)}>
              <PencilLine size={17}/>{annotate?'Hide labels':'Mark the words'}
            </button>
            {annotate&&<Annotation text={text} key={text}/>}
            {priorText && <Changes before={priorText} after={text} labels={['Earlier','Now']}/>}
          </div>}
          <label className="field explain-choice">
            <span><Both text={challenge.question}/></span>
            <textarea value={reason} maxLength={180} placeholder="My explanation in English or Russian · optional" onChange={e=>{
              const value=e.target.value
              setData(p=>({...p,reasonDrafts:{...p.reasonDrafts,[id]:value}}))
            }}/>
          </label>
          <div className="actions">
            <button disabled={!canRead} className="btn primary" onClick={save}><NotebookPen size={18}/>Save to portfolio</button>
            <small className="muted">For teacher review</small>
          </div>
        </>:<div className="flow submission" ref={readBack}>
          <div className="inline success" role="status"><Check size={20}/>Saved for teacher review</div>
          <div className="inline"><h2>{text}</h2><OwnVoice text={text}/></div>
          {reason && <p>{reason}</p>}
          <WritingTips task={task} value={text}/>
          <div className="actions">
            {step<2?<a className="btn primary" href={path(step+1)}>Next · {stages[step+1]} <ArrowRight size={16}/></a>:
              <a className="btn primary" href={'#/sentence/studio/'+(unit%7+1)+'/1'}>Next scene <ArrowRight size={16}/></a>}
            <a href="#/portfolio" className="btn secondary"><Eye size={17}/>Portfolio</a>
            <button className="text-link" onClick={()=>{setSubmitted(false);setPreview(false);setAnnotate(false);requestAnimationFrame(()=>field.current?.focus())}}>Write another</button>
          </div>
        </div>}
      </section>
    </div>
  </div>
}
