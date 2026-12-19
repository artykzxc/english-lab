import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Eraser, Eye, EyeOff, PenLine, Presentation, ScanText } from 'lucide-react'
import { bi, type UnitId } from '../engine/model.ts'
import { stories, storyTask, stages, type Stage } from '../content/stories.ts'
import { stopSpeech } from '../engine/speech.ts'
import { Annotation } from './Annotation.tsx'
import { Changes, OwnVoice } from './Changes.tsx'
import { StoryFigure, StoryPrompt } from './Story.tsx'
import { Both, Confirm, Language, Russian, UnitSelect } from './ui.tsx'
import '../styles/studio.css'
import '../styles/board.css'

const transformations = [
  ['Time',bi('Move the idea to a different time. Which verb and time expression change?', 'Перенеси ситуацию в другое время. Что меняется в глаголе и указании времени?')],
  ['Question',bi('Ask a yes/no question. Which verb comes before the subject?', 'Задай общий вопрос. Какой глагол окажется перед подлежащим?')],
  ['Negative',bi('Make it negative. Which word carries the tense? Where does the negative go?', 'Составь отрицание. Какое слово указывает на время? Куда поставить отрицание?')],
  ['People',bi('Change the person or number. Check both the verb and the pronouns.', 'Измени лицо или число. Проверь глагол и местоимения.')],
  ['Comparison',bi('Compare two details. How will you introduce the second one?', 'Сравни две детали. Как ты введёшь второй объект?')],
  ['Add a topic',bi('Combine this idea with a second grammar topic in one sentence. Name both rules.', 'Соедини в одном предложении эту идею и вторую тему. Назови оба правила.')],
  ['My change',bi('Change one detail of your choice. What is different about the meaning?', 'Измени одну деталь на свой выбор. Как изменился смысл?')],
] as const
const defaultChanges=[0,4,3,5,2,0,1]
const modes=['Compose','Transform','Present'] as const
type Mode = typeof modes[number]
type BoardText={first:string;second:string;reason:string;change:number;step:Stage;view:number}
const blank=(id:UnitId):BoardText=>({first:'',second:'',reason:'',change:defaultChanges[id-1],step:0,view:0})
type BoardProps = { open:boolean; initial:UnitId; close:()=>void }

