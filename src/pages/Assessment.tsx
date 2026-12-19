import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, CircleAlert, Clock3, GraduationCap, NotebookPen, RotateCcw } from 'lucide-react'
import { byTask, exam } from '../content/exercises.ts'
import { course, getUnit } from '../content/course.ts'
import { finishPaper, ready } from '../engine/check.ts'
import { pad, type Paper, type ResponseRecord } from '../engine/model.ts'
import { byUnit, total, when } from '../engine/progress.ts'
import { go, lessonLink, useApp } from '../components/context.tsx'
import { ArrowLink, Both, Confirm, Meter, PageHead, Russian } from '../components/ui.tsx'
import { AnswerInput, Correction, Prompt, WritingTips, names } from '../components/Exercises.tsx'
import { Plate } from '../art/Plates.tsx'

const manualCount = exam.filter(q=>q.format==='Write').length
export function ScoreLine({rows}: {rows:ResponseRecord[]}) {
  const stats = total(rows)
  return <div className="numbers">
    <div><strong>{stats.correct}</strong>Correct</div>
    <div><strong>{stats.wrong}</strong>Incorrect</div>
    <div><strong>{stats.pending}</strong>Awaiting review</div>
    <div><strong>{stats.percent===null?'—':stats.percent+'%'}</strong>Of checked answers</div>
  </div>
}
export function ResponseDetail({row}: {row:ResponseRecord}) {
  const task = byTask.get(row.task)!
  const {verdict} = row
  return <article className="response-detail">
    <div className="inline">
      <span className={'badge '+verdict}>{verdict==='pending'?'Teacher review':verdict==='correct'?'Correct':'Incorrect'}</span>
      <small>{getUnit(task.unit).title} · {names[task.format]}</small>
    </div>
    <p><strong>{task.prompt}</strong></p>
    <div>Your answer · <span>{row.answer}</span></div>
    {verdict==='incorrect' && <><p>One answer · <b>{task.answers[0]}</b></p><Correction task={task} value={row.answer}/></>}
    {'reason' in row && typeof row.reason==='string' && row.reason && <p className="muted">My explanation · {row.reason}</p>}
    {verdict==='pending' && <WritingTips task={task} value={row.answer}/>}
  </article>
}
export function TestResult({paper,compact=false}: {paper:Paper;compact?:boolean}) {
  const rows = paper.responses
  const missed = rows.filter(r=>r.verdict==='incorrect')
  const pending = rows.filter(r=>r.verdict==='pending')
  const correct = rows.filter(r=>r.verdict==='correct')
  return <div className="stack">
    <section className="panel flow">
      <div className="row"><h2>Assessment results</h2><span className="muted">{when(paper.at)}</span></div>
      <ScoreLine rows={rows}/>
      <p className="muted">Your score covers {correct.length+missed.length} answers checked against a key. Written sentences are separate. This is a self-assessment, not an official grade.
        <Russian>Процент рассчитан только по ответам с ключом. Самостоятельные предложения ждут проверки. Результат не является официальной оценкой.</Russian>
      </p>
    </section>
    <section className="panel flow">
      <h2>By topic</h2>
      <div className="topic-results">
        {course.map(u=>{
          const unitRows = byUnit(rows,u.id)
          const stats = total(unitRows)
          return <div key={u.id}>
            <div className="row"><b>{pad(u.id)} · {u.topic}</b><span>{stats.correct} / {stats.checked} correct · {stats.pending} pending</span></div>
            <Meter value={stats.percent??0} label={u.topic}/>
            {!compact && stats.wrong>0 && <div className="row">
              <span className="muted"><Both text={u.recap}/></span>
              <a className="text-link" href={lessonLink(u.id,'Explore')}>Review topic <ArrowRight size={16}/></a>
            </div>}
          </div>
        })}
      </div>
      {!missed.length && <p className="success">All checked answers match the key. Discuss your written work with a teacher.</p>}
    </section>
    {!compact && <>
      <section className="panel flow">
        <h2>Corrections · {missed.length}</h2>
        {missed.map(r=><ResponseDetail row={r} key={r.task}/>)}
        {!missed.length ? <p>No errors in the checked tasks.</p> : <>
          <p className="muted">The key accepts common variations. Show other valid translations to a teacher.</p>
          <ArrowLink href="#/practice/review">Review unresolved mistakes</ArrowLink></>}
      </section>
      <section className="panel flow">
        <h2>Awaiting teacher review · {pending.length}</h2>
        {pending.map(r=><ResponseDetail row={r} key={r.task}/>)}
      </section>
      <details className="panel"><summary>Correct answers · {correct.length}</summary>
        {correct.map(r=><ResponseDetail row={r} key={r.task}/>)}</details>
    </>}
  </div>
}
function Testing() {
  const {data,setData} = useApp()
  const [confirm,setConfirm] = useState(false)
  const {index,answers} = data.draft!
  const task = exam[index]
  const current = answers[task.id] ?? ''
  const answered = exam.filter(q=>ready(q,answers[q.id]||'')).length
  const done = answered === exam.length
  const move = (i:number) => {
    setData(p=>p.draft?{...p,draft:{...p.draft,index:i}}:p)
    window.scrollTo(0,0)
    document.querySelector<HTMLElement>('#main')?.focus({preventScroll:true})
  }
  const submit = () => {
    const paper = finishPaper(answers)
    setData(p=>({...p,exams:[paper,...p.exams],draft:undefined}))
    go('assessment/result/0')
  }
  return <div className="reading-width">
    <div className="row exam-head"><h1>Final Assessment</h1><a href="#/assessment" className="btn secondary small">Save &amp; exit</a></div>
    <div className="panel stack">
      <div>
        <div className="row"><b>Module {pad(task.unit)} · {getUnit(task.unit).title}</b>
          <span className="muted" role="status">Question {index+1} of {exam.length}</span></div>
        <Meter value={Math.round(answered*100/exam.length)} label="Answered"/>
      </div>
      <form key={task.id} className="task-form" onSubmit={e=>{
        e.preventDefault()
        if (index<exam.length-1&&ready(task,current)) move(index+1)
      }}>
        <Prompt task={task} final/>
        <AnswerInput task={task} value={current} final change={s=>setData(p=>p.draft?{...p,draft:{...p.draft,answers:{...p.draft.answers,[task.id]:s}}}:p)}/>
        <div className="row">
          <button className="btn secondary" type="button" disabled={!index} onClick={()=>move(index-1)}><ArrowLeft size={16}/>Previous</button>
          {index<exam.length-1 ? <button className="btn primary" disabled={!ready(task,current)} type="submit">Next <ArrowRight size={17}/></button> :
            !done && <button className="btn primary" type="button" onClick={()=>move(exam.findIndex(q=>!ready(q,answers[q.id]||'')))}>First unanswered</button>}
        </div>
      </form>
    </div>
    <section className="panel flow exam-map">
      <div className="row"><h3>{answered} of {exam.length} answered</h3>
        <button type="button" className="btn primary" disabled={!done} onClick={()=>setConfirm(true)}><Check size={17}/>Submit assessment</button>
      </div>
      <nav aria-label="Assessment questions">
        {course.map(u=><div key={u.id}>
          <span>{u.title}</span>{byUnitIndex(u.id).map(i=>{
            const filled = ready(exam[i],answers[exam[i].id]||'')
            return <button key={i} aria-label={'Question '+(i+1)+(filled?', answered':', unanswered')}
              className={filled?'filled':''} aria-current={i===index?'step':undefined} onClick={()=>move(i)}>{i+1}</button>
          })}
        </div>)}
      </nav>
      <p className="muted">You can change any answer until you submit. Filled buttons show answered questions only.</p>
    </section>
    {confirm && <Confirm title="Submit all answers?" label="Submit" close={()=>setConfirm(false)} accept={submit}>
      You have answered all {exam.length} questions. Submission closes this attempt and shows the answer key.
    </Confirm>}
  </div>
}
function byUnitIndex(id:number) {
  return exam.flatMap((task,i)=>task.unit===id ? [i] : [])
}
export function Assessment({args}: {args:string[]}) {
  const {data,setData} = useApp()
  const [discard,setDiscard] = useState(false)
  const draft = data.draft
  if (args[0]==='take' && draft) return <Testing/>
  const result = data.exams[Number(args[1])]
  if (args[0]==='result' && result) return <div className="reading-width">
    <PageHead title="Final Assessment" kicker="Completed attempt">
      <ArrowLink kind="secondary" href="#/assessment">All attempts</ArrowLink>
      <ArrowLink href="#/portfolio">Portfolio</ArrowLink>
    </PageHead>
    <TestResult paper={result}/>
  </div>
  return <div className="reading-width">
    <PageHead kicker="Seven topics · three levels" title="Final Assessment"/>
    <section className="panel exam-intro">
      <div className="stack">
        <h2>Show what you can do</h2>
        <div className="inline"><GraduationCap/>{exam.length} questions · 6 per module</div>
        <div className="inline"><CheckCircle2/>{exam.length-manualCount} answers checked against a key</div>
        <div className="inline"><NotebookPen/>{manualCount} original sentences for teacher review</div>
        <div className="inline"><Clock3/>No time limit · progress saved on this device</div>
        <p>Work independently. You can revisit any question before submitting. You will see answers and explanations only after submission.
          <Russian>Решай самостоятельно. До сдачи можно исправить любой ответ. Подсказки и ключи откроются после завершения работы.</Russian>
        </p>
        <p className="muted small-text">This practice result is not an official academic grade.</p>
        <div className="actions"><button className="btn primary" onClick={()=>{
          if (!draft) setData(p=>({...p,draft:{index:0,answers:{}}}))
          go('assessment/take')
        }}>{draft?'Resume assessment':'Start assessment'}<ArrowRight size={18}/></button>
        {draft && <button className="btn secondary" onClick={()=>setDiscard(true)}><RotateCcw size={17}/>Discard draft</button>}</div>
      </div>
      <Plate id={8}/>
    </section>
    {discard && <Confirm title="Discard this draft?" label="Discard" close={()=>setDiscard(false)} accept={()=>{setData(p=>({...p,draft:undefined}));setDiscard(false)}}>
      Your unfinished answers will be removed. Completed attempts will be kept.
    </Confirm>}
    <section className="panel flow exam-map">
      <h2>Previous attempts</h2>
      {!data.exams.length && <div className="inline muted"><CircleAlert size={18}/>No assessment submitted yet.</div>}
      {data.exams.map((paper,i)=>{
        const stats=total(paper.responses)
        return <a key={paper.at} href={'#/assessment/result/'+i} className="row exam-link">
          <b>{when(paper.at)}</b><span>{stats.correct} / {stats.checked} correct · {stats.pending} pending</span><ArrowRight size={18}/>
        </a>
      })}
    </section>
  </div>
}
