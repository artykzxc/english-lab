import { bi, type Example } from '../engine/model.ts'

export const ex = (en: string, ru: string, focus: string): Example => ({ en, ru, focus })

export const weather = [
  ['sunny', 'солнечно'], ['rainy', 'дождливо'], ['snowy', 'снежно'],
  ['cloudy', 'облачно'], ['stormy', 'штормовая погода'], ['windy', 'ветрено'],
  ['foggy', 'туманно'], ['cold', 'холодно'], ['hot', 'жарко'],
] as const

export const degrees = [
  ['fast', 'faster', 'fastest', 'быстрый', 'Add -er and -est.'],
  ['big', 'bigger', 'biggest', 'большой', 'Double the final g.'],
  ['cold', 'colder', 'coldest', 'холодный', 'Add -er and -est.'],
  ['long', 'longer', 'longest', 'длинный', 'Add -er and -est.'],
  ['large', 'larger', 'largest', 'крупный', 'Keep the e and add -r or -st.'],
  ['wise', 'wiser', 'wisest', 'мудрый', 'Keep the e and add -r or -st.'],
  ['tall', 'taller', 'tallest', 'высокий', 'Add -er and -est.'],
  ['happy', 'happier', 'happiest', 'счастливый', 'Change y to i.'],
  ['angry', 'angrier', 'angriest', 'сердитый', 'Change y to i.'],
  ['thin', 'thinner', 'thinnest', 'тонкий', 'Double the final n.'],
  ['good', 'better', 'best', 'хороший', 'Irregular adjective.'],
  ['well', 'better', 'best', 'хорошо', 'Irregular adverb of manner.'],
  ['bad', 'worse', 'worst', 'плохой', 'Irregular adjective.'],
  ['interesting', 'more interesting', 'most interesting', 'интересный', 'Use more and most.'],
] as const

export const pronouns = [
  ['I', 'me', 'я', 'меня, мне'],
  ['you', 'you', 'ты, вы', 'тебя, вас'],
  ['he', 'him', 'он', 'его, ему'],
  ['she', 'her', 'она', 'её, ей'],
  ['it', 'it', 'оно, это', 'его, её, это'],
  ['we', 'us', 'мы', 'нас, нам'],
  ['they', 'them', 'они', 'их, им'],
] as const

export const parts = [
  ['Noun', 'существительное', 'Names a person, place, thing or idea.', 'Называет человека, место, предмет или понятие.'],
  ['Pronoun', 'местоимение', 'Refers to someone or something without naming them.', 'Указывает на лицо или предмет, не называя его.'],
  ['Adjective', 'прилагательное', 'Describes a noun or a pronoun.', 'Описывает признак предмета или лица.'],
  ['Verb', 'глагол', 'Expresses an action or a state.', 'Выражает действие или состояние.'],
  ['Adverb', 'наречие', 'Often tells us how, when or where. It can also modify an adjective or another adverb.', 'Часто отвечает на вопросы «как?», «когда?», «где?». Может уточнять прилагательное или другое наречие.'],
  ['Preposition', 'предлог', 'Shows a relationship, such as place or time, before a noun phrase or pronoun.', 'Указывает на связь, например место или время, перед именной группой или местоимением.'],
  ['Conjunction', 'союз', 'Links words, phrases or clauses.', 'Соединяет слова, словосочетания или части предложения.'],
  ['Interjection', 'междометие', 'Expresses a reaction or a sudden feeling.', 'Передаёт реакцию или внезапное чувство.'],
] as const

