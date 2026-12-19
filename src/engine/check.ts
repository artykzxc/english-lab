import type { Exercise, Paper, ResponseRecord, UnitId, Verdict } from './model.ts'
import { exam } from '../content/exercises.ts'

export function normalise(text: string): string {
  return text.normalize('NFKC').toLowerCase().trim().replace(/[‘’ʼ]/g, "'")
    .replace(/[.?!]+$/g, '').replace(/,/g, ' ').replace(/\s+/g, ' ').trim()
}

// Expand unambiguous contractions. Match ambiguous 's against the expected phrase only.
function expand(text: string) {
  return normalise(text)
    .replace(/\b(was|were|did|does|do|is|are|has|have|had)n't\b/g, '$1 not')
    .replace(/\bcan't\b/g, 'cannot')
    .replace(/\bi'm\b/g, 'i am')
    .replace(/\b(we|you|they)'re\b/g, '$1 are')
    .replace(/\b(i|we|you|they)'ve\b/g, '$1 have')
}
function equivalent(answer: string, key: string) {
  const input = expand(answer)
  const expected = expand(key)
  if (input === expected) return true
  return input === expected.replace(/\b(it|she|he|that|what|who|how|everyone|everybody|everything|someone|somebody) (is|has)\b/g, "$1's")
}

export function assess(task: Exercise, answer: string): Verdict {
  if (task.format === 'Write') return 'pending'
  if (task.format === 'Order' || task.format === 'Choice' || task.format === 'Match') {
    return task.answers.some(s => normalise(s) === normalise(answer)) ? 'correct' : 'incorrect'
  }
  if (task.prompt.includes('short negative form')) {
    return task.answers.some(s => normalise(s) === normalise(answer)) ? 'correct' : 'incorrect'
  }
  return task.answers.some(s => equivalent(answer, s)) ? 'correct' : 'incorrect'
}

export function tokens(task: Exercise): string[] {
  return task.answers[0].replace(/[.?!]$/, '').split(' ')
}
export function splitPairs(answer: string, count: number) {
  const values = answer.split(' / ')
  return Array.from({ length: count }, (_, i) => values[i] ?? '')
}
export function ready(task: Exercise, answer: string): boolean {
  if (!answer.trim() || answer.length > 300) return false
  if (task.pairs) return splitPairs(answer, task.pairs.length).every(Boolean)
  if (task.format === 'Order') return answer.split(' ').length === tokens(task).length
  if (task.format === 'Write') return (answer.match(/[a-z]+(?:['’][a-z]+)*/gi)?.length ?? 0) >= 2
  return true
}

export function writingTips(answer: string, unit: UnitId): string[] {
  const tips: string[] = []
  const s = expand(answer)
  if (!/^[A-Z]/.test(answer.trim())) tips.push('Start the sentence with a capital letter.')
  if (!/[.?!]$/.test(answer.trim())) tips.push('Check the punctuation at the end.')
  if (/\bi\b/.test(answer)) tips.push('Write the pronoun I with a capital letter.')
  if (/\b(i|he|she|it) were\b|\b(we|you|they) was\b/.test(s)) tips.push('Check was and were against the subject.')
  if (/\b(he|she|it) (are|am)\b|\b(you|they|we) (is|am)\b|\bi (is|are)\b/.test(s)) tips.push('Does the present form of be match the subject?')
  if (/\b(did|did not) (was|were|took|made|found|thought|told|kept|left|felt|began|chose)\b/.test(s)) tips.push('After did, check for a base form. Use was or were without did.')
  if (/\b(have|has) (took|began|chose)\b/.test(s)) tips.push('Check the past participle after have or has.')
  if (/\bnot\b.*\b(nobody|nothing|nowhere|no one)\b/.test(s)) tips.push('Look for two negatives. Would an any- word work here?')
  if (/\b(everyone|everybody|everything|somebody|someone|nobody|no one) (are|were|have)\b/.test(s)) tips.push('An indefinite pronoun usually takes a singular verb.')
  if (unit === 1 && !/\b(it|weather)\b/.test(s)) tips.push('For a weather description, consider starting with It.')
  if (unit === 2 && /\bmore (better|worse|taller|bigger|faster|longer|colder)\b/.test(s)) tips.push('Use just one comparative marker.')
  if (unit === 3 && /^(me|her|them|him|us) /.test(s)) tips.push('Is the first pronoun the subject? Check its form.')
  if (unit === 7 && !/\b(was|were)\b/.test(s)) tips.push('Does your sentence use a past form of be?')
  return tips
}

export function explain(task: Exercise, answer: string): string {
  const s = expand(answer)
  const tip = writingTips(answer, task.unit).find(t => !/capital|punctuation/.test(t))
  if (tip) return tip
  if (task.pairs) {
    const wrong = splitPairs(answer, task.pairs.length).flatMap((v, i) => v === task.pairs![i][1] ? [] : [task.pairs![i][0]])
    return 'Check the connections for ' + wrong.join(', ') + '.'
  }
  if (task.format === 'Order') {
    const index = task.answers.reduce((best, key) => {
      const words = normalise(key).split(' ')
      const mismatch = normalise(answer).split(' ').findIndex((w, i) => w !== words[i])
      return Math.max(best, mismatch)
    }, 0)
    return 'Check the word in position ' + (index + 1) + '. Read the whole phrase aloud.'
  }
  if (task.unit === 1 && /\b(is|am|are)\b/.test(s) && /yesterday|last night/i.test(task.prompt)) return 'The time expression points to the past. Use the past form with it.'
  if (task.unit === 2 && /\bthan\b/.test(s) && /\w+est\b/.test(s)) return 'Than introduces a second item. Look for a comparative form.'
  if (task.unit === 6 && task.id.startsWith('verbs')) return 'Try saying the three forms together, then choose the requested form.'
  if (task.format === 'Translate' || task.format === 'Transform') return 'This wording does not match the key. Check the meaning, required words and tense.'
  return 'Check your answer against this rule.'
}

export function mark(task: Exercise, answer: string): ResponseRecord {
  return { task: task.id, answer: answer.trim(), verdict: assess(task, answer) }
}
export function finishPaper(answers: Record<string, string>): Paper {
  if (exam.some(q => !ready(q, answers[q.id] || ''))) throw new Error('Answer each question before submitting.')
  return { at: Date.now(), responses: exam.map(q => mark(q, answers[q.id])) }
}
export function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
