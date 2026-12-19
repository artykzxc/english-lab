import { coverArt, bookIcon } from '../engine/assets.ts'
import { useEffect, useRef, useState, type TouchEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Expand, GraduationCap, List, Minimize, X } from 'lucide-react'
import { course } from '../content/course.ts'
import { forUnit } from '../content/exercises.ts'
import { pad, type Unit } from '../engine/model.ts'
import { byUnit, courseStats, ownWork, revised, total } from '../engine/progress.ts'
import { slides, sectionFor, swipeDirection } from '../engine/presentation.ts'
import { stopSpeech } from '../engine/speech.ts'
import { PresentationContext, useApp } from '../components/context.tsx'
import { RevisionSlide } from '../components/Revision.tsx'
import { Both, FocusText, Language, Meter, Russian, Say, Segments } from '../components/ui.tsx'
import { Lab, Builder } from '../components/Labs.tsx'
import { PracticeSet } from '../components/Exercises.tsx'
import { Engraving, InkIcon } from '../art/Engraving.tsx'
import { Plate } from '../art/Plates.tsx'
import '../styles/teacher.css'

function TeachingPoint({unit}: {unit:Unit}) {
  const [index,setIndex] = useState(0)
  const r = unit.rules[index]
  const picks = [[0,1,10,12],[6,0,1,13,10],[0,1,4],[0,8,13],[3,2,10,13],[27,28,29],[3,5,10,13]]
  const example = unit.examples[picks[unit.id-1][index]]
  return <div className="teaching-point">
    <div className="teaching-copy">
      <div className="eyebrow">{unit.title}</div>
      <h1>{unit.topic}</h1>
      <h2>{r.title}</h2>
      <p><Both text={r}/></p>
      <div className="row point-control">
        <button className="icon-button" aria-label="Previous rule" disabled={!index} onClick={()=>setIndex(index-1)}><ChevronLeft/></button>
        <span>Rule {index+1} of {unit.rules.length}</span>
        <button className="icon-button" aria-label="Next rule" disabled={index===unit.rules.length-1} onClick={()=>setIndex(index+1)}><ChevronRight/></button>
      </div>
    </div>
    <div className="teaching-model">
      <Plate id={unit.id}/>
      <div key={index}>
        <p className="stage-model">{r.model}</p>
        <div className="row"><div><FocusText example={example}/><Russian>{example.ru}</Russian></div>
          <Say text={example.en}/></div>
      </div>
    </div>
  </div>
}
function IndependentSlide() {
  const {data}=useApp()
  const entries=ownWork(data).filter(row=>revised(data,row))
  const [show,setShow]=useState(false)
  return <div className="live-slide">
    <div className="row"><h1>Independent practice</h1>
      {!!entries.length && <Segments label="Independent practice" values={['Live writing','My revisions']} selected={show?'My revisions':'Live writing'} onChange={v=>setShow(v==='My revisions')}/>}
    </div>
    {show&&entries.length?<RevisionSlide items={entries}/>:<>
      <PracticeSet list={[forUnit(2)[7]]} demo/>
      <p className="muted demo-note">Classroom example · This text will not be saved.<Russian>Пробный ответ не попадёт в портфолио.</Russian></p>
    </>}
  </div>
}
function LearningResults() {
  const {data} = useApp()
  const stats = courseStats(data)
  const paper = data.exams[0]
  const result = paper && total(paper.responses)
  return <div className="slide-results">
    <h1>Learning results</h1>
    <div className="results-figures">
      <div><b>{stats.completed.length} / 7</b>Modules complete</div>
      <div><b>{ownWork(data).length}</b>Written submissions</div>
      <div><b>{result?result.correct+' / '+result.checked:'—'}</b>{result?'Latest assessment':'No test submitted'}</div>
    </div>
    <div className="results-bars">
      {course.map(u=>{
        const records = data.done.filter(key=>key.startsWith(u.id+'-')).length
        const counts = paper && total(byUnit(paper.responses,u.id))
        return <div key={u.id}><span>{u.title}</span>
          <Meter value={records*20} label={u.title+' steps'}/>
          <span>{records}/5 steps</span>
          {counts && <span>{counts.correct} / {counts.checked} correct</span>}</div>
      })}
    </div>
    <p className="muted">{result ? result.pending+' sentences await teacher review in the latest test.' : 'The chart shows completed steps in each lesson.'} Classroom demonstrations are excluded.
      <Russian>Показаны сохранённые результаты. Упражнения во время показа в статистику не входят.</Russian></p>
  </div>
}
function Slide({index,jump}: {index:number; jump:(index:number)=>void}) {
  const slide = slides[index]
  switch(slide.kind) {
    case 'title':return <div className="title-slide">
      <div><div className="edition"><GraduationCap/>Academic Edition<span/></div>
        <h1>English <em>Lab</em></h1>
        <p>Learn English. Build sentences.<br/>Master grammar.</p>
        <Russian>Английская грамматика в собственных предложениях.</Russian>
        <div className="slide-author" lang="ru">Асанов Артык</div>
      </div>
      <img src={coverArt} alt=""/>
    </div>
    case 'goals':return <div className="goal-slide">
      <h1>Learning objectives</h1>
      <p>Recognise a pattern. Change it. Explain your own sentence.<Russian>Узнай конструкцию, измени её и объясни собственное предложение.</Russian></p>
      <div className="goal-topics">
        {course.map(u=><button key={u.id} onClick={()=>jump(u.id*2)}>
          <InkIcon id={u.id}/><b>{u.title}</b><span>{u.topic}</span>
        </button>)}
      </div>
    </div>
    case 'rule': return <TeachingPoint unit={slide.unit}/>
    case 'lab':return <div className="live-slide">
      <h1>{slide.unit.title}</h1><Lab id={slide.unit.id}/>
    </div>
    case 'builder':return <div className="live-slide">
      <h1>Sentence Laboratory</h1><Builder/>
    </div>
    case 'ordering':return <div className="live-slide">
      <h1>Build it together</h1>
      <PracticeSet list={[forUnit(1)[11],forUnit(3)[3],forUnit(7)[3]]} demo/>
    </div>
    case 'writing':return <IndependentSlide/>
    case 'assessment':return <div className="live-slide">
      <h1>Knowledge assessment</h1>
      <p className="muted demo-note">Try a sample. The full assessment checks 35 answers and leaves seven sentences for a teacher.
        <Russian>Пробное задание. В полной работе 35 ответов с ключом и семь предложений для преподавателя.</Russian></p>
      <PracticeSet list={[forUnit(6)[0],forUnit(7)[4],forUnit(5)[5]]} demo hints={false}/>
    </div>
    case 'results':return <LearningResults/>
    case 'end':return <div className="closing-slide">
      <div><div className="eyebrow">Conclusion</div>
        <h1>One sentence,<br/><em>three decisions.</em></h1>
        <p>Who is involved?<br/>When does it happen?<br/>Which words make the meaning clear?</p>
        <Russian>Кто участвует? Когда это происходит? Какие слова точно передают смысл?</Russian>
        <button className="btn secondary" onClick={()=>jump(16)}>Return to the builder <ArrowRight size={20}/></button>
      </div>
      <Engraving/>
    </div>
  }
}

