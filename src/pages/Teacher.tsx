import { coverArt, bookIcon } from '../engine/assets.ts'
import { useEffect, useRef, useState, type TouchEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Expand, GraduationCap, List, Minimize, PenLine, X, Eye, EyeOff, MessagesSquare, Route } from 'lucide-react'
import { course } from '../content/course.ts'
import { forUnit } from '../content/exercises.ts'
import { pad, type Unit, type UnitId } from '../engine/model.ts'
import { byUnit, courseStats, ownWork, revised, total } from '../engine/progress.ts'
import { discussion } from '../content/discussion.ts'
import { defencePath, slides, sectionFor, swipeDirection } from '../engine/presentation.ts'
import { stopSpeech } from '../engine/speech.ts'
import { PresentationContext, useApp } from '../components/context.tsx'
import { RevisionSlide } from '../components/Revision.tsx'
import { Both, FocusText, Language, Meter, Russian, Say, Segments, UnitSelect } from '../components/ui.tsx'
import { LiveBoard } from '../components/LiveBoard.tsx'
import { Lab, Builder } from '../components/Labs.tsx'
import { PracticeSet } from '../components/Exercises.tsx'
import { Engraving, InkIcon } from '../art/Engraving.tsx'
import { Plate } from '../art/Plates.tsx'
import '../styles/teacher.css'

