export const ids = [1, 2, 3, 4, 5, 6, 7] as const
export type UnitId = typeof ids[number]
export const steps = ['Learn', 'Explore', 'Practise', 'Write', 'Review'] as const
export type Step = typeof steps[number]
export type Bilingual = { en: string; ru: string }
export type Rule = Bilingual & { title: string; model: string }
export type Example = Bilingual & { focus: string }
export type Word = Bilingual & { id: string; unit: UnitId; example: Example; forms: string[] }
export interface Unit {
  id: UnitId
  title: string
  topic: string
  goal: Bilingual
  rules: Rule[]
  examples: Example[]
  words: Word[]
  recap: Bilingual
}
export const formats = ['Choice', 'Match', 'Order', 'Gap', 'Correct', 'Transform', 'Translate', 'Write'] as const
export type Format = typeof formats[number]
export type Exercise = {
  id: string
  unit: UnitId
  format: Format
  prompt: string
  options?: string[]
  pairs?: [string, string][]
  answers: string[]
  help: Bilingual
  hint: Bilingual
  level: 1 | 2 | 3
  related?: UnitId
  others?: UnitId[]
}
export const taskTopics = (task:Exercise) => task.related?[task.unit,task.related,...(task.others??[])]:[task.unit]
export type Verdict = 'correct' | 'incorrect' | 'pending'
export interface ResponseRecord {
  task: string
  answer: string
  verdict: Verdict
}
export type Support = 'hint'|'model'
export type Attempt = ResponseRecord & { at: number; reason?: string; support?: Support }
export interface Paper {
  at: number
  responses: ResponseRecord[]
}
export type ExamDraft = {
  index: number
  answers: Record<string, string>
}
export type Settings = {
  russian: boolean
  dark: boolean
  voice: string
  slow: boolean
  teacher: string
  group: string
  institution: string
  date: string
}
export type RevisionDraft = { answer: string; reason: string }
export type DatedVersion = RevisionDraft & { at: number }
// Keeping the latest version in place makes pre-history v1 snapshots readable.
export type Revision = DatedVersion & { earlier?: DatedVersion[] }
export interface Progress {
  version: 1
  settings: Settings
  last?: { unit: UnitId; step: Step }
  done: string[]
  predictions?: string[]
  favourites: string[]
  memory: Record<string, 'again' | 'known'>
  attempts: Attempt[]
  exams: Paper[]
  draft?: ExamDraft
  notes: Record<string, string>
  revisions?: Record<string, Revision>
  revisionDrafts?: Record<string, RevisionDraft>
  reasonDrafts?: Record<string, string>
  reflections?: Record<string, string>
}
export const pad = (n: number) => String(n).padStart(2, '0')
export const bi = (en: string, ru: string): Bilingual => ({ en, ru })
