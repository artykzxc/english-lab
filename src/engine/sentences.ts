import { pronouns, verbs } from '../content/tables.ts'

export const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
export const third = (subject: string) => ['he','she','it'].includes(subject.toLowerCase())
export const present = (subject: string, verb: string) => third(subject) ? verb + (/^(watch|go|finish)$/.test(verb) ? 'es' : 's') : verb
export const be = (s: string, past: boolean) => {
  if (past) return s === 'I' || third(s) ? 'was' : 'were'
  return s === 'I' ? 'am' : third(s) ? 'is' : 'are'
}
export const people = pronouns.map(p => p[0])
export const patterns = ['Statement', 'Negative', 'Question'] as const
export type Pattern = typeof patterns[number]
export type Piece = { role: string; text: string }
export const piece = (role: string, text: string): Piece => ({role,text})
export const readPieces = (words: Piece[], question = false) => words.map(w => w.text).join(' ') + (question ? '?' : '.')
export function beSentence(s: string, past: boolean, pattern: Pattern, detail: string, group=false) {
  const verb = be(s, past)
  const time = past ? 'yesterday' : 'today'
  const negative = verb === 'am' ? 'am not' : verb + "n't"
  const question = pattern === 'Question'
  const pieces = question
    ? [piece('Verb',titleCase(verb)),piece('Subject', s)]
    : [piece('Subject',titleCase(s)),piece('Verb',pattern === 'Negative' ? negative : verb)]
  pieces.push(piece('Detail',detail),piece('Time',time))
  const replySubject = s === 'you' ? (group?'we':'I') : s === 'I' ? 'you' : s
  const reply = be(replySubject,past)
  const short = `Yes, ${replySubject} ${reply}. / No, ${replySubject} ${reply === 'am' ? 'am not' : reply + "n't"}.`
  return {pieces, short, sentence:readPieces(pieces,question)}
}

export const actions = [
  ['take',['a photo','a break','a walk']],
  ['make',['a plan','a paper bird','a sandwich']],
  ['find',['a quiet place','a new song','an interesting book']],
  ['tell',['a story','a joke','the truth']],
  ['keep',['a diary','a promise','a secret']],
  ['choose',['a topic','a new book','a seat']],
  ['begin',['a lesson','a new chapter','a game']],
  ['leave',['a note','a message','a small gift']],
  ['think',['about the future','about the project','about the trip']],
  ['feel',['happy','more confident','a little nervous']],
] as const
export const times = ['Routine','Past','Present perfect'] as const
export type BuilderTime = typeof times[number]
export function build(subject:string,action:number,object:number,time:BuilderTime,extra:string,pattern:Pattern='Statement') {
  const [base, objects] = actions[action]
  const [,v2,v3] = verbs.find(v => v[0] === base)!
  const perfect = time==='Present perfect'
  const past = time==='Past'
  const question = pattern==='Question'
  const helper = perfect ? (third(subject)?'has':'have') : past ? 'did' : third(subject)?'does':'do'
  const verb = pattern==='Statement'
    ? (perfect?helper+' '+v3:past?v2:present(subject,base))
    : (perfect?v3:base)
  const pieces = [piece('Subject',question?subject:titleCase(subject))]
  if (question) pieces.unshift(piece('Auxiliary',titleCase(helper)))
  if (pattern==='Negative') pieces.push(piece('Auxiliary',helper+"n't"))
  pieces.push(piece('Verb',verb),piece(base==='feel'?'Description':base==='think'?'Topic':'Object',objects[object]))
  if (extra) pieces.push(piece('Place',extra))
  if (!perfect) pieces.push(piece('Time',past?'yesterday':'every week'))
  return pieces
}

export const metrics = [
  { label:'Height', adjective:'tall', noun:'Tree', unit:'m' },
  { label:'Length', adjective:'long', noun:'Pencil', unit:'cm' },
  { label:'Size', adjective:'big', noun:'Ball', unit:'cm' },
  { label:'Temperature', adjective:'cold', noun:'Town', unit:'°C' },
  { label:'Speed', adjective:'fast', noun:'Car', unit:'km/h' },
]
export const pairsToCompare = ['Extremes','A & B','B & C','A & C'] as const
export function compare(values:number[],metric:number,forms:readonly string[],pair=0) {
  const {noun, adjective} = metrics[metric]
  const order = [0,1,2].sort((a,b) => (metric === 3 ? -1 : 1) * (values[b] - values[a]))
  const names = order.map(i => noun + ' ' + 'ABC'[i])
  const [a,b] = names
  const selection = [[order[0],order[2]],[0,1],[1,2],[0,2]][pair]
  const [first,second]=order.filter(i=>selection.includes(i))
  const x=noun+' '+'ABC'[first]
  const y=noun+' '+'ABC'[second]
  const tie=values[first]===values[second]
  const winners = names.filter((_,i) => values[order[i]] === values[order[0]])
  const equal = winners.length === 3
  return [
    metric===3 && values[order[0]]>60 ? 'How cold is it in '+a+'?' : a + ' is ' + adjective + '.',
    tie ? (pair?x:a) + ' is as ' + adjective + ' as ' + (pair?y:b) + '.' : x + ' is ' + forms[1] + ' than ' + y + '.',
    equal ? 'All three are equally ' + adjective + '.' :
      winners.join(' and ') + (winners.length === 1 ? ' is' : ' are') + ' the ' + forms[2] + '.',
  ]
}
