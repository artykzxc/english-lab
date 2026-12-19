import test from 'node:test'
import assert from 'node:assert/strict'
import { course, vocabulary } from '../src/content/course.ts'
import { byTask, drill, exam, forUnit, mixed, practice, tasks } from '../src/content/exercises.ts'
import { anatomy, degrees, indefinite, parts, pronouns, verbs } from '../src/content/tables.ts'
import { formats, ids, steps } from '../src/engine/model.ts'
import { assess, explain, finishPaper, mark, normalise, ready, tokens, writingTips } from '../src/engine/check.ts'
import { actions, beSentence, build, compare, patterns, people, readPieces, times } from '../src/engine/sentences.ts'
import { byUnit, courseStats, hasStep, ownWork, stepKey, toReview, total } from '../src/engine/progress.ts'
import { empty, parseProgress } from '../src/engine/storage.ts'
import { slides, swipeDirection } from '../src/engine/presentation.ts'

test('course coverage, focus spans and independent examples',()=>{
  assert.deepEqual(course.map(u=>u.id),ids)
  const sentences = course.flatMap(u=>u.examples)
  assert.equal(sentences.length,126)
  assert.equal(new Set(sentences.map(e=>e.en)).size,126)
  for(const u of course){
    assert(u.examples.length>=[10,15,14,16,16,30,15][u.id-1])
    for(const e of u.examples){
      assert.match(e.en,/^[A-Z].*[.?!]$/,e.en)
      assert(e.en.includes(e.focus),e.en+' > '+e.focus)
      assert.match(e.ru,/[а-яА-Я]/)
    }
    for(const r of u.rules) assert(r.model && r.title && r.en && r.ru)
    for(const w of u.words) {
      assert(u.examples.includes(w.example))
      assert(w.en&&w.ru)
    }
  }
  assert.equal(new Set(vocabulary.map(w=>w.id)).size,vocabulary.length)
  assert.equal(vocabulary.length,76)
})

test('each verb has its own V1, V2 and V3 in context',()=>{
  assert.equal(verbs.length,10)
  for(const [i,forms] of verbs.entries()){
    const rows=course[5].examples.slice(3*i,3*i+3)
    assert.deepEqual(rows.map(r=>r.focus),forms.slice(0,3))
    assert.match(rows[2].en,/\b(?:have|has)\b/)
    assert(!/\byesterday\b/.test(rows[2].en))
    assert.equal(drill[i*2].answers[0],forms[1])
    assert.equal(drill[i*2+1].answers[0],forms[2])
  }
})

test('complete grammar tables',()=>{
  assert.equal(pronouns.length,7)
  assert.equal(parts.length,8)
  for(const sentence of anatomy) assert.equal(new Set(sentence.map(t=>t.part)).size,8)
  assert.deepEqual(course[4].examples.map(e=>e.focus.toLowerCase()),indefinite.map(r=>r[0]))
  assert.equal(degrees.length,14)
  assert(degrees.find(r=>r[0]==='well'&&r[1]==='better'))
  assert(degrees.find(r=>r[0]==='good'&&r[2]==='best'))
})

test('all exercises have unique IDs, usable choices, help and checkable keys',()=>{
  assert.equal(tasks.length,188)
  assert.equal(byTask.size,tasks.length)
  assert.equal(practice.length,112)
  assert.equal(mixed.length,14)
  assert.equal(drill.length,20)
  for (const id of ids) {
    const tasks=forUnit(id)
    assert.equal(tasks.length,16)
    for(const f of formats) assert.equal(tasks.filter(t=>t.format===f).length,2)
  }
  for (const t of tasks) {
    assert(t.help.en && t.help.ru && t.hint.en && t.hint.ru && t.prompt,t.id)
    assert.equal(ready(t,''),false)
    if(t.format==='Write'){
      assert.equal(t.answers.length,0)
      assert.equal(assess(t,'We went home.'),'pending')
      assert(!ready(t,'...'))
      assert(!ready(t,'русский текст'))
      assert(!ready(t,'One'))
      continue
    }
    assert(t.answers.length)
    assert.equal(new Set(t.answers).size,t.answers.length,t.id)
    assert.equal(assess(t,'something unrelated'),'incorrect')
    assert(explain(t,'something unrelated').length>12)
    if (t.options) {
      assert.equal(t.options.filter(choice=>assess(t,choice)==='correct').length,1)
      assert.equal(t.options.length,new Set(t.options).size)
    }
    if (t.pairs) assert.equal(new Set(t.pairs.map(p=>p[1])).size,t.pairs.length)
    for(const key of t.answers){
      assert(ready(t,key),t.id+' '+key)
      assert.equal(assess(t,key),'correct',t.id)
      if(t.format==='Order'){
        assert.deepEqual(normalise(key).split(' ').sort(),tokens(t).map(normalise).sort(),t.id)
      }
    }
  }
})

test('common variants accepted without accepting incorrect tense or double negatives',()=>{
  const correct = [
    ['practice-1-7','Today, it’s   CLOUDY!'],['practice-2-7','This road is longer than that road'],
    ['practice-5-13','Somebody is outside.'],['practice-5-5','I didn’t see anyone.'],
    ['practice-5-5','I saw no one.'],['practice-7-7','Yesterday, they weren’t home.'],
    ['practice-7-3',"weren't"],['final-7-2','he wasn’t'],['final-6-5','Yesterday he took my pen'],
    ['practice-6-14',"We've made a plan."],
  ]
  for(const [id,input] of correct)assert.equal(assess(byTask.get(id),input),'correct',id)
  for(const [id,input] of [['practice-7-3','were not'],['practice-1-7','It was cloudy today'],['final-7-2','he weren’t'],
    ['practice-5-5',"I didn't see nobody."],['final-6-3','She is chosen a seat.']]){
    assert.equal(assess(byTask.get(id),input),'incorrect',id)
  }
  assert(writingTips('they was here',7).length>=3)
  assert(writingTips('I have took it.',6).length)
  assert(writingTips("I didn't see nobody.",5).length)
})

