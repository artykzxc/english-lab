import { useState } from 'react'
import { ArrowLeft, CheckCircle2, NotebookPen, RotateCcw } from 'lucide-react'
import { byTask } from '../content/exercises.ts'
import { getUnit } from '../content/course.ts'
import { corrections } from '../engine/revisions.ts'
import { when, writingKey } from '../engine/progress.ts'
import type { Attempt, UnitId } from '../engine/model.ts'
import { Changes } from '../components/Changes.tsx'
import { Correction, names } from '../components/Exercises.tsx'
import { useApp } from '../components/context.tsx'
import { ArrowLink, PageHead, Russian, UnitSelect } from '../components/ui.tsx'

export function Reflection({row}: {row:Attempt}) {
  const {data,setData}=useApp()
  const key=writingKey(row)
  return <label className="field reflection">
    <span>My explanation · saved as I type</span>
    <input maxLength={180} placeholder="Which clue did I miss? What rule helps me now?" value={data.reflections?.[key]??''}
      onChange={e=>{
        const value=e.target.value
        setData(p=>({...p,reflections:{...p.reflections,[key]:value}}))
      }}/>
    <Russian>Какую подсказку в условии я пропустил? Какое правило помогло? Объясни своими словами.</Russian>
  </label>
}

export function Corrections() {
  const {data}=useApp()
  const [unit,setUnit]=useState<UnitId|0>(0)
  const [filter,setFilter]=useState('all')
  const [limit,setLimit]=useState(8)
  const all=corrections(data)
  const fixed=all.filter(item=>item.fixed)
  const filtered=all.filter(({original,fixed})=>{
    if (unit && byTask.get(original.task)?.unit!==unit) return false
    if (filter==='open') return !fixed
    if (filter==='fixed') return fixed
    if (filter==='explain') return !data.reflections?.[writingKey(original)]?.trim()
    return true
  })
  return <div className="reading-width">
    <a className="text-link" href="#/progress"><ArrowLeft size={16}/>My progress</a>
    <PageHead title="Correction notebook" kicker="Learn from a retry" intro={<>
      {fixed.length} of {all.length} incorrect attempts have a later correct answer. The original score stays the same.
      <Russian>Здесь видна первая удачная попытка после каждой ошибки. Объясни, как изменилась фраза. Исходная оценка сохраняется.</Russian>
    </>}/>
    <div className="stack">
      <div className="tools">
        <UnitSelect id={unit} onChange={n=>{setLimit(8);setUnit(n)}}/>
        <label className="field">
          <span>Show attempts</span>
          <select value={filter} onChange={e=>{setLimit(8);setFilter(e.target.value)}}>
            <option value="all">All mistakes</option>
            <option value="open">To retry</option>
            <option value="fixed">Corrected</option>
            <option value="explain">To explain</option>
          </select>
        </label>
      </div>
      {!filtered.length && <div className="panel flow">
        <h2>{all.length?'No attempts match these filters':'Your notebook is empty'}</h2>
        <p>A missed question will appear here with its next successful retry.</p>
        <ArrowLink href="#/practice">Practice Studio</ArrowLink>
      </div>}
      {filtered.slice(0,limit).map(({original,fixed})=>{
        const task=byTask.get(original.task)!
        return <article key={writingKey(original)} className="panel flow correction-entry">
          <div className="row">
            <div className="eyebrow">{getUnit(task.unit).title} · {names[task.format]}</div>
            <small className="muted">{when(original.at)}</small>
          </div>
          <h3>{task.prompt}</h3>
          {fixed ? <>
            <Changes before={original.answer} after={fixed.answer} labels={['My try','My retry']}/>
            <div className="inline success"><CheckCircle2 size={17}/>Corrected · {when(fixed.at)}</div>
          </> : <p className="notice caution">My answer · {original.answer}</p>}
          <div className="correction-guidance"><Correction task={task} value={original.answer}/></div>
          <Reflection row={original}/>
          <div className="actions">
            {!fixed && <a className="btn primary small" href={'#/practice/review/'+task.id}><RotateCcw size={16}/>Retry this task</a>}
            <a className="text-link" href={'#/grammar/'+task.unit}>Read the rule</a>
          </div>
        </article>
      })}
      {filtered.length>limit && <button className="btn secondary" onClick={()=>setLimit(n=>n+8)}>Show more</button>}
    </div>
  </div>
}

export function NotebookLink() {
  const {data}=useApp()
  const all=corrections(data)
  if (!all.length) return null
  const completed=all.filter(row=>row.fixed).length
  return <a className="text-link" href="#/progress/corrections"><NotebookPen size={18}/>Correction notebook · {completed}/{all.length} corrected</a>
}
