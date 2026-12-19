import { course } from '../content/course.ts'
import type { Unit } from './model.ts'

type Slide =
  | { kind:'title'|'goals'|'builder'|'ordering'|'writing'|'assessment'|'results'|'end'; name:string }
  | { kind:'rule'|'lab'; name:string; unit:Unit }

export const slides: Slide[] = [
  {kind:'title',name:'English Lab'},
  {kind:'goals',name:'Learning objectives'},
  ...course.flatMap((unit):Slide[]=>[
    {kind:'rule',name:unit.topic,unit},
    {kind:'lab',name:unit.title,unit},
  ]),
  {kind:'builder',name:'Sentence Laboratory'},
  {kind:'ordering',name:'Build it together'},
  {kind:'writing',name:'Independent practice'},
  {kind:'assessment',name:'Knowledge assessment'},
  {kind:'results',name:'Learning results'},
  {kind:'end',name:'Conclusion'},
]
export function sectionFor(index:number):string {
  const s=slides[index]
  if ('unit' in s) return 'Module 0'+s.unit.id+' · '+(s.kind==='rule'?'Grammar':'Live lab')
  if(index<2) return 'Academic Edition'
  if(s.kind==='builder'||s.kind==='ordering') return 'Sentence Laboratory'
  return s.name
}
export const swipeDirection = (x:number,y:number) =>
  Math.abs(x)>60 && Math.abs(x)>1.5*Math.abs(y) ? (x<0?1:-1) : 0

// A focused defence reuses the existing slides, including the real results.
export function defencePath(topic?:Unit['id']): number[] {
  return slides.flatMap((s,i)=>{
    if (!topic) return [i]
    if ('unit' in s) return s.unit.id===topic ? [i] : []
    return s.kind==='ordering' ? [] : [i]
  })
}
