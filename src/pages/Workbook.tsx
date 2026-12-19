import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight, Printer } from 'lucide-react'
import { byTask, exam, forUnit } from '../content/exercises.ts'
import { course } from '../content/course.ts'
import { parts, pronouns } from '../content/tables.ts'
import { pad, type Attempt, type DatedVersion, type Exercise, type Progress, type Unit } from '../engine/model.ts'
import { byUnit, courseStats, ownWork, revised, total, when, writingKey } from '../engine/progress.ts'
import { discussion } from '../content/discussion.ts'
import { versions } from '../engine/revisions.ts'
import { Engraving, InkIcon } from '../art/Engraving.tsx'
import { useApp } from '../components/context.tsx'
import { Both, FocusText, Language, Russian } from '../components/ui.tsx'
import '../styles/print.css'

type Sheet = { title:string; content:ReactNode; section?:string; variant?:string }
const sets = course.map(u=>[2,5,6].map(i=>forUnit(u.id)[i]))
const author = 'Асанов Артык'

function Cover({data}: {data:Progress}) {
  const s = data.settings
  const lines = [
    ['Author', author],['Discipline','English Language'],['Institution',s.institution],
    ['Group',s.group],['Teacher',s.teacher],['Submission date',s.date],
  ]
  return <div className="book-cover">
    <div className="book-edition">Academic Edition <span/> v1.0.0</div>
    <h1>English Lab</h1>
    <h2>Academic Workbook</h2>
    <Engraving/>
    <p>Learn English. Build sentences. Master grammar.</p>
    <dl>{lines.map(([caption,value])=><div key={caption}><dt>{caption}</dt><dd>{value}</dd></div>)}</dl>
  </div>
}
function Contents({sheets}: {sheets:Sheet[]}) {
  return <>
    <div className="print-label">Reading guide</div>
    <h2>Contents</h2>
    <ol className="contents">{sheets.map((s,i)=>s.section && <li key={i}>
      <span>{s.section}</span><i/><strong>{pad(i+1)}</strong>
    </li>)}</ol>
    <div className="print-callout">
      <h3>How to use these pages</h3>
      <p>Read the rule and study the words. Cover the model sentences, then write your own. Keep your first answer visible when you make a correction.</p>
      <Russian>Прочитай правило, изучи слова, закрой образцы и составь своё предложение. Когда исправляешь ошибку, оставь первый вариант для сравнения.</Russian>
    </div>
  </>
}
function Purpose() {
  return <>
    <div className="print-label">Independent study</div>
    <h2>Purpose &amp; objectives</h2>
    <p className="print-lead">The aim is to write and explain original English sentences using seven topics from the course.</p>
    <Russian>Цель самостоятельной работы — научиться составлять и объяснять собственные английские предложения по семи темам курса.</Russian>
    <div className="objective-list">
      {course.map(u=><div key={u.id}><InkIcon id={u.id}/><div><h3>{u.title}</h3><p><Both text={u.goal}/></p></div></div>)}
    </div>
    <div className="print-callout"><h3>Evidence of learning</h3>
      <p>Course examples are labelled as models. Independent writing and assessment results have separate sections. A teacher checks meaning, grammar and originality.</p>
    </div>
  </>
}

