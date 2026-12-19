import { useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Eye, Layers, List, RotateCcw, Search, Shuffle, Star } from 'lucide-react'
import { classroomVoice } from '../engine/speech.ts'
import { getUnit, vocabulary } from '../content/course.ts'
import { ids, pad, type UnitId, type Word } from '../engine/model.ts'
import { normalise, shuffled } from '../engine/check.ts'
import { useApp } from '../components/context.tsx'
import { FocusText, PageHead, Russian, Say, Segments, UnitSelect } from '../components/ui.tsx'

export function SpeechControls() {
  const {data:{settings},configure,speech} = useApp()
  const available=speech.hasLocalVoice||!!speech.voices.length
  return <>
    <div className="tools">
      <label className="field voice-field"><span>English voice</span>
        <select disabled={!available} value={speech.voices.some(v=>v.voiceURI===settings.voice)||(speech.hasLocalVoice&&settings.voice===classroomVoice)?settings.voice:''} onChange={e=>configure({voice:e.target.value})}>
          <option value="">{available?'Automatic · local voice preferred':'No English voice available'}</option>
          {speech.hasLocalVoice && <option value={classroomVoice}>Alba · en-GB · offline</option>}
          {speech.voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name} · {v.lang}{v.localService?' · device':' · online'}</option>)}
        </select></label>
      <Segments label="Playback speed" values={['Normal','Slow']} selected={settings.slow?'Slow':'Normal'} onChange={v=>configure({slow:v==='Slow'})}/>
      <Say text="English Lab. How is the weather today?" label="Test voice"/>
    </div>
    <p className="small-text muted">{speech.hasLocalVoice && 'Alba is installed on this computer and speaks English offline. '}{!available?'No English voice detected. Install a voice on your device or try a different browser. ':''}
      Speech playback is for listening. It does not record or assess your pronunciation. Online voices may use a network connection.</p>
  </>
}
function Favourite({word}: {word:Word}) {
  const {data,setData} = useApp()
  const active = data.favourites.includes(word.id)
  return <button className="icon-button" title="Favourite" aria-label={'Favourite '+word.en} aria-pressed={active}
    onClick={()=>setData(p=>({...p,favourites:active?p.favourites.filter(id=>id!==word.id):[...p.favourites,word.id]}))}>
    <Star fill={active?'currentColor':'none'}/>
  </button>
}
const spoken = (w:Word) => [w.en,...w.forms].join(', ')
function DictionaryEntry({word}: {word:Word}) {
  const {data} = useApp()
  const [shown,setShown] = useState(false)
  const state = data.memory[word.id]
  return <article className="panel dict-entry">
    <div className="row"><a className="eyebrow" href={'#/lesson/'+word.unit+'/learn'}>{pad(word.unit)} · {getUnit(word.unit).title}</a>
      <Favourite word={word}/></div>
    <div className="inline"><h3>{word.en}</h3><Say text={spoken(word)}/>
      {state && <small className={state==='known'?'success':'muted'}>{state==='known'?'Known':'Review'}</small>}</div>
    {word.forms.length>0 && <span className="forms">{word.forms.join(' · ')}</span>}
    {data.settings.russian ? <span className="ru" lang="ru">{word.ru}</span> :
      <button className="show-translation text-link" lang={shown?'ru':'en'} aria-pressed={shown} onClick={()=>setShown(!shown)}>
        {shown?word.ru:'Show translation'}</button>}
    <div className="dict-example"><div><FocusText example={word.example}/><Russian>{word.example.ru}</Russian></div>
      <Say text={word.example.en}/></div>
  </article>
}

