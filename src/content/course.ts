import { bi, ids, type Unit, type UnitId, type Rule, type Word } from '../engine/model.ts'
import { beForms, degrees, indefinite, parts, pronouns, verbs, weather } from './tables.ts'
import { examples } from './examples.ts'

const rule = (title: string, model: string, en: string, ru: string): Rule => ({ title, model, en, ru })
function word(unit: UnitId, en: string, ru: string, line: number, forms: string[] = []): Word {
  return { id: unit + '-' + en.toLowerCase().replace(/ /g, '-'), unit, en, ru, forms, example: examples[unit][line] }
}

const lessons: Record<UnitId, Omit<Unit, 'id' | 'examples'>> = {
  1: {
    title: 'Weather World', topic: 'Weather',
    goal: bi('Describe the weather now and yesterday. Ask a friend what it was like.', 'Опиши погоду сегодня и вчера. Спроси друга, какой она была.'),
    words: weather.map(([en, ru], i) => word(1, en, ru, i)),
    rules: [
      rule('Start with it', 'It + is + sunny.', 'English needs a subject here. Use “it” for the weather, then “is” and an adjective. You can shorten “it is” to “it’s”.', 'В английском нужно подлежащее. Для погоды используем it, затем is и прилагательное. It is можно сократить до it’s.'),
      rule('Move into the past', 'It was sunny yesterday.', 'For yesterday, replace is with was. The adjective stays the same.', 'Для вчерашнего дня замени is на was. Прилагательное не меняется.'),
      rule('Ask about the weather', 'How is the weather?', '“What is the weather like?” also asks for a description. For the past, ask “What was the weather like yesterday?”', 'Вопрос с like просит описать погоду. Для прошедшего времени используй was.'),
      rule('Check one detail', 'Was it windy? — Yes, it was.', 'Move is or was before it for a yes or no question. For a negative, add not after the verb.', 'В общем вопросе поставь is или was перед it. Для отрицания поставь not после глагола.'),
    ],
    recap: bi('Say it, choose is or was, then name a condition. Change only the time and try again.', 'Начни с it, выбери is или was и назови погоду. Поменяй только время и повтори.'),
  },
  2: {
    title: 'Comparison Studio', topic: 'Degrees of Comparison',
    goal: bi('Describe one object, compare two and pick the extreme in a group.', 'Опиши предмет, сравни два предмета и выдели один из группы.'),
    words: degrees.map(([en, c, s, ru], i) => word(2, en, ru, i, [c, s])),
    rules: [
      rule('Three degrees', 'tall → taller than → the tallest', 'The positive describes one thing. A comparative compares two. Use than before the second item. A superlative picks an extreme in a group, usually with the.', 'Исходная форма описывает признак. Сравнительная сопоставляет два объекта, перед вторым ставим than. В превосходной степени обычно нужен the.'),
      rule('Short adjectives', 'fast → faster → fastest', 'Most one-syllable adjectives take -er and -est. After a final e, add just -r or -st, as in large, larger, largest.', 'К большинству односложных прилагательных добавляем -er и -est, после конечной e только -r и -st.'),
      rule('Spelling changes', 'big → bigger · happy → happiest', 'In big and thin, a single final consonant follows a short vowel. Double it. For a consonant plus y, change y to i before -er or -est.', 'В big и thin после краткой гласной удвой последнюю согласную. После согласной замени конечную y на i перед -er или -est.'),
      rule('Longer words', 'more interesting · the most interesting', 'Most adjectives with three or more syllables use more and most. Use one comparison pattern at a time.', 'Большинство прилагательных из трёх и более слогов образуют степени с more и most. Не добавляй при этом -er или -est.'),
      rule('Irregular forms', 'good / well → better → best', 'Good describes a noun. Well often describes how we do something. Both change to better and best. Bad becomes worse and worst.', 'Good описывает предмет, а well часто указывает, как выполняют действие. Обе формы дают better и best. Для bad нужны worse и worst.'),
    ],
    recap: bi('Look for a second item after than or a whole group after a superlative. Check the spelling of the adjective.', 'Найди второй объект после than или группу для превосходной степени. Проверь написание прилагательного.'),
  },
  3: {
    title: 'Pronoun Connections', topic: 'Subject and Object Pronouns',
    goal: bi('Choose pronouns by asking who acts and who receives the action.', 'Выбери местоимения, определив, кто действует и на кого направлено действие.'),
    words: pronouns.flatMap(([s, o, sr, or], i) => s === o ?
      [word(3, s, sr + ' / ' + or, i * 2)] :
      [word(3, s, sr, i * 2), word(3, o, or, i * 2 + 1)]),
    rules: [
      rule('Subject', 'She → helps → me.', 'The subject usually comes before the verb in a statement. Choose I, you, he, she, it, we or they.', 'В утверждении подлежащее обычно стоит перед глаголом. Используй I, you, he, she, it, we или they.'),
      rule('Object', 'I → help → her.', 'Use me, you, him, her, it, us or them after a verb as its object. Use these forms after prepositions too, as in for them.', 'В роли дополнения после глагола используй me, you, him, her, it, us или them. После предлогов тоже нужна объектная форма.'),
      rule('Agreement', 'They help us. She helps us.', 'In the present simple, he, she and it usually add -s or -es to the verb in positive statements. The object does not change the verb.', 'В Present Simple с he, she и it в утверждении к глаголу обычно добавляем -s или -es. Форма глагола не зависит от дополнения.'),
    ],
    recap: bi('Swap the two people. Change their pronoun forms and check the verb again.', 'Поменяй участников местами. Измени формы местоимений и снова проверь глагол.'),
  },
  4: {
    title: 'Grammar Anatomy', topic: 'Eight Parts of Speech',
    goal: bi('Identify eight parts of speech by explaining what each word does in a sentence.', 'Различай восемь частей речи по тому, какую работу слово выполняет в предложении.'),
    words: parts.map(([en, ru], i) => word(4, en, ru, i * 2, [examples[4][i * 2].focus, examples[4][i * 2 + 1].focus])),
    rules: [
      rule('Find the core', 'Birds sing.', 'Look for the verb first. Ask who or what does the action. A noun or pronoun can be the subject.', 'Найди глагол. Спроси, кто или что выполняет действие. Подлежащим может быть существительное или местоимение.'),
      rule('Add detail', 'Small birds sing beautifully.', 'An adjective describes the birds. An adverb tells us how they sing. Fast can do either job in a fast train or trains travel fast.', 'Прилагательное описывает птиц, наречие уточняет, как они поют. Часть речи слова fast зависит от контекста.'),
      rule('Connect ideas', 'Wow! We sing and dance at school.', 'A conjunction connects the actions. A preposition introduces a place here. An interjection lets us hear a reaction.', 'Союз соединяет действия, предлог вводит место, междометие выражает реакцию.'),
    ],
    recap: bi('Ask what a word does here. The same spelling can have a different job in another sentence.', 'Определи роль слова именно здесь. Одинаковое по написанию слово в другом контексте может быть другой частью речи.'),
  },
  5: {
    title: 'Indefinite Universe', topic: 'Indefinite Pronouns',
    goal: bi('Refer to people, things and places without giving their exact names.', 'Говори о людях, предметах и местах, не называя их точно.'),
    words: indefinite.map(([en, ru], i) => word(5, en, ru, i)),
    rules: [
      rule('Choose the ending', 'someone · something · somewhere', 'Use -one or -body for people and -thing for things. Words ending in -where tell us where. They are adverbs of place.', 'Для людей подходят -one и -body, для предметов -thing. Слова на -where обозначают место и являются наречиями места.'),
      rule('Some and any', 'I saw someone. Did you see anyone?', 'Some- is common in positive statements and in offers or requests that expect yes. Any- is common in questions and negatives. In a positive statement, anyone can mean any person at all.', 'Some- часто встречается в утверждениях, предложениях и просьбах с ожиданием согласия. Any- обычно в вопросах и отрицаниях. В утверждении anyone может означать «кто угодно».'),
      rule('One negative', 'I saw nobody. I didn’t see anybody.', 'No- already makes the meaning negative. Use a positive verb with it in standard English. Write no one as two words.', 'No- уже передаёт отрицание. В стандартном английском с ним нужна утвердительная форма глагола. No one пишется в два слова.'),
      rule('Every member', 'Everyone is here.', 'Every- includes all members. Pronouns such as everyone, somebody and nothing take a singular verb when they are the subject.', 'Every- охватывает всех. С everyone, somebody и nothing в роли подлежащего нужен глагол в единственном числе.'),
    ],
    recap: bi('Pick the meaning first, then the ending. Check for a single negative and singular agreement.', 'Выбери значение, затем окончание. Проверь отрицание и согласование в единственном числе.'),
  },
  6: {
    title: 'Verb Journey', topic: 'Irregular Verbs',
    goal: bi('Use ten irregular verbs in a routine, a finished past action and a perfect construction.', 'Используй десять неправильных глаголов для привычки, завершённого действия в прошлом и конструкции Perfect.'),
    words: verbs.map(([en, past, pp, ru], i) => word(6, en, ru, i * 3, [past, pp])),
    rules: [
      rule('V1 · Base form', 'I choose a book every week.', 'Use the base form after can or do. In positive present simple sentences, I, you, we and they also use this form.', 'Начальная форма нужна после can и do. В Present Simple её также используем с I, you, we и they в утверждениях.'),
      rule('V2 · Past simple', 'I chose a book yesterday.', 'Use V2 in a past simple statement about a completed action. After did or didn’t, return to the base form.', 'V2 нужна в утвердительном предложении Past Simple. После did и didn’t вернись к начальной форме.'),
      rule('V3 · Past participle', 'I have chosen a book.', 'V3 is a participle. It cannot express tense on its own. In the present perfect, have or has comes before V3. A passive can use be + V3.', 'V3 — причастие, само по себе время не выражает. В Present Perfect перед V3 стоит have или has. В пассивном залоге возможна связка be + V3.'),
    ],
    recap: bi('Recall the whole trio. Use V2 with a finished past time and have or has + V3 for a result now.', 'Вспомни все три формы. Используй V2 для завершённого прошлого и have или has + V3 для результата к настоящему моменту.'),
  },
  7: {
    title: 'Time Machine', topic: 'Past Simple · Was / Were',
    goal: bi('Move a sentence into the past, make it negative and ask a yes or no question.', 'Перенеси предложение в прошлое, составь отрицание и задай общий вопрос.'),
    words: beForms.map(([en, ru], i) => word(7, en, ru, i)),
    rules: [
      rule('Match the subject', 'am / is → was · are → were', 'Use am with I and is with he, she or it today. All four take was in the past. You, we and they take are today and were yesterday.', 'С I ставим am, с he, she, it — is. В прошлом со всеми четырьмя нужен was. С you, we и they выбирай are в настоящем и were в прошлом.'),
      rule('Make a negative', 'was not → wasn’t · were not → weren’t', 'Place not right after was or were. There is no need for did in this pattern.', 'Поставь not сразу после was или were. Здесь вспомогательный did не нужен.'),
      rule('Ask a question', 'They were here. → Were they here?', 'Put was or were before the subject. Keep the rest of the sentence in place.', 'Поставь was или were перед подлежащим. Остальные слова сохрани на своих местах.'),
      rule('Give a short answer', 'Were you there? — Yes, I was.', 'Answer with yes or no, a pronoun and the matching form of be. If someone asks about you, reply with I or we.', 'Ответь yes или no, затем поставь местоимение и нужную форму be. На вопрос о тебе ответь с I или we.'),
    ],
    recap: bi('Find the subject before choosing was or were. In a question the verb moves. In a negative it stays and takes not.', 'Сначала найди подлежащее. В вопросе глагол перемещается, в отрицании остаётся на месте и получает not.'),
  },
}
export const course: Unit[] = ids.map(id => ({ id, ...lessons[id], examples: examples[id] }))
export const getUnit = (id: UnitId): Unit => course[id - 1]
export const vocabulary = course.flatMap(u => u.words)
