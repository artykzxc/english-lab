import { bi, type Bilingual, type UnitId } from '../engine/model.ts'

export type Prediction = {
  frame: string
  choices: string[][]
  hint: Bilingual
  why: Bilingual
  distractor: Bilingual
}
type Pair = [string,string]
const predict = (frame:string,choices:string[][],hint:Pair,why:Pair,distractor:Pair): Prediction =>
  ({frame,choices,hint:bi(...hint),why:bi(...why),distractor:bi(...distractor)})

// One view per challenge, from noticing a single clue to linking two or three decisions.
// The correct options are shuffled with distractors by the lab, never preselected.
export const predictions:Record<UnitId,[Prediction,Prediction,Prediction]> = {
  1:[
    predict('___ is warm enough for a picnic today.',[['It','There','He']],
      ['No person is doing anything. What does English need before is?', 'Никто не выполняет действие. Чего не хватает перед is?'],
      ['A weather statement needs a subject even without a person.', 'Даже без действующего лица описанию погоды нужно подлежащее.'],
      ['The first word refers to a person at the picnic.', 'Первое слово указывает на участника пикника.']),
    predict('___ it ___ at the lake yesterday?', [['Was','Is','Were'],['rainy','rain','rains']],
      ['Read the question as a statement with an adjective first.', 'Начни с утверждения, где погода описана прилагательным.'],
      ['Be moves before it, and rainy describes the weather.', 'Глагол be выходит перед it, а rainy описывает погоду.'],
      ['Every past question starts with did.', 'Все вопросы о прошлом начинаются с did.']),
    predict('It ___ ten degrees ___ yesterday than it is today.',[['was','is','were'],['colder','coldest','more colder']],
      ['Compare 12 °C with 22 °C. Which day does the first verb describe?', 'Сравни 12 °C с 22 °C. О каком дне говорит первый глагол?'],
      ['Yesterday needs a past verb, and than introduces the other day.', 'Для вчерашнего дня нужен глагол в прошлом, а than вводит второй день.'],
      ['Than points to the coldest day in a whole month.', 'Than указывает на самый холодный день за месяц.']),
  ],
  2:[
    predict('The river path is ___ than the hill trail.',[['shorter','longer','shortest']],
      ['Two kilometres or five? Read the two figures before choosing.', 'Два километра или пять? Сначала посмотри на оба числа.'],
      ['Two routes are being compared, and the river path covers less distance.', 'Сравниваются два пути. Тропа вдоль реки короче.'],
      ['The first route named must always be the longest.', 'Первый названный маршрут всегда самый длинный.']),
    predict('The station road is one kilometre ___ ___ the river path.',[['longer','longest','long'],['than','then','as']],
      ['One kilometre is the difference. The next word introduces the second route.', 'Один километр — разница. Следующее слово вводит второй маршрут.'],
      ['A comparative can follow a measurement of the difference.', 'Перед сравнительной степенью можно указать величину разницы.'],
      ['Then marks the second object in a comparison.', 'Then вводит второй объект сравнения.']),
    predict('Yesterday we ___ the hill trail, ___ route of the three.',[['took','taken','take'],['the longest','the longer','the most long']],
      ['One action is finished. The route is the extreme in a group of three.', 'Действие завершено. Маршрут выделяется из трёх.'],
      ['A past statement uses V2. Of the three sets up a superlative.', 'В утверждении о прошлом нужна V2. Из трёх выделяем один объект превосходной степенью.'],
      ['A route measured in kilometres always needs a comparative.', 'Для пути в километрах обязательно нужна сравнительная степень.']),
  ],
  3:[
    predict('Ben needs directions. Mira helps ___.',[['him','he','his']],
      ['Which person receives help? Say the name in the gap first.', 'Кому помогают? Сначала произнеси в пропуске имя.'],
      ['The person receiving help is the object of helps.', 'Человек, которому помогают, является дополнением при helps.'],
      ['The person receiving help is the subject of helps.', 'Человек, которому помогают, является подлежащим при helps.']),
    predict('Now Ben knows the way. ___ shows ___ the route.',[['He','Him','His'],['her','she','hers']],
      ['Point from the person giving directions to the listener.', 'Проследи стрелку от того, кто показывает дорогу, к слушателю.'],
      ['Ben is the subject. Mira receives the information.', 'Бен — подлежащее. Мира получает информацию.'],
      ['The listener needs a subject form after shows.', 'После shows слушателя обозначают формой подлежащего.']),
    predict('Mira ___ a map for Ben. He thanked ___ for ___.',[['made','make','making'],['her','she','hers'],['it','they','he']],
      ['Separate the past action, the person and the gift.', 'Различи действие в прошлом, человека и подарок.'],
      ['Her refers to Mira. It refers to the map after for.', 'Her указывает на Миру, а it после for — на карту.'],
      ['Both pronouns refer to the person who received the map.', 'Оба местоимения указывают на получателя карты.']),
  ],
  4:[
    predict('A ___ bird sits on a branch.',[['small','quietly','fly']],
      ['What can describe the size of a noun?', 'Что может описать размер предмета?'],
      ['Small is an adjective describing the bird.', 'Small — прилагательное, описывающее птицу.'],
      ['Small is an adverb describing how the bird sits.', 'Small — наречие, которое описывает, как сидит птица.']),
    predict('The song is ___, and the bird sings ___.',[['quiet','quietly'],['quietly','quiet']],
      ['Ask “What is the song like?” and then “How does it sing?”', 'Спроси «Какая песня?» и «Как поёт птица?».'],
      ['The adjective describes the song. The adverb describes how the bird sings.', 'Прилагательное описывает песню. Наречие показывает, как поёт птица.'],
      ['Every word immediately after a verb must be an adverb.', 'За глаголом всегда должно идти наречие.']),
    predict('___ fly ___ over the river, ___ we watch them from the bank.',[['They','Them'],['fast','fastly'],['and','at','under']],
      ['Which word links two clauses? Fast can describe an action.', 'Какое слово связывает части предложения? Fast может описывать действие.'],
      ['Fast works as an adverb here. And connects two clauses.', 'Fast здесь наречие. And соединяет две части предложения.'],
      ['An adverb always has to end in -ly.', 'Наречие всегда должно оканчиваться на -ly.']),
  ],
  5:[
    predict('There is ___ red on the chair. It looks like a scarf.',[['something','someone','somewhere']],
      ['Is the unknown item a person, a thing or a place?', 'Неизвестен человек, предмет или место?'],
      ['The ending -thing refers to an object.', 'Окончание -thing обозначает предмет.'],
      ['A chair is a place, so the missing word must end in -where.', 'Стул — место, поэтому слово должно оканчиваться на -where.']),
    predict('Does ___ recognise this scarf? I can’t find a name ___.',[['anyone','anything','anywhere'],['anywhere','anybody','nowhere']],
      ['Ask about a person, then look for a name in a place. Count the negatives.', 'Спроси о человеке, затем укажи место поиска имени. Сосчитай отрицания.'],
      ['Anyone refers to a person. Anywhere fits a negative sentence about a place.', 'Anyone называет человека. Anywhere подходит к отрицанию, когда речь о месте.'],
      ['After can’t, a no- word is needed to make a single negative.', 'После can’t для одного отрицания нужно слово на no-.']),
    predict('After class, no one ___ in the room, but ___ still on the chair.',[['was','were'],['the scarf was','the scarf were','was the scarf']],
      ['Look for a singular subject on each side of but.', 'Найди по одному подлежащему в единственном числе с обеих сторон от but.'],
      ['No one is grammatically singular, just like the scarf.', 'No one грамматически единственного числа, как и the scarf.'],
      ['No one refers to a possible group, so it takes a plural verb.', 'No one может означать группу, поэтому нужен глагол во множественном числе.']),
  ],
  6:[
    predict('Every week our club members ___ photos by the lake.',[['take','takes','took']],
      ['Who takes the photos? Is this a habit or a single event?', 'Кто делает снимки? Это привычка или разовое событие?'],
      ['Members is plural. A present simple habit uses the base form here.', 'Members — множественное число. Для привычки здесь нужна начальная форма.'],
      ['Every week means the action must be in the past.', 'Every week обязательно указывает на прошлое.']),
    predict('Which print ___ the students ___ yesterday?', [['did','were','do'],['choose','chose','chosen']],
      ['Put the past tense on one verb only. Which verb comes before the subject?', 'Вырази прошедшее время один раз. Какой глагол ставится перед подлежащим?'],
      ['Did marks the past, so the main verb returns to V1.', 'Прошедшее время выражает did. Основной глагол возвращается к V1.'],
      ['Yesterday changes the auxiliary and the main verb to past forms.', 'Из-за yesterday оба глагола принимают прошедшую форму.']),
    predict('The judges ___ just ___ the ___ interesting photo.',[['have','has'],['chosen','chose','choose'],['most','more']],
      ['Find the plural subject, the recent result and the one photo selected from the group.', 'Найди подлежащее во множественном числе, недавний результат и одно фото, выбранное из группы.'],
      ['Have goes with judges, chosen is V3 and most forms a superlative.', 'С judges употребляется have, chosen — третья форма, а most образует превосходную степень.'],
      ['Just makes choose a V2 form, even after have.', 'Слово just требует V2 даже после have.']),
  ],
  7:[
    predict('Mira and Ben ___ in the library at four yesterday.',[['were','was','are']],
      ['Replace the two names with one pronoun. Check the time.', 'Замени два имени одним местоимением. Проверь время.'],
      ['The two names form a plural subject in a past statement.', 'Два имени образуют подлежащее во множественном числе в предложении о прошлом.'],
      ['The nearest noun is singular, so the verb has to be singular.', 'Ближайшее существительное в единственном числе, значит, и глагол тоже.']),
    predict('___ you there at four yesterday? — Yes, I ___.',[['Were','Was','Did'],['was','were','am']],
      ['The question and answer have different subjects. Answer as one person.', 'В вопросе и ответе разные подлежащие. Ответь от своего лица.'],
      ['The question uses were with you. The speaker replies with I was.', 'С you нужна форма were, а говорящий отвечает I was.'],
      ['The short answer must repeat the exact form from the question.', 'В кратком ответе всегда повторяют точную форму из вопроса.']),
    predict('At five they ___ in the library any more. ___ was there. They ___ in the park.',[["weren’t","wasn’t"],['Nobody','Everybody'],['were','was']],
      ['The friends have moved. Compare they with the subject of the middle sentence.', 'Друзья ушли. Сравни they с подлежащим второго предложения.'],
      ['The subject “they” needs a plural verb. Nobody already expresses a negative idea and takes a singular verb.', 'С they нужна форма множественного числа. Nobody уже выражает отрицание и требует единственного числа.'],
      ['Nobody and they are interchangeable in all three sentences.', 'Nobody и they можно взаимозаменять во всех трёх предложениях.']),
  ],
}

export const predictionKey = (unit:UnitId,view:number)=>unit+'-'+view
export function completeFrame(frame:string,words:string[]) {
  let i=0
  return frame.replace(/___/g,()=>words[i++]??'___')
}
