import { test } from 'node:test'
import assert from 'node:assert/strict'
import { empty, parseProgress } from '../src/engine/storage.ts'
import { changes, corrections, editDraft, saveRevision, versions } from '../src/engine/revisions.ts'
import { writingKey, toReview } from '../src/engine/progress.ts'
import { openDeviceStore } from '../scripts/device-store.mjs'

const original={task:'practice-7-8',at:100,answer:'They was here yesterday.',verdict:'pending'}
const key=writingKey(original)
const v2={at:101,answer:'They were here yesterday.',reason:'The subject is plural.'}
const v3={at:102,answer:'Were they here yesterday?',reason:'В вопросе глагол стоит перед подлежащим.'}
const snapshot={...empty(),attempts:[original],revisions:{[key]:v2}}

test('a single legacy revision survives later versions, a browser draft and a SQLite round trip',()=>{
  const loaded=parseProgress(JSON.stringify(snapshot))
  assert.equal(versions(loaded,original)[1].reason,v2.reason)
  const drafting=editDraft(loaded,original,{answer:'Were they',reason:'Question'})
  assert.deepEqual(parseProgress(JSON.stringify(drafting)),drafting)
  const revised=saveRevision(drafting,original,v3,v3.at)
  assert.equal(revised.revisionDrafts[key],undefined)
  assert.deepEqual(versions(revised,original).slice(1),[v2,v3])
  assert.deepEqual(revised.attempts,loaded.attempts)
  assert.equal(saveRevision(revised,original,v3),revised)
  assert.equal(saveRevision(revised,original,{answer:'A',reason:''}),revised)
  const db=openDeviceStore(':memory:')
  try {
    assert.equal(db.write(0,revised),1)
    assert.deepEqual(db.read().data,revised)
    for(const broken of [
      {...revised,revisions:{[key]:{...v3,earlier:[{...v2,reason:'x'.repeat(181)}]}}},
      {...revised,revisions:{[key]:{...v3,earlier:[v3]}}},
      {...revised,revisions:{[key]:{...v3,earlier:[{...v2,earlier:[v2]}]}}},
      {...revised,revisionDrafts:{missing:{answer:'x',reason:''}}},
      {...revised,reflections:{[key]:'Wrong record type'}},
      {...revised,attempts:[{...original,reason:'x'.repeat(181)}]},
    ]) assert.throws(()=>db.write(1,broken))
    assert.deepEqual(db.read().data,revised)
  } finally {db.close()}
})

test('aligned edits preserve exact contractions, punctuation, repeated words and spacing',()=>{
  const before="She  said, ‘I didn't go.’"
  const after='She said, ‘I did go!’'
  const result=changes(before,after)
  const restore=rows=>rows.map(r=>r.leading+r.word).join('')
  assert.equal(restore(result.before),before)
  assert.equal(restore(result.after),after)
  assert.deepEqual(result.after.filter(r=>r.changed).map(r=>r.word),['did','!'])
  const repeated=changes('They had had time.','They had time.')
  assert.equal(repeated.before.filter(x=>x.changed).length,1)
  assert.equal(repeated.after.filter(x=>x.changed).length,0)
})

test('only the first later success pairs with a mistake, and subsequent slips reopen a task',()=>{
  const bad={task:'practice-7-5',answer:'We was happy.',verdict:'incorrect'}
  const ok={...bad,answer:'We were happy.',verdict:'correct'}
  const p={...empty(),attempts:[bad,ok,ok,bad,bad].map((r,i)=>({...r,at:6-i}))}
  p.reflections={[writingKey(p.attempts[0])]:'Look at the subject.'}
  const restored=parseProgress(JSON.stringify(p))
  assert.deepEqual(corrections(restored).map(r=>[r.original.at,r.fixed?.at]),[[6,undefined],[3,4],[2,4]])
  assert.equal(toReview(restored).length,1)
  assert.throws(()=>parseProgress(JSON.stringify({...p,reflections:{[writingKey(p.attempts[1])]:'bad'}})))
})
