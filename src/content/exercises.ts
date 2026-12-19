import { bi, type Bilingual, type Exercise, type Format, type UnitId } from '../engine/model.ts'
import { getUnit } from './course.ts'
import { studioTasks } from './stories.ts'
import { verbs } from './tables.ts'

type Task = Omit<Exercise, 'id' | 'unit' | 'help' | 'hint'> & { rule: number; note?: Bilingual }

function make(format: Format, rule: number, prompt: string, answers: string, level: 1 | 2 | 3, note?: Bilingual): Task {
  return { format, rule, prompt, answers: answers ? answers.split('|') : [], level, note }
}
const choice = (rule: number, prompt: string, options: string[], note?: Bilingual): Task =>
  ({ ...make('Choice', rule, prompt, options[0], 1, note), options })
const gap = (rule: number, prompt: string, answers: string, note?: Bilingual) => make('Gap', rule, prompt, answers, 1, note)
const match = (rule: number, prompt: string, pairs: [string, string][]): Task =>
  ({ ...make('Match', rule, prompt, pairs.map(p => p[1]).join(' / '), 1), pairs })
const order = (rule: number, sentences: string, note?: Bilingual) =>
  make('Order', rule, 'Put the words in order to make a ' + (sentences.split('|')[0].endsWith('?') ? 'question.' : 'statement.'), sentences, 2, note)
const change = (rule: number, prompt: string, answers: string, note?: Bilingual) => make('Transform', rule, prompt, answers, 2, note)
const fix = (rule: number, prompt: string, answers: string, note?: Bilingual) => make('Correct', rule, 'Correct the sentence. Keep its meaning. “' + prompt + '”', answers, 2, note)
const translate = (rule: number, prompt: string, answers: string, note?: Bilingual) => make('Translate', rule, prompt, answers, 3, note)
const write = (rule: number, prompt: string, ru: string) => make('Write', rule, prompt, '', 3, bi(prompt, ru))

function group(unit: UnitId, tasks: Task[], prefix = 'practice'): Exercise[] {
  return tasks.map(({rule, note, ...task}, i) => {
    const info = getUnit(unit).rules[rule - 1]
    return { ...task, unit, id: `${prefix}-${unit}-${i + 1}`, hint: note ?? bi(info.title + ' · ' + info.model, info.ru), help: bi(info.en, info.ru) }
  })
}

