import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import type { Piece } from '../engine/sentences.ts'
import { readPieces } from '../engine/sentences.ts'
import { Say } from './ui.tsx'

export const quiet = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export function WordLine({pieces, question=false}: {pieces: Piece[]; question?: boolean}) {
  const container = useRef<HTMLDivElement>(null)
  const previous = useRef(new Map<string, {x:number;y:number;text:string}>())
  useLayoutEffect(() => {
    const elements = Array.from(container.current!.querySelectorAll<HTMLElement>('[data-role]'))
    const animations: Animation[] = []
    elements.forEach(el => {
      const key = el.dataset.role!
      const old = previous.current.get(key)
      const current = {x:el.offsetLeft,y:el.offsetTop,text:el.innerText}
      previous.current.set(key,current)
      if (quiet() || !el.animate) return
      if (old && (current.x !== old.x || current.y !== old.y)) {
        animations.push(el.animate([{transform:`translate(${old.x-current.x}px,${old.y-current.y}px)`},{transform:'translate(0,0)'}], {duration:350,easing:'ease-out'}))
      } else if (old?.text !== current.text) {
        animations.push(el.animate([{opacity:.3,transform:'translateY(8px)'},{opacity:1,transform:'none'}], {duration:230,easing:'ease-out'}))
      }
    })
    return () => animations.forEach(a=>a.cancel())
  },[pieces,question])
  return <div className="word-line" ref={container}>
    <div className="word-group" aria-live="polite">
      {pieces.map(({role,text},i) => <span className="word-tile" data-role={role} key={role}><strong>{text}{i===pieces.length-1 && (question ? '?' : '.')}</strong>
        <small>{role}</small></span>)}
    </div>
    <Say text={readPieces(pieces,question)}/>
  </div>
}

// The same view is reused in long lessons and slides. Keep continuous effects local to a visible scene.
export function Scene({children, name}: {children: ReactNode; name: string}) {
  const node = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = node.current!
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry])=>el.classList.toggle('paused', !entry.isIntersecting))
    observer.observe(el)
    return () => observer.disconnect()
  },[])
  return <div className={'scene ' + name} ref={node}>{children}</div>
}
