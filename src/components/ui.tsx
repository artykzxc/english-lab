import { bookIcon } from '../engine/assets.ts'
import { useEffect, useRef, type ReactNode } from 'react'
import { ArrowRight, Check, Languages, Volume2, X } from 'lucide-react'
import { stopSpeech } from '../engine/speech.ts'
import { useApp } from './context.tsx'
import type { Bilingual, Example, UnitId } from '../engine/model.ts'
import { course } from '../content/course.ts'

export function Brand() {
  return <a className="brand" href="#/" aria-label="English Lab home">
    <img src={bookIcon} alt="" width="48" height="41" />
    <span>English Lab</span>
  </a>
}
export function Russian({children}: {children: ReactNode}) {
  return useApp().data.settings.russian ? <span className="ru" lang="ru">{children}</span> : null
}
export function Both({text}: {text: Bilingual}) {
  return <>{text.en}<Russian>{text.ru}</Russian></>
}
export function Language() {
  const {data: {settings}, configure} = useApp()
  return <button className="language" title="Toggle Russian explanations · Русские пояснения" aria-label="Russian explanations" aria-pressed={settings.russian}
    onClick={() => configure({russian: !settings.russian})}><Languages size={19}/> RU</button>
}
export function Say({text, slow, label}: {text: string; slow?: boolean; label?: string}) {
  const { speech } = useApp()
  const desc = (slow ? 'Listen slowly to ' : 'Listen to ') + text
  return <button type="button" className={label ? 'btn small ghost' : 'icon-button say'} title={desc} aria-label={label || desc}
    data-playing={speech.playing===text} onClick={() => speech.playing===text ? stopSpeech() : speech.speak(text, slow)}><Volume2 size={18}/>{label}</button>
}
export function FocusText({example}: {example: Example}) {
  const start = example.en.indexOf(example.focus)
  if (start < 0) return <>{example.en}</>
  return <>{example.en.slice(0, start)}<mark>{example.focus}</mark>{example.en.slice(start + example.focus.length)}</>
}
export function Sentence({example}: {example: Example}) {
  return <div className="sentence">
    <div><FocusText example={example}/><Russian>{example.ru}</Russian></div>
    <Say text={example.en}/>
  </div>
}
export function PageHead({kicker, title, intro, children}: {kicker: string; title: string; intro?: ReactNode; children?: ReactNode}) {
  return <header className="page-head">
    <div><div className="eyebrow">{kicker}</div><h1>{title}</h1>{intro && <div className="lede">{intro}</div>}</div>
    {children && <div className="actions">{children}</div>}
  </header>
}
export function Meter({value, label}: {value: number; label: string}) {
  return <span className="meter" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
    <span style={{width: value + '%'}}/>
  </span>
}
export function UnitSelect({id, onChange, all = true, label = 'Module'}: {id: number; onChange: (n: UnitId | 0) => void; all?: boolean; label?: string}) {
  return <label className="field compact"><span>{label}</span>
    <select value={id} onChange={e => onChange(+e.target.value as UnitId | 0)}>
      {all && <option value={0}>All modules</option>}
      {course.map(u => <option key={u.id} value={u.id}>0{u.id} · {u.title}</option>)}
    </select>
  </label>
}
export function ArrowLink({href, children, kind = 'primary'}: {href: string; children: ReactNode; kind?: string}) {
  return <a className={'btn ' + kind} href={href}>{children}<ArrowRight size={18}/></a>
}
export function Segments<T extends string>({label, values, selected, onChange}: {
  label: string; values: readonly T[]; selected: T; onChange: (value: T) => void
}) {
  return <div role="group" aria-label={label} className="segments">
    {values.map(v => <button key={v} type="button" aria-pressed={v === selected} onClick={() => onChange(v)}>{v}</button>)}
  </div>
}
export function Confirm({title, children, label, close, accept}: {
  title: string; children: ReactNode; label: string; close: () => void; accept: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog aria-labelledby="dialog-title" ref={ref} onCancel={close} className="panel">
    <div className="row"><h2 id="dialog-title">{title}</h2>
      <button className="icon-button" aria-label="Close" onClick={close}><X/></button>
    </div>
    <div className="muted">{children}</div>
    <div className="actions"><button className="btn secondary" onClick={close}>Cancel</button>
      <button className="btn primary" onClick={accept}><Check size={17}/>{label}</button>
    </div>
  </dialog>
}