export const practice: Exercise[] = [
  ...group(1, [
    choice(1, '___ is sunny outside.', ['It', 'He', 'There'], bi('Weather needs an impersonal subject.', 'У погоды нет действующего лица.')),
    match(1, 'Match the weather to what you see.', [['snowy', 'snowflakes'], ['rainy', 'raindrops'], ['sunny', 'bright sunshine'], ['foggy', 'low visibility']]),
    gap(2, 'It ___ cold yesterday. Use be.', 'was'),
    order(3, 'What was the weather like yesterday?'),
    fix(1, 'Is windy today.', 'It is windy today.|Today it is windy.'),
    change(2, 'Move “It is hot today.” to yesterday.', 'It was hot yesterday.|Yesterday it was hot.'),
    translate(1, 'Сегодня облачно. (Use it.)', 'It is cloudy today.|Today it is cloudy.'),
    write(1, 'Look outside. Write one sentence about the weather today.', 'Посмотри в окно и напиши одно предложение о сегодняшней погоде.'),
    choice(3, 'Which question asks for a description of yesterday’s weather?', ['What was the weather like yesterday?', 'How the weather was yesterday?', 'What is the weather like today?']),
    match(1, 'Choose the best description.', [['windy', 'leaves blowing'], ['stormy', 'thunder and lightning'], ['hot', '35 °C'], ['cold', '−10 °C']]),
    gap(1, 'It is ___ today. The sun is shining. (sun)', 'sunny', bi('Turn sun into an adjective. Double the n.', 'Образуй прилагательное от sun, удвой n.')),
    order(2, 'It was foggy yesterday.|Yesterday it was foggy.'),
    fix(2, 'It were snowy last night.', 'It was snowy last night.|Last night it was snowy.'),
    change(4, 'Ask a yes or no question. “It was stormy yesterday.”', 'Was it stormy yesterday?'),
    translate(2, 'Вчера было дождливо. (Use rainy.)', 'It was rainy yesterday.|Yesterday it was rainy.|The weather was rainy yesterday.|Yesterday the weather was rainy.'),
    write(3, 'Ask about yesterday’s weather in your town.', 'Спроси о вчерашней погоде в твоём городе.'),
  ]),
  ...group(2, [
    choice(1, 'The train is ___ than the bus. (fast)', ['faster', 'fastest', 'more faster']),
    match(3, 'Match each adjective to its comparative.', [['large', 'larger'], ['happy', 'happier'], ['big', 'bigger'], ['thin', 'thinner']]),
    gap(5, 'This is the ___ answer of all. (good)', 'best'),
    order(1, 'This tree is taller than that one.'),
    fix(3, 'My bag is biger than yours.', 'My bag is bigger than yours.'),
    change(1, 'Compare the buildings, starting with A. “A is tall. B is short.”', 'A is taller than B.'),
    translate(2, 'Эта дорога длиннее той. (Use road.)', 'This road is longer than that one.|This road is longer than that road.|This road is longer than that.'),
    write(1, 'Compare two places you know. Include than.', 'Сравни два знакомых места. Используй than.'),
    choice(4, 'Choose the correct superlative. “This is ___ lesson in the book.”', ['the most interesting', 'the interestingest', 'more interesting']),
    match(5, 'Find the superlative form.', [['bad', 'worst'], ['well', 'best'], ['wise', 'wisest'], ['angry', 'angriest']]),
    gap(3, 'She is ___ now than she was yesterday. (happy)', 'happier'),
    order(1, 'It is the coldest month.'),
    fix(5, 'She sings more better than I do.', 'She sings better than I do.|She sings better than me.'),
    change(1, 'Use the superlative of fast. “Car A is fast.” Add “of the three”.', 'Car A is the fastest of the three.|Of the three car A is the fastest.'),
    translate(3, 'Эта книга тоньше моей.', 'This book is thinner than mine.|This book is thinner than my book.'),
    write(4, 'Name the most interesting thing in your room. Use a full sentence.', 'Назови самую интересную вещь в комнате полным предложением.'),
  ]),
  ...group(3, [
    choice(2, 'My friend calls ___ every day. (I)', ['me', 'I', 'my']),
    match(2, 'Connect the subject to the object form.', [['she', 'her'], ['he', 'him'], ['we', 'us'], ['they', 'them']]),
    gap(1, 'Sara is kind. ___ helps me. Use a subject pronoun.', 'She'),
    order(2, 'We understand them.'),
    fix(2, 'She knows he.', 'She knows him.'),
    change(2, 'Replace Tom with a pronoun. “I know Tom.”', 'I know him.'),
    translate(2, 'Они помогают нам.', 'They help us.|They are helping us.'),
    write(2, 'Write about someone who helps you. Use two personal pronouns.', 'Напиши о том, кто тебе помогает. Используй два личных местоимения.'),
    choice(3, 'Choose the verb. “He ___ us.”', ['understands', 'understand', 'understanding']),
    match(1, 'Replace the subject.', [['Mia and I', 'we'], ['the ball', 'it'], ['my brother', 'he'], ['the girls', 'they']]),
    gap(2, 'This gift is for ___. (they)', 'them'),
    order(1, 'They can see us.'),
    fix(1, 'Her likes music.', 'She likes music.'),
    change(3, 'Change I to he. “I help her.”', 'He helps her.'),
    translate(2, 'Мы понимаем их.', 'We understand them.'),
    write(2, 'Write a sentence with a pronoun after the preposition for.', 'Напиши предложение с местоимением после предлога for.'),
  ]),
  ...group(4, [
    choice(2, 'In “The small bird sings”, what is small?', ['adjective', 'verb', 'adverb']),
    match(1, 'Label each word in “They read short stories.”', [['They', 'pronoun'], ['read', 'verb'], ['short', 'adjective'], ['stories', 'noun']]),
    gap(2, 'Name the part of speech of quietly in “I read quietly.”', 'adverb|an adverb'),
    order(2, 'Small birds sing beautifully.|Small birds beautifully sing.|Beautifully small birds sing.'),
    fix(2, 'She sings beautiful.', 'She sings beautifully.'),
    change(2, 'Change the adjective slow into an adverb. Complete the full sentence “They walk ___.”', 'They walk slowly.'),
    translate(2, 'Она говорит тихо. (Use speak and quietly.)', 'She speaks quietly.|She is speaking quietly.|She quietly speaks.|She is quietly speaking.'),
    write(2, 'Write a sentence with an adjective, a noun and a verb.', 'Напиши предложение с прилагательным, существительным и глаголом.'),
    choice(3, 'Which word connects two ideas in “I ran, but I was late”?', ['but', 'ran', 'late']),
    match(3, 'Label words from “Oh! We sing and dance at home.”', [['Oh', 'interjection'], ['and', 'conjunction'], ['at', 'preposition'], ['dance', 'verb']]),
    gap(3, 'Name the part of speech of under in “It is under the bed.”', 'preposition|a preposition'),
    order(3, 'We sing and dance.|We dance and sing.'),
    fix(2, 'He is a quickly runner.', 'He is a quick runner.'),
    change(1, 'Replace “the girls” with a pronoun. “The girls swim.”', 'They swim.'),
    translate(3, 'Кот под столом. (Use cat and table.)', 'The cat is under the table.|A cat is under the table.|The cat is beneath the table.|There is a cat under the table.'),
    write(3, 'Connect two actions in a sentence with and or but.', 'Соедини два действия в предложении союзом and или but.'),
  ]),
  ...group(5, [
    choice(4, 'Everyone ___ ready.', ['is', 'are', 'am']),
    match(1, 'Match each word with its meaning.', [['somebody', 'a person'], ['nothing', 'no thing'], ['everywhere', 'all places'], ['anyone', 'any person']]),
    gap(2, 'Would you like ___ to drink? Use a some- word.', 'something'),
    order(3, 'No one was late.'),
    fix(3, 'I didn’t see nobody.', "I didn't see anybody.|I didn't see anyone.|I saw nobody.|I saw no one."),
    change(3, 'Use nothing. “I didn’t hear anything.”', 'I heard nothing.'),
    translate(4, 'Все здесь. (Use every-.)', 'Everyone is here.|Everybody is here.'),
    write(2, 'Ask a question about an unknown person using anyone or anybody.', 'Задай вопрос о неизвестном человеке со словом anyone или anybody.'),
    choice(1, 'Which is an adverb of place?', ['nowhere', 'no one', 'nothing']),
    match(1, 'Find the correct group.', [['everything', 'all things'], ['somewhere', 'an unspecified place'], ['nobody', 'no person'], ['anything', 'any thing at all']]),
    gap(3, '___ answered the phone. Use the two-word form meaning nobody.', 'No one'),
    order(2, 'Did you hear anything?'),
    fix(4, 'Somebody are outside.', 'Somebody is outside.'),
    change(3, 'Use didn’t. Rewrite “We saw no one.” with any-.', "We didn't see anyone.|We didn't see anybody."),
    translate(1, 'Я искал везде. (Use look.)', 'I looked everywhere.|I was looking everywhere.'),
    write(1, 'Describe a place with somewhere, nowhere or everywhere.', 'Опиши место со словом somewhere, nowhere или everywhere.'),
  ]),
  ...group(6, [
    choice(2, 'Yesterday we ___ a cake.', ['made', 'make', 'making']),
    match(2, 'Pair the base form with V2.', [['take', 'took'], ['find', 'found'], ['feel', 'felt'], ['leave', 'left']]),
    gap(3, 'We have ___ a topic. (choose)', 'chosen'),
    order(3, 'The lesson has begun.'),
    fix(3, 'I have took your book.', 'I have taken your book.'),
    change(2, 'Replace every day with yesterday. “They leave early every day.”', 'They left early yesterday.|Yesterday they left early.'),
    translate(2, 'Я нашёл ключ вчера.', 'I found a key yesterday.|I found the key yesterday.|Yesterday I found a key.|Yesterday I found the key.'),
    write(2, 'Use an irregular past form to tell a friend about yesterday.', 'Расскажи другу о вчерашнем дне с неправильным глаголом в V2.'),
    choice(1, 'Can you ___ a story?', ['tell', 'told', 'telling']),
    match(3, 'Pair the base form with the past participle.', [['begin', 'begun'], ['keep', 'kept'], ['think', 'thought'], ['choose', 'chosen']]),
    gap(2, 'I ___ about the plan last night. (think)', 'thought'),
    order(2, 'She told us a story.'),
    fix(2, 'He did not took the bus.', 'He did not take the bus.'),
    change(3, 'Use the present perfect. “We make a plan.”', 'We have made a plan.'),
    translate(3, 'Урок уже начался. (Use present perfect.)', 'The lesson has already begun.|The lesson has already started.|The class has already begun.|The class has already started.|The lesson has begun already.|The lesson has started already.'),
    write(3, 'Write about a choice you have made. Use have or has with chosen.', 'Напиши о принятом решении. Используй have или has с chosen.'),
  ]),
  ...group(7, [
    choice(1, 'You ___ early yesterday.', ['were', 'was', 'are']),
    match(1, 'Choose the correct form for each clue.', [['I today', 'am'], ['he today', 'is'], ['she yesterday', 'was'], ['you yesterday', 'were']]),
    gap(2, 'They ___ at school yesterday. Use the short negative form of be.', "weren't", bi('Use the past plural with a negative ending.', 'Сократи отрицательную форму множественного числа.')),
    order(3, 'Was she at home?'),
    fix(1, 'We was happy.', 'We were happy.'),
    change(3, 'Make a yes or no question. “He was busy.”', 'Was he busy?'),
    translate(2, 'Вчера их не было дома.', 'They were not at home yesterday.|They were not home yesterday.|Yesterday they were not at home.|Yesterday they were not home.'),
    write(1, 'Write about where you were yesterday afternoon.', 'Напиши, где ты был вчера после обеда.'),
    choice(4, 'Were you at the park? Choose a short answer for yourself.', ['Yes, I was.', 'Yes, I were.', 'Yes, you were.']),
    match(4, 'Pair each question with a short answer.', [['Was it cold?', 'No, it wasn’t.'], ['Were they here?', 'Yes, they were.'], ['Was Tom ill?', 'Yes, he was.'], ['Was Anna ready?', 'No, she wasn’t.']]),
    gap(3, '___ you at school yesterday?', 'Were'),
    order(2, "They weren't at the park."),
    fix(3, 'Did she was happy?', 'Was she happy?'),
    change(2, 'Make this negative. “I was tired.”', 'I was not tired.'),
    translate(1, 'Вчера она была в библиотеке.', 'She was at the library yesterday.|She was in the library yesterday.|Yesterday she was in the library.|Yesterday she was at the library.'),
    write(3, 'Ask a classmate a question starting with Were you.', 'Задай одногруппнику вопрос, начав с Were you.'),
  ]),
]

