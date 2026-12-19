import { bi, type UnitId } from '../engine/model.ts'
import { slides } from '../engine/presentation.ts'

const topics = [
  [bi('What changes if the same weather report is about yesterday?', 'Что изменится, если перенести ту же сводку погоды на вчера?'),
   bi('A subject, a verb that matches the day and an adjective that stays the same.', 'Есть подлежащее и глагол, согласованный со временем. Прилагательное не меняется.')],
  [bi('Choose two objects. How would your words change if a third joined the group?', 'Выбери два предмета. Что изменится в описании, если добавить третий?'),
   bi('A clear distinction between comparing two items and picking an extreme in the group.', 'Студент различает сравнение пары и выделение одного объекта из группы.')],
  [bi('Reverse the roles. Who acts now? Who receives the action?', 'Поменяй участников местами. Кто теперь действует? На кого направлено действие?'),
   bi('The student can point to the subject, choose the object form and check the verb.', 'Студент находит подлежащее, выбирает объектную форму и проверяет глагол.')],
  [bi('Point to a describing word. What does it describe? Could it do another job?', 'Покажи слово, которое что-то описывает. К чему оно относится? Что ещё оно может делать?'),
   bi('The student uses the meaning in context to distinguish the description of a noun from the manner of an action.', 'По контексту студент различает признак предмета и способ действия.')],
  [bi('What is unknown here? Change one word to make the meaning negative.', 'Что здесь неизвестно? Измени одно слово так, чтобы получилось отрицание.'),
   bi('A suitable ending for a person, thing or place and just one negative idea in standard English.', 'Выбран подходящий элемент для лица, предмета или места. Отрицание выражено один раз.')],
  [bi('A friend asks what happened yesterday. Then another asks what is ready now. Which forms do you need?', 'Один человек спрашивает, что было вчера, другой — что уже готово сейчас. Какие формы нужны?'),
   bi('The student names the time clue and explains the difference between a finished event and a present result.', 'Студент называет указатель времени и объясняет разницу между завершённым событием и результатом к настоящему моменту.')],
  [bi('Ask whether a friend was at a particular place. Give a short answer as that friend.', 'Спроси друга, был ли он в определённом месте. Кратко ответь от его лица.'),
   bi('Correct subject agreement after the speaker changes and a verb before the subject in a yes/no question.', 'Согласование сохраняется при смене говорящего. В общем вопросе глагол стоит перед подлежащим.')],
]
const common = {
  title:[bi('What will you demonstrate in your own words?', 'Что ты покажешь и объяснишь своими словами?'),
    bi('A clear learning goal that can be tested with a new sentence.', 'Понятная учебная цель, которую можно проверить на новом предложении.')],
  goals:[bi('Which two topics could work together in one sentence?', 'Какие две темы можно объединить в одном предложении?'),
    bi('A reason for choosing both topics and a situation in which they are useful.', 'Обоснование выбора двух тем и ситуация, в которой они полезны.')],
  builder:[bi('Pin a statement and cover the model. What will happen to the main verb in a question?', 'Закрепи утверждение и скрой образец. Что произойдёт с основным глаголом в вопросе?'),
    bi('A prediction before the reveal and a reason for any change to the verb or word order.', 'Студент сначала делает предположение и затем объясняет форму глагола или порядок слов.')],
  ordering:[bi('Which two words need to stay together? Explain why before moving them.', 'Какие два слова важно оставить вместе? Объясни до того, как переместить их.'),
    bi('A meaningful phrase and a clear reason for its position in the sentence.', 'Выделено смысловое сочетание и объяснено его место в предложении.')],
  writing:[bi('Write a new sentence on the live board. Change just one condition. Which words must change with it?', 'Напиши новое предложение на доске. Измени одно условие. Какие слова придётся изменить?'),
    bi('The student can explain a change in meaning and name the rule behind a real edit.', 'Студент объясняет изменение смысла и называет правило, которое привело к правке.')],
  assessment:[bi('Which clue guided your choice? Why would another answer change the meaning?', 'Какой признак помог выбрать ответ? Как другой ответ изменил бы смысл?'),
    bi('A reference to the actual wording and a grammatical explanation.', 'Объяснение связано с конкретными словами задания и грамматическим правилом.')],
  results:[bi('Which evidence shows independent writing? What would you still ask a teacher to check?', 'Где видна самостоятельная работа? Что ещё стоит проверить с преподавателем?'),
    bi('The student separates completed steps, answers checked against keys and writing for review.', 'Студент различает завершённые шаги, ответы по ключам и авторские тексты для проверки.')],
  end:[bi('Give one example outside the course and set one goal for your next attempt.', 'Приведи пример вне курса и сформулируй цель следующей попытки.'),
    bi('A new context and a concrete change the student can practise later.', 'Предложен новый контекст и конкретное действие для следующей тренировки.')],
}
export function discussion(index:number,topic?:UnitId) {
  const slide=slides[index]
  const [ask,listen]='unit' in slide ? topics[slide.unit.id-1] :
    (slide.kind==='writing'&&topic ? topics[topic-1] : common[slide.kind])
  return {ask,listen}
}