test('subject agreement, short answers and all builder combinations',()=>{
  const cases = {I:['am','was'],you:['are','were'],he:['is','was'],she:['is','was'],it:['is','was'],we:['are','were'],they:['are','were']}
  for(const s of people){
    for(const past of [false,true]){
      for(const mode of patterns) {
        const {pieces,sentence} = beSentence(s,past,mode,'here')
        assert.equal(pieces[0].role,mode==='Question'?'Verb':'Subject')
        assert(sentence.toLowerCase().includes(cases[s][Number(past)]))
        assert.equal(sentence.endsWith('?'),mode==='Question')
      }
    }
    if(s==='it')continue
    for(const [i,[v,objects]] of actions.entries()){
      for(let j=0;j<objects.length;j++){
        for(const time of times){
          const result=readPieces(build(s,i,j,time,'at school'))
          assert(!/undefined|  /.test(result))
          assert(result.includes(objects[j]))
          if (time==='Present perfect'){
            assert(!result.includes('yesterday'))
            assert(result.includes((['he','she'].includes(s)?'has ':'have ')+verbs.find(r=>r[0]===v)[2]))
          }
        }
      }
    }
  }
  assert.equal(beSentence('you',true,'Question','ready').short,"Yes, I was. / No, I wasn't.")
  assert.equal(beSentence('I',true,'Question','ready').short,"Yes, you were. / No, you weren't.")
  assert.equal(readPieces(build('she',5,1,'Routine','')),'She chooses a new book every week.')
  assert.equal(readPieces(build('he',5,1,'Past','')),'He chose a new book yesterday.')
})

test('measurements invert for cold and support ties',()=>{
  assert.equal(compare([10,20,50],3,degrees[2])[1],'Town A is colder than Town C.')
  assert.equal(compare([10,20,20],2,degrees[1])[2],'Ball B and Ball C are the biggest.')
  assert.equal(compare([2,2,2],4,degrees[0])[2],'All three are equally fast.')
})

test('assessment has 5 checked + 1 open task per topic and excludes pending answers',()=>{
  assert.equal(exam.length,42)
  assert.throws(()=>finishPaper({}))
  const draft={}
  for(const q of exam) draft[q.id]=q.answers[0]||'My original sentence.'
  draft[exam[0].id]='wrong'
  const paper=finishPaper(draft)
  assert.deepEqual(total(paper.responses),{correct:34,checked:35,wrong:1,pending:7,percent:97})
  for(const id of ids){
    assert.equal(total(byUnit(paper.responses,id)).checked,5)
    assert.equal(total(byUnit(paper.responses,id)).pending,1)
    assert.equal(new Set(exam.filter(q=>q.unit===id).map(q=>q.level)).size,3)
  }
  const p=empty()
  p.exams.push(paper)
  assert.equal(ownWork(p).length,7)
  assert.deepEqual(toReview(p),[exam[0]])
  p.attempts.push({...mark(exam[0],exam[0].answers[0]),at:paper.at+1})
  assert.deepEqual(toReview(p),[])
  assert.equal(total(paper.responses).correct,34)
  assert.deepEqual(parseProgress(JSON.stringify(p)),p)
})

test('only completed steps count and the next lesson resumes',()=>{
  const p=empty()
  assert.equal(courseStats(p).percent,0)
  assert.equal(total([]).percent,null)
  p.last={unit:3,step:'Explore'}
  assert.equal(courseStats(p).unit,3)
  assert.equal(courseStats(p).step,'Explore')
  p.done=steps.map(s=>stepKey(3,s))
  assert(hasStep(p,3,'Explore'))
  assert.deepEqual(courseStats(p).completed,[3])
  p.done=ids.flatMap(id=>steps.map(s=>stepKey(id,s)))
  assert.equal(courseStats(p).percent,100)
})

test('invalid or inconsistent imports never become a progress snapshot',()=>{
  const p=empty()
  const corrupt = [{},null,{...p,version:2},{...p,done:['1-Learn','1-Learn']},{...p,draft:{index:1000,answers:{}}},
    {...p,favourites:['1-not-a-word']},{...p,notes:{'bad-id':'test'}},{...p,exams:[{at:1,responses:[]}]},
    {...p,attempts:[{at:1,task:practice[0].id,answer:'wrong',verdict:'correct'}]}]
  for(const value of corrupt)assert.throws(()=>parseProgress(JSON.stringify(value)))
  assert.throws(()=>parseProgress('{bad'))
  assert.deepEqual(parseProgress(JSON.stringify(empty())),empty())
})

test('presentation layout and deliberate horizontal gestures',()=>{
  assert.equal(slides.length,22)
  assert.deepEqual(slides.filter(s=>s.kind==='lab').map(s=>s.unit.id),ids)
  assert.equal(swipeDirection(-80,15),1)
  assert.equal(swipeDirection(140,20),-1)
  assert.equal(swipeDirection(20,28),0)
  assert.equal(swipeDirection(-90,128),0)
})