function Flashcards({words,exit}: {words:Word[];exit:()=>void}) {
  const {setData} = useApp()
  const [deck,setDeck] = useState(()=>shuffled(words))
  const [index,setIndex] = useState(0)
  const [revealed,setRevealed] = useState(false)
  const [ratings,setRatings] = useState<Record<string,'known'|'again'>>({})
  const word = deck[index]
  const repeat = deck.filter(w=>ratings[w.id]==='again')
  const move = (i:number) => {setIndex(i);setRevealed(false)}
  const rate = (v: 'known'|'again') => {
    setData(p=>({...p,memory:{...p.memory,[word.id]:v}}))
    setRatings(r=>({...r,[word.id]:v}))
    move(index+1)
  }
  const restart = (set:Word[]) => {setDeck(shuffled(set));setRatings({});move(0)}
  if (!word) return <div className="panel flow">
    <h2>Review complete</h2>
    <p>{Object.values(ratings).filter(v=>v==='known').length} marked as known · {repeat.length} to review · {deck.filter(w=>!ratings[w.id]).length} skipped</p>
    <div className="actions">
      {repeat.length>0 && <button className="btn primary" onClick={()=>restart(repeat)}>Repeat difficult cards</button>}
      <button className="btn secondary" onClick={()=>restart(words)}>Study again</button>
      <button className="btn secondary" onClick={exit}>Dictionary</button>
    </div>
  </div>
  return <section className="panel flashcards">
    <div className="row"><div className="inline">
      <button className="btn secondary small" onClick={exit}><List size={17}/>Dictionary</button>
      <span>{index+1} / {deck.length}</span></div>
      <button className="icon-button" aria-label="Shuffle cards" onClick={()=>restart(deck)}><Shuffle/></button></div>
    <div className="flashface" key={word.id}>
      <div className="eyebrow">Module {pad(word.unit)} · {getUnit(word.unit).title}</div>
      <div className="inline"><h2>{word.en}</h2><Favourite word={word}/></div>
      <div className="inline"><Say text={word.en} label="Listen" slow={false}/><Say text={word.en} label="Slow" slow/></div>
      {!revealed ? <><p className="muted">Recall the meaning{word.forms.length?' and the related words':''}. Say an example aloud.</p>
        <button className="btn primary" onClick={()=>setRevealed(true)}><Eye size={18}/>Reveal card</button></> :
        <div className="flash-answer flow" aria-live="polite">
          <h3 lang="ru">{word.ru}</h3>
          {word.forms.length>0 && <div className="inline"><b>{word.forms.join(' · ')}</b><Say text={spoken(word)}/></div>}
          <div><FocusText example={word.example}/><Russian>{word.example.ru}</Russian></div>
          <div className="actions">
            <button className="btn secondary" onClick={()=>rate('again')}><RotateCcw size={17}/>Review again</button>
            <button className="btn primary" onClick={()=>rate('known')}><Check size={18}/>I knew it</button>
          </div>
        </div>}
    </div>
    <div className="row"><button className="btn ghost small" disabled={index===0} onClick={()=>move(index-1)}><ChevronLeft size={17}/>Previous</button>
      <button className="btn ghost small" onClick={()=>move(index+1)}>Skip <ChevronRight size={17}/></button></div>
  </section>
}

export function Vocabulary({args}: {args:string[]}) {
  const {data} = useApp()
  const [unit,setUnit] = useState<UnitId|0>(ids.find(i=>i===+args[0])??0)
  const [filter,setFilter] = useState('All words')
  const [query,setQuery] = useState('')
  const [deck,setDeck] = useState<Word[]|undefined>(()=>args[1]==='cards'?vocabulary.filter(w=>!unit||w.unit===unit):undefined)
  const matches = vocabulary.filter(w=>(!unit||w.unit===unit) &&
    (filter==='All words' || (filter==='Favourites' ? data.favourites.includes(w.id) :
    filter==='To review'?data.memory[w.id]==='again':data.memory[w.id]==='known')) &&
    normalise(w.en+' '+w.ru+' '+w.forms.join(' ')).includes(normalise(query)))
  return <>
    <PageHead kicker={vocabulary.length+' entries · 7 modules'} title="Vocabulary" intro={<>Find a word in English or Russian. Listen, then test your memory.<Russian>Ищи по английскому слову, переводу или форме глагола. Слушай и проверяй себя.</Russian></>}>
      {!deck && <button className="btn primary" disabled={!matches.length} onClick={()=>setDeck(matches)}><Layers size={19}/>Flashcards · {matches.length}</button>}
    </PageHead>
    {deck ? <div className="reading-width"><Flashcards words={deck} exit={()=>setDeck(undefined)}/></div> : <>
      <div className="tools dictionary-tools">
        <label className="field search"><span>Search</span><div><Search/><input type="search" placeholder="e.g. chosen, холодно…" value={query} onChange={e=>setQuery(e.target.value)}/></div></label>
        <UnitSelect id={unit} onChange={setUnit}/>
        <Segments label="Word list" values={['All words','Favourites','To review','Known']} selected={filter} onChange={setFilter}/>
      </div>
      <details className="speech-settings flow"><summary>Voice &amp; speed</summary><SpeechControls/></details>
      {matches.length ? <div className="dictionary">{matches.map(w=><DictionaryEntry key={w.id} word={w}/>)}</div> :
        <div className="panel flow"><h3>No matching words</h3><p>Try a different search or choose another list.</p>
          <button className="btn secondary" onClick={()=>{setQuery('');setUnit(0);setFilter('All words')}}>Show all words</button></div>}
    </>}
  </>
}