const paper = (id: UnitId, tasks: Task[]) => group(id, tasks, 'final')
export const exam: Exercise[] = [
  ...paper(1, [
    choice(1, 'Choose the adjective. “It is ___ in the hills.”', ['foggy', 'fog', 'a fog']),
    gap(2, 'It ___ stormy last night. Use be.', 'was'),
    fix(1, 'It are cold today.', 'It is cold today.|Today it is cold.'),
    change(4, 'Ask a yes or no question. “It was rainy last night.”', 'Was it rainy last night?'),
    translate(2, 'Вчера было ветрено. (Use it and windy.)', 'It was windy yesterday.|Yesterday it was windy.'),
    write(2, 'Write an original sentence about the weather yesterday. Use was.', 'Напиши своё предложение о вчерашней погоде с was.'),
  ]),
  ...paper(2, [
    choice(5, 'His second idea is ___ than his first. (bad)', ['worse', 'worst', 'badder']),
    gap(3, 'This box is ___ than that one. (big)', 'bigger'),
    fix(4, 'This is the more interesting chapter of all.', 'This is the most interesting chapter of all.|Of all this is the most interesting chapter.'),
    change(1, 'Use the superlative of tall. “Ben is tall.” Add “in our class”.', 'Ben is the tallest in our class.|In our class Ben is the tallest.'),
    translate(2, 'Сегодня холоднее, чем вчера. (Use it.)', 'It is colder today than yesterday.|Today it is colder than yesterday.|It is colder today than it was yesterday.|Today it is colder than it was yesterday.'),
    write(1, 'Compare two objects in your classroom using than.', 'Сравни два предмета в аудитории с помощью than.'),
  ]),
  ...paper(3, [
    choice(1, 'Mira and I are classmates. ___ study together.', ['We', 'Us', 'Them']),
    gap(2, 'This message is for ___. (she)', 'her'),
    fix(2, 'They like we.', 'They like us.'),
    change(2, 'Replace both names with pronouns. “Anna sees Tom.”', 'She sees him.'),
    translate(2, 'Он знает меня.', 'He knows me.'),
    write(1, 'Write your own sentence with they as the subject and an object pronoun.', 'Составь предложение с подлежащим they и объектным местоимением.'),
  ]),
  ...paper(4, [
    choice(1, 'Which word is the verb in “We collect stamps”?', ['collect', 'stamps', 'We']),
    gap(3, 'Name the part of speech of and in “red and blue”.', 'conjunction|a conjunction|coordinating conjunction|a coordinating conjunction'),
    fix(2, 'He drives careful.', 'He drives carefully.'),
    change(2, 'Use the adverb from quiet. Rewrite the full sentence “The baby sleeps ___.”', 'The baby sleeps quietly.'),
    translate(2, 'Маленькие птицы летают быстро. (Use small and fast.)', 'Small birds fly fast.|The small birds fly fast.|Small birds are flying fast.|The small birds are flying fast.'),
    write(3, 'Write a sentence with an interjection and a preposition of place.', 'Напиши предложение с междометием и предлогом места.'),
  ]),
  ...paper(5, [
    choice(2, 'Did ___ call while I was away? Choose an any- word for a person.', ['anybody', 'anything', 'anywhere']),
    gap(1, 'I cannot find my scarf ___. Use an any- word for a place.', 'anywhere'),
    fix(4, 'Everybody want a ticket.', 'Everybody wants a ticket.'),
    change(3, 'Use a no- word. “I didn’t see anything.”', 'I saw nothing.'),
    translate(4, 'Всё готово.', 'Everything is ready.|It is all ready.|All is ready.'),
    write(1, 'Write about a person you cannot identify. Use someone or somebody.', 'Напиши о неизвестном тебе человеке. Используй someone или somebody.'),
  ]),
  ...paper(6, [
    choice(1, 'They can ___ a different route.', ['choose', 'chose', 'chosen']),
    gap(3, 'The film has ___. (begin)', 'begun'),
    fix(3, 'She has chose a seat.', 'She has chosen a seat.'),
    change(2, 'Change today to yesterday. “We feel happy today.”', 'We felt happy yesterday.|Yesterday we felt happy.'),
    translate(2, 'Вчера он взял мою ручку. (Use take.)', 'He took my pen yesterday.|Yesterday he took my pen.'),
    write(3, 'Use have or has with an irregular past participle to describe a result.', 'Опиши результат с have или has и третьей формой неправильного глагола.'),
  ]),
  ...paper(7, [
    choice(1, 'My friends ___ at the library yesterday.', ['were', 'was', 'are']),
    gap(4, 'Was he there? Give a negative short answer with he. “No, ___.”', 'he was not|no he was not'),
    fix(1, 'I were in class yesterday.', 'I was in class yesterday.|Yesterday I was in class.'),
    change(3, 'Ask a yes or no question. “The children were hungry.”', 'Were the children hungry?'),
    translate(2, 'Вчера мы не были в школе.', 'We were not at school yesterday.|We were not in school yesterday.|Yesterday we were not at school.|Yesterday we were not in school.|We were not at the school yesterday.|Yesterday we were not at the school.'),
    write(3, 'Write an original question about yesterday using was or were.', 'Напиши собственный вопрос о вчерашнем дне с was или were.'),
  ]),
]

