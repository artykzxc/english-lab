import { useEffect, useRef, useState, type ReactNode } from 'react'
import { BookOpen, ChevronDown, FileText, GraduationCap, Library, Menu, Moon, Presentation, Route, Settings, Sun, X, Zap } from 'lucide-react'
import { Brand, Language } from './ui.tsx'
import { useApp } from './context.tsx'

const study = [
  ['path', 'Learning Path', Route],
  ['grammar', 'Grammar Library', BookOpen],
  ['vocabulary', 'Vocabulary', Library],
] as const
const practise = [
  ['practice', 'Practice Studio', Zap],
  ['assessment', 'Final Assessment', GraduationCap],
] as const

function Navigation({page}: {page: string}) {
  const [mobile, setMobile] = useState(false)
  const [menu, setMenu] = useState('')
  const nav = useRef<HTMLElement>(null)
  const mainButton = useRef<HTMLButtonElement>(null)
  const {data: {settings}, configure} = useApp()
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      if (menu) {
        nav.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus()
        setMenu('')
      } else if (mobile) {
        setMobile(false)
        mainButton.current?.focus()
      }
    }
    function outside(e: Event) {
      if (e.target instanceof Node && !nav.current?.contains(e.target) && !mainButton.current?.contains(e.target)) {
        setMenu('')
        setMobile(false)
      }
    }
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [menu,mobile])
  const drop = (name: string, list: typeof study | typeof practise) => {
    const open = name === menu
    return <div className="dropdown" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setMenu('') }}>
      <button className={'nav-link ' + (list.some(([p]) => p === page) || (page === 'lesson' && name === 'Learn') ? 'active' : '')}
        aria-expanded={open} onClick={() => setMenu(open ? '' : name)}>{name}<ChevronDown size={15}/></button>
      {(open || mobile) && <div className="drop-list">
        {list.map(([p,label,Icon]) => <a key={p} href={'#/'+p} aria-current={page === p ? 'page' : undefined}><Icon size={18}/>{label}</a>)}
      </div>}
    </div>
  }
  const link = (id: string, label: string) => <a href={'#/'+id} className="nav-link" aria-current={page === id ? 'page' : undefined}>{label}</a>
  return <header className="site-header">
    <div className="wrap header-inner">
      <Brand/>
      <nav id="navigation" aria-label="Main" ref={nav} className={'main-nav ' + (mobile ? 'is-open' : '')}
        onClick={e => {if (e.target instanceof Element && e.target.closest('a')) { setMenu(''); setMobile(false) }}}>
        {link('', 'Home')}{drop('Learn',study)}
        {link('sentence','Sentence Lab')}{drop('Practice',practise)}
        {link('progress','My Progress')}
        <a className="nav-link" href="#/portfolio" aria-current={page === 'portfolio' ? 'page' : undefined}>Portfolio</a>
        <a className="mobile-only nav-link" href="#/settings"><Settings size={18}/>Settings</a>
        <a className="mobile-only nav-link" href="#/teacher"><Presentation size={18}/>Teacher Mode</a>
      </nav>
      <div className="header-tools">
        <Language/>
        <button className="icon-button theme" title={settings.dark ? 'Light theme' : 'Dark theme'} aria-label={settings.dark ? 'Light theme' : 'Dark theme'}
          onClick={() => configure({dark: !settings.dark})}>{settings.dark ? <Sun/> : <Moon/>}</button>
        <a className="icon-button settings" title="Settings" aria-label="Settings" href="#/settings"><Settings/></a>
        <span className="tool-divider"/>
        <a href="#/teacher" className="btn teacher-button"><Presentation size={19}/>Teacher Mode</a>
        <button ref={mainButton} aria-label={mobile ? 'Close menu' : 'Open menu'} aria-controls="navigation" aria-expanded={mobile}
          className="icon-button mobile-only" onClick={() => {setMobile(!mobile);setMenu('')}}>{mobile ? <X/> : <Menu/>}</button>
      </div>
    </div>
  </header>
}
export function Shell({page, children}: {page: string; children: ReactNode}) {
  return <>
    <a className="skip" href="#main" onClick={e => {e.preventDefault();document.getElementById('main')?.focus()}}>Skip to content</a>
    <Navigation page={page}/>
    <main id="main" className={'wrap view ' + (page || 'home')} tabIndex={-1}>{children}</main>
    <footer className="site-footer">
      <div className="wrap"><div>English Lab <span>·</span> Academic Edition v1.0.0</div>
        <a href="#/portfolio"><FileText size={16}/>Academic Workbook</a>
        <div lang="ru">{page ? 'Асанов Артык' : 'Пользователь'}</div>
      </div>
    </footer>
  </>
}
