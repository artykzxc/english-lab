import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Check, CircleAlert, CircleCheck, Eraser, Eye, Lightbulb, NotebookPen, RotateCcw, Undo2 } from 'lucide-react'
import { getUnit } from '../content/course.ts'
import { taskTopics, type Exercise, type Format, type ResponseRecord, type Support } from '../engine/model.ts'
import { assignmentCues, writingCues, type Cue } from '../engine/feedback.ts'
import { feedback, mark, ready, shuffled, splitPairs, tokens } from '../engine/check.ts'
import { useApp } from './context.tsx'
import { Both, Meter, Russian, Say } from './ui.tsx'
import { quiet } from './Motion.tsx'

export const names: Record<Format,string> = {
  Choice:'Multiple choice', Match:'Word matching', Order:'Word ordering', Gap:'Fill in the blanks',
  Correct:'Error correction', Transform:'Grammar transformation', Translate:'Translation practice', Write:'Independent writing',
}
export const difficulty = ['','Foundation','Application','Production']

function Ordering({task,value,change,locked}: InputProps) {
  const [bank] = useState(()=>{
    const mix = shuffled(tokens(task))
    if (mix.join(' ')===tokens(task).join(' ')) mix.push(mix.shift()!)
    return mix
  })
  const chosen = value ? value.split(' ') : []
  const used = new Set<number>()
  for (const word of chosen) used.add(bank.findIndex((w,i)=>word===w&&!used.has(i)))
  const output = useRef<HTMLDivElement>(null)
  const origin = useRef<DOMRect|null>(null)
  useEffect(()=>{
    if (!origin.current || !output.current || quiet()) return
    const tile = output.current.lastElementChild
    if (tile && tile.animate) {
      const end = tile.getBoundingClientRect()
      tile.animate([{transform:`translate(${origin.current.x-end.x}px,${origin.current.y-end.y}px)`},{transform:'none'}],{duration:235,easing:'ease-out'})
    }
    origin.current = null
  },[value])
  const remove = (n: number) => change(chosen.filter((_,i)=>i!==n).join(' '))
  return <div className="ordering">
    <div className="order-target" ref={output} aria-live="polite">
      {!value && <span className="muted">Select the words below.</span>}
      {chosen.map((word,i)=><button type="button" className="token" key={i} disabled={locked} onClick={()=>remove(i)} aria-label={'Remove '+word}>{word}</button>)}
    </div>
    <div className="bank">
      {bank.map((word,i)=><button type="button" className="token" key={i} disabled={locked||used.has(i)} onClick={e=>{
        origin.current=e.currentTarget.getBoundingClientRect()
        change([...chosen,word].join(' '))
      }}>{word}</button>)}
    </div>
    <div className="inline">
      <button type="button" className="btn ghost small" disabled={locked||!value} onClick={()=>remove(chosen.length-1)}><Undo2 size={16}/>Undo</button>
      <button type="button" className="btn ghost small" disabled={locked||!value} onClick={()=>change('')}><Eraser size={16}/>Clear</button>
    </div>
  </div>
}

interface InputProps {
  task: Exercise
  value: string
  change: (value:string)=>void
  locked?: boolean
  final?: boolean
}
export function AnswerInput(props:InputProps) {
  const {task,value,change,locked,final} = props
  const [options] = useState(()=>shuffled(task.options ?? task.pairs?.map(p=>p[1]) ?? []))
  const isWriting = task.format==='Write'
  if (task.format==='Order') return <Ordering {...props}/>
  if (task.options) return <fieldset className="choices" disabled={locked}>
    <legend className="sr-only">Select one answer</legend>
    {options.map((o,i)=><label key={o} className={o===value ? 'selected':''}>
      <input type="radio" name={task.id} value={o} checked={o===value} onChange={()=>change(o)}/>
      <span>{String.fromCharCode(65+i)}</span> {o}
    </label>)}
  </fieldset>
  if (task.pairs) {
    const answers = splitPairs(value, task.pairs.length)
    return <div className="match-list">
      {task.pairs.map(([key],i)=><label key={key}><span>{key}</span><ArrowRight size={19}/>
        <select aria-label={key} value={answers[i]} disabled={locked} onChange={e=>{answers[i]=e.target.value;change(answers.join(' / '))}}>
          <option value="">Choose…</option>
          {options.map(o=><option key={o} value={o}>{o}</option>)}
        </select>
      </label>)}
    </div>
  }
  const input = {value,spellCheck:false, autoComplete:'off', autoCorrect:'off', maxLength:300, readOnly:locked,
    'aria-label':isWriting ? 'Your sentence' : 'Your answer', placeholder:isWriting?'Write your own English sentence…':task.format==='Gap'?'Type the missing word or phrase…':'Enter the complete sentence in English…'}
  if (isWriting) return <>
    <textarea {...input} onChange={e=>change(e.target.value)}/>
    <div className="writing-note"><small>Write at least two words. A teacher reviews your sentence.</small><small>{value.length}/300</small></div>
    {!final && value.trim() && !locked && <WritingTips task={task} value={value}/>}
  </>
  return <input className="answer-input" {...input} onChange={e=>change(e.target.value)}/>
}

