import { useState } from 'react'
import { ArrowRight, ChevronDown, Clock3 } from 'lucide-react'
import { byTask } from '../content/exercises.ts'
import { course, getUnit } from '../content/course.ts'
import { predictionKey, predictions } from '../content/predictions.ts'
import { pad, steps, type UnitId } from '../engine/model.ts'
import { byUnit, courseStats, ownWork, timeline, toReview, tryAlone, total, unitSteps, when } from '../engine/progress.ts'
import { useApp } from '../components/context.tsx'
import { ArrowLink, Meter, PageHead, Russian, UnitSelect } from '../components/ui.tsx'
import { ResponseDetail, ScoreLine } from './Assessment.tsx'
import { NotebookLink } from './Corrections.tsx'
import { ProgressFiles } from './Settings.tsx'

export function ProgressPage() {
  const {data} = useApp()
  const [limit,setLimit] = useState(10)
  const [unit,setUnit] = useState<UnitId|0>(0)
  const [filter,setFilter] = useState('')
  const rows = timeline(data)
  const stats = courseStats(data)
  const solved=data.predictions??[]
  const nextExperiment=course.find(u=>predictions[u.id].some((_,i)=>!solved.includes(predictionKey(u.id,i))))
  const mistakes = toReview(data)
  const followUp = tryAlone(data)
  const units = [...new Set(mistakes.map(q=>q.unit))]
  const completed = new Set(data.attempts.filter(r=>r.verdict!=='incorrect').map(r=>r.task))
  const history = (unit?byUnit(rows,unit):rows).filter(r=>!filter||r.verdict===filter)
  return <>
    <PageHead title="My Progress" kicker="Local learning record" intro={<>Your activity on this device. Practice totals include retries. Test results are listed separately.<Russian>Учитываются реальные попытки. Результаты итоговой работы показаны отдельно.</Russian></>}>
      <ArrowLink href="#/portfolio" kind="secondary">Academic Portfolio</ArrowLink>
    </PageHead>
    <div className="stack">
      <section className="panel flow">
        <div className="row"><h2>Learning path · {stats.percent}%</h2>
          <span>{stats.completed.length} of 7 modules complete · {data.done.length} of 35 steps</span></div>
        <Meter value={stats.percent} label="Completed steps"/>
        <div className="progress-units">
          {course.map(u=>{
            const count = unitSteps(data,u.id)
            return <a key={u.id} href={'#/lesson/'+u.id}>
              <span className="eyebrow">Module {pad(u.id)}</span><b>{u.title}</b><small>{count} / {steps.length} steps</small>
            </a>
          })}
        </div>
        <div className="row">
          <div>
            <b>Predict &amp; explain · {solved.length} / 21</b>
            <p className="muted small-text">Optional lab challenges. Choose both the pattern and its reason. Tracked separately from your score.
              <Russian>Дополнительные задания лабораторий. Выбери форму и объяснение. В оценку не входят.</Russian></p>
          </div>
          <a className="text-link" href={'#/lesson/'+(nextExperiment?.id??1)+'/explore/predict'}>
            {nextExperiment?'Next challenge':'Revisit challenges'} <ArrowRight size={16}/>
          </a>
        </div>
      </section>
      <section className="panel flow">
        <div className="row"><h2>Practice attempts</h2><b>{completed.size} distinct tasks completed</b></div>
        <ScoreLine rows={data.attempts}/>
        <p>{ownWork(data).length} independent submissions across lessons, practice and assessments. Learning steps and written work are tracked separately from accuracy.</p>
      </section>
      <div className="cols">
        <section className="panel flow">
          <h2>Topics to review</h2>
          {units.length ? <>
            {units.map(id=><a key={id} className="row exam-link" href={'#/grammar/'+id}>
              <span>{getUnit(id).topic}</span><small>{mistakes.filter(q=>q.unit===id).length} to retry</small>
            </a>)}
            <ArrowLink href="#/practice/review">Review mistakes</ArrowLink>
          </> : <><p className="muted">{rows.length?'No unresolved mistakes.':'After your first practice session, unresolved mistakes will appear here.'}</p>
            <ArrowLink href="#/practice">Practice Studio</ArrowLink></>}
          {!!followUp.length && <div className="flow independence">
            <h3>Try without help</h3>
            <p>You solved {followUp.length} {followUp.length===1?'task':'tasks'} after opening a hint or a model. Try again from memory.
              <Russian>Последний верный ответ был с подсказкой или образцом. Попробуй ещё раз по памяти.</Russian></p>
            <ArrowLink href="#/practice/independent" kind="secondary small">Retry independently</ArrowLink>
          </div>}
          <NotebookLink/>
          <p className="small-text muted">A correct retry removes that question from review. Your earlier attempts stay in history.</p>
        </section>
        <section className="panel flow">
          <h2>Final Assessment</h2>
          {!data.exams.length && <p className="muted">No completed attempts yet.</p>}
          {data.exams.map((paper,i)=>{
            const s = total(paper.responses)
            return <a className="row exam-link" href={'#/assessment/result/'+i} key={paper.at}>
              <span>{when(paper.at)}</span><b>{s.correct}/{s.checked} · {s.pending} pending</b><ArrowRight size={17}/>
            </a>
          })}
          <ArrowLink href="#/assessment">{data.draft?'Resume assessment':'Open assessment'}</ArrowLink>
        </section>
      </div>
      <section className="panel flow">
        <h2>Attempt history</h2>
        <div className="tools">
          <UnitSelect id={unit} onChange={v=>{setUnit(v);setLimit(10)}}/>
          <label className="field"><span>Result</span>
            <select value={filter} onChange={e=>{setFilter(e.target.value);setLimit(10)}}>
              <option value="">All attempts</option><option value="correct">Correct</option><option value="incorrect">Incorrect</option>
              <option value="pending">Awaiting review</option>
            </select></label>
        </div>
        {!history.length && <p className="muted">No attempts in this view.</p>}
        <div>{history.slice(0,limit).map((r,i)=><details key={r.at+'-'+r.task+'-'+i} className="history-row">
          <summary><span className="inline"><Clock3 size={16}/>{when(r.at)}</span><b>{getUnit(byTask.get(r.task)!.unit).title}</b>
            <span className={'badge '+r.verdict}>{r.verdict==='pending'?'Teacher review':r.verdict}</span>
            <ChevronDown size={18}/></summary>
          {r.support && <p className="muted">{r.support==='model'?'Model viewed':'Hint used'}</p>}
          <ResponseDetail row={r}/>
        </details>)}</div>
        {limit<history.length && <button className="btn secondary" onClick={()=>setLimit(limit+10)}>Show more</button>}
      </section>
      <section className="panel flow"><h2>Transfer progress</h2><ProgressFiles/></section>
    </div>
  </>
}
