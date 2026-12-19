import { ids, steps, type Progress, type ResponseRecord, type UnitId, type Step, type Attempt } from './model.ts'
import { byTask } from '../content/exercises.ts'

export function total(rows: ResponseRecord[]) {
  const correct = rows.filter(r => r.verdict === 'correct').length
  const wrong = rows.filter(r => r.verdict === 'incorrect').length
  const checked = correct + wrong
  const pending = rows.length - checked
  return { correct, wrong, pending, checked, percent: checked ? Math.round(correct * 100 / checked) : null }
}

export const byUnit = <T extends ResponseRecord>(rows: T[], unit: UnitId) =>
  rows.filter(row => byTask.get(row.task)?.unit === unit)
export const timeline = (p: Progress): Attempt[] => [
  ...p.attempts, ...p.exams.flatMap(test => test.responses.map(row => ({...row, at: test.at}))),
].sort((a, b) => b.at - a.at)

export const ownWork = (p: Progress) => timeline(p).filter(r => byTask.get(r.task)?.format === 'Write')
export const writingKey = (row:Attempt) => row.task+'@'+row.at
export const revised = (p:Progress,row:Attempt) => p.revisions?.[writingKey(row)]
function latestChecked(p:Progress) {
  const last = new Map<string, Attempt>()
  for (const record of timeline(p)) {
    if (record.verdict !== 'pending' && !last.has(record.task)) last.set(record.task, record)
  }
  return [...last.values()]
}
export function toReview(p:Progress) {
  return latestChecked(p).filter(r=>r.verdict==='incorrect').map(r=>byTask.get(r.task)!)
}
export function tryAlone(p:Progress) {
  return latestChecked(p).filter(r=>r.verdict==='correct' && r.support).map(r=>byTask.get(r.task)!)
}
export const stepKey = (unit: UnitId, step: Step) => unit + '-' + step
export const hasStep = (p: Progress, unit: UnitId, step: Step) => p.done.includes(stepKey(unit, step))
export const unitSteps = (p: Progress, unit: UnitId) => steps.filter(s => hasStep(p, unit, s)).length
export function courseStats(p: Progress) {
  const completed = ids.filter(id => unitSteps(p, id) === steps.length)
  const remaining = ids.filter(id => !completed.includes(id))
  const unit = p.last && remaining.includes(p.last.unit) ? p.last.unit : remaining[0] ?? 1
  const step = p.last?.unit === unit && !hasStep(p, unit, p.last.step)
    ? p.last.step : steps.find(s => !hasStep(p, unit, s)) ?? steps[0]
  return {
    completed, unit, step, started: !!p.last || !!p.done.length,
    percent: Math.round(100 * p.done.length / (steps.length * ids.length)),
  }
}
export const when = (time: number) => new Date(time).toLocaleString('en-GB', {dateStyle:'medium', timeStyle:'short'})

