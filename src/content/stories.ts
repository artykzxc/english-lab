import { bi, ids, type Bilingual, type Exercise, type UnitId } from '../engine/model.ts'
import { getUnit } from './course.ts'

export const stages = ['Describe','Change','Connect','Own idea'] as const
export type Stage = 0 | 1 | 2 | 3
export interface Challenge {
  prompt: Bilingual
  question: Bilingual
  links: UnitId[]
  clues: string[]
}
type Story = {
  title: string
  context: Bilingual
  views: [string,string,string]
  observations: [Bilingual,Bilingual,Bilingual]
  tasks: [Challenge,Challenge,Challenge]
}

function challenge(en:string,ru:string,ask:string,askRu:string,clues:string[],...links:UnitId[]): Challenge {
  return {prompt:bi(en,ru),question:bi(ask,askRu),links,clues}
}

// The illustration supplies facts, never a complete model answer. Each third task
// asks the learner to make several grammatical decisions in one sentence.
export const stories: Record<UnitId,Story> = {
  1: {
    title:'A picnic by the lake',
    context:bi('Your class is planning a picnic. Send a weather update.', 'Группа собирается на пикник. Сообщи, какая погода у озера.'),
    views:['Today','Yesterday','Both days'],
    observations:[
      bi('Today · sunshine · 22 °C','Сегодня · солнце · 22 °C'),
      bi('Yesterday · rain · 12 °C','Вчера · дождь · 12 °C'),
      bi('Yesterday 12 °C → Today 22 °C','Вчера 12 °C → Сегодня 22 °C'),
    ],
    tasks:[
      challenge('Describe the weather at the lake today. Start with it.', 'Опиши сегодняшнюю погоду у озера. Начни с it.',
        'Why does this sentence need a subject?', 'Зачем здесь нужно подлежащее?', ['it','sunny','today']),
      challenge('Move back one day. Tell a classmate what the weather was like then.', 'Вернись на день назад. Расскажи одногруппнику о вчерашней погоде.',
        'Which word carries past tense? Which word describes the sky?', 'Какое слово выражает прошедшее время, а какое описывает погоду?', ['yesterday','rainy','cold'],7),
      challenge('Compare the two days in one sentence. Use than and a form of be for each day.', 'Сравни два дня в одном предложении. Используй than и форму be для каждого дня.',
        'How do the two verbs show the change of day?', 'Как два глагола показывают смену дня?', ['warmer','colder','than'],2,7),
    ],
  },
  2: {
    title:'Three routes to school',
    context:bi('Help a new student choose a walking route. Compare distances.', 'Помоги новому ученику выбрать пеший маршрут. Сравни расстояния.'),
    views:['River path','Station road','Hill trail'],
    observations:[
      bi('Along the river · 2 km','Вдоль реки · 2 км'),
      bi('Past the station · 3 km','Мимо станции · 3 км'),
      bi('Over the hill · 5 km','Через холм · 5 км'),
    ],
    tasks:[
      challenge('Compare the river path with the station road. Use than.', 'Сравни тропу вдоль реки с дорогой мимо станции. Используй than.',
        'Are you comparing two routes or selecting one from a group?', 'Ты сравниваешь пару маршрутов или выделяешь один из группы?', ['path','road','short']),
      challenge('Name the longest route out of the three in a complete sentence.', 'Назови самый длинный из трёх маршрутов полным предложением.',
        'What comes before a superlative here?', 'Какое слово стоит здесь перед превосходной степенью?', ['trail','long','of the three']),
      challenge('Say which route you took yesterday and why. Use because, a comparison and a past form of be.', 'Расскажи, какой путь ты выбрал вчера и почему. Используй because, сравнение и форму be в прошлом.',
        'Where is the past action? Where is the reason for it?', 'Где обозначено действие в прошлом, а где причина выбора?', ['take','because','short'],6,7,4),
    ],
  },
  3: {
    title:'The school map',
    context:bi('Mira and Ben are taking turns helping each other. Point to each person as you speak.', 'Мира и Бен помогают друг другу по очереди. Покажи, о ком говоришь.'),
    views:['Mira helps','Ben helps','A gift'],
    observations:[
      bi('Mira → Ben · help with directions','Мира → Бен · объясняет дорогу'),
      bi('Ben → Mira · help with directions','Бен → Мира · объясняет дорогу'),
      bi('Yesterday · a map from Mira for Ben','Вчера · карта от Миры для Бена'),
    ],
    tasks:[
      challenge('Say who helps whom in the first scene. Replace both names with pronouns.', 'Скажи, кто кому помогает в первой сцене. Замени оба имени местоимениями.',
        'Which pronoun is the subject? What happens to help?', 'Какое местоимение стало подлежащим? Как изменилась форма help?', ['help','subject','object']),
      challenge('Switch roles. Describe the second scene using two pronouns.', 'Поменяй роли. Опиши вторую сцену с двумя местоимениями.',
        'Which person now receives the help?', 'Кому теперь помогают?', ['he','she','help']),
      challenge('Explain who made the map for whom yesterday. Use two personal pronouns and add a detail about the map.', 'Вчера Мира сделала карту для Бена. Передай это двумя личными местоимениями и добавь признак карты.',
        'Which form follows for? Which word describes the map?', 'Какая форма нужна после for? Какое слово описывает карту?', ['make','useful','for'],6,4),
    ],
  },
  4: {
    title:'A morning by the river',
    context:bi('Write a caption for a nature club photograph. Look closely at the birds.', 'Придумай подпись к фотографии для клуба любителей природы. Рассмотри птиц.'),
    views:['On a branch','A song','In flight'],
    observations:[
      bi('One small blue bird · a branch','Маленькая синяя птица · ветка'),
      bi('A quiet song · early morning','Тихая песня · раннее утро'),
      bi('Two birds · fast flight over the river','Две птицы · быстрый полёт над рекой'),
    ],
    tasks:[
      challenge('Describe the bird on the branch using an adjective, a noun and a verb.', 'Опиши птицу на ветке. Используй прилагательное, существительное и глагол.',
        'Which noun does your adjective describe?', 'Какое существительное описывает твоё прилагательное?', ['blue','bird','sit']),
      challenge('Tell us how the bird sings. Turn quiet into an adverb.', 'Расскажи, как поёт птица. Образуй наречие от quiet.',
        'Does the new word describe the bird or the way it sings?', 'Новое слово описывает птицу или то, как она поёт?', ['sing','quiet','morning']),
      challenge('Describe both birds with they. Compare how fast they fly with how fast you run. Use than and include the place.', 'Назови обеих птиц словом they. Сравни скорость их полёта со скоростью своего бега. Используй than и укажи место.',
        'Which word describes how they fly? Which phrase tells us where?', 'Какое слово показывает, как они летят? Какое сочетание указывает место?', ['fly','fast','over'],2,3),
    ],
  },
  5: {
    title:'Lost and found',
    context:bi('A scarf turned up at school. Help the class find its owner.', 'В школе нашли шарф. Помоги группе найти владельца.'),
    views:['A scarf','The owner','After class'],
    observations:[
      bi('A red scarf · owner unknown','Красный шарф · владелец неизвестен'),
      bi('Ask the group · no name on the scarf','Спроси группу · на шарфе нет имени'),
      bi('Yesterday after class · empty room · scarf on a chair','Вчера после уроков · комната пуста · шарф на стуле'),
    ],
    tasks:[
      challenge('Report the discovery using someone or somebody for the person who left the scarf.', 'Сообщи о находке. Назови оставившего шарф человека словом someone или somebody.',
        'Do you know the person’s identity?', 'Известно ли тебе, кто этот человек?', ['someone','leave','scarf'],6),
      challenge('Ask the group if anyone knows the owner. Write a direct question.', 'Спроси у группы, знает ли кто-нибудь владельца. Напиши прямой вопрос.',
        'Why did you choose an any- word here?', 'Почему здесь подходит слово на any-?', ['anyone','know','owner']),
      challenge('Describe the empty room yesterday and say where the scarf was. Join the ideas with but and use nobody.', 'Опиши пустую комнату вчера и укажи, где был шарф. Соедини мысли союзом but и используй nobody.',
        'Does nobody need another negative? Which form of be goes with it?', 'Нужно ли второе отрицание со словом nobody? Какую форму be ты выбрал?', ['nobody','but','on'],7,4),
    ],
  },
  6: {
    title:'The photo exhibition',
    context:bi('Your photography club is preparing a show. Tell a visitor the story behind a print.', 'Фотоклуб готовит выставку. Расскажи посетителю историю снимка.'),
    views:['Every week','Yesterday','Ready now'],
    observations:[
      bi('Every week · camera · mountains','Каждую неделю · камера · горы'),
      bi('Yesterday · three prints · a choice','Вчера · три снимка · выбор'),
      bi('Now · one print on the wall','Сейчас · один снимок на стене'),
    ],
    tasks:[
      challenge('Describe your weekly habit with I and take. Mention what you photograph.', 'Опиши свою еженедельную привычку с I и take. Уточни, что ты снимаешь.',
        'What shows that the action is repeated?', 'Что показывает повторяемость действия?', ['take','photos','every week']),
      challenge('Say which photo you chose yesterday. Add one detail so we can recognise it.', 'Скажи, какой снимок ты выбрал вчера. Добавь признак, по которому его можно узнать.',
        'How do you know you need V2 here?', 'Как ты понял, что здесь нужна V2?', ['choose','mountain','yesterday'],4),
      challenge('Announce the result now. Use we, the present perfect of choose and a superlative to describe the winning photo.', 'Объяви результат. Используй we, глагол choose в Present Perfect и превосходную степень для лучшего снимка.',
        'Why does the participle need a helper? Where did the finished time phrase go?', 'Зачем причастию вспомогательный глагол? Почему исчезло указание на вчерашний день?', ['choose','good','photo'],2,3),
    ],
  },
  7: {
    title:'Where was everyone?',
    context:bi('You missed your study group. Reconstruct yesterday’s meeting.', 'Ты пропустил встречу учебной группы. Восстанови события вчерашнего дня.'),
    views:['At four','A question','At five'],
    observations:[
      bi('Yesterday, 4 pm · Mira and Ben in the library','Вчера, 16:00 · Мира и Бен в библиотеке'),
      bi('A classmate’s location at 4 pm · unknown','Где был одногруппник в 16:00 · неизвестно'),
      bi('Yesterday, 5 pm · library empty · both friends in the park','Вчера, 17:00 · библиотека пуста · оба друга в парке'),
    ],
    tasks:[
      challenge('Say where Mira and Ben were at four yesterday. Use one pronoun for both of them.', 'Скажи, где Мира и Бен были вчера в четыре. Замени оба имени одним местоимением.',
        'How many people does your subject refer to?', 'Сколько человек обозначает подлежащее?', ['library','at four','yesterday'],3),
      challenge('Ask your classmate a yes/no question about the library at four yesterday. Use you.', 'Задай одногруппнику общий вопрос о библиотеке вчера в четыре. Используй you.',
        'Which word did you move in front of the subject?', 'Какое слово ты перенёс перед подлежащим?', ['you','in the library','at four']),
      challenge('Contrast the library and the park at five in one sentence. Use nobody, they and but.', 'Сопоставь библиотеку и парк в пять в одном предложении. Используй nobody, they и but.',
        'Why do the two subjects need different forms of be?', 'Почему этим двум подлежащим нужны разные формы be?', ['nobody','but','they'],5,3,4),
    ],
  },
}

export function storyTask(id:UnitId,step:Stage): Challenge {
  const unit=getUnit(id)
  if (step!==3) return stories[id].tasks[step]
  return {
    prompt:bi('Write one sentence from your own life using this topic. Choose the people, time and place.',
      'Напиши одно предложение из своей жизни по этой теме. Сам выбери участников, время и место.'),
    question:bi('Which words show the rule? How could you change the situation?',
      'В каких словах видно правило? Как можно изменить ситуацию?'),
    links:[], clues:unit.words.slice(0,3).map(w=>w.en),
  }
}
export const studioTasks = ids.flatMap(unit=>stages.map((_,i):Exercise=>{
  const {prompt,question,links}=storyTask(unit,i as Stage)
  return {
    id:'studio-'+unit+'-'+(i+1),unit,format:'Write',prompt:prompt.en,answers:[],
    hint:prompt,help:question,level:i===0?1:i===1?2:3,related:links[0],
  }
}))
