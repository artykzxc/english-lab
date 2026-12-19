import type { Attempt, DatedVersion, Progress, RevisionDraft } from './model.ts'
import { byTask } from '../content/exercises.ts'
import { ready } from './check.ts'
import { revised, timeline, writingKey } from './progress.ts'

export function versions(p: Progress, row: Attempt): DatedVersion[] {
  const latest = revised(p,row)
  const first = {answer:row.answer, reason:row.reason ?? '', at:row.at}
  if (!latest) return [first]
  const {earlier, ...last} = latest
  return [first,...(earlier ?? []),last]
}

export function editDraft(p:Progress, row:Attempt, draft?:RevisionDraft): Progress {
  const revisionDrafts = {...p.revisionDrafts}
  const key = writingKey(row)
  if (draft) revisionDrafts[key]=draft
  else delete revisionDrafts[key]
  return {...p,revisionDrafts}
}

export function saveRevision(p:Progress,row:Attempt,draft:RevisionDraft,at=Date.now()): Progress {
  const task = byTask.get(row.task)!
  const list = versions(p,row)
  const answer = draft.answer.trim()
  const reason = draft.reason.trim()
  if (task.format!=='Write' || !ready(task,answer) || answer===list.at(-1)!.answer || reason.length>180) return p
  const entry = {answer,reason,at,earlier:list.slice(1)}
  return {...editDraft(p,row),revisions:{...p.revisions,[writingKey(row)]:entry}}
}

// Preserve punctuation, case and whitespace. Align repeated words in sentence order.
export const wordTokens = (s:string) => s.match(/[\p{L}\p{M}\p{N}]+(?:['’\-][\p{L}\p{M}\p{N}]+)*|[^\s]/gu) ?? []

export function changes(before:string, after:string) {
  const a = wordTokens(before)
  const b = wordTokens(after)
  const lengths = Array.from({length:a.length+1},()=>new Uint16Array(b.length+1))
  for (let i=a.length-1;i>=0;i--) {
    for (let j=b.length-1;j>=0;j--) {
      lengths[i][j]=a[i]===b[j] ? lengths[i+1][j+1]+1 : Math.max(lengths[i][j+1],lengths[i+1][j])
    }
  }
  const sameA = new Set<number>()
  const sameB = new Set<number>()
  for (let i=0,j=0;i<a.length && j<b.length;) {
    if (a[i]===b[j]) { sameA.add(i++); sameB.add(j++) }
    else if (lengths[i+1][j]>=lengths[i][j+1]) i++
    else j++
  }
  function segments(s:string,words:string[],same:Set<number>) {
    let offset=0
    const result=words.map((word,i)=>{
      const start = s.indexOf(word,offset)
      const leading = s.slice(offset,start)
      offset=start+word.length
      return {word,leading,changed:!same.has(i)}
    })
    if (offset<s.length) result.push({word:'',leading:s.slice(offset),changed:false})
    return result
  }
  return {before:segments(before,a,sameA), after:segments(after,b,sameB)}
}

export type CorrectionPair = { original: Attempt; fixed?: Attempt }
// A successful retry closes earlier mistakes on that task. A later mistake starts afresh.
export function corrections(p:Progress): CorrectionPair[] {
  const next = new Map<string,Attempt>()
  const result: CorrectionPair[]=[]
  for (const row of timeline(p)) {
    if (row.verdict==='correct') next.set(row.task,row)
    if (row.verdict==='incorrect') result.push({original:row,fixed:next.get(row.task)})
  }
  return result
}
