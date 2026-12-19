import { useState } from 'react'
import { ArrowRight, BookOpen, Layers3, NotebookPen, Repeat2, Shuffle, SlidersHorizontal, Zap } from 'lucide-react'
import { drill, mixed, practice } from '../content/exercises.ts'
import { formats, ids, type Format, type UnitId } from '../engine/model.ts'
import { toReview, tryAlone } from '../engine/progress.ts'
import { linkedTasks, levels, shortPath, stageOrder } from '../engine/practice.ts'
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
  const [level,setLevel]=useState(0)
  const items = current[0]==='mixed' ? linkedTasks(unit,level) :
    practice.filter(t=>(!unit||t.unit===unit) && t.format.toLowerCase()===current[0])
  return <>
    <PageHead title="Sentence Laboratory" kicker="Writing workshop" intro={<>Build a model, change one part and then write your own sentence.<Russian>Собери образец, измени одну деталь и напиши собственное предложение.</Russian></>}/>
    <div className="work-grid">
      <nav aria-label="Sentence modes" className="side-nav panel">
        {modes.map(([key,label],i)=><a key={key} href={'#/sentence/'+key} aria-current={key===current[0]?'page':undefined}><span>0{i+1}</span>{label}</a>)}
        <a href="#/sentence/studio"><span>08</span>Writing Studio</a>
      </nav>
      <section className="panel flow">
        <div className="row"><h2>{current[1]}</h2>
          {current[0]!=='builder' && <UnitSelect id={unit} onChange={setUnit}/>}
        </div>
        {current[0]==='mixed' && <div className="row">
          <label className="field"><span>Difficulty</span>
            <select value={level} onChange={e=>setLevel(+e.target.value)}>
              {levels.map((name,i)=><option key={name} value={i}>{name}</option>)}
            </select>
          </label>
          <p className="muted small-text">Start with one clue, then combine rules.<Russian>Начни с одного признака и постепенно объединяй правила.</Russian></p>
        </div>}
        {current[0]==='builder' ? <>
          <Builder/>
          <div className="notice"><BookOpen/><div>This is a model sentence. Use Independent Writing to put your own work in the portfolio.<Russian>В портфолио попадают только предложения, написанные самостоятельно.</Russian></div></div>
          <div className="actions"><a href="#/sentence/write" className="btn primary"><NotebookPen size={18}/>Write your own</a>
            <a href="#/sentence/studio" className="btn secondary"><Layers3 size={17}/>Try a scene</a>
            <a href="#/sentence/order" className="btn secondary">Order words <ArrowRight size={18}/></a></div>
        </> : <PracticeSet list={items} key={unit+'-'+level}/>}
      </section>
    </div>
  </>
}
const quickSet = () => shuffled(ids).map(id=>shuffled(practice.filter(q=>q.unit===id&&q.format!=='Write'))[0])
const rounds = [
  ['quick','Quick practice','One task from each module',Zap],
  ['mixed','Mixed practice','Connect up to four topics in one sentence',Layers3],
  ['verbs','Irregular verb drill','Recall V2 and V3 for ten verbs',Repeat2],
  ['review','Review mistakes','Retry your unresolved questions',BookOpen],
] as const
export function Studio({mode,retry}: {mode?:string;retry?:string}) {
  const {data} = useApp()
  const selected = mode==='independent' ? ['independent','Try without help'] : rounds.find(([key])=>key===mode)
  const [unit,setUnit] = useState<0|UnitId>(0)
  const [format,setFormat] = useState<Format|''>('')
  const [length,setLength] = useState(8)
  const [queue,setQueue] = useState(()=>{
    switch (mode) {
      case 'quick':return quickSet()
      case 'mixed':return retry==='short'?shortPath(new Set(data.attempts.filter(r=>r.verdict!=='incorrect').map(r=>r.task))):shuffled(mixed).sort(stageOrder)
      case 'verbs':return shuffled(drill)
      case 'independent':return shuffled(tryAlone(data)).sort(stageOrder)
      case 'review':return shuffled(toReview(data).filter(task=>!retry||retry===task.id))
      default:return []
    }
  })
  const available = practice.filter(t=>(!unit||t.unit===unit)&&(!format||format===t.format))
  const issues = toReview(data)
  if (selected || queue.length) return <div className="reading-width">
    <PageHead title={selected?.[1] ?? 'Custom practice'} kicker="Practice Studio">
      <button className="btn secondary" onClick={()=>{if(selected) location.hash='/practice'; else setQueue([])}}><SlidersHorizontal size={17}/>Change set</button>
    </PageHead>
    {mode==='mixed' && <nav className="mixed-path" aria-label="Mixed practice sets">
      <a href="#/practice/mixed/short" aria-current={retry==='short'?'page':undefined}>Short set · 7</a>
      <a href="#/practice/mixed" aria-current={retry!=='short'?'page':undefined}>Full set · {mixed.length}</a>
      <a href="#/sentence/mixed">Choose topic &amp; level <ArrowRight size={15}/></a>
    </nav>}
    {mode==='review' && <a className="text-link" href="#/progress/corrections">Correction notebook</a>}
    <section className="panel">
      {queue.length ? <PracticeSet list={queue} hints={mode!=='independent'}/> : <div className="flow">
        {mode==='independent'?<h2>No assisted answers to revisit</h2>:<><h2>No mistakes to revisit</h2><p>When an answer misses the key, you can practise it here until you solve it.</p></>}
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
      <div className="row"><h2>Custom practice</h2><a className="text-link" href="#/sentence/studio">Writing Studio <ArrowRight size={16}/></a></div>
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
        <button className="btn primary" onClick={()=>setQueue(shuffled(available).slice(0,length||available.length).sort(stageOrder))}><Shuffle size={17}/>Start with {Math.min(available.length,length||available.length)} tasks</button>
      </div>
      <p className="muted">{available.length} available. You can retry mistakes with hints. Writing is saved separately for a teacher.</p>
    </section>
  </>
}
