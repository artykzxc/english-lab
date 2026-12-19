import test from 'node:test'
import assert from 'node:assert/strict'
import { stories, storyTask, studioTasks } from '../src/content/stories.ts'
import { predictions, predictionKey, completeFrame } from '../src/content/predictions.ts'
import { byTask } from '../src/content/exercises.ts'
import { verbs } from '../src/content/tables.ts'
import { ids } from '../src/engine/model.ts'
import { languageCues } from '../src/engine/feedback.ts'
import { empty, parseProgress } from '../src/engine/storage.ts'
import { actions, build, readPieces, patterns, times,people } from '../src/engine/sentences.ts'

test('seven scenes give 21 linked tasks plus one free prompt in every topic',()=>{
  assert.equal(studioTasks.length,28)
  const linked=new Set()
  for (const unit of ids){
    const story=stories[unit]
    assert.equal(new Set(story.views).size,3)
    assert.equal(story.observations.length,3)
    for(let i=0;i<4;i++){
      const task=byTask.get('studio-'+unit+'-'+(i+1))
      const challenge=storyTask(unit,i)
      assert.equal(task.format,'Write')
      assert.equal(task.prompt,challenge.prompt.en)
      assert.equal(task.answers.length,0)
      for (const b of [challenge.prompt,challenge.question,story.context,...story.observations]) {
        assert(b.en.length>6)
        assert.match(b.ru,/[а-я]+/i)
      }
      if(i===2){
        assert(challenge.links.length>=2)
        for (const related of challenge.links) {
          assert(related!==unit&&ids.includes(related))
          linked.add(related)
        }
      }
    }
  }
  assert(linked.size>=6)
})
test('gap counts, selectable alternatives and bilingual explanations match each scene',()=>{
  const p=empty()
  p.predictions=[]
  for(const unit of ids) {
    for(const [i,t] of predictions[unit].entries()){
      assert.equal(t.frame.split('___').length,t.choices.length+1)
      assert(t.choices.every(group=>group.length>1&&new Set(group).size===group.length))
      const sentence=completeFrame(t.frame,t.choices.map(g=>g[0]))
      assert.deepEqual(languageCues(sentence),[],sentence)
      assert.doesNotMatch(sentence,/___|undefined/)
      assert.notEqual(t.why.en,t.distractor.en)
      assert([t.why,t.hint,t.distractor].every(b=>b.en.length>10 && /[а-я]/i.test(b.ru)))
      p.predictions.push(predictionKey(unit,i))
    }
  }
  assert.equal(p.predictions.length,21)
  assert.deepEqual(parseProgress(JSON.stringify(p)),p)
  for(const invalid of [['1-1','1-1'],['1-3'],['bad-id']]) {
    assert.throws(()=>parseProgress(JSON.stringify({...p,predictions:invalid})))
  }
})

test('the builder varies all ten verbs and keeps auxiliaries separate in every transformation',()=>{
  assert.deepEqual(actions.map(a=>a[0]).sort(),verbs.map(v=>v[0]).sort())
  for (const s of people.filter(s=>s!=='it')){
    for (const [i,[v,objects]] of actions.entries()){
      const [,past,pp]=verbs.find(row=>row[0]===v)
      for(let j=0;j<objects.length;j++) for (const time of times) for (const type of patterns) {
        const pieces=build(s,i,j,time,'',type)
        const question=type==='Question'
        const text=readPieces(pieces,question)
        const verb=pieces.find(p=>p.role==='Verb').text
        assert.equal(new Set(pieces.map(p=>p.role)).size,pieces.length)
        assert(text.includes(objects[j]))
        assert.equal(text.endsWith('?'),question)
        assert.deepEqual(languageCues(text),[],text)
        if(type==='Statement') {
          if(time==='Past')assert.equal(verb,past)
          continue
        }
        assert.equal(pieces[question?0:1].role,'Auxiliary')
        assert.equal(verb,time==='Present perfect'?pp:v)
        assert.equal(text.includes("n't"),type==='Negative')
        if(time==='Past')assert.match(text,/\bdid/i)
        if(time==='Present perfect')assert.doesNotMatch(text,/yesterday/)
      }
    }
  }
})

import { linkedTasks, shortPath } from '../src/engine/practice.ts'
import { taskTopics } from '../src/engine/model.ts'
test('progressive mixed practice has three levels for every topic and seven distinct topics in a short session',()=>{
  const all=linkedTasks(0,0)
  assert.equal(all.length,35)
  for (const unit of ids) {
    for (const level of [1,2,3]) {
      const related=linkedTasks(unit,level)
      assert(related.length && related.some(t=>t.unit===unit))
      assert(related.every(t=>t.level===level && taskTopics(t).includes(unit)))
    }
  }
  const seen=new Set()
  for(let i=0;i<15;i++){
    const items=shortPath(seen)
    assert.deepEqual(items.map(t=>t.level),[1,1,2,2,2,3,3])
    assert.equal(new Set(items.map(t=>t.unit)).size,7)
    items.forEach(t=>seen.add(t.id))
  }
})

import { tryAlone, toReview } from '../src/engine/progress.ts'
test('using a model is recorded separately and an independent retry clears the suggestion',()=>{
  const p=empty()
  const task='practice-1-3'
  const ok={task,answer:'was',verdict:'correct'}
  p.attempts=[{...ok,support:'model',at:2},{task,answer:'is',verdict:'incorrect',at:1}]
  assert.deepEqual(tryAlone(parseProgress(JSON.stringify(p))),[byTask.get(task)])
  assert.deepEqual(toReview(p),[])
  assert.throws(()=>parseProgress(JSON.stringify({...p,attempts:[{...ok,support:4,at:2}]})))
  p.attempts.unshift({...ok,at:3})
  assert.deepEqual(tryAlone(p),[])
  assert.equal(p.attempts[1].support,'model')
})

import { defencePath, slides } from '../src/engine/presentation.ts'
import { discussion } from '../src/content/discussion.ts'
import { beSentence,compare } from '../src/engine/sentences.ts'
import { degrees } from '../src/content/tables.ts'
test('all short defences use one matching lab and bilingual discussion cues',()=>{
  assert.deepEqual(defencePath(),slides.map((_,i)=>i))
  for(const unit of ids){
    const path=defencePath(unit)
    assert.equal(path.length,9)
    assert.deepEqual(path.map(n=>slides[n].kind),['title','goals','rule','lab','builder','writing','assessment','results','end'])
    assert.equal(slides[path[3]].unit.id,unit)
    for(const index of path){
      const {ask,listen}=discussion(index,unit)
      assert([ask,listen].every(b=>b.en.length>8&&/[а-я]/i.test(b.ru)))
    }
  }
})
test('pair comparison can express equality without a three-way tie and group replies use we',()=>{
  assert.equal(compare([20,20,80],0,degrees[6],1)[1],'Tree A is as tall as Tree B.')
  assert.equal(compare([20,50,80],0,degrees[6],2)[1],'Tree C is taller than Tree B.')
  assert.equal(beSentence('you',true,'Question','there',true).short,"Yes, we were. / No, we weren't.")
})
