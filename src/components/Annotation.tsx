import { useState } from 'react'
import { Eraser } from 'lucide-react'
import { wordTokens } from '../engine/revisions.ts'
import { Both, Russian } from './ui.tsx'
import { bi } from '../engine/model.ts'

const roles = [
  ['Subject',bi('Who or what is the sentence about?', 'О ком или о чём говорится?')],
  ['Verb',bi('Which words express the action or state? Include any helping verb.', 'Какие слова передают действие или состояние? Отметь и вспомогательный глагол.')],
  ['Object',bi('Who or what receives the action?', 'На кого или на что направлено действие?')],
  ['Detail',bi('Which words tell us more about a thing or an action?', 'Какие слова уточняют признак предмета или действия?')],
  ['Time',bi('When does it happen?', 'Когда это происходит?')],
  ['Place',bi('Where does it happen?', 'Где это происходит?')],
  ['Link',bi('Which word connects ideas or introduces a comparison?', 'Какое слово связывает мысли или вводит сравнение?')],
] as const

export function Annotation({text}:{text:string}) {
  const [tool,setTool]=useState(0)
  const [labels,setLabels]=useState<Record<number,number>>({})
  const words=wordTokens(text)
  return <div className="annotation flow">
    <div className="row">
      <b>Choose a role, then mark the words.<Russian>Выбери роль, затем отметь слова. Повторное нажатие снимает метку.</Russian></b>
      <button className="btn small ghost" type="button" disabled={!Object.keys(labels).length} onClick={()=>setLabels({})}><Eraser size={16}/>Clear labels</button>
    </div>
    <div className="tag-tools" role="group" aria-label="Grammatical roles">
      {roles.map(([role],i)=><button type="button" key={role} data-pen={i} aria-pressed={tool===i} onClick={()=>setTool(i)}>{role}</button>)}
    </div>
    <p className="muted" aria-live="polite"><Both text={roles[tool][1]}/></p>
    <div className="tag-sentence" role="group" aria-label="Mark your own sentence">
      {words.map((word,i)=>/[\p{L}\p{N}]/u.test(word)?
        <button type="button" key={i} data-pen={labels[i]} aria-pressed={labels[i]===tool} onClick={()=>{
          const next={...labels}
          if(labels[i]===tool)delete next[i]
          else next[i]=tool
          setLabels(next)
        }}>{word}<small>{roles[labels[i]]?.[0]??' '}</small></button>:<span key={i}>{word}</span>)}
    </div>
    <small className="muted">Your labels are for discussion. They reset when you edit the sentence or leave this view.
      <Russian>Метки нужны для обсуждения. Они снимаются при изменении текста или выходе из этого представления.</Russian></small>
  </div>
}