function TeachingPoint({unit}: {unit:Unit}) {
  const [index,setIndex] = useState(0)
  const [covered,setCovered]=useState(false)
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
        <button className="btn secondary small" aria-pressed={covered} onClick={()=>{stopSpeech();setCovered(!covered)}}>
          {covered?<><Eye size={18}/>Reveal model</>:<><EyeOff size={18}/>Cover model</>}
        </button>
      </div>
    </div>
    <div className="teaching-model">
      <Plate id={unit.id}/>
      <div key={index}>
        {covered?<><p className="stage-model">Your turn</p><div className="row"><div><Both text={unit.goal}/></div></div></>:<>
        <p className="stage-model">{r.model}</p>
        <div className="row"><div><FocusText example={example}/><Russian>{example.ru}</Russian></div>
          <Say text={example.en}/></div></>}
      </div>
    </div>
  </div>
}
function IndependentSlide({board,focus}:{board:(id:UnitId)=>void;focus?:UnitId}) {
  const [topic,setTopic]=useState<UnitId>(focus??2)
  const {data}=useApp()
  const entries=ownWork(data).filter(row=>revised(data,row))
  const [show,setShow]=useState(false)
  return <div className="live-slide">
    <div className="row"><h1>Independent practice</h1>
      {!!entries.length && <Segments label="Independent practice" values={['Live writing','My revisions']} selected={show?'My revisions':'Live writing'} onChange={v=>setShow(v==='My revisions')}/>}
    </div>
    {show&&entries.length?<RevisionSlide items={entries}/>:<>
      <div className="tools demo-topics">
        <UnitSelect id={topic} all={false} onChange={id=>{if(id)setTopic(id)}}/>
        <button className="btn secondary small" onClick={()=>board(topic)}><PenLine size={16}/>Write on the board</button>
      </div>
      <PracticeSet key={topic} list={[forUnit(topic)[7],forUnit(topic)[15]]} demo/>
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
function Slide({index,jump,board,choose,focus}: {
  index:number; jump:(index:number)=>void; board:(id:UnitId)=>void; choose:()=>void; focus?:UnitId
}) {
  const slide = slides[index]
  switch(slide.kind) {
    case 'title':return <div className="title-slide">
      <div><div className="edition"><GraduationCap/>Academic Edition<span/></div>
        <h1>English <em>Lab</em></h1>
        <p>Learn English. Build sentences.<br/>Master grammar.</p>
        <Russian>Английская грамматика в собственных предложениях.</Russian>
        <div className="slide-author" lang="ru">Асанов Артык</div>
        <button className="btn defence-choice" onClick={choose}><Route size={20}/>{focus?'Change route':'Short defence'}</button>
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
      <Lab id={slide.unit.id} heading={<h1>{slide.unit.title}</h1>}/>
    </div>
    case 'builder':return <div className="live-slide">
      <h1>Sentence Laboratory</h1><Builder/>
    </div>
    case 'ordering':return <div className="live-slide">
      <h1>Build it together</h1>
      <PracticeSet list={[forUnit(1)[11],forUnit(3)[3],forUnit(7)[3]]} demo/>
    </div>
    case 'writing':return <IndependentSlide board={board} focus={focus}/>
    case 'assessment':return <div className="live-slide">
      <h1>Knowledge assessment</h1>
      <p className="muted demo-note">Try a sample. The full assessment checks 35 answers and leaves seven sentences for a teacher.
        <Russian>Пробное задание. В полной работе 35 ответов с ключом и семь предложений для преподавателя.</Russian></p>
      <PracticeSet list={focus?[forUnit(focus)[8],forUnit(focus)[12],forUnit(focus)[13]]:[forUnit(6)[0],forUnit(7)[4],forUnit(5)[5]]} demo hints={false}/>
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
  const [outline,setOutline] = useState<'slides'|'short'|'discussion'>()
  const [focus,setFocus]=useState<UnitId>()
  const path=defencePath(focus)
  const position=path.indexOf(index)
  const {ask,listen}=discussion(index,focus)
  const [boardOpen,setBoardOpen]=useState(false)
  const [boardTopic,setBoardTopic]=useState<UnitId>(1)
  const {notify} = useApp()
  const touch = useRef<{x:number;y:number}|null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLDialogElement>(null)
  const current = slides[index]
  const openBoard=(id:UnitId='unit' in current?current.unit.id:focus??boardTopic)=>{
    setBoardTopic(id)
    setBoardOpen(true)
  }
  const jump = (i:number) => {
    const target=Math.max(0,Math.min(slides.length-1,i))
    const slide=slides[target]
    if (focus && !path.includes(target)) setFocus('unit' in slide?slide.unit.id:undefined)
    setIndex(target)
    setOutline(undefined)
  }
  const move=(step:number)=>jump(path[Math.max(0,Math.min(path.length-1,position+step))])
  const startDefence=(topic:UnitId)=>{
    setFocus(topic)
    setBoardTopic(topic)
    setIndex(1)
    setOutline(undefined)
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
    if (outline) {
      stopSpeech()
      if(!el.open)el.showModal()
      el.scrollTo(0,0)
    }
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
      if (outline || boardOpen || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return
      const field = event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable=true]')
      if(field) return
      if(event.key==='ArrowRight') move(1)
      else if(event.key==='ArrowLeft') move(-1)
      else if(event.key==='Home') jump(0)
      else if(event.key==='End') jump(slides.length-1)
      else if(event.key.toLowerCase()==='f') void toggle()
      else if(event.key.toLowerCase()==='b') openBoard()
      else if(event.key.toLowerCase()==='d') setOutline('discussion')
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
    if(delta) move(delta)
    touch.current=null
  }
  return <main id="main" tabIndex={-1} className="deck">
    <header className="deck-bar">
      <div className="deck-brand"><img src={bookIcon} alt="" width={38}/><b>English Lab</b></div>
      <span>{focus?'Short defence · '+course[focus-1].title:sectionFor(index)}</span>
      <div className="deck-actions">
        <button className="btn secondary small open-board" aria-label="Live board" title="Live board (B)" onClick={()=>openBoard()}><PenLine size={18}/><span>Live board</span></button>
        <Language/>
        <button className="icon-button" title={full?'Exit fullscreen':'Fullscreen (F)'} aria-label={full?'Exit fullscreen':'Enter fullscreen'} onClick={toggle}>{full?<Minimize/>:<Expand/>}</button>
        <button className="icon-button" title="Exit teacher mode" aria-label="Exit teacher mode" onClick={exit}><X/></button>
      </div>
    </header>
    <div className="stage" ref={stage} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={()=>touch.current=null}>
      <section key={index} className={'slide slide-'+current.kind}><Slide index={index} jump={jump} board={openBoard} focus={focus} choose={()=>setOutline('short')}/></section>
    </div>
    <footer className="deck-control">
      <button onClick={()=>move(-1)} disabled={!index} className="btn secondary" aria-label="Previous slide"><ArrowLeft/><span>Previous</span></button>
      <div className="deck-indicator">
        <button aria-label="Slide list" onClick={()=>setOutline('slides')}><List/><span aria-live="polite">{pad(position+1)} / {path.length}</span></button>
        <Meter value={100*(position+1)/path.length} label="Slide progress"/>
        <button className="discuss-button" aria-label="Discuss" title="Discuss (D)" onClick={()=>setOutline('discussion')}><MessagesSquare size={21}/><span>Discuss</span></button>
      </div>
      {index===slides.length-1?<button onClick={exit} className="btn primary" aria-label="Finish presentation"><span>Finish</span><Check/></button>:
        <button onClick={()=>move(1)} className="btn primary" aria-label="Next slide"><span>Next</span><ArrowRight/></button>}
    </footer>
    <LiveBoard open={boardOpen} initial={boardTopic} close={()=>setBoardOpen(false)}/>
    <dialog ref={menu} className={'slide-list panel '+(outline??'')} aria-labelledby="slides-title" onCancel={()=>setOutline(undefined)}>
      <div className="row">
        <h2 id="slides-title">{outline==='short'?'Choose a topic':outline==='discussion'?'Discuss':'Slides'}</h2>
        <button className="icon-button" aria-label="Close slides" onClick={()=>setOutline(undefined)}><X/></button>
      </div>
      {outline==='discussion'?<div className="flow discussion-content">
        <div className="eyebrow">{current.name}</div>
        <h3><Both text={ask}/></h3>
        <details><summary>Listen for</summary><p><Both text={listen}/></p></details>
        <button className="btn secondary" onClick={()=>{setOutline(undefined);openBoard()}}><PenLine size={17}/>Write on the board</button>
      </div>:outline==='short'?<>
        <p className="defence-intro">Nine slides, one topic. Show a rule, try an experiment, transform a sentence and explain your own writing.
          <Russian>Девять слайдов по одной теме. Покажи правило и опыт, измени предложение и объясни собственный пример.</Russian>
        </p>
        <nav>{course.map(u=><button key={u.id} onClick={()=>startDefence(u.id)} aria-label={'Focus on '+u.title}>
          <InkIcon id={u.id}/><b>{u.title}</b></button>)}</nav>
        <button className="text-link" onClick={()=>{setFocus(undefined);setOutline(undefined)}}>All 22 slides</button>
      </>:outline==='slides'&&<>
        <div className="actions route-controls">
          <button className="btn secondary small" onClick={()=>setOutline('short')}><Route size={16}/>{focus?'Change topic':'Short defence'}</button>
          {focus&&<button className="text-link" onClick={()=>setFocus(undefined)}>All 22 slides</button>}
        </div>
        <nav>{path.map((i,pos)=><button onClick={()=>jump(i)} key={i} aria-label={pad(pos+1)+' '+slides[i].name} aria-current={index===i?'step':undefined}>
          <span>{pad(pos+1)}</span>{slides[i].name}</button>)}</nav>
      </>}
    </dialog>
  </main>
}

export default function Teacher() {
  return <PresentationContext><Deck/></PresentationContext>
}

