import { useState } from 'react'
import { ArrowRight, BookOpen, Layers3, NotebookPen, Repeat2, Shuffle, SlidersHorizontal, Zap } from 'lucide-react'
import { drill, mixed, practice } from '../content/exercises.ts'
import { formats, ids, type Format, type UnitId } from '../engine/model.ts'
import { toReview } from '../engine/progress.ts'
import { shuffled } from '../engine/check.ts'
import { PracticeSet, names } from '../components/Exercises.tsx'
import { Builder } from '../components/Labs.tsx'
import { PageHead, Russian, UnitSelect } from '../components/ui.tsx'
import { useApp } from '../components/context.tsx'

const modes = [
  ['builder','Guided Builder'],['order','Word Ordering'],['gap','Fill in the Blanks'],
  ['transform','Grammar Transformation'],['translate','Translation Practice'],
  ['write','Independent Writing'],['mixed','Mixed Practice'],
] as const
export function SentenceLab({mode}: {mode?:string}) {
  const current = modes.find(([key])=>key===mode) ?? modes[0]
  const [unit,setUnit] = useState<UnitId|0>(0)
  const items = current[0]==='mixed' ? mixed :
    practice.filter(t=>(!unit||t.unit===unit) && t.format.toLowerCase()===current[0])
  return <>
    <PageHead title="Sentence Laboratory" kicker="Writing workshop" intro={<>Build a model, change one part and then write your own sentence.<Russian>Собери образец, измени одну деталь и напиши собственное предложение.</Russian></>}/>
    <div className="work-grid">
      <nav aria-label="Sentence modes" className="side-nav panel">
        {modes.map(([key,label],i)=><a key={key} href={'#/sentence/'+key} aria-current={key===current[0]?'page':undefined}><span>0{i+1}</span>{label}</a>)}
      </nav>
      <section className="panel flow">
        <div className="row"><h2>{current[1]}</h2>
          {current[0]!=='builder' && current[0]!=='mixed' && <UnitSelect id={unit} onChange={setUnit}/>}
        </div>
        {current[0]==='builder' ? <>
          <Builder/>
          <div className="notice"><BookOpen/><div>This is a model sentence. Use Independent Writing to put your own work in the portfolio.<Russian>В портфолио попадают только предложения, написанные самостоятельно.</Russian></div></div>
          <div className="actions"><a href="#/sentence/write" className="btn primary"><NotebookPen size={18}/>Write your own</a>
            <a href="#/sentence/order" className="btn secondary">Order words <ArrowRight size={18}/></a></div>
        </> : <PracticeSet list={items} key={unit}/>}
      </section>
    </div>
  </>
}
const quickSet = () => shuffled(ids).map(id=>shuffled(practice.filter(q=>q.unit===id&&q.format!=='Write'))[0])
const rounds = [
  ['quick','Quick practice','One task from each module',Zap],
  ['mixed','Mixed practice','Connect two topics in each task',Layers3],
  ['verbs','Irregular verb drill','Recall V2 and V3 for ten verbs',Repeat2],
  ['review','Review mistakes','Retry your unresolved questions',BookOpen],
] as const
export function Studio({mode}: {mode?:string}) {
  const {data} = useApp()
  const selected = rounds.find(([key])=>key===mode)
  const [unit,setUnit] = useState<0|UnitId>(0)
  const [format,setFormat] = useState<Format|''>('')
  const [length,setLength] = useState(8)
  const [queue,setQueue] = useState(()=>{
    switch (mode) {
      case 'quick':return quickSet()
      case 'mixed':return shuffled(mixed)
      case 'verbs':return shuffled(drill)
      case 'review':return shuffled(toReview(data))
      default:return []
    }
  })
  const available = practice.filter(t=>(!unit||t.unit===unit)&&(!format||format===t.format))
  const issues = toReview(data)
  if (selected || queue.length) return <div className="reading-width">
    <PageHead title={selected?.[1] ?? 'Custom practice'} kicker="Practice Studio">
      <button className="btn secondary" onClick={()=>{if(selected) location.hash='/practice'; else setQueue([])}}><SlidersHorizontal size={17}/>Change set</button>
    </PageHead>
    <section className="panel">
      {queue.length ? <PracticeSet list={queue}/> : <div className="flow">
        <h2>No mistakes to revisit</h2><p>When an answer misses the key, you can practise it here until you solve it.</p>
        <a className="btn primary" href="#/practice/quick">Quick practice</a>
      </div>}
    </section>
  </div>
  return <>
    <PageHead title="Practice Studio" kicker="Learn by doing" intro={<>Choose a set or put together a session of your own.<Russian>Выбери готовую тренировку или настрой свою.</Russian></>}/>
    <div className="rounds">
      {rounds.map(([key,title,subtitle,Icon])=><a key={key} href={'#/practice/'+key} className="panel">
        <div className="row"><Icon/><span>{key==='review'?issues.length:key==='mixed'?mixed.length:key==='verbs'?drill.length:ids.length} tasks</span></div>
        <h3>{title}</h3><p>{subtitle}</p>
      </a>)}
    </div>
    <section className="panel flow">
      <h2>Custom practice</h2>
      <div className="tools">
        <UnitSelect id={unit} onChange={setUnit}/>
        <label className="field"><span>Exercise type</span>
          <select value={format} onChange={e=>setFormat(e.target.value as Format|'')}>
            <option value="">All types</option>{formats.map(f=><option key={f} value={f}>{names[f]}</option>)}
          </select>
        </label>
        <label className="field"><span>Set length</span>
          <select value={length} onChange={e=>setLength(+e.target.value)}>
            {[4,8,16,0].map(n=><option key={n} value={n}>{n?'Up to '+n:'All tasks'}</option>)}
          </select>
        </label>
        <button className="btn primary" onClick={()=>setQueue(shuffled(available).slice(0,length||available.length))}><Shuffle size={17}/>Start with {Math.min(available.length,length||available.length)} tasks</button>
      </div>
      <p className="muted">{available.length} available. You can retry mistakes with hints. Writing is saved separately for a teacher.</p>
    </section>
  </>
}
