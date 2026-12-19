import { bi, type Bilingual, type Exercise, type UnitId } from './model.ts'
import { verbs } from '../content/tables.ts'

// A cue is an invitation to inspect a phrase. It never determines a verdict.
export type Cue = Bilingual & { code: string; evidence?: string }
const cue = (code: string, en: string, ru: string, evidence?: string): Cue =>
  ({code, en, ru, evidence})

type Pattern = [string, RegExp, string, string]
const patterns: Pattern[] = [
  ['did-be', /\bdid(?:n['’]t| not)? (?:(?:i|he|she|it|we|you|they|anyone|anybody|everyone|someone) )?(?:was|were)\b/i,
    'Was and were already carry past tense. In a question, move the form of be before the subject. For a negative, put not after it.',
    'Was и were уже выражают прошедшее время. В вопросе поставь форму be перед подлежащим, а в отрицании добавь после неё not.'],
  ['did-base', /\bdid(?:n['’]t| not)? (?:(?:i|he|she|they|we|you|it|anyone|someone|anybody|everybody) )?(?:took|taken|made|found|thought|told|kept|left|felt|began|begun|chose|chosen|went|saw|heard|wrote|gave|came|got|ate|had)\b/i,
    'Did already places the action in the past. Say the verb as you would after can. Which base form belongs here?',
    'Прошедшее время уже выражено словом did. Произнеси глагол так, как после can. Какая начальная форма здесь нужна?'],
  ['perfect-form', /\b(?:(?:have|has|had)(?:n['’]t| not)?|(?:i|we|you|they)['’]ve|(?:he|she|it)['’]s) (?:(?:already|just|never|ever|also|recently) )?(?:took|began|chose|saw|went|ate|wrote|gave|tolded|taked|choosed|beginned)\b/i,
    'In a perfect construction, have or has needs a past participle (V3). Say the three forms and listen for the last one.',
    'В Perfect после have или has нужно причастие (V3). Назови три формы глагола и проверь, выбрал ли ты третью.'],
  ['perfect-agreement', /\b(?:(?:he|she|it) have|(?:we|you|they|i) has)\b/i,
    'Find the subject of have. Use has with he, she or it and have with I, we, you or they.',
    'Найди подлежащее. С he, she, it нужна форма has, с I, we, you, they — have.'],
  ['extra-ending', /\b(?:taked|maked|finded|thinked|telled|keeped|leaved|feeled|begined|beginned|choosed|goed|writed|tooken)\b/i,
    'This verb has irregular forms. Look up its base form, then choose V2 for a finished action or V3 after have.',
    'У этого глагола особые формы. Найди его начальную форму и выбери V2 для завершённого действия или V3 после have.'],
  ['double-negative', /\b(?:can(?:not|['’]t)|(?:did|do|does|is|are|was|were|have|has|had)n['’]t|not|never) (?:[a-z]+ ){0,3}?(?:nobody|nothing|nowhere|no one)\b/i,
    'For one negative idea in standard English, keep the negative verb and use an any- word, or use a positive verb with a no- word. Which route did you choose?',
    'Одно отрицание в стандартном английском можно выразить двумя способами. Оставь отрицательный глагол со словом на any- или используй утвердительный глагол со словом на no-.'],
  ['indefinite', /\b(?:(?:every|some|any|no)(?:one|body|thing)|no one) (?:are|were|have|do|want|need|know|like|seem|come|help)\b/i,
    'When this word is the subject, it takes a singular verb. Try replacing it with one person or one thing, then check the verb.',
    'Когда такое слово является подлежащим, глагол ставится в единственном числе. Мысленно замени его на «один человек» или «одна вещь» и проверь глагол.'],
  ['no-one', /\bnoone\b/i, 'Write the negative pronoun for a person as two words.', 'Отрицательное местоимение со значением «никто» пишется в два слова.'],
  ['double-comparison', /\b(?:more|most) (?:better|best|worse|worst|taller|tallest|bigger|biggest|faster|fastest|longer|longest|colder|coldest|warmer|warmest|happier|happiest|thinner|thinnest|hotter|hottest)\b/i,
    'The adjective already shows comparison. Use one marker. Which word or ending carries that meaning?',
    'Сравнение уже выражено формой прилагательного. Найди слово или окончание со значением степени сравнения и оставь один показатель.'],
  ['comparison-spelling', /\b(?:big|thin|hot)(?:er|est)\b/i,
    'A short stressed vowel comes before the last consonant in big, thin and hot. Double that consonant before -er or -est.',
    'В big, thin и hot перед последней согласной стоит краткая ударная гласная. Удвой согласную перед -er или -est.'],
  ['comparison-y', /\b(?:happy|angry)(?:er|est)\b/i,
    'There is a consonant before the final y. Change y to i before the ending.',
    'Перед конечной y стоит согласная. Замени y на i перед окончанием.'],
  ['comparison-degree', /\b(?:best|worst|biggest|tallest|fastest|longest|coldest|happiest|thinnest|hottest|most interesting) than\b/i,
    'Than introduces a second item. Choose a comparative. A superlative picks an extreme in a group.',
    'После than назван второй объект. Здесь нужна сравнительная степень. Превосходная выделяет один объект из группы.'],
  ['comparison-link', /\b(?:better|worse|bigger|taller|faster|longer|colder|happier|thinner|hotter|warmer|more interesting) then\b/i,
    'If you are introducing the second item, use than. Then tells us what happens next.',
    'Второй объект сравнения вводит than. Слово then означает «затем».'],
  ['subject-role', /^(?:(?:me|them|him|us) |her (?=(?:knows?|likes?|helps?|told|is|was|sings?|takes?)\b))/i,
    'Who does the action? Start a statement with a subject pronoun. Save the object form for the person receiving the action.',
    'Кто выполняет действие? В начале утверждения выбери местоимение в роли подлежащего. Объектная форма обозначает того, на кого направлено действие.'],
  ['object-role', /\b(?:for|with|helps?|helped|knows?|knew|understands?|likes?|liked|sees?|saw|told|called|calls?|invited) (?:i|he|she|we|they)(?=[.!?,]|$)/i,
    'Who receives the action or follows the preposition? Read the sentence with a name in that position, then replace the name with an object pronoun.',
    'На кого направлено действие или кто назван после предлога? Подставь в это место имя и замени его объектной формой местоимения.'],
  ['subject-verb', /^(?:he|she|it) (?:help|know|understand|call|want|choose|make|need|sing|like|take|tell|play|see)\b/i,
    'In a present simple statement, he, she and it usually need a verb ending in -s or -es. Check the subject, even when the object is plural.',
    'В утвердительном Present Simple с he, she, it к глаголу обычно добавляется -s или -es. Смотри на подлежащее, даже если дополнение во множественном числе.'],
  ['manner', /\b(?:sings?|sang|drives?|drove|speaks?|spoke|walks?|walked|writes?|wrote) (?:beautiful|careful|quiet)(?=[.!?,]|$)/i,
    'Ask “How?” about the action. For this meaning, use the adverb formed with -ly. An adjective would describe a person or thing.',
    'Задай вопрос «как?» к действию. Здесь нужно наречие с -ly. Прилагательное описывало бы человека или предмет.'],
  ['noun-detail', /\b(?:a|an|the) (?:quickly|carefully|quietly|beautifully) (?:runner|driver|reader|singer|bird|child|student|girl|boy)\b/i,
    'The next word names a person or thing. Which adjective describes that noun? Save the adverb for how the action happens.',
    'Следующее слово называет человека или предмет. Подбери прилагательное к существительному. Наречие показало бы, как совершается действие.'],
  ['weather-subject', /^(?:(?:today|yesterday),? )?(?:is|was|were|are) (?:sunny|rainy|snowy|cloudy|stormy|windy|foggy|cold|hot|warm)\b/i,
    'English weather statements need a subject, even when there is no person acting. What short pronoun can stand before be?',
    'В английском описании погоды нужно подлежащее, даже когда никто не выполняет действие. Какое короткое местоимение поставишь перед be?'],
  ['weather-be', /^(?:(?:yesterday|today|last night|this morning),? )?it (?:sunny|rainy|snowy|cloudy|stormy|windy|foggy|cold|hot|warm|raining|snowing)\b/i,
    'An adjective or an -ing form needs a verb here. Choose the form of be that fits it and the time of the report.',
    'Здесь перед прилагательным или формой на -ing нужен глагол. Выбери форму be по подлежащему it и времени описания.'],
  ['weather-time', /\b(?:it is|it['’]s|the weather is) (?:very |quite )?[a-z]+ (?:yesterday|last night)\b/i,
    'The time phrase points to a finished day. Which past form of be goes with it?',
    'Выражение времени указывает на прошедший день. Какая форма be в прошлом подходит к it?'],
  ['be-present', /\b(?:(?:he|she|it) (?:are|am)|(?:we|they|you) (?:is|am)|i (?:is|are))\b/i,
    'Match be to the subject. Use am with I, is with he, she or it, and are with you, we or they.',
    'Согласуй be с подлежащим. С I употребляй am, с he, she, it — is, с you, we, they — are.'],
  ['be-past', /\b(?:(?:i|he|she|it) were|(?:we|they|you) was)(?:n['’]t)?\b/i,
    'For a real past event, I, he, she and it take was. You, we and they take were, even when you means one person.',
    'Для реального события в прошлом с I, he, she, it нужна форма was. С you, we, they — were, даже когда you означает одного человека.'],
  ['be-question', /^(?:was (?:we|they|you)|were (?:i|he|she|it))\b/i,
    'Read the question as a statement first. The subject still controls was or were when the verb moves to the front.',
    'Сначала произнеси утверждение. Когда глагол выходит вперёд в вопросе, его форма по-прежнему зависит от подлежащего.'],
]

export function languageCues(answer: string): Cue[] {
  const text = answer.trim().replace(/\s+/g, ' ')
  if (!text) return []
  const cues: Cue[] = []
  for (const [code, pattern, en, ru] of patterns) {
    const match = text.match(pattern)?.[0].trim()
    if (!match) continue
    // “If I were…” and “I wish she were…” express a hypothesis.
    if (code === 'be-past' && /\b(?:if|wish|suppose|imagine|though)\b/i.test(text) && /were/i.test(match)) continue
    if (code === 'be-question' && /\b(?:would|could|should)\b/i.test(text)) continue
    if (code === 'double-negative' && /\b(?:but|and|because|that|if|when)\b/i.test(match)) continue
    if (code === 'indefinite' && /\b(?:do|did|does|can|could|will|would|should|may|might|must|let|to)\s+$/i.test(text.slice(0, text.indexOf(match)))) continue
    if (code === 'did-be' && /\b(?:what|all|thing|that)\b.*\bdid (?:was|were)\b/i.test(text)) continue
    if (code === 'perfect-agreement' && /\b(?:do|did|does|can|could|will|would|should|may|might|must|let)\s+$/i.test(text.slice(0, text.indexOf(match)))) continue
    cues.push(cue(code, en, ru, match))
  }
  return cues
}

export function writingCues(answer: string, unit?: UnitId): Cue[] {
  const text = answer.trim()
  if (!text) return []
  const cues = languageCues(text)
  if (unit === 7 && !/\b(?:was|were)(?:n['’]t)?\b/i.test(text)) {
    cues.push(cue('target-past', 'This task asks for a past form of be. Which subject and time did you choose?',
      'В задании нужна форма be в прошедшем времени. Какие подлежащее и время ты выбрал?'))
  }
  if (/^[a-z]/.test(text)) cues.push(cue('capital', 'Begin the sentence with a capital letter.', 'Начни предложение с заглавной буквы.'))
  if (/\bi\b/.test(text)) cues.push(cue('capital-i', 'Write the pronoun I with a capital letter.', 'Местоимение I всегда пишется с заглавной буквы.'))
  if (!/[.?!][”"’']?$/.test(text)) cues.push(cue('end', 'Check the punctuation at the end. Is this a statement or a question?', 'Проверь знак в конце предложения. Это утверждение или вопрос?'))
  return cues
}

export function shortFeedback(task: Exercise, answer: string): Bilingual {
  const input = answer.trim().toLowerCase().replace(/[.?!]+$/, '')
  if (task.prompt.includes('short negative form') && /\bnot$/.test(input)) {
    return bi('The meaning is negative. The task also asks for a contraction. Join the verb and not, using an apostrophe for the missing letter.',
      'Смысл отрицательный. По заданию нужна ещё и краткая форма. Соедини глагол и not, поставив апостроф вместо пропущенной буквы.')
  }
  if (task.unit === 6) {
    const verb = verbs.find(([base]) => task.prompt.includes('“'+base+'”') || task.prompt.includes('('+base+')'))
    const part = /V3|\b(?:have|has) ___/.test(task.prompt)
    if (verb && verb.slice(0,3).some(v => v===input)) {
      return part ? bi('You found the right verb. Which form follows have or has? Recall the last form in the trio.',
        'Глагол выбран верно. Какая форма стоит после have или has? Вспомни последнюю из трёх форм.') :
        bi('You found the right verb. For a finished action in an affirmative sentence, recall the middle form in the trio.',
          'Глагол выбран верно. Для завершённого действия в утверждении вспомни среднюю из трёх форм.')
    }
  }
  const match = languageCues(input)[0]
  if (match) return match
  return task.help
}