export type Token = { word: string; part: number; en: string; ru: string }
const token = (word: string, part: number, en: string, ru: string): Token => ({ word, part, ...bi(en, ru) })
export const anatomy = [
  [
    token('Wow!', 7, 'The speaker is surprised.', 'Говорящий выражает удивление.'),
    token('She', 1, 'This is the person who sings.', 'Указывает на ту, кто поёт.'),
    token('sings', 3, 'This is her action.', 'Называет её действие.'),
    token('beautifully', 4, 'How does she sing?', 'Как она поёт?'),
    token('and', 6, 'Joins two actions, sings and plays.', 'Соединяет два действия.'),
    token('plays', 3, 'This is her second action.', 'Её второе действие.'),
    token('lively', 2, 'Describes the music, even though it ends in -ly.', 'Описывает музыку, несмотря на окончание -ly.'),
    token('music', 0, 'Names what she plays.', 'Называет то, что она исполняет.'),
    token('at', 5, 'Introduces the place where she plays.', 'Вводит обстоятельство места.'),
    token('school.', 0, 'Names the place after at.', 'Называет место после at.'),
  ],
  [
    token('Oh!', 7, 'The speaker has noticed something.', 'Выражает реакцию на увиденное.'),
    token('Small', 2, 'Describes the size of the birds.', 'Описывает размер птиц.'),
    token('birds', 0, 'Names the animals doing the action.', 'Называет тех, кто совершает действие.'),
    token('fly', 3, 'Tells us what the birds do.', 'Что делают птицы?'),
    token('fast,', 4, 'Describes how the birds fly.', 'Как летают птицы?'),
    token('but', 6, 'Connects two contrasting ideas.', 'Противопоставляет две мысли.'),
    token('we', 1, 'Refers to the people watching.', 'Указывает на наблюдателей.'),
    token('watch', 3, 'Names the action of the observers.', 'Называет действие наблюдателей.'),
    token('them', 1, 'Stands for the birds after watch.', 'Заменяет birds после watch.'),
    token('from', 5, 'Shows the viewpoint.', 'Указывает, откуда смотрят.'),
    token('home.', 0, 'Names the place after from.', 'Называет место после from.'),
  ],
  [
    token('Hooray!', 7, 'The club is celebrating.', 'Так участники клуба выражают радость.'),
    token('They', 1, 'This pronoun refers to the club members.', 'Местоимение заменяет участников клуба.'),
    token('chose', 3, 'This is the past form of choose.', 'Вторая форма глагола choose.'),
    token('bright', 2, 'It tells us what the colours were like.', 'Описывает цвета.'),
    token('colours', 0, 'Names what they chose.', 'Называет то, что они выбрали.'),
    token('and', 6, 'Links chose and worked.', 'Соединяет chose и worked.'),
    token('worked', 3, 'Names the second past action.', 'Второе действие в прошлом.'),
    token('carefully', 4, 'How did they work?', 'Как они работали?'),
    token('at', 5, 'Introduces a place.', 'Вводит место действия.'),
    token('home.', 0, 'A place named after at.', 'Название места после at.'),
  ],
  [
    token('Oops!', 7, 'The speaker has noticed a mistake.', 'Говорящий заметил оплошность.'),
    token('We', 1, 'The pronoun includes the speaker.', 'Местоимение включает говорящего.'),
    token('spoke', 3, 'The first past action is speaking.', 'Первое действие в прошлом — речь.'),
    token('too', 4, 'This adverb changes the degree of loudly.', 'Уточняет степень наречия loudly.'),
    token('loudly', 4, 'Describes the way we spoke.', 'Показывает, как мы говорили.'),
    token('and', 6, 'Links the two actions.', 'Соединяет два действия.'),
    token('scared', 3, 'The second action affected the birds.', 'Второе действие было направлено на птиц.'),
    token('small', 2, 'Describes the size of the birds.', 'Описывает размер птиц.'),
    token('birds', 0, 'Names the creatures we scared.', 'Называет тех, кого мы напугали.'),
    token('in', 5, 'Introduces the place where the birds were.', 'Вводит место, где были птицы.'),
    token('trees.', 0, 'Names the plants after in.', 'Называет растения после in.'),
  ],
]

export const families = ['Some', 'Any', 'No', 'Every'] as const
export const kinds = ['Person', 'Thing', 'Place'] as const
export const indefinite = [
  ['somebody', 'кто-то'], ['someone', 'кто-то'], ['something', 'что-то'], ['somewhere', 'где-то, куда-то'],
  ['anybody', 'кто-нибудь, кто угодно'], ['anyone', 'кто-нибудь, кто угодно'], ['anything', 'что-нибудь, что угодно'], ['anywhere', 'где-нибудь, куда угодно'],
  ['nobody', 'никто'], ['no one', 'никто'], ['nothing', 'ничто, ничего'], ['nowhere', 'нигде, некуда'],
  ['everybody', 'все'], ['everyone', 'каждый, все'], ['everything', 'всё'], ['everywhere', 'везде, повсюду'],
] as const

export const verbs = [
  ['take', 'took', 'taken', 'брать'],
  ['make', 'made', 'made', 'делать, создавать'],
  ['find', 'found', 'found', 'находить'],
  ['think', 'thought', 'thought', 'думать'],
  ['tell', 'told', 'told', 'рассказывать'],
  ['keep', 'kept', 'kept', 'хранить, держать'],
  ['leave', 'left', 'left', 'уходить, оставлять'],
  ['feel', 'felt', 'felt', 'чувствовать'],
  ['begin', 'began', 'begun', 'начинать'],
  ['choose', 'chose', 'chosen', 'выбирать'],
] as const

export const beForms = [
  ['am', 'есть (с I)'], ['is', 'есть (с he, she, it)'], ['are', 'есть (с you, we, they)'],
  ['was', 'был, была, было'], ['were', 'были, был(а) с you'],
  ["wasn't", 'не был, не была, не было'], ["weren't", 'не были, не был(а) с you'],
] as const
