import { useState, type ChangeEvent } from 'react'
import { Download, RotateCcw, Upload } from 'lucide-react'
import type { Progress } from '../engine/model.ts'
import { empty, exportProgress, parseProgress, storageKey } from '../engine/storage.ts'
import { useApp } from '../components/context.tsx'
import { Confirm, PageHead, Russian, Segments } from '../components/ui.tsx'
import { SpeechControls } from './Vocabulary.tsx'

export function ProgressFiles() {
  const {data,setData,notify,disk} = useApp()
  const [action,setAction] = useState<'reset'|Progress>()
  const [error,setError] = useState('')
  async function read(e:ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value=''
    if (!file) return
    setError('')
    try {
      if (file.size>12*1024*1024) throw Error()
      setAction(parseProgress(await file.text()))
    } catch {
      setError('This file cannot be imported. Choose a valid English Lab v1 progress file up to 12 MB. Your work is unchanged.')
    }
  }
  function confirm() {
    if (!action) return
    const reset = action==='reset'
    if (reset) {
      try {
        localStorage.removeItem(storageKey)
        localStorage.removeItem(storageKey+'.unreadable')
      } catch { /* A save warning will be shown by the provider. */ }
    }
    setData(reset ? empty() : action)
    notify(reset?'Progress reset.':'Progress imported.')
    setError('')
    setAction(undefined)
  }
  return <div className="flow">
    <p>{disk==='browser' ? 'This copy stores your work in this browser.' :
        disk==='ready' ? 'Device storage is ready. This computer keeps your work even if you clear the browser.' :
        disk==='saving' ? 'Saving to this computer…' : 'Disk storage needs attention. Export a copy before leaving.'}
      {' '}An export contains your progress, settings, sentences and test drafts. Keep the file private.
      <Russian>В файле экспорта сохраняются прогресс, настройки, предложения и черновик теста. Не передавай его посторонним.</Russian>
    </p>
    <div className="actions">
      <button className="btn primary" onClick={()=>exportProgress(data)}><Download size={18}/>Export progress</button>
      <label className="btn secondary file-label"><Upload size={18}/>Import progress
        <input type="file" accept=".json,application/json" className="sr-only" onChange={read}/>
      </label>
      <button className="btn danger" onClick={()=>setAction('reset')}><RotateCcw size={17}/>Reset</button>
    </div>
    {error && <div className="notice caution" role="alert">{error}</div>}
    {action && <Confirm title={action==='reset'?'Reset all local work?':'Replace local work?'} label={action==='reset'?'Reset everything':'Replace and import'}
      close={()=>setAction(undefined)} accept={confirm}>
      {action==='reset'?'This removes all English Lab progress, writing, tests, saved settings and drafts in this copy of the course, including the local database when connected. This cannot be undone.':
        'This import contains '+action.attempts.length+' practice attempts and '+action.exams.length+' completed tests. It will replace all current progress, drafts and settings.'}
    </Confirm>}
  </div>
}

export function AcademicFields() {
  const {data:{settings},configure} = useApp()
  const fields = [['teacher','Teacher'],['group','Group'],['institution','Institution'],['date','Submission date']] as const
  return <div className="academic-fields">
    {fields.map(([k,caption])=><label key={k} className="field"><span>{caption}</span>
      <input type={k==='date'?'date':'text'} placeholder="Leave blank if unknown" maxLength={k==='group'?34:k==='date'?10:70}
        value={settings[k]} onChange={e=>configure({[k]:e.target.value})}/>
    </label>)}
  </div>
}
export function Settings() {
  const {data:{settings},configure} = useApp()
  return <div className="reading-width">
    <PageHead kicker="This device" title="Settings" intro="Your preferences are saved on this device."/>
    <div className="stack">
      <section className="panel flow">
        <h2>Reading</h2>
        <div className="row"><span>Appearance</span><Segments label="Theme" values={['Light','Dark']} selected={settings.dark?'Dark':'Light'} onChange={v=>configure({dark:v==='Dark'})}/></div>
        <div className="row"><span>Russian explanations · Русские пояснения</span><Segments label="Russian explanations" values={['Off','On']} selected={settings.russian?'On':'Off'} onChange={v=>configure({russian:v==='On'})}/></div>
        <p className="muted small-text">Motion follows the reduced motion preference on your device.</p>
      </section>
      <section className="panel flow"><h2>Pronunciation</h2><SpeechControls/></section>
      <section className="panel flow"><h2>Workbook details</h2><p className="muted">Author · Асанов Артык &nbsp; / &nbsp; English Language</p><AcademicFields/></section>
      <section className="panel flow"><h2>Local data</h2><ProgressFiles/></section>
    </div>
  </div>
}
