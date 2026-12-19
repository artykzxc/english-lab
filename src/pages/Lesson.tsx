import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, CircleCheck, FlaskConical, Repeat2, Star } from 'lucide-react'
import { Plate } from '../art/Plates.tsx'
import { course, getUnit } from '../content/course.ts'
import { forUnit } from '../content/exercises.ts'
import { parts } from '../content/tables.ts'
import { ids, pad, steps, type Step, type Unit } from '../engine/model.ts'
import { hasStep, stepKey, unitSteps } from '../engine/progress.ts'
import { go, lessonLink, useApp } from '../components/context.tsx'
import { ArrowLink, Both, PageHead, Russian, Say, Sentence } from '../components/ui.tsx'
import { Reference } from '../components/Reference.tsx'
import { Lab } from '../components/Labs.tsx'
import { stories } from '../content/stories.ts'
import { PracticeSet } from '../components/Exercises.tsx'

const explore = [
  ['Weather laboratory','Choose a condition. Switch the day and give a weather report.','Выбери погоду, смени день и составь прогноз.'],
  ['Compare objects','Move a slider, then choose a degree. Can two objects tie?','Передвинь ползунок и выбери степень сравнения. Могут ли два объекта быть равны?'],
  ['Subject → Verb → Object','Change a pronoun or swap the two roles. Watch the verb.','Смени местоимение или поменяй участников местами. Проследи за глаголом.'],
  ['Anatomy of a sentence','Select a word to find out what it does in this sentence.','Выбери слово, чтобы узнать его роль в этом предложении.'],
  ['The four families','Explore the matrix. Then try the situations without a model.','Изучи таблицу, затем подбери слова по ситуациям.'],
  ['Three verb forms','Choose a verb and move between its forms. Listen for a sound change.','Выбери глагол и меняй формы. Прислушайся к звучанию.'],
  ['Today and yesterday','Switch the day. Make a negative and a question.','Смени день. Составь отрицание и вопрос.'],
]
export function Rules({unit}: {unit:Unit}) {
  return <div className="rule-list">
    {unit.rules.map((r,i)=><div key={r.title} className="rule">
      <div className="rule-index">{pad(i+1)}</div>
      <div><h3>{r.title}</h3><div className="rule-model">{r.model}</div>
        <p><Both text={r}/></p></div>
    </div>)}
    <Reference id={unit.id}/>
    {unit.id===4 && <div className="part-definitions">
      {parts.map(([part,ru,en,def],i)=><div key={part} className={'part-info part-'+i}>
        <b>{part} <Russian>{ru}</Russian></b><p>{en}<Russian>{def}</Russian></p>
        <div className="muted">{unit.examples[i*2].en}</div>
      </div>)}
    </div>}
  </div>
}
function Models({unit,open=false}: {unit:Unit;open?:boolean}) {
  return <details className="example-list" open={open}>
    <summary>{unit.examples.length} model sentences<ChevronDown size={19}/></summary>
    <div>{unit.examples.map((e,i)=><Sentence example={e} key={i}/>)}</div>
  </details>
}
function Glossary({unit}: {unit:Unit}) {
  const {data,setData} = useApp()
  return <aside className="panel glossary">
    <div className="row"><h3>Key vocabulary</h3><a className="text-link" href={'#/vocabulary/'+unit.id+'/cards'}>Study cards <ArrowRight size={15}/></a></div>
    {unit.id===2 && <p className="muted small-text">Positive · Comparative · Superlative</p>}
    {unit.id===6 && <p className="muted small-text">V1 · V2 · V3</p>}
    {unit.words.map(w=>{
      const fav = data.favourites.includes(w.id)
      return <div key={w.id} className="glossary-word">
        <div><b>{w.en}</b>{!!w.forms.length && <span> · {w.forms.join(' · ')}</span>}<Russian>{w.ru}</Russian></div>
        <Say text={[w.en,...w.forms].join(', ')}/>
        <button className="icon-button" title="Favourite" aria-label={'Favourite '+w.en} aria-pressed={fav}
          onClick={()=>setData(p=>({...p,favourites:fav?p.favourites.filter(id=>id!==w.id):[...p.favourites,w.id]}))}><Star fill={fav?'currentColor':'none'}/></button>
      </div>
    })}
  </aside>
}
function Learn({unit,next}: {unit:Unit;next:()=>void}) {
  return <div className="stack">
    <div className="learn-intro panel">
      <Plate id={unit.id}/>
      <div><div className="eyebrow">Learning goal</div><div className="lab-prompt"><Both text={unit.goal}/></div></div>
      <a href={lessonLink(unit.id,'Explore')} className="btn secondary"><FlaskConical size={18}/>Jump to lab</a>
    </div>
    <div className="lesson-grid">
      <section className="panel">
        <h2>How it works</h2>
        <Rules unit={unit}/>
        <Models unit={unit}/>
      </section>
      <Glossary unit={unit}/>
    </div>
    <div className="end-row"><button className="btn primary" onClick={next}>Mark as studied &amp; explore <ArrowRight size={18}/></button></div>
  </div>
}
function Explore({unit,next,predict}: {unit:Unit;next:()=>void;predict:boolean}) {
  const [title,hint,ru] = explore[unit.id-1]
  const [touched,setTouched] = useState(hasStep(useApp().data,unit.id,'Explore'))
  return <div className="reading-width stack">
    <div className="panel stack">
      <Lab id={unit.id} heading={<h2>{title}</h2>} intro={<p className="lab-intro muted">{hint}<Russian>{ru}</Russian></p>}
        onExplore={()=>setTouched(true)} predict={predict}/>
    </div>
    <div className="row">
      <a className="text-link" href={lessonLink(unit.id)}><ArrowLeft size={16}/>Read the rule</a>
      <button className="btn primary" disabled={!touched} onClick={next}>Continue to practice <ArrowRight size={17}/></button>
    </div>
    {!touched && <p className="muted small-text">Try a control in the lab to complete this step.<Russian>Выполни действие в лаборатории, чтобы завершить шаг.</Russian></p>}
    {unit.id===6 && <a className="text-link" href="#/practice/verbs"><Repeat2 size={17}/>Open the irregular verb drill</a>}
    <section className="panel row">
      <div><div className="eyebrow">Writing Studio</div><h3>{stories[unit.id].title}</h3>
        <p className="muted"><Both text={stories[unit.id].context}/></p></div>
      <ArrowLink kind="secondary" href={'#/sentence/studio/'+unit.id+'/1'}>Write about a scene</ArrowLink>
    </section>
    <section className="panel"><Models unit={unit} open/></section>
  </div>
}

