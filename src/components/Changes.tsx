import { Fragment } from 'react'
import { changes } from '../engine/revisions.ts'
import { classroomVoice } from '../engine/speech.ts'
import { useApp } from './context.tsx'
import { Say } from './ui.tsx'

export function OwnVoice({text}: {text:string}) {
  const {data:{settings}, speech} = useApp()
  const local = speech.voices.find(v=>v.voiceURI===settings.voice)?.localService
  const alba = speech.hasLocalVoice && (!settings.voice || settings.voice===classroomVoice)
  const words=text.replace(/\s+/g,' ').trim()
  // Authored work can be read back only by a device voice.
  if ((!alba&&!local) || !/[a-z]/i.test(words) || !/^[-A-Za-z0-9.,'’"?! –—/()]{1,300}$/.test(words)) return null
  return <Say text={words}/>
}

type ChangesProps = {
  before:string
  after:string
  labels?: [string,string]
  voice?:boolean
}
export function Changes({before,after,labels=['Before','After'],voice=false}:ChangesProps) {
  const parts = changes(before,after)
  return <div className="sentence-changes">
    {(['before','after'] as const).map((key,i)=>{
      const Tag = i===0 ? 'del' : 'ins'
      return <div className={'change-'+key} key={key}>
        <span className="change-label">{labels[i]}</span>
        <div className="change-words">{parts[key].map(({leading,word,changed},index)=>
          <Fragment key={index}>{leading}{changed ? <Tag>{word}</Tag> : word}</Fragment>)}</div>
        {voice && <OwnVoice text={i===0?before:after}/>}
      </div>
    })}
  </div>
}
