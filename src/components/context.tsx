import { createContext, useContext, useEffect, useState, type ReactNode, type Dispatch, type SetStateAction } from 'react'
import type { Progress, Settings, Step, UnitId } from '../engine/model.ts'
import type { DiskState, InitialState } from '../engine/device.ts'
import { exportProgress, saveProgress } from '../engine/storage.ts'
import { useSpeech } from '../engine/speech.ts'
import { X } from 'lucide-react'

interface AppState {
  disk: DiskState
  data: Progress
  setData: Dispatch<SetStateAction<Progress>>
  configure: (patch: Partial<Settings>) => void
  speech: ReturnType<typeof useSpeech>
  notify: (text: string) => void
}
const Context = createContext<AppState | null>(null)
export function useApp() {
  const state = useContext(Context)
  if (!state) throw new Error('App context is unavailable.')
  return state
}

export function AppProvider({ children, initial }: { children: ReactNode; initial:InitialState }) {
  const [disk,setDisk] = useState<DiskState>(initial.disk)
  const [data, setData] = useState(initial.data)
  const [warning, setWarning] = useState(initial.warning)
  const [saved, setSaved] = useState(true)
  const {dark, voice, slow} = data.settings
  const speech = useSpeech(voice, slow)
  const configure = (patch: Partial<Settings>) => setData(p => ({...p, settings: {...p.settings, ...patch}}))

  useEffect(() => {
    if (data !== initial.data || initial.dirty) {
      setSaved(saveProgress(data))
      void initial.writer?.save(data,setDisk)
    }
  }, [data, initial])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])
  useEffect(() => {
    if (!speech.notice) return
    const id = window.setTimeout(() => speech.setNotice(''), 6600)
    return () => clearTimeout(id)
  }, [speech.notice, speech.setNotice])

  return <Context.Provider value={{disk, data, setData, configure, speech, notify: speech.setNotice}}>
    {(disk==='error'||disk==='conflict') && <aside role="alert" className="storage-warning no-print">
      {disk==='conflict'?'Another tab has newer work. Export this tab before reloading the disk copy.':
        'Disk save unavailable. Export your work before reloading or closing this tab.'}
      <button className="btn secondary small" onClick={()=>exportProgress(data)}>Export this tab</button>
      <button className="btn secondary small" onClick={()=>location.reload()}>Reload</button>
    </aside>}
    {(warning || (!saved && disk==='browser')) && <aside role="alert" className="storage-warning no-print">
      {saved ? warning : 'Unable to save to this device. Export progress from Settings before leaving.'}
      {saved ? <button aria-label="Dismiss warning" onClick={() => setWarning('')}><X/></button> : <a href="#/settings">Settings</a>}
    </aside>}
    {children}
    {speech.notice && <div role="status" className="toast no-print">{speech.notice}
      <button className="icon-button" aria-label="Dismiss message" onClick={() => speech.setNotice('')}><X/></button>
    </div>}
  </Context.Provider>
}
export function go(route: string) {
  location.hash = '/' + route
}
export const lessonLink = (id: UnitId, step: Step = 'Learn') => '#/lesson/' + id + '/' + step.toLowerCase()


// A presentation has its own language switch. Leaving it restores the reader’s preference.
export function PresentationContext({children}: {children:ReactNode}) {
  const app = useApp()
  const [russian,setRussian] = useState(false)
  return <Context.Provider value={{...app,
    data:{...app.data,settings:{...app.data.settings,russian}},
    setData:()=>{},
    configure:patch=>{if(patch.russian!==undefined) setRussian(patch.russian)},
  }}>{children}</Context.Provider>
}
