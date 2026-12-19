import { bi, type Exercise, type Paper, type ResponseRecord, type UnitId, type Verdict } from './model.ts'
import { languageCues, shortFeedback, writingCues, type Cue } from './feedback.ts'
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
  return writingCues(answer,unit).map(c=>c.en)
}

export function feedback(task: Exercise, answer: string): Cue {
  const guidance = (code: string, en: string, ru: string) => ({code, ...bi(en,ru)})
  if (task.pairs) {
    const wrong = splitPairs(answer, task.pairs.length).flatMap((v, i) => v === task.pairs![i][1] ? [] : [task.pairs![i][0]]).join(', ')
    return guidance('match','Check these pairs again. Start with '+wrong+'.', 'Проверь соответствия ещё раз. Начни с '+wrong+'.')
  }
  if (task.format==='Order') {
    const words = normalise(answer).split(' ')
    const index = Math.max(...task.answers.map(key=>{
      const expected = normalise(key).split(' ')
      return words.findIndex((w,i)=>w!==expected[i])
    }))
    const n = Math.max(0,index)+1
    return { ...guidance('order','Read from the beginning. Check word '+n+' and the words next to it.',
      'Прочитай с начала. Проверь слово на позиции '+n+' и соседние слова.'), evidence:answer.split(' ')[n-1] }
  }
  if (task.format==='Gap' || task.format==='Choice') {
    return {code:'rule', ...shortFeedback(task,answer)}
  }
  const specific = languageCues(answer)[0]
  if (specific) return specific
  const s = expand(answer)
  const key = expand(task.answers[0] || '')
  if (/^(?:was|were|is|are) /.test(key) && !/^(?:was|were|is|are) /.test(s)) {
    return guidance('inversion','A yes/no question with be starts with the verb. Find the subject and move the verb in front of it.',
      'Общий вопрос с be начинается с глагола. Найди подлежащее и перенеси глагол перед ним.')
  }
  if (/\b(?:yesterday|last night)\b/.test(key) && /\b(?:is|am|are)\b/.test(s) && !/\b(?:is|am|are)\b/.test(key)) {
    return guidance('time','The task puts the event in the past. Which past form of be matches your subject?',
      'По условию событие произошло в прошлом. Какая прошедшая форма be подходит к подлежащему?')
  }
  if (task.answers.length && task.answers.every(a=>/\bnot\b/.test(expand(a))) && !/\bnot\b/.test(s)) {
    return guidance('negative','The task asks for a negative. Find the verb that carries the tense. Where can you put not?',
      'Нужно отрицание. Найди глагол, который выражает время. Куда поставить not?')
  }
  if (task.format==='Translate' || task.format==='Transform') return guidance('meaning',
    'This wording differs from the key. Check the meaning, time and required words. If you meant the same thing, discuss your version with a teacher.',
    'Формулировка отличается от ключа. Проверь смысл, время и обязательные слова. Если смысл сохранён, обсуди свой вариант с преподавателем.')
  return {code:'rule', ...task.help}
}

export function explain(task: Exercise, answer: string): string {
  return feedback(task,answer).en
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
