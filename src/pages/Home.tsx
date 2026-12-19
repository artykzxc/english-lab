import { coverArt } from '../engine/assets.ts'
import { ArrowRight, ArrowUpRight, BookOpen, Check, FileText, GraduationCap, NotebookPen, Presentation, RotateCcw, Zap } from 'lucide-react'
import { Plate } from '../art/Plates.tsx'
import { course, getUnit } from '../content/course.ts'
import { pad, steps, type UnitId } from '../engine/model.ts'
import { courseStats, hasStep, unitSteps } from '../engine/progress.ts'
import { lessonLink, useApp } from '../components/context.tsx'
import { ArrowLink, Both, Meter, PageHead, Russian } from '../components/ui.tsx'

function ModuleCard({id}: {id: UnitId}) {
  const { data } = useApp()
  const u = getUnit(id)
  const done = unitSteps(data, id)
  const complete = done === steps.length
  const step = steps.find(s => !hasStep(data, id, s))
  return <a className="module-card" href={lessonLink(id, step)} aria-label={u.title + ' · ' + u.topic}>
    <Plate id={id}><span className="chapter-number">Module {pad(id)}</span></Plate>
    <div className="card-body">
      <div><h3>{u.title}</h3><span>{u.topic}</span></div>
      <span className={'round-arrow' + (complete ? ' complete' : '')}>{complete ? <Check/> : <ArrowRight/>}</span>
    </div>
    {done > 0 && <Meter value={done * 20} label={u.title + ' progress'}/>}
  </a>
}
export function CourseProgress() {
  const {completed, percent} = courseStats(useApp().data)
  return <div className="course-progress">
    <span>{completed.length} of {course.length} modules complete</span>
    <Meter value={percent} label="Learning path progress"/><strong>{percent}%</strong>
  </div>
}

function Hero() {
  const {data} = useApp()
  const {unit, step, started, percent} = courseStats(data)
  const finished = percent === 100
  return <section className="home-hero">
    <img className="hero-art" src={coverArt} alt="" fetchPriority="high" />
    <div className="hero-copy">
      <div className="edition"><GraduationCap strokeWidth={1.8} size={23}/>Academic Edition<span/></div>
      <h1>Welcome, <em>User!</em></h1>
      <p>Learn English. Build sentences. Master grammar.</p>
      <Russian>Добро пожаловать, пользователь! Изучай английский, составляй предложения и осваивай грамматику.</Russian>
      <div className="actions">
        <ArrowLink href={finished ? '#/assessment' : lessonLink(unit,step)}>{finished ? 'Final assessment' : started ? 'Continue learning' : 'Start learning'}</ArrowLink>
        <a href="#/practice/quick" className="btn secondary"><Zap size={18}/>Quick practice</a>
      </div>
      {started && !finished && <a href={lessonLink(unit,step)} className="resume">Module {pad(unit)} · {getUnit(unit).title} <span>/</span> {step}</a>}
    </div>
  </section>
}
export function Home() {
  return <>
    <Hero/>
    <section aria-labelledby="learning-title">
      <div className="section-heading">
        <h2 id="learning-title"><a href="#/path">Your learning path</a></h2>
        <CourseProgress/>
      </div>
      <div className="module-grid">
        {course.map(u => <ModuleCard key={u.id} id={u.id}/>)}
        <a className="module-card assessment-card" href="#/assessment">
          <Plate id={8}><span className="chapter-number">Final</span></Plate>
          <div className="card-body">
            <div><h3>Final Assessment</h3><span>All seven modules</span></div>
            <span className="round-arrow"><ArrowRight/></span>
          </div>
        </a>
      </div>
    </section>
    <div className="home-links">
      <a href="#/grammar"><BookOpen/>Grammar Library<ArrowUpRight/></a>
      <a href="#/sentence/studio"><NotebookPen/>Writing Studio<ArrowUpRight/></a>
      <a href="#/portfolio"><FileText/>Academic Workbook<ArrowUpRight/></a>
      <a href="#/teacher"><Presentation/>Teacher Mode<ArrowUpRight/></a>
    </div>
  </>
}
export function Path() {
  const {data} = useApp()
  return <>
    <PageHead title="Learning Path" kicker="Seven modules" intro={<>Read the rule, explore it, practise, write and review. Each step counts once.<Russian>Изучи правило, поэкспериментируй, потренируйся, напиши предложение и проверь себя.</Russian></>}>
      <CourseProgress/>
    </PageHead>
    <div className="path">
      {course.map(u => <section className="path-row panel" key={u.id}>
        <Plate id={u.id}/>
        <div><div className="eyebrow">Module {pad(u.id)} · {u.topic}</div>
          <h2><a href={lessonLink(u.id)}>{u.title}</a></h2><p><Both text={u.goal}/></p>
          <div className="path-steps">
            {steps.map((s, i) => <a key={s} href={lessonLink(u.id,s)} className={hasStep(data,u.id,s) ? 'done' : ''}>
              {hasStep(data,u.id,s) ? <Check size={15} aria-label="Completed"/> : i+1} {s}</a>)}
          </div>
        </div>
        <a className="icon-button" title={'Revisit ' + u.title} href={lessonLink(u.id)}><RotateCcw size={20}/></a>
      </section>)}
    </div>
    <div className="end-row"><ArrowLink href="#/assessment">Final assessment</ArrowLink></div>
  </>
}