const mix = (id: UnitId, other: UnitId, task: Task) =>
  ({...group(id, [task], 'mixed-' + other)[0], related: other})
function linked(unit:UnitId,items:[Task,...UnitId[]][]): Exercise[] {
  const tasks=group(unit,items.map(([task])=>task),'linked')
  return tasks.map((task,i)=>{
    const [,related,...others]=items[i]
    return {...task,related,others}
  })
}

const connections:Exercise[]=[
  ...linked(1,[
    [choice(2,'Our match was indoors because it ___ stormy yesterday.', ['was','is','were'],
      bi('Find the subject of the weather clause and the time clue.', 'Найди подлежащее в описании погоды и указание на время.')),7,4],
    [change(4,'Ask a yes/no question about the whole comparison. “It was colder on Monday than on Tuesday.”',
      'Was it colder on Monday than on Tuesday?'),7,2],
    [write(2,'Explain why you stayed in or went out yesterday. Join a past action and the weather with because.',
      'Объясни, почему вчера ты остался дома или вышел. Свяжи действие в прошлом и погоду союзом because.'),6,7,4],
  ]),
  ...linked(2,[
    [gap(1,'It was windy yesterday, but it is even ___ today. (windy)','windier',
      bi('Compare two days. Check the final y before adding an ending.', 'Сравни два дня. Проверь конечную y перед добавлением окончания.')),1,7],
    [fix(5,'They chose the most best photo in the exhibition.', 'They chose the best photo in the exhibition.',
      bi('The choice happened in the past. Which word already carries the superlative meaning?', 'Выбор сделан в прошлом. Какое слово уже выражает превосходную степень?')),6,3],
    [translate(1,'Вчера в парке было теплее, чем у озера. (Use it, warmer and lake.)',
      'It was warmer in the park than by the lake yesterday.|Yesterday it was warmer in the park than by the lake.|It was warmer in the park yesterday than by the lake.|Yesterday it was warmer in the park than at the lake.|It was warmer in the park than at the lake yesterday.|It was warmer in the park yesterday than at the lake.'),1,7],
  ]),
  ...linked(3,[
    [choice(2,'Aida found my keys and gave ___ back to me.', ['them','they','it'],
      bi('“Keys” is plural. Which form can receive an action?', 'Keys стоит во множественном числе. Какая форма обозначает объект действия?')),6,4],
    [change(2,'Replace the group and the name with pronouns. “My friends made a card for Leo.”',
      'They made a card for him.'),6,4],
    [write(2,'Describe a favour someone did for you last week. Use a subject pronoun, an object pronoun and an irregular past verb.',
      'Расскажи об услуге, которую тебе оказали на прошлой неделе. Используй две формы личных местоимений и неправильный глагол в прошлом.'),6],
  ]),
  ...linked(4,[
    [choice(2,'Someone left the room ___. No one heard a sound.', ['quietly','quiet','quieter'],
      bi('Which word tells you how the person left?', 'Нужно показать, как совершалось действие.')),5,6],
    [fix(2,'He told us the story very careful.', 'He told us the story very carefully.|He very carefully told us the story.'),3,6],
    [write(3,'Write one sentence about a surprise at school. Include an interjection, a past action and a phrase of place.',
      'Опиши неожиданность в школе одним предложением. Добавь междометие, действие в прошлом и указание места.'),6],
  ]),
  ...linked(5,[
    [choice(4,'At eight, everybody ___ ready, but the classroom was locked.', ['was','were','are']),7,4],
    [fix(3,'We didn’t tell nobody about the new plan.',
      "We didn't tell anyone about the new plan.|We didn't tell anybody about the new plan.|We told nobody about the new plan.|We told no one about the new plan."),6,3],
    [translate(4,'Кто-то оставил для нас записку. (Use a some- word, leave and note.)',
      'Someone left a note for us.|Somebody left a note for us.|Someone left us a note.|Somebody left us a note.|Someone has left us a note.|Somebody has left us a note.|Someone has left a note for us.|Somebody has left a note for us.'),3,6],
  ]),
  ...linked(6,[
    [gap(3,'Has anyone ___ my blue notebook? (take)','taken',
      bi('In a question the subject can separate has from V3.', 'В вопросе подлежащее может стоять между has и V3.')),5,4],
    [change(2,'Ask a yes/no question. “They took the shorter route yesterday.”',
      'Did they take the shorter route yesterday?',
      bi('Put the past tense on the auxiliary. Keep the comparative.', 'Вырази прошедшее время вспомогательным глаголом. Сохрани сравнение.')),2,3],
    [write(3,'Report a recent discovery. Use have or has with found, a word ending in -thing and an adjective after it.',
      'Сообщи о недавней находке. Используй have или has с found, слово на -thing и прилагательное после него.'),5,4],
  ]),
  ...linked(7,[
    [gap(1,'These streets ___ quieter last night than they are now. Use be.', 'were'),2,3],
    [order(3,'Was anyone in the garden when it began to rain?|When it began to rain, was anyone in the garden?',
      bi('Begin the main question with be. Keep began to rain together.', 'Начни основную часть вопроса с be. Не разделяй began to rain.')),5,6,1],
    [write(1,'Say where you were alone and where you and a friend were together yesterday. Use was, were and a conjunction in one sentence.',
      'Сопоставь, где вчера был ты и где вы были вместе с другом. Используй was, were и союз в одном предложении.'),3,4],
  ]),
]