function CueText({cue}: {cue:Cue}) {
  return <>{cue.evidence && <mark>{cue.evidence}</mark>} <Both text={cue}/></>
}
export function Correction({task,value}: {task:Exercise;value:string}) {
  const cue = feedback(task,value)
  return <>
    <p className="diagnosis"><CueText cue={cue}/></p>
    {task.help.en!==cue.en && <p className="muted"><Both text={task.help}/></p>}
  </>
}
export function WritingTips({task,value,revision=false}: {task:Exercise;value:string;revision?:boolean}) {
  const brief=revision?[]:assignmentCues(task,value)
  const tips=writingCues(value,revision?undefined:task.unit).filter(t=>t.code!=='end'||!brief.some(c=>c.code==='question-mark'))
  return <div className="writing-tips">
    {!!brief.length && <div className="brief-reminder"><b>Check the task</b>
      <ul>{brief.map(t=><li key={t.code}><CueText cue={t}/></li>)}</ul></div>}
    <b>Local checks</b>
    {tips.length ? <ul>{tips.map(t=><li key={t.code}><CueText cue={t}/></li>)}</ul> : <p>Read it aloud. Check the meaning and the task with a teacher.<Russian>Прочитай вслух и проверь с преподавателем смысл и соответствие заданию.</Russian></p>}
  </div>
}
export function Prompt({task, final=false}: {task: Exercise; final?:boolean}) {
  return <div className="question-copy">
    <div className="eyebrow">{names[task.format]}<span>·</span>{difficulty[task.level]}</div>
    <h3 lang={task.format==='Translate'?'ru':'en'}>{task.prompt}</h3>
    {task.format==='Write' && <Russian>{task.hint.ru}</Russian>}
    {task.format==='Translate' && !final && <p>Translate into English.<Russian>Переведи на английский.</Russian></p>}
    {task.format==='Translate' && final && <p>Translate into English.</p>}
  </div>
}

interface SetProps {
  list: Exercise[]
  onFinish?: ()=>void
  doneLabel?: string
  demo?: boolean
  heading?: string
  onDone?: ()=>void
  hints?: boolean
}
export function PracticeSet({list,onFinish,doneLabel,demo=false,heading,onDone,hints=true}:SetProps) {
  const {setData} = useApp()
  const [index,setIndex] = useState(0)
  const [finished,setFinished] = useState(false)
  const [mistakes,setMistakes] = useState(0)
  const section = useRef<HTMLDivElement>(null)
  if (!list.length) return <p className="notice">There are no tasks in this set.</p>
  const current = list[index]
  const last = index===list.length-1
  const advance = () => {
    if (last && onFinish) {onFinish();return}
    if (last) setFinished(true)
    else setIndex(n=>n+1)
    if (section.current && section.current.getBoundingClientRect().top<0) section.current.scrollIntoView({block:'start'})
    section.current?.focus({preventScroll:true})
  }
  const restart = () => {setFinished(false);setMistakes(0);setIndex(0)}
  const record = (result: ResponseRecord, support?:Support) => {
    const at = Date.now()
    if (result.verdict==='incorrect') setMistakes(n=>n+1)
    if (!demo) setData(p=>{
      const notes = {...p.notes}
      const reasonDrafts={...p.reasonDrafts}
      const reason=current.format==='Write'?reasonDrafts[current.id]?.trim():undefined
      delete notes[current.id]
      delete reasonDrafts[current.id]
      const entry={...result,at,...(support?{support}:{}),...(reason?{reason}:{})}
      return {...p,notes,reasonDrafts,attempts:[entry,...p.attempts]}
    })
    if (last && result.verdict!=='incorrect') onDone?.()
  }
  if (finished) return <div className="finish-box flow">
    <CircleCheck size={38}/><h2>{demo?'Demonstration complete':'Set complete'}</h2>
    <p>{list.length} tasks finished · {mistakes} incorrect attempts · {list.filter(q=>q.format==='Write').length} writing tasks</p>
    <div className="actions">
      <button className="btn secondary" onClick={restart}><RotateCcw size={17}/>Practise again</button>
      {!demo && <a className="btn primary" href="#/progress">My progress <ArrowRight size={17}/></a>}
    </div>
  </div>
  return <div ref={section} tabIndex={-1} className="practice-set">
    {!demo && <div className="set-top">
      <div className="row"><b>{heading || taskTopics(current).map(id=>getUnit(id).title).join(' + ')}</b>
        <span>{index+1} of {list.length}</span></div>
      <Meter label="Position in practice set" value={Math.round((index+1)*100/list.length)}/>
    </div>}
    <TaskForm key={current.id+'-'+index} task={current} demo={demo} record={record} advance={advance}
      nextLabel={last ? doneLabel || 'Finish set' : 'Next task'} hints={hints}/>
  </div>
}

