import test from 'node:test'
import assert from 'node:assert/strict'
import { course } from '../src/content/course.ts'
import { tasks, byTask } from '../src/content/exercises.ts'
import { feedback } from '../src/engine/check.ts'
import { languageCues, writingCues } from '../src/engine/feedback.ts'

test('English and Russian advice locates a phrase instead of generating a new sentence',()=>{
  for (const [text,code] of [
    ['Is windy today.','weather-subject'],['It cold today.','weather-be'],
    ['It is cold yesterday.','weather-time'],['It is more colder than yesterday.','double-comparison'],
    ['A is biger than B.','comparison-spelling'],['A is taller then B.','comparison-link'],
    ['Her likes ice cream.','subject-role'],['She helps he.','object-role'],['He help us.','subject-verb'],
    ['She sings beautiful.','manner'],['He is a quickly runner.','noun-detail'],
    ['I didn’t see nobody.','double-negative'],['Somebody are outside.','indefinite'],
    ['I have just took a photo.','perfect-form'],['Did they chose a book?','did-base'],
    ['She didn’t kept it.','did-base'],['I thinked about my sister.','extra-ending'],
    ['Did she was happy?','did-be'],['They wasn’t here.','be-past'],['Was you there?','be-question'],
  ]) {
    const match = languageCues(text).find(item=>item.code===code)
    assert(match && text.includes(match.evidence),text)
    assert.match(match.ru,/[а-я]+/i)
    assert(match.en.length>35)
  }
})

test('course examples, all keys and common exceptions receive no grammatical flags',()=>{
  for (const text of [
    ...course.flatMap(u=>u.examples.map(r=>r.en)), ...tasks.flatMap(t=>t.answers),
    'If I were you, I would stay.', 'I wish he were here.', 'What I did was right.',
    'Does anyone want a ticket?', 'Does he have a book?', 'Did anyone know?',
    'Was it windy?', 'Her sister chose a song.', 'It was a lively performance.', 'Did you take it?',
    'I didn’t know that nobody was there.', 'They have chosen a topic.', 'He drives fast.',
    'Can anyone help me?', 'It’s sunny but the wind is cold.',
  ]) assert.deepEqual(languageCues(text),[],text)
  assert.deepEqual(writingCues('The sky is grey.',1),[])
})

test('short answers, matches and word ordering receive feedback for their own format',()=>{
  const check=(id,answer)=>feedback(byTask.get(id),answer)
  assert.match(check('practice-7-3','were not').en,/contraction/)
  assert.match(check('verbs-6-2','took').en,/participle|last form/)
  assert.equal(check('practice-1-2','snowflakes / raindrops / bright sunshine / raindrops').code,'match')
  assert.equal(check('practice-7-4','She was at home').evidence,'She')
  assert.equal(check('practice-7-6','He was busy?').code,'inversion')
  assert.doesNotMatch(check('practice-1-11','sun').en,/subject pronoun|punctuation/)
})

import { assignmentCues } from '../src/engine/feedback.ts'
test('brief reminders distinguish missing instructions from grammatical problems',()=>{
  const t=byTask.get('studio-1-3')
  assert.equal(assignmentCues(t,'It is warm today.').length,1)
  assert.equal(languageCues('It is warm today.').length,0)
  assert.deepEqual(assignmentCues(t,'It is warmer today than it was yesterday.'),[])
  assert.deepEqual(assignmentCues(byTask.get('studio-6-3'),"We've chosen the best photo."),[])
  for (const s of ['Yesterday was sunny.', 'I have felt happy since yesterday.', 'I have seen someone who left yesterday.']) {
    assert.deepEqual(languageCues(s),[],s)
  }
  for (const [s,code] of [['I have made a plan yesterday.','perfect-time'],['He don’t understand.','do-agreement'],['She doesn’t helps him.','do-base']]) {
    assert.equal(languageCues(s)[0].code,code,s)
  }
})