function LessonNotes({unit}: {unit:Unit}) {
  return <>
    <div className="print-unit-title">
      <div><div className="print-label">Module {pad(unit.id)} · {unit.title}</div><h2>{unit.topic}</h2></div>
      <InkIcon id={unit.id}/>
    </div>
    <div className="print-goal"><Both text={unit.goal}/></div>
    <div className="print-rules">
      {unit.rules.map((r,i)=><section key={i}><div className="print-rule-head"><h3>{i+1}. {r.title}</h3><b>{r.model}</b></div>
        <p><Both text={r}/></p></section>)}
    </div>
    <div className="print-callout"><h3>Remember</h3><p><Both text={unit.recap}/></p></div>
  </>
}
function WordBank({unit}: {unit:Unit}) {
  const ru = useApp().data.settings.russian
  const trio = unit.id===2||unit.id===6
  const words = unit.words
  return <>
    <div className="print-label">Module {pad(unit.id)} · {unit.title}</div>
    <h2>{unit.id===4?'Word classes':'Word bank'}</h2>
    <p>Read the first column aloud. Cover the next column and try to recall it.</p>
    {unit.id===3 ? <table>
      <thead><tr><th>Subject</th><th>Object</th><th>Subject in use</th><th>Object in use</th></tr></thead>
      <tbody>{pronouns.map(([s,o,sr,or],i)=><tr key={s}>
        <td><b>{s}</b><Russian>{sr}</Russian></td><td><b>{o}</b><Russian>{or}</Russian></td>
        <td>{unit.examples[i*2].en}</td><td>{unit.examples[i*2+1].en}</td>
      </tr>)}</tbody>
    </table> : unit.id===4 ? <table className="class-table">
      <thead><tr><th>Part of speech</th><th>Function</th><th>Examples</th></tr></thead>
      <tbody>{parts.map(([name,rus,en,def],i)=><tr key={name}>
        <td><b>{name}</b><Russian>{rus}</Russian></td><td>{en}<Russian>{def}</Russian></td><td>{words[i].forms.join(' · ')}</td>
      </tr>)}</tbody>
    </table> : <table>
      <thead><tr>{(unit.id===2?['Positive','Comparative','Superlative']:unit.id===6?['V1 · Base','V2 · Past simple','V3 · Past participle']:['Word','In context']).map(x=><th key={x}>{x}</th>)}
        {ru && <th>Meaning</th>}</tr></thead>
      <tbody>{words.map(w=><tr key={w.id}>
        <td><b>{w.en}</b></td>{trio?w.forms.map((form,i)=><td key={i}>{form}</td>):<td>{w.example.en}</td>}{ru&&<td lang="ru">{w.ru}</td>}
      </tr>)}</tbody>
    </table>}
    <div className="print-bottom">
      <h3>From memory</h3><p>Write three words or forms you want to remember. Use one in a new sentence.</p>
      <Lines n={unit.id===5?2:4}/>
    </div>
  </>
}
function Gallery({unit,start}: {unit:Unit;start:number}) {
  const ru = useApp().data.settings.russian
  const lines = unit.examples.slice(start,unit.id===6?start+15:undefined)
  return <>
    <div className="print-label">Module {pad(unit.id)} · {unit.title}</div>
    <h2>Model sentences{unit.id===6?' · '+(start===0?'1':'2'):''}</h2>
    <p>These examples come from the course. Read the highlighted words aloud.</p>
    <table className="models">
      <thead><tr><th>No.</th><th>English</th>{ru&&<th>Russian</th>}</tr></thead>
      <tbody>{lines.map((line,i)=><tr key={i}>
        <td>{pad(start+i+1)}</td><td><FocusText example={line}/></td>{ru&&<td lang="ru">{line.ru}</td>}
      </tr>)}</tbody>
    </table>
    <div className="print-bottom">
      <h3>Try it yourself</h3><p>{forUnit(unit.id)[start===0?7:15].prompt}</p><Lines n={2}/>
    </div>
  </>
}
function Lines({n}: {n:number}) {
  return <div className="writing-lines">{Array.from({length:n},(_,i)=><i key={i}/>)}</div>
}
function writingPages(data:Progress) {
  // Reserve extra space for long unbroken input, including maximal-width Latin glyphs.
  const pages:Attempt[][]=[[]]
  let load=0
  for (const r of ownWork(data)) {
    const note=revised(data,r)
    const weight=4+Math.ceil(r.answer.length/36)+(r.reason?2+Math.ceil(r.reason.length/30):0)+(note?3+Math.ceil(note.answer.length/36)+Math.ceil(note.reason.length/30):0)
    if (load && load+weight>33) {pages.push([]);load=0}
    pages[pages.length-1].push(r)
    load+=weight
  }
  return pages
}
function Independent({rows}: {rows:Attempt[]}) {
  const {data}=useApp()
  return <>
    <div className="print-label">Student portfolio</div>
    <h2>Independent sentences</h2>
    {rows.length ? <>
      <p>Written by the student and reproduced as submitted. Awaiting teacher review.</p>
      <div className="student-work">
        {rows.map((r,i)=><div key={i}>
          <div className="print-label">{course[byTask.get(r.task)!.unit-1].title} · {r.task.startsWith('final')?'Assessment':r.task.startsWith('studio')?'Writing Studio':'Practice'} · {when(r.at)}</div>
          <p>{r.answer}</p>
          {r.reason && <p><b>My explanation</b> · {r.reason}</p>}
          {revised(data,r) && <div className="printed-revision">
            <p><b>My revision</b> · {revised(data,r)?.answer}</p>
            {revised(data,r)?.reason&&<p><b>Reason</b> · {revised(data,r)?.reason}</p>}
          </div>}
        </div>)}
      </div>
      <div className="print-bottom"><h3>Teacher’s notes</h3><Lines n={2}/></div>
    </> : <>
      <p>No independent sentences have been submitted in the app. Use the space below to write your own sentences by hand.</p>
      <Russian>В приложении пока нет сохранённых авторских предложений. Ниже можно написать свои примеры от руки.</Russian>
      <div className="empty-work">{course.map(u=><div key={u.id}><h3>{pad(u.id)} · {u.topic}</h3><Lines n={2}/></div>)}</div>
    </>}
  </>
}
function Exercises({questions,start}: {questions:Exercise[][];start:number}) {
  return <>
    <div className="print-label">Self-study · Part {start===0?1:2}</div>
    <h2>Practice exercises</h2>
    <p>Complete the gap, transform a sentence and translate from Russian. Check your work using the separate key.</p>
    <div className="print-practice">
      {questions.map((tasks,j)=><div key={j}>
        <h3>{pad(tasks[0].unit)} · {course[tasks[0].unit-1].topic}</h3>
        {tasks.map((task,i)=><div key={i}><p><b>{pad((j+start)*3+i+1)}</b> {task.format==='Translate'&&'Translate · '}{task.prompt}</p><Lines n={1}/></div>)}
      </div>)}
    </div>
  </>
}
function Key() {
  return <>
    <div className="print-label">Practice exercises only</div>
    <h2>Practice key</h2>
    <p>One possible answer per question. Some translations have other valid forms. Compare your choices with the rules before correcting them.</p>
    <table className="answer-table">
      <thead><tr><th>No.</th><th>Topic</th><th>Answer</th></tr></thead>
      <tbody>{sets.flat().map((task,i)=><tr key={task.id}>
        <td>{pad(i+1)}</td><td>{course[task.unit-1].title}</td><td>{task.answers[0]}</td>
      </tr>)}</tbody>
    </table>
    <div className="print-bottom"><h3>One correction I can explain</h3><Lines n={2}/></div>
  </>
}
function Results({data}: {data:Progress}) {
  const last = data.exams[0]
  const stats = last && total(last.responses)
  return <>
    <div className="print-label">Self-assessment record</div>
    <h2>Final assessment</h2>
    {last ? <>
      <p>Latest submission · {when(last.at)} · {data.exams.length} completed attempt{data.exams.length===1?'':'s'}</p>
      <p className="print-lead">{stats.correct} / {stats.checked} correct ({stats.percent}%) · {stats.wrong} incorrect · {stats.pending} awaiting review</p>
    </> : <div className="print-goal">No assessment has been submitted. There is no score to report.
      <Russian>Итоговая проверка пока не сдана. Результата нет.</Russian></div>}
    <table><thead><tr><th>Topic</th><th>Correct</th><th>Incorrect</th><th>Pending</th></tr></thead>
      <tbody>{course.map(u=>{
        const counts = last && total(byUnit(last.responses,u.id))
        return <tr key={u.id}><td>{u.topic}</td>
          <td>{counts?.correct??'—'}</td><td>{counts?.wrong??'—'}</td><td>{counts?.pending??'—'}</td>
        </tr>
      })}</tbody>
    </table>
    <div className="print-callout"><h3>How to read the result</h3>
      <p>The assessment includes {exam.length} tasks. Each topic has five questions with an answer key and one independent writing prompt. Only answers checked against the key enter the percentage. This is an internal practice result, not an official academic grade.</p>
      <Russian>В каждой теме пять заданий с ключом и одно авторское предложение. Процент рассчитывается только по заданиям с ключом. Это внутренняя самопроверка, а не официальная оценка.</Russian>
    </div>
    <div className="print-bottom"><h3>Teacher’s comments</h3><Lines n={5}/></div>
  </>
}
function Conclusion({data}: {data:Progress}) {
  const stats = courseStats(data)
  return <>
    <div className="print-label">Reflection</div>
    <h2>Conclusion</h2>
    <p className="print-lead">A sentence begins with a choice about meaning. Who is involved? When does it happen? Which detail matters?</p>
    <p>Use those choices to select a subject, a verb form and any other words you need. To check your understanding, change one part of a sentence and explain what else must change with it.</p>
    <Russian>Сначала определи смысл. Кто участвует, когда происходит событие и какая деталь важна? Выбери подлежащее и форму глагола. Измени одну часть предложения и объясни, что ещё должно измениться.</Russian>
    <div className="print-callout"><h3>My record in English Lab</h3>
      <p>{stats.completed.length} of 7 modules complete · {ownWork(data).length} independent submissions · {data.exams.length} completed assessments</p>
    </div>
    <div className="reflection">
      {['Which rule can I now explain in my own words?', 'Which mistake did I correct, and why?', 'What will I practise next?'].map(question=>
        <div key={question}><h3>{question}</h3><Lines n={3}/></div>)}
    </div>
    <div className="print-bottom signatures"><span>Student</span><i/><span>Teacher</span><i/></div>
  </>
}
function sheetsFor(data:Progress):Sheet[] {
  const pages:Sheet[]=[
    {title:'Title page',content:<Cover data={data}/>,variant:'cover-sheet'},
    {title:'Contents',content:null},
    {title:'Purpose & objectives',section:'Purpose & objectives',content:<Purpose/>,variant:'objectives'},
  ]
  for (const unit of course) {
    pages.push(
      {title:unit.title+' · Rules',section:pad(unit.id)+' · '+unit.topic,content:<LessonNotes unit={unit}/>,variant:'notes-page unit-'+unit.id},
      {title:unit.title+' · Words',content:<WordBank unit={unit}/>,variant:'words-page unit-'+unit.id},
      {title:unit.title+' · Models',content:<Gallery unit={unit} start={0}/>,variant:'gallery-page unit-'+unit.id},
    )
    if(unit.id===6) pages.push({title:unit.title+' · More models',content:<Gallery unit={unit} start={15}/>,variant:'gallery-page unit-6'})
  }
  writingPages(data).forEach((rows,i)=>pages.push({title:'Independent sentences',section:i===0?'Independent sentences':undefined,content:<Independent rows={rows}/>}))
  pages.push(
    {title:'Practice exercises · 1',section:'Practice exercises',content:<Exercises questions={sets.slice(0,4)} start={0}/>},
    {title:'Practice exercises · 2',content:<Exercises questions={sets.slice(4)} start={4}/>},
    {title:'Practice key',section:'Practice key',content:<Key/>},
    {title:'Final assessment',section:'Final assessment',content:<Results data={data}/>},
    {title:'Conclusion',section:'Conclusion',content:<Conclusion data={data}/>},
  )
  pages[1].content=<Contents sheets={pages}/>
  return pages
}
function DefenceSheet({row,page}:{row:Attempt;page:DatedVersion}) {
  const task=byTask.get(row.task)!
  const unit=course[task.unit-1]
  const {data}=useApp()
  const history=versions(data,row)
  const index=history.findIndex(v=>v.at===page.at&&v.answer===page.answer)
  const long=row.answer.length+page.answer.length+(row.reason?.length??0)+page.reason.length>460
  return <div className={'oral-sheet'+(long?' dense':'')}>
    <div className="oral-title">
      <div><div className="print-label">Independent writing · Module {pad(task.unit)}</div>
        <h2>{unit.topic}</h2></div>
      <InkIcon id={task.unit}/>
    </div>
    <div className="oral-brief"><b>{task.prompt}</b><Russian>{task.hint.ru}</Russian></div>
    <div className="oral-copy">
      <div className="print-label">First version · {when(row.at)}</div>
      <p>{row.answer}</p>
      {row.reason&&<p className="oral-reason"><b>My explanation</b> · {row.reason}</p>}
    </div>
    {index>0?<div className="oral-copy next">
      <div className="print-label">My revision · V{index+1} · {when(page.at)}</div>
      <p>{page.answer}</p>
      {page.reason&&<p className="oral-reason"><b>Why I changed it</b> · {page.reason}</p>}
    </div>:<div className="oral-copy next">
      <div className="print-label">Rewrite one detail and explain your decision</div>
      <Lines n={3}/>
    </div>}
    <div className="print-callout"><h3>Question for discussion</h3><Both text={discussion(task.unit*2).ask}/></div>
    <div className="oral-review">
      <h3>Teacher feedback</h3>
      <table><thead><tr><th>What the student can explain</th><th>Clear</th><th>Revisit</th></tr></thead>
        <tbody>
          {['How the words fit the situation','Why the grammar works','What changed in the new version'].map(item=>
            <tr key={item}><td>{item}</td><td><i/></td><td><i/></td></tr>)}
        </tbody>
      </table>
    </div>
    <div className="print-bottom"><h3>One next step</h3><Lines n={2}/></div>
  </div>
}