function TaskForm({task,demo,record,advance,nextLabel,hints}:{
  task:Exercise;demo:boolean;record:(r:ResponseRecord,support?:Support)=>void;advance:()=>void;nextLabel:string;hints:boolean
}) {
  const {data,setData} = useApp()
  const [value,setValue] = useState(()=> !demo && task.format==='Write' ? data.notes[task.id] ?? '' : '')
  const [result,setResult] = useState<ResponseRecord>()
  const [hint,setHint] = useState(false)
  const [show,setShow] = useState(false)
  const [support,setSupport] = useState<Support>()
  const locked = !!result&&result.verdict!=='incorrect'
  const canSubmit = ready(task,value)
  const answer = task.answers[0]
  const change = (s:string) => {
    setValue(s)
    if (result) setResult(undefined)
    if (!demo && task.format==='Write') setData(p=>({...p,notes:{...p.notes,[task.id]:s}}))
  }
  const submit = (e:FormEvent) => {
    e.preventDefault()
    if (locked) {advance();return}
    if (!canSubmit || result) return
    const next = mark(task,value)
    setResult(next)
    record(next,support)
  }
  return <form className="task-form" onSubmit={submit}>
    <Prompt task={task}/>
    <AnswerInput task={task} value={value} change={change} locked={locked}/>
    {task.format==='Write'&&!locked&&!demo&&<details className="explain-writing">
      <summary>Explain my choice · optional</summary>
      <label className="field"><span>Which word shows the rule? Why did you use it?
        <Russian>В каком слове видно правило? Объясни свой выбор по-русски или по-английски.</Russian></span>
        <input value={data.reasonDrafts?.[task.id]??''} maxLength={180} placeholder="My reason…" onChange={e=>{
          const reason=e.target.value
          setData(p=>({...p,reasonDrafts:{...p.reasonDrafts,[task.id]:reason}}))
        }}/>
      </label>
    </details>}
    {hint&&!locked && <div className="notice hint"><Lightbulb size={19}/><div><Both text={task.hint}/></div></div>}
    {result && <div role="status" className={'notice feedback '+(result.verdict==='incorrect'?'caution':'positive')}>
      {result.verdict==='incorrect' ? <CircleAlert/> : <CircleCheck/>}
      <div>
        {result.verdict==='pending' ? <>
          <strong>{demo ? 'Ready to discuss' : 'Saved for teacher review'}</strong>
          <p>{demo?'Discuss your sentence aloud. This demonstration is not saved.':'This sentence is now in your portfolio. It does not receive an automatic score.'}</p>
          <WritingTips task={task} value={value}/>
        </> : <>
          <strong>{locked?'Correct':'Try again'}</strong>
          {locked ? <p><Both text={task.help}/></p> : <Correction task={task} value={value}/>}
          {locked && support && <p className="small-text">
            {support==='model'?'After viewing a model.':'After using a hint.'}
            {!demo && <> Try again later without help in My Progress.<Russian>Позже в My Progress можно повторить задание без подсказки.</Russian></>}
          </p>}
          {locked && <div className="inline answer-model"><span>{answer}</span>{task.format!=='Match'&&<Say text={answer}/>}</div>}
        </>}
      </div>
    </div>}
    {show&&!locked && <div className="notice"><b>One answer</b> {answer}</div>}
    <div className="actions">
      {locked ? <button className="btn primary" type="submit">{nextLabel}<ArrowRight size={17}/></button> :
        result ? <button className="btn primary" type="button" onClick={e=>{
          // React can reuse this button as the submit control before the click ends.
          e.preventDefault()
          const editor=e.currentTarget.form?.querySelector<HTMLInputElement>('.answer-input')
          change(editor ? value : '')
          setShow(false)
          editor?.focus()
        }}><RotateCcw size={16}/>Try again</button> :
        <button className="btn primary" disabled={!canSubmit} type="submit">{task.format==='Write'?<><NotebookPen size={18}/>{demo?'Discuss sentence':'Save sentence'}</>:<><Check size={17}/>Check answer</>}</button>}
      {!locked && hints && task.format!=='Write' && <button type="button" className="btn ghost" aria-expanded={hint} onClick={()=>{setHint(!hint);setSupport(s=>s??'hint')}}>
        <Lightbulb size={17}/>{hint?'Hide hint':'Hint'}</button>}
      {result&&!locked && <button className="btn ghost" type="button" onClick={()=>{setShow(!show);setSupport('model')}}><Eye size={17}/>{show?'Hide answer':'Show one answer'}</button>}
    </div>
  </form>
}
