import { useState } from 'react'
import { ArrowLeftRight, ArrowRight, Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, Eye, MapPin, Package, PersonStanding, Sun, ThermometerSnowflake, ThermometerSun, Wind } from 'lucide-react'
import { WeatherScene } from '../art/Weather.tsx'
import { Actor } from '../art/Plates.tsx'
import { CompareObjects } from '../art/Comparison.tsx'
import { anatomy, degrees, families, indefinite, kinds, parts, pronouns, verbs, weather } from '../content/tables.ts'
import { examples } from '../content/examples.ts'
import { type UnitId } from '../engine/model.ts'
import { normalise } from '../engine/check.ts'
import { actions as buildActions, build, times, type BuilderTime, beSentence, compare, metrics, patterns, people, piece, present, titleCase, type Pattern } from '../engine/sentences.ts'
import { Both, FocusText, Russian, Say, Segments, Sentence } from './ui.tsx'
import { WordLine } from './Motion.tsx'

const conditions = [Sun,CloudRain,CloudSnow,Cloud,CloudLightning,Wind,CloudFog,ThermometerSnowflake,ThermometerSun]
const days = ['Today','Yesterday'] as const
function WeatherLab() {
  const [index,setIndex] = useState(0)
  const [past,setPast] = useState(false)
  const [tryIt,setTryIt] = useState(false)
  const [text,setText] = useState('')
  const [checked,setChecked] = useState(false)
  const [adj,translation] = weather[index]
  const verb = past ? 'was' : 'is'
  const time = past ? 'yesterday' : 'today'
  const model = 'It ' + verb + ' ' + adj
  const cleaned = normalise(text).replace(/\bit's\b/g,'it is')
  const fits = [model+' '+time, time+' '+model, 'The weather '+verb+' '+adj+' '+time,time+' the weather '+verb+' '+adj, time+' '+verb+' '+adj]
    .some(key=>normalise(key)===cleaned)
  const reset = () => {setChecked(false); setText('')}
  return <div className="lab-stack">
    <div className="row">
      <div className="lab-prompt">{past ? 'What was the weather like yesterday?' : 'How is the weather?'}
        <Russian>{past?'Какая погода была вчера?':'Какая сейчас погода?'}</Russian></div>
      <Segments label="Time" values={days} selected={past?'Yesterday':'Today'} onChange={v=>{setPast(v==='Yesterday');reset()}}/>
    </div>
    <div className="weather-controls">
      <WeatherScene value={adj} past={past}/>
      <div className="weather-grid" role="group" aria-label="Weather conditions">
        {weather.map(([en,ru],i) => {
          const Icon = conditions[i]
          return <button title={ru} key={en} aria-pressed={i===index} onClick={()=>{setIndex(i);reset()}}><Icon/>{titleCase(en)}</button>
        })}
      </div>
    </div>
    {tryIt ? <form className="flow" onSubmit={e=>{e.preventDefault();setChecked(true)}}>
      <label className="field"><span>Describe the scene. Include “{time}” and “{adj}”.</span>
        <input value={text} autoComplete="off" placeholder="Your weather report" maxLength={140} onChange={e=>{setText(e.target.value);setChecked(false)}}/></label>
      <div className="actions"><button className="btn primary" disabled={!text.trim()}>Check pattern</button>
        <button type="button" className="btn secondary" onClick={()=>setTryIt(false)}><Eye size={17}/>Show model</button>
      </div>
      {checked && <p role="status" className={'notice ' + (fits ? 'positive':'caution')}>{fits ? 'Your sentence fits this pattern.' : 'Check the pattern “It + be + weather + time”. Other wording may need a teacher.'}</p>}
    </form> : <>
      <WordLine pieces={[piece('Subject','It'),piece('Verb',verb),piece('Weather',adj),piece('Time',time)]}/>
      <div className="row"><span className="muted">{past?'Yesterday takes was.':'Today takes is.'}
        <Russian>{past?'Вчера было':'Сегодня'} {translation}.</Russian></span>
        <button className="btn small secondary" onClick={()=>{reset();setTryIt(true)}}>Try without the model <ArrowRight size={16}/></button></div>
    </>}
  </div>
}
const degreeNames = ['Positive','Comparative','Superlative'] as const
function ComparisonLab() {
  const [metric,setMetric] = useState(0)
  const [values,setValues] = useState([30,60,80])
  const [level,setLevel] = useState(1)
  const metricInfo = metrics[metric]
  const forms = degrees.find(row=>row[0]===metricInfo.adjective)!
  const lines = compare(values,metric,forms)
  const start = lines[level].indexOf(forms[level])
  return <div className="lab-stack">
    <Segments label="Compare by" values={metrics.map(m=>m.label)} selected={metricInfo.label}
      onChange={v=>setMetric(metrics.findIndex(m=>m.label===v))}/>
    <div className="compare-controls">
      <CompareObjects metric={metric} values={values}/>
      <div className="ranges">
        <div className="field-label">Change the measurements<Russian>Измени значения</Russian></div>
        {values.map((n,i) => <label key={i}>{'ABC'[i]}
          <input type="range" min="20" max="100" step="2" value={n} aria-label={metricInfo.noun+' '+'ABC'[i]}
            aria-valuetext={(metric===3 ? n/2-15 : n) + ' ' + metricInfo.unit} onChange={e=>setValues(values.map((v,j)=>i===j ? +e.target.value : v))}/>
        </label>)}
      </div>
    </div>
    <div className="form-track" aria-label="Degrees of comparison">
      {degreeNames.map((name,i)=><button key={name} onClick={()=>setLevel(i)} aria-pressed={i===level}><small>{name}</small><strong>{forms[i]}</strong></button>)}
    </div>
    <div className="lab-example" aria-live="polite"><div key={metric+'-'+level}>
      {start<0 ? lines[level] : <FocusText example={{en:lines[level],focus:forms[level],ru:''}}/>}
      <Russian>{['Описание предмета','Сравнение двух объектов','Выделение одного или нескольких объектов из группы'][level]} · {forms[3]}</Russian>
    </div><Say text={lines[level]}/></div>
  </div>
}

const actions = ['help','know','see','understand','hear']
function PronounLab() {
  const [sub,setSub] = useState(3)
  const [obj,setObj] = useState(0)
  const [act,setAct] = useState('help')
  const subject = titleCase(pronouns[sub][0])
  const object = pronouns[obj][1]
  const verb = present(subject,act)
  const changeSub = (i: number) => {if (obj===i) setObj(sub); setSub(i)}
  const options = (kind: 0|1) => pronouns.map((p,i)=><option key={i} value={i} disabled={kind===1 && i===sub}>{kind===0 ? titleCase(p[0]) : p[1]}</option>)
  return <div className="lab-stack">
    <div className="row"><span className="lab-prompt">Who does what to whom?<Russian>Кто действует и на кого направлено действие?</Russian></span>
      <button className="btn secondary small" onClick={()=>{setSub(obj);setObj(sub)}}><ArrowLeftRight size={17}/>Swap roles</button>
    </div>
    <div className="pronouns">
      <label><Actor id={sub}/>
        <span>Subject</span>
        <select aria-label="Subject" value={sub} onChange={e=>changeSub(+e.target.value)}>{options(0)}</select></label>
      <ArrowRight/>
      <label><span>Verb</span><select aria-label="Action" value={act} onChange={e=>setAct(e.target.value)}>
        {actions.map(a=><option value={a} key={a}>{present(subject,a)}</option>)}</select></label>
      <ArrowRight/>
      <label><Actor id={obj} mirror/>
        <span>Object</span>
        <select aria-label="Object" value={obj} onChange={e=>setObj(+e.target.value)}>{options(1)}</select></label>
    </div>
    <WordLine pieces={[piece('Subject',subject),piece('Verb',verb),piece('Object',object)]}/>
    <div className="muted"><b>{subject}</b> is the subject. Use <b>{object}</b> after the verb.
      <Russian>Подлежащее — {subject}. После глагола нужна объектная форма {object}.</Russian></div>
  </div>
}

function AnatomyLab() {
  const [line,setLine] = useState(0)
  const [index,setIndex] = useState(0)
  const tokens = anatomy[line]
  const current = tokens[index]
  const [en,ru,desc,definition] = parts[current.part]
  const sentences = ['Sentence 1','Sentence 2']
  return <div className="lab-stack">
    <div className="row">
      <Segments label="Example sentence" values={sentences} selected={sentences[line]} onChange={v=>{setLine(sentences.indexOf(v));setIndex(0)}}/>
      <Say text={tokens.map(t=>t.word).join(' ')} label="Listen"/>
    </div>
    <div className="anatomy-tokens">
      {tokens.map((t,i)=><button key={i} className={'part part-'+t.part} aria-pressed={i===index} onClick={()=>setIndex(i)}>
        <b>{t.word}</b><small>{parts[t.part][0]}</small>
      </button>)}
    </div>
    <div className={'part-info part-'+current.part} aria-live="polite">
      <div className="eyebrow">{en} <Russian>{ru}</Russian></div>
      <div className="lab-prompt"><b>{current.word}</b> <span>·</span> <Both text={current}/></div>
      <p>{desc}<Russian>{definition}</Russian></p>
    </div>
  </div>
}

const situations = [
  { text: 'There is a knock. ___ is at the door.', ru:'Кто-то стучит в дверь.', icons: [1,0,0], answer: [0,1] },
  { text: 'The box is empty. There is ___ inside.', ru:'Коробка пуста, в ней ничего нет.', icons:[0,0,0],answer:[10] },
  { text: 'All three students have arrived. ___ is here.', ru:'Пришли все три студента.', icons:[1,1,1],answer:[12,13] },
  { text: 'We checked every place. We looked ___.', ru:'Мы проверили все места.',icons:[1,1,1],answer:[15] },
  { text: 'We did not go ___ yesterday.', ru:'Вчера мы никуда не ходили.', icons:[0,0,0],answer:[7] },
  { text: 'The bag feels heavy. There is ___ in it.', ru:'Сумка тяжёлая. В ней что-то есть.', icons:[0,1,0],answer:[2] },
]
function IndefiniteLab() {
  const [index,setIndex] = useState(0)
  const [quiz,setQuiz] = useState(false)
  const [turn,setTurn] = useState(0)
  const [guess,setGuess] = useState<number>()
  const scenario = situations[turn]
  const correct = guess !== undefined && scenario.answer.includes(guess)
  const Icon = [PersonStanding,PersonStanding,Package,MapPin][scenario.answer[0]%4]
  return <div className="lab-stack">
    <div className="row"><Segments label="Explore or choose" values={['Word matrix','Situations']} selected={quiz?'Situations':'Word matrix'} onChange={v=>{setQuiz(v==='Situations');setGuess(undefined)}}/>
      {quiz && <small>{turn+1} / {situations.length}</small>}</div>
    {quiz && <div className="situation">
      <span>{scenario.icons.map((on,i)=><Icon key={i} className={on?'on':''}/>)}</span>
      <div className="lab-prompt">{scenario.text}<Russian>{scenario.ru}</Russian></div>
    </div>}
    <table className="matrix">
      <thead><tr><th>Group</th>{kinds.map(k=><th key={k}>{k}</th>)}</tr></thead>
      <tbody>{families.map((family,i)=><tr key={family}>
        <th scope="row">{family}</th>
        {[[0,1],[2],[3]].map((group,k)=><td key={k}>{group.map(j=>{
          const n = i*4+j
          return <button key={n} onClick={()=>{setIndex(n);setGuess(n)}} aria-pressed={quiz?guess===n:index===n}>
            {indefinite[n][0]}</button>
        })}</td>)}
      </tr>)}</tbody>
    </table>
    {quiz ? <div role="status" className="row">
      {guess===undefined ? 'Choose a word in the table.' : correct ? <><b className="success">Yes! {scenario.text.replace('___',scenario.text.startsWith('___')?titleCase(indefinite[guess][0]):indefinite[guess][0])}</b>
        <button className="btn primary small" onClick={()=>{setTurn((turn+1)%situations.length);setGuess(undefined)}}>Next scene <ArrowRight size={15}/></button></> :
        <span>Try a {['person','person','thing','place'][scenario.answer[0]%4]} word in the <b>{families[Math.floor(scenario.answer[0]/4)]}</b> group.</span>}
    </div> : <div className="matrix-example">
      <div className="row"><b>{indefinite[index][0]} <Russian>{indefinite[index][1]}</Russian></b>
        <span className="muted">{index%4===3 ? 'Adverb of place' : 'Indefinite pronoun'}</span></div>
      <Sentence example={examples[5][index]}/>
    </div>}
  </div>
}
const formLabels = ['V1 · Base form','V2 · Past simple','V3 · Past participle']
function VerbLab() {
  const [index,setIndex] = useState(0)
  const [stage,setStage] = useState(0)
  const verb = verbs[index]
  const example = examples[6][index*3+stage]
  return <div className="lab-stack">
    <div className="verb-list" role="group" aria-label="Choose a verb">
      {verbs.map(([base],i)=><button key={base} onClick={()=>setIndex(i)} aria-pressed={i===index}>{base}</button>)}
    </div>
    <div className="form-track">{formLabels.map((label,i)=>
      <button key={label} aria-pressed={stage===i} onClick={()=>setStage(i)}>
        <small>{label}</small><strong key={verb[i]}>{verb[i]}</strong>
      </button>)}</div>
    <div className="verb-context">
      <div className="row"><span className="eyebrow">{['A routine','A finished action','A link to now'][stage]}</span>
        <Say text={verb[stage]} label={'Hear “' + verb[stage] + '”'}/></div>
      <div className="lab-example" aria-live="polite" key={index*3+stage}>
        <div><FocusText example={example}/><Russian>{example.ru}</Russian></div>
        <Say text={example.en}/>
      </div>
      <div className={'time-bar stage-'+stage}><span>Past</span><i/><span>Now</span></div>
      <div className="muted">{['Here the base form describes a regular action.', 'V2 tells us that the action happened in the past.', 'V3 works with have or has here. The participle alone cannot show tense.'][stage]}
        <Russian>{['Начальная форма для привычки.','Вторая форма для завершённого действия в прошлом.','Третья форма — причастие. Для Present Perfect перед ним нужно have или has.'][stage]}</Russian></div>
    </div>
  </div>
}
function TimeLab() {
  const [subject,setSubject] = useState<string>('they')
  const [past,setPast] = useState(false)
  const [pattern,setPattern] = useState<Pattern>('Statement')
  const [detail,setDetail] = useState('at school')
  const {pieces,short} = beSentence(subject,past,pattern,detail)
  return <div className="lab-stack">
    <div className="time-picker">
      <button aria-pressed={past} onClick={()=>setPast(true)}>Yesterday <small>was / were</small></button>
      <div className={'time-bar '+ (past?'stage-1':'stage-0')}><i/></div>
      <button aria-pressed={!past} onClick={()=>setPast(false)}>Today <small>am / is / are</small></button>
    </div>
    <div className="row">
      <div className="tools">
        <label className="field"><span>Subject</span><select aria-label="Subject" value={subject} onChange={e=>setSubject(e.target.value)}>
          {people.map(p=><option key={p} value={p}>{titleCase(p)}</option>)}</select></label>
        <label className="field"><span>Detail</span><select aria-label="Detail" value={detail} onChange={e=>setDetail(e.target.value)}>
          {['at school','at home','here','ready','happy','late','in the park'].map(item=><option key={item}>{item}</option>)}</select></label>
      </div>
      <Segments label="Sentence type" values={patterns} selected={pattern} onChange={setPattern}/>
    </div>
    <WordLine pieces={pieces} question={pattern==='Question'}/>
    {pattern==='Question'?<div className="row">
      <div><small>Short answers</small><div className="lab-prompt">{short}</div></div>
      <Say text={short.replace('/', ' ')}/></div> :
      <div className="muted">{pattern==='Statement'?'Choose the subject first, then match the verb.':'The negative follows the verb. Switch to Question to see the verb move.'}
        <Russian>{pattern==='Statement'?'Согласуй глагол с подлежащим.':'Отрицание следует за глаголом. В вопросе глагол выходит на первое место.'}</Russian></div>}
  </div>
}
const labs = [WeatherLab,ComparisonLab,PronounLab,AnatomyLab,IndefiniteLab,VerbLab,TimeLab]
export function Lab({id,onExplore}: {id:UnitId; onExplore?:()=>void}) {
  const Component = labs[id-1]
  return <div className={'lab lab-'+id} onChangeCapture={onExplore} onClickCapture={e=>{
    if (e.target instanceof Element && e.target.closest('button:not(.say)')) onExplore?.()
  }}><Component/></div>
}

export function Builder() {
  const [subject,setSubject] = useState('she')
  const [action,setAction] = useState(5)
  const [object,setObject] = useState(1)
  const [time,setTime] = useState<BuilderTime>('Routine')
  const [place,setPlace] = useState('')
  const pieces = build(subject, action, object, time, place)
  return <div className="lab-stack builder">
    <div className="row">
      <div className="lab-prompt">Build a sentence<Russian>Выбирай слова и следи за формой глагола.</Russian></div>
      <Segments label="Time" values={times} selected={time} onChange={setTime}/>
    </div>
    <div className="builder-controls">
      <label className="field"><span>Subject</span>
        <select aria-label="Subject" value={subject} onChange={e=>setSubject(e.target.value)}>
          {people.filter(p=>p!=='it').map(p=><option key={p} value={p}>{titleCase(p)}</option>)}</select></label>
      <label className="field"><span>Action</span>
        <select aria-label="Action" value={action} onChange={e=>{setAction(+e.target.value);setObject(0)}}>
          {buildActions.map(([v],i)=><option key={v} value={i}>{v}</option>)}</select></label>
      <label className="field"><span>Object</span>
        <select aria-label="Object" value={object} onChange={e=>setObject(+e.target.value)}>
          {buildActions[action][1].map((o,i)=><option key={o} value={i}>{o}</option>)}</select></label>
      <label className="field"><span>Place · optional</span>
        <select aria-label="Place · optional" value={place} onChange={e=>setPlace(e.target.value)}>
          <option value="">No place</option>
          {['at home','at school','in the library','in the park'].map(location=><option key={location}>{location}</option>)}</select></label>
    </div>
    <WordLine pieces={pieces}/>
    <p className="muted">{time==='Routine' ? 'For a habit, use the present simple. Look for the -s with he or she.' :
      time==='Past' ? 'Yesterday marks a finished time. Use the past simple form (V2).' :
      'Have or has + V3 connects a past action to now. Notice that yesterday disappears.'}
      <Russian>{time==='Routine'?'Привычное действие. С he и she у глагола появляется -s.':time==='Past'?'Yesterday указывает на законченное время. Нужна вторая форма.':'Have или has + V3 связывает прошлое с настоящим. Указание на вчерашний день исчезает.'}</Russian>
    </p>
  </div>
}
