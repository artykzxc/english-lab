import { lazy, Suspense, Component, useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/fonts.css'
import './styles/base.css'
import './styles/shell.css'
import './styles/labs.css'
import './styles/learning.css'
import './styles/record.css'
import { Vocabulary } from './pages/Vocabulary.tsx'
import { Assessment } from './pages/Assessment.tsx'
import { Corrections } from './pages/Corrections.tsx'
import { ProgressPage } from './pages/Progress.tsx'
import { Settings } from './pages/Settings.tsx'
import { Grammar, Lesson } from './pages/Lesson.tsx'
import { SentenceLab, Studio } from './pages/Practice.tsx'
import { AppProvider } from './components/context.tsx'
import { Shell } from './components/Shell.tsx'
import { Home, Path } from './pages/Home.tsx'
import { initialise } from './engine/device.ts'
import { stopSpeech } from './engine/speech.ts'

import { Portfolio } from './pages/Portfolio.tsx'

const Writing = lazy(()=>import('./pages/Writing.tsx'))
const Teacher = lazy(()=>import('./pages/Teacher.tsx'))
const Workbook = lazy(()=>import('./pages/Workbook.tsx'))

class Boundary extends Component<{children: ReactNode}, {failed:boolean}> {
  state = {failed:false}
  static getDerivedStateFromError() { return {failed:true} }
  render() {
    return this.state.failed ? <div className="wrap view panel"><h1>This page could not open.</h1>
      <p>Check your connection and reload the page. Saved progress is kept on this device.</p>
      <div className="actions"><button className="btn primary" onClick={() => location.reload()}>Reload</button><a className="btn secondary" href="#/">Go home</a></div>
    </div> : this.props.children
  }
}

function Screen({page, args}: {page: string; args: string[]}) {
  switch(page) {
    case '': return <Home/>
    case 'path': return <Path/>
    case 'lesson': return <Lesson args={args}/>
    case 'grammar': return <Grammar args={args}/>
    case 'sentence': return args[0]==='studio'?<Writing args={args}/>:<SentenceLab mode={args[0]}/>
    case 'practice': return <Studio mode={args[0]} retry={args[1]}/>
    case 'vocabulary': return <Vocabulary args={args}/>
    case 'assessment': return <Assessment args={args}/>
    case 'progress': return args[0]==='corrections'?<Corrections/>:<ProgressPage/>
    case 'settings': return <Settings/>
    case 'portfolio': return <Portfolio/>
    default: return <div className="panel"><h1>Page not found</h1><a className="text-link" href="#/">Go home</a></div>
  }
}

function readRoute() { return location.hash.replace(/^#\/?/, '') }
function Router() {
  const [route, setRoute] = useState(readRoute)
  const [page, ...args] = route.split('/')
  useEffect(() => {
    const update = () => { stopSpeech(); setRoute(readRoute()) }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  useEffect(() => {
    window.scrollTo(0,0)
    document.getElementById('root')!.dataset.ready = 'true'
    document.getElementById('main')?.focus({preventScroll: true})
    document.title = (document.querySelector('h1')?.textContent || 'Academic Edition') + ' · English Lab'
  }, [route])
  return <Boundary key={route}>
    <Suspense fallback={<p className="wrap view">Opening English Lab…</p>}>
      {page==='teacher'?<Teacher/>:page==='workbook'?<Workbook args={args}/>:<Shell page={page}><Screen page={page} args={args}/></Shell>}
    </Suspense>
  </Boundary>
}
const root=createRoot(document.getElementById('root')!)
void initialise().then(initial=>root.render(<AppProvider initial={initial}><Router/></AppProvider>))