function Deck() {
  const [index,setIndex] = useState(0)
  const [full,setFull] = useState(!!document.fullscreenElement)
  const [outline,setOutline] = useState(false)
  const {notify} = useApp()
  const touch = useRef<{x:number;y:number}|null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLDialogElement>(null)
  const current = slides[index]
  const jump = (i:number) => {
    setIndex(Math.max(0,Math.min(slides.length-1,i)))
    setOutline(false)
  }
  const toggle = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { notify('Fullscreen is unavailable here. The slide still fills the browser window.') }
  }
  const exit = () => {
    if(document.fullscreenElement) void document.exitFullscreen().catch(()=>{})
    location.hash='/'
  }
  useEffect(()=>{
    const el = menu.current!
    if (outline) el.showModal()
    else el.close()
  },[outline])
  useEffect(()=>{
    const update=()=>setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange',update)
    return ()=>{
      document.removeEventListener('fullscreenchange',update)
      if (document.fullscreenElement) void document.exitFullscreen().catch(()=>{})
    }
  },[])
  useEffect(()=>{
    stopSpeech()
    stage.current?.scrollTo(0,0)
    document.title = current.name+' · Teacher Mode'
  },[index,current])
  useEffect(()=>{
    const keys=(event:KeyboardEvent)=>{
      if (outline || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return
      const field = event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable=true]')
      if(field) return
      if(event.key==='ArrowRight') jump(index+1)
      else if(event.key==='ArrowLeft') jump(index-1)
      else if(event.key==='Home') jump(0)
      else if(event.key==='End') jump(slides.length-1)
      else if(event.key.toLowerCase()==='f') void toggle()
      else if(event.key==='Escape'&&!full) exit()
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown',keys)
    return ()=>window.removeEventListener('keydown',keys)
  })
  const onTouchStart = (e:TouchEvent) => {
    touch.current = null
    if(e.touches.length!==1 || (e.target instanceof Element && e.target.closest('input,select,textarea,button,a'))) return
    touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY}
  }
  const onTouchEnd = (e:TouchEvent) => {
    if(!touch.current) return
    const t = e.changedTouches[0]
    const delta = swipeDirection(t.clientX-touch.current.x,t.clientY-touch.current.y)
    if(delta) jump(index+delta)
    touch.current=null
  }
  return <main id="main" tabIndex={-1} className="deck">
    <header className="deck-bar">
      <div className="deck-brand"><img src={bookIcon} alt="" width={38}/><b>English Lab</b></div>
      <span>{sectionFor(index)}</span>
      <div className="deck-actions">
        <Language/>
        <button className="icon-button" title={full?'Exit fullscreen':'Fullscreen (F)'} aria-label={full?'Exit fullscreen':'Enter fullscreen'} onClick={toggle}>{full?<Minimize/>:<Expand/>}</button>
        <button className="icon-button" title="Exit teacher mode" aria-label="Exit teacher mode" onClick={exit}><X/></button>
      </div>
    </header>
    <div className="stage" ref={stage} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={()=>touch.current=null}>
      <section key={index} className={'slide slide-'+current.kind}><Slide index={index} jump={jump}/></section>
    </div>
    <footer className="deck-control">
      <button onClick={()=>jump(index-1)} disabled={!index} className="btn secondary" aria-label="Previous slide"><ArrowLeft/><span>Previous</span></button>
      <div className="deck-indicator">
        <button aria-label="Slide list" onClick={()=>setOutline(true)}><List/><span aria-live="polite">{pad(index+1)} / {slides.length}</span></button>
        <Meter value={100*(index+1)/slides.length} label="Slide progress"/>
      </div>
      {index===slides.length-1?<button onClick={exit} className="btn primary" aria-label="Finish presentation"><span>Finish</span><Check/></button>:
        <button onClick={()=>jump(index+1)} className="btn primary" aria-label="Next slide"><span>Next</span><ArrowRight/></button>}
    </footer>
    <dialog ref={menu} className="slide-list panel" aria-labelledby="slides-title" onCancel={()=>setOutline(false)}>
      <div className="row"><h2 id="slides-title">Slides</h2><button className="icon-button" aria-label="Close slides" onClick={()=>setOutline(false)}><X/></button></div>
      <nav>{slides.map((s,i)=><button onClick={()=>jump(i)} key={i} aria-label={pad(i+1)+' '+s.name} aria-current={index===i?'step':undefined}>
        <span>{pad(i+1)}</span>{s.name}</button>)}</nav>
    </dialog>
  </main>
}

export default function Teacher() {
  return <PresentationContext><Deck/></PresentationContext>
}