export function Lesson({args}: {args:string[]}) {
  const id = ids.find(i=>String(i)===args[0]) ?? 1
  const unit = getUnit(id)
  const step = steps.find(s=>s.toLowerCase()===args[1]) ?? steps[0]
  const index = steps.indexOf(step)
  const {data,setData} = useApp()
  const [summary,setSummary] = useState(false)
  useEffect(()=>{
    setData(p=>({...p,last:{unit:id,step}}))
  },[id,setData,step])
  const recordStep = () => setData(p=>hasStep(p,id,step)?p:{...p,done:[...p.done,stepKey(id,step)]})
  const advance = () => {
    recordStep()
    if (step==='Review') {
      setSummary(true)
      window.scrollTo(0,0)
    } else go('lesson/'+id+'/'+steps[index+1].toLowerCase())
  }
  const items = forUnit(id)
  const queues: Partial<Record<Step, number[]>> = {
    Practise:[0,1,2,3], Write:[7], Review:[4,5,6],
  }
  const queue = queues[step]?.map(i=>items[i])
  const missing = steps.find(s=>!hasStep(data,id,s))
  const nextId = course[id]?.id
  return <>
    <div className="lesson-head">
      <a href="#/path" className="text-link"><ArrowLeft size={16}/>Learning Path</a>
      <div className="eyebrow">Module {pad(id)} · {unit.topic}</div>
      <h1>{unit.title}</h1>
    </div>
    <nav className="step-nav" aria-label="Lesson steps">
      {steps.map((s,i)=><a key={s} href={lessonLink(id,s)} aria-current={s===step?'step':undefined} className={hasStep(data,id,s)?'done':''}>
        <span>{hasStep(data,id,s)?<Check size={17} aria-label="Completed"/>:i+1}</span>{s}</a>)}
    </nav>
    {step==='Learn' && <Learn unit={unit} next={advance}/>}
    {step==='Explore' && <Explore unit={unit} next={advance} predict={args[2]==='predict'}/>}
    {queue && <div className="reading-width stack">
      {!summary && <section className="panel">
        <PracticeSet list={queue} onFinish={advance} onDone={recordStep}
          heading={step==='Review'?'Check your understanding':step==='Write'?'Your own sentence':'Guided practice'}
          doneLabel={step==='Review'?'See recap':step==='Write'?'Review the lesson':'Write your own'} hints={step!=='Review'}/>
      </section>}
      {summary && <section className="panel flow">
        <div className="inline"><CircleCheck className="success"/><h2>{missing?'Review finished':'Module complete'}</h2></div>
        <div className="eyebrow">{unitSteps(data,id)} of 5 steps complete</div>
        <p className="lab-prompt"><Both text={unit.recap}/></p>
        <Sentence example={unit.examples[0]}/>
        <p className="muted">Lesson completion records the steps you finished. Your independent writing still needs a teacher’s review.</p>
        <div className="actions">
          {missing ? <ArrowLink href={lessonLink(id,missing)}>Finish {missing}</ArrowLink> :
            <ArrowLink href={nextId?lessonLink(nextId):'#/assessment'}>{nextId?'Next module':'Final assessment'}</ArrowLink>}
          <a className="btn secondary" href={'#/sentence/studio/'+id+'/1'}>Writing Studio</a>
          <a href="#/progress" className="btn secondary">My progress</a>
        </div>
      </section>}
      <div className="row">
        <a className="text-link" href={lessonLink(id,steps[index-1])}><ArrowLeft size={17}/>{steps[index-1]}</a>
        <a className="text-link" href={'#/grammar/'+id}>Grammar reference <ArrowRight size={17}/></a>
      </div>
    </div>}
  </>
}

export function Grammar({args}: {args:string[]}) {
  const id = ids.find(i=>String(i)===args[0])??1
  const unit = getUnit(id)
  return <>
    <PageHead kicker="Seven topics" title="Grammar Library" intro="Find a rule, listen to examples and try it in the lab."/>
    <div className="work-grid">
      <nav aria-label="Grammar topics" className="side-nav panel">{course.map(u=><a key={u.id} href={'#/grammar/'+u.id}
        aria-current={id===u.id?'page':undefined}><span>{pad(u.id)}</span>{u.topic}</a>)}</nav>
      <section className="panel">
        <div className="row"><h2>{unit.topic}</h2>
          <ArrowLink kind="secondary small" href={lessonLink(id,'Explore')}>Open lab</ArrowLink></div>
        <Rules unit={unit}/>
        <Models unit={unit} open/>
      </section>
    </div>
  </>
}
