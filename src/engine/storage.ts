import { ids, steps, type DatedVersion, type Progress, type ResponseRecord } from './model.ts'
import { byTask, exam } from '../content/exercises.ts'
import { predictionKey, predictions } from '../content/predictions.ts'
import { vocabulary } from '../content/course.ts'
import { assess, ready } from './check.ts'
import { ownWork, stepKey, timeline, writingKey } from './progress.ts'

export const storageKey = 'english-lab.academic.v1'
export function empty(): Progress {
  return {
    version: 1,
    settings: { russian: false, dark: false, voice: '', slow: false, teacher: '', institution: '', group: '', date: '' },
    done: [], favourites: [], attempts: [], memory: {}, exams: [], notes: {},
  }
}

const known = new Set(vocabulary.map(w => w.id))
const validSteps = new Set(ids.flatMap(id => steps.map(s => stepKey(id, s))))
const validPredictions = new Set(ids.flatMap(id => predictions[id].map((_,i)=>predictionKey(id,i))))
const dateOK = (n: number) => Number.isSafeInteger(n) && n > 0 && n < 8640000000000000
const string = (s: unknown, max = 300) => typeof s === 'string' && s.length <= max
const record = (x: unknown) => !!x && typeof x === 'object' && !Array.isArray(x)
function validAnswer(row: ResponseRecord) {
  const task = byTask.get(row.task)
  return !!task && string(row.answer) && ready(task, row.answer) && assess(task, row.answer) === row.verdict
}
function assert(ok: boolean): asserts ok {
  if (!ok) throw new Error('This file is incomplete or incompatible. Choose an English Lab v1 progress file.')
}

// Check the complete snapshot before replacing any local work, including score consistency.
export function parseProgress(json: string): Progress {
  const p = JSON.parse(json) as Progress
  assert(record(p) && p.version === 1 && record(p.settings))
  const s = p.settings
  assert([s.russian, s.dark, s.slow].every(v => typeof v === 'boolean') && string(s.voice, 1024))
  assert([s.teacher, s.group, s.date, s.institution].every(t => string(t, 70)))
  assert(!s.date || /^\d{4}-\d{2}-\d{2}$/.test(s.date))
  assert(Array.isArray(p.done) && p.done.every(key => validSteps.has(key)) && new Set(p.done).size === p.done.length)
  if (p.predictions!==undefined) {
    assert(Array.isArray(p.predictions) && p.predictions.every(key=>validPredictions.has(key))
      && new Set(p.predictions).size===p.predictions.length)
  }
  assert(p.last === undefined || (ids.includes(p.last.unit) && steps.includes(p.last.step)))
  assert(Array.isArray(p.favourites) && p.favourites.every(id => known.has(id)) && new Set(p.favourites).size === p.favourites.length)
  assert(record(p.memory) && Object.entries(p.memory).every(([k, v]) => known.has(k) && ['again','known'].includes(v)))
  assert(Array.isArray(p.attempts) && p.attempts.every(row => dateOK(row.at) && validAnswer(row)
    && (row.support===undefined || (row.verdict!=='pending' && ['hint','model'].includes(row.support)))
    && (row.reason===undefined || (row.verdict==='pending' && string(row.reason,180)))))
  assert(Array.isArray(p.exams) && p.exams.every(paper => dateOK(paper.at) && Array.isArray(paper.responses)
    && paper.responses.length === exam.length && paper.responses.every((r, i) => exam[i].id === r.task && validAnswer(r) && !('reason' in r) && !('support' in r))))
  if (p.draft !== undefined) {
    const d = p.draft
    assert(Number.isInteger(d.index) && d.index >= 0 && d.index < exam.length && record(d.answers)
      && Object.entries(d.answers).every(([id, value]) => exam.some(q => q.id === id) && string(value)))
  }
  assert(record(p.notes) && Object.entries(p.notes).every(([key, value]) => byTask.get(key)?.format === 'Write' && string(value)))
  if (p.reasonDrafts!==undefined) {
    assert(record(p.reasonDrafts) && Object.entries(p.reasonDrafts).every(([key,value]) =>
      byTask.get(key)?.format==='Write' && string(value,180)))
  }
  if (p.revisions!==undefined || p.revisionDrafts!==undefined) {
    const originals=new Map(ownWork(p).map(r=>[writingKey(r),r]))
    if (p.revisionDrafts!==undefined) {
      assert(record(p.revisionDrafts) && Object.entries(p.revisionDrafts).every(([key,draft])=>
        originals.has(key) && record(draft) && string(draft.answer) && string(draft.reason,180)))
    }
    if (p.revisions!==undefined) {
      assert(record(p.revisions) && Object.entries(p.revisions).every(([key,item])=>{
        const original=originals.get(key)
        if (!original || !record(item) || (item.earlier!==undefined && !Array.isArray(item.earlier))) return false
        const task=byTask.get(original.task)!
        let previous=original.answer
        const versions: DatedVersion[]=[...(item.earlier??[]),item]
        return versions.every((version,i)=>{
          if (!record(version) || !dateOK(version.at) || !string(version.reason,180) || !string(version.answer)
            || !ready(task,version.answer) || version.answer===previous
            || (i<versions.length-1 && 'earlier' in version)) return false
          previous=version.answer
          return true
        })
      }))
    }
  }
  if (p.reflections!==undefined) {
    const mistakes=new Set(timeline(p).filter(row=>row.verdict==='incorrect').map(writingKey))
    assert(record(p.reflections) && Object.entries(p.reflections).every(([key,value]) =>
      mistakes.has(key) && string(value,180)))
  }
  return p
}

export function loadProgress(): { data: Progress; warning: string } {
  let raw: string | null
  try {
    raw = localStorage.getItem(storageKey)
  } catch {
    return { data: empty(), warning: 'Storage is unavailable. Export your work before closing this tab.' }
  }
  if (raw === null) return { data: empty(), warning: '' }
  try {
    return { data: parseProgress(raw), warning: '' }
  } catch {
    let warning = 'Saved progress could not be read. A fresh session is open.'
    try {
      localStorage.setItem(storageKey + '.unreadable', raw)
      warning += ' A backup of the unreadable data was kept on this device.'
    } catch {
      warning += ' Your browser could not keep a backup.'
    }
    return { data: empty(), warning }
  }
}

export function saveProgress(data: Progress): boolean {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

export function exportProgress(data: Progress) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'}))
  const link = document.createElement('a')
  link.href = url
  link.download = 'english-lab-progress-' + new Date().toISOString().slice(0, 10) + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