export const mixed: Exercise[] = [
  mix(1, 7, change(2, 'Make it negative and move it to yesterday. “It is sunny today.”', 'It was not sunny yesterday.|Yesterday it was not sunny.')),
  mix(2, 1, gap(1, 'It was ___ yesterday than it is today. (hot)', 'hotter', bi('Hot follows the spelling rule for big.', 'В hot согласная удваивается, как в big.'))),
  mix(3, 6, fix(2, 'Her told we a story.', 'She told us a story.')),
  mix(4, 3, order(2, 'They spoke to us softly.|They spoke softly to us.|They softly spoke to us.|Softly they spoke to us.')),
  mix(5, 7, fix(4, 'Everybody were quiet.', 'Everybody was quiet.')),
  mix(6, 3, change(2, 'Use V2 and replace “the keys” with a pronoun. “I find the keys.”', 'I found them.')),
  mix(7, 5, order(3, 'Was anyone at home?')),
  mix(1, 2, write(2, 'Compare yesterday’s weather with today’s using colder or warmer.', 'Сравни погоду вчера и сегодня со словом colder или warmer.')),
  mix(2, 7, change(1, 'Compare A with B in the past. “A was long. B was short.” Start with A.', 'A was longer than B.')),
  mix(3, 4, translate(2, 'Она хорошо знает их. (Use well.)', 'She knows them well.')),
  mix(4, 6, gap(2, 'They left ___. Use the adverb from quick.', 'quickly')),
  mix(5, 6, order(2, 'Has anyone taken my pen?')),
  mix(6, 5, write(3, 'Use someone and has taken in a sentence.', 'Составь предложение со словами someone и has taken.')),
  mix(7, 1, translate(3, 'Вчера было жарко? (Use it.)', 'Was it hot yesterday?')),
  ...connections,
]
export const drill = group(6, verbs.flatMap(([base, past, participle]) => [
  gap(2, 'Give V2 (past simple) of “' + base + '”.', past),
  gap(3, 'Give V3 (past participle) of “' + base + '”.', participle),
]), 'verbs')

export const tasks = [...practice, ...mixed, ...drill, ...exam, ...studioTasks]
export const byTask = new Map(tasks.map(t => [t.id, t]))
export const forUnit = (id: UnitId) => practice.filter(q => q.unit === id)