// Lives inside one presentation only. Switching slides or scenes never writes to AppProvider.
export function LiveBoard({open,initial,close}:BoardProps) {
  const dialog=useRef<HTMLDialogElement>(null)
  const [unit,setUnit]=useState<UnitId>(initial)
  const [drafts,setDrafts]=useState<Partial<Record<UnitId,BoardText>>>({})
  const [mode,setMode]=useState<Mode>('Compose')
  const [confirm,setConfirm]=useState(false)
  const [show,setShow]=useState(false)
  const [annotate,setAnnotate]=useState(false)
  const current=drafts[unit]??blank(unit)
  const {first,second,reason,step,view,change}=current
  const hasFirst=!!first.trim()
  const hasChange=hasFirst&&!!second.trim()&&first.trim()!==second.trim()
  const present=mode==='Present'
  const update=(part:Partial<BoardText>)=>setDrafts(p=>({...p,[unit]:{...(p[unit]??blank(unit)),...part}}))
  const switchMode=(target:Mode)=>{
    setMode(target)
    setShow(false)
    setAnnotate(false)
    stopSpeech()
    dialog.current?.scrollTo(0,0)
  }
  const select=(id:UnitId)=>{
    setUnit(id)
    switchMode('Compose')
  }
  useLayoutEffect(()=>{
    const board=dialog.current!
    if (open) {
      stopSpeech()
      setUnit(initial)
      setMode('Compose')
      setShow(false)
      setAnnotate(false)
      board.showModal()
      board.scrollTo(0,0)
    } else board.close()
  },[open,initial])
  const finish=()=>{
    stopSpeech()
    setConfirm(false)
    close()
  }
  const title=stories[unit].title
  const challenge=storyTask(unit,step)
  const question=mode==='Compose'?challenge.question:transformations[change][1]
  return <dialog className="live-board" aria-labelledby="board-title" ref={dialog} onCancel={e=>{e.preventDefault();finish()}}>
    {open && <>
      <header className="board-top">
        <div className="inline"><PenLine size={22}/><h1 id="board-title">Live board</h1></div>
        <div className="board-phases" role="group" aria-label="Board steps">
          {modes.map((m,i)=><button key={m} disabled={i>0&&!hasFirst} aria-pressed={mode===m} onClick={()=>switchMode(m)}>
            <span>{i+1}</span>{m}
          </button>)}
        </div>
        <div className="board-close inline">
          <Language/>
          <button className="btn secondary small" onClick={finish}><ArrowLeft size={17}/>Back to slide</button>
        </div>
      </header>
      <div className={'board-work unit-colour-'+unit}>
        {!present?<div className="board-grid">
          <section className="board-situation">
            <div className="row">
              <UnitSelect label="Topic" id={unit} all={false} onChange={id=>{if(id)select(id)}}/>
              <label className="field"><span>Task</span>
                <select value={step} onChange={e=>{
                  const n=+e.target.value as Stage
                  update({step:n,view:n===3?view:n})
                }}>
                  {stages.map((s,i)=><option key={s} value={i}>{s}</option>)}
                </select>
              </label>
            </div>
            <h2>{title}</h2>
            <StoryFigure unit={unit} view={view} onChange={view=>update({view})}/>
            {mode==='Compose' && <StoryPrompt unit={unit} step={step}/>}
            {mode==='Transform' && <div className="board-original">
              <span className="eyebrow">First sentence</span>
              <div className="inline"><p>{first}</p><OwnVoice text={first}/></div>
            </div>}
          </section>
          <section className="board-editor panel flow">
            {mode==='Transform' && <label className="field"><span>What will you change?</span>
              <select value={change} onChange={e=>update({change:+e.target.value})}>
                {transformations.map(([name],i)=><option key={name} value={i}>{name}</option>)}
              </select>
            </label>}
            <p className="board-question"><Both text={question}/></p>
            {mode==='Compose' ? <label className="field"><span>First sentence</span>
              <textarea value={first} maxLength={300} spellCheck={false} autoComplete="off" autoCorrect="off"
                onChange={e=>update({first:e.target.value})} placeholder="Write your own sentence…"/>
            </label> : <>
              <label className="field"><span>Changed sentence</span>
                <textarea value={second} maxLength={300} spellCheck={false} autoComplete="off" autoCorrect="off"
                  placeholder="Write the new version yourself…" onChange={e=>update({second:e.target.value})}/>
              </label>
              {second.trim()&&!hasChange&&<p className="muted">Change at least one word or punctuation mark.</p>}
              <label className="field"><span>Why did you change it? · optional</span>
                <input value={reason} placeholder="Explain the decision…" maxLength={180} onChange={e=>update({reason:e.target.value})}/>
              </label>
            </>}
            <div className="actions">
              {mode==='Compose'?<>
                <button className="btn primary" disabled={!hasFirst} onClick={()=>switchMode('Transform')}>Change my sentence <ArrowRight size={18}/></button>
                <button className="btn secondary" disabled={!hasFirst} onClick={()=>switchMode('Present')}><Presentation size={18}/>Show the class</button>
              </>:<>
                <button className="btn secondary" onClick={()=>switchMode('Compose')}><ArrowLeft size={17}/>Edit first</button>
                <button className="btn primary" disabled={!hasChange} onClick={()=>switchMode('Present')}><Presentation size={18}/>Show changes</button>
              </>}
            </div>
            <p className="muted small-text">Use the picture or bring your own idea. Each topic has its own temporary board. Leaving Teacher Mode clears them all.
              <Russian>Можно использовать картинку или свою ситуацию. Текст каждой темы хранится только до выхода из показа.</Russian></p>
          </section>
        </div>:<section className="board-presentation">
          <div className="eyebrow">{title} · {hasChange?transformations[change][0]:'My sentence'}</div>
          <h2><Both text={hasChange?question:challenge.question}/></h2>
          {hasChange&&show?<Changes before={first} after={second} voice/>:
            <div className="board-big-line"><p>{first}</p><OwnVoice text={first}/></div>}
          {hasChange&&show&&reason.trim()&&<blockquote><span>My explanation</span>{reason}</blockquote>}
          <div className="actions">
            {hasChange&&<button className="btn primary" onClick={()=>{stopSpeech();setShow(!show);setAnnotate(false)}}>
              {show?<><EyeOff size={18}/>Hide changes</>:<><Eye size={18}/>Reveal changes</>}
            </button>}
            <button className="btn secondary" aria-expanded={annotate} onClick={()=>setAnnotate(!annotate)}><ScanText size={18}/>{annotate?'Hide labels':'Mark the words'}</button>
            <button className="text-link" onClick={()=>switchMode('Transform')}><PenLine size={16}/>Change again</button>
          </div>
          {annotate && <Annotation text={hasChange&&show?second:first}/>}
        </section>}
        <footer className="board-bottom row">
          <span>Demonstration only · No score or portfolio entry</span>
          <button className="btn ghost small" disabled={!first&&!second&&!reason} onClick={()=>setConfirm(true)}><Eraser size={16}/>Clear this topic</button>
        </footer>
      </div>
      {confirm&&<Confirm title="Clear this topic?" label="Clear board" close={()=>setConfirm(false)} accept={()=>{
        setConfirm(false);update(blank(unit));switchMode('Compose')
      }}>The live sentences for this topic will be removed. Your portfolio and other topics will stay as they are.</Confirm>}
    </>}
  </dialog>
}