export default function Workbook({args}:{args:string[]}) {
  const {data}=useApp()
  const single=args[0]==='defence'
  const row=single?ownWork(data).find(r=>writingKey(r)===args[1]):undefined
  if (single&&!row) return <main className="wrap view flow" id="main" tabIndex={-1}>
    <h1>Writing sample unavailable</h1>
    <p>Open a submitted sentence in this profile to print its discussion sheet.</p>
    <a className="btn secondary" href="#/portfolio">Portfolio</a>
  </main>
  return <Preview row={row}/>
}

function Preview({row}:{row?:Attempt}) {
  const {data} = useApp()
  const [index,setIndex] = useState(0)
  const frame = useRef<HTMLDivElement>(null)
  const list=row?versions(data,row):[]
  const [edition,setEdition]=useState(list.length-1)
  const pages:Sheet[] = row?[{title:'Discussion sheet',content:<DefenceSheet row={row} page={list[edition]}/>}]:sheetsFor(data)
  const [scale,setScale] = useState(1)
  useEffect(()=>{
    const el=frame.current!
    const resize=()=>setScale(Math.min(1, el.clientWidth / (210*96/25.4)))
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    return ()=>observer.disconnect()
  },[])
  return <main className="workbook-screen" id="main" tabIndex={-1}>
    <div className="preview-top no-print">
      <a href="#/portfolio" className="btn secondary small"><ArrowLeft size={17}/>Portfolio</a>
      <div className="inline preview-pages">
        {row?list.length>1?<label><span className="sr-only">Revision to print</span>
          <select aria-label="Revision to print" value={edition} onChange={e=>setEdition(+e.target.value)}>
            {list.map((v,i)=>i>0&&<option key={i} value={i}>Original + V{i+1} · {when(v.at)}</option>)}
          </select>
        </label>:<b>Discussion sheet · A4</b>:<>
        <button className="icon-button" disabled={!index} aria-label="Previous page" onClick={()=>setIndex(index-1)}><ChevronLeft/></button>
        <label><span className="sr-only">Preview page</span><select aria-label="Preview page" value={index} onChange={e=>setIndex(+e.target.value)}>
          {pages.map((s,i)=><option key={i} value={i}>{pad(i+1)} / {pages.length} · {s.title}</option>)}
        </select></label>
        <button className="icon-button" disabled={index===pages.length-1} aria-label="Next page" onClick={()=>setIndex(index+1)}><ChevronRight/></button></>}
      </div>
      <div className="inline preview-actions"><Language/><button className="btn primary small" onClick={async()=>{await document.fonts.ready;window.print()}}><Printer size={17}/>Print / Save as PDF</button></div>
    </div>
    <div ref={frame} className="preview-window">
      <div className="book-scale" style={{height:`${296.6*scale}mm`}}>
        <div className="book-pages" style={{transform:`scale(${scale})`}}>
          {pages.map((s,i)=><article key={i} className={'sheet '+(s.variant||'')+(i===index?' current':'')} aria-label={s.title}>
            {(i>0||row)&&<header><b>English Lab</b><i/><span>{row?'Discussion sheet':'Academic Workbook'}</span></header>}
            <div className="sheet-content">{s.content}</div>
            <footer><span>{author}</span><span>English Language</span><strong>{pad(i+1)} / {pages.length}</strong></footer>
          </article>)}
        </div>
      </div>
    </div>
    <p className="preview-hint no-print">A4 · Portrait · 100% scale · Turn off browser headers and footers. RU adds explanations and translations.</p>
  </main>
}
