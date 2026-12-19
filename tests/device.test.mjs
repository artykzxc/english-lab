import test from 'node:test'
import assert from 'node:assert/strict'
import { openDeviceStore } from '../scripts/device-store.mjs'
import { empty } from '../src/engine/storage.ts'
import { DeviceWriter } from '../src/engine/device.ts'

test('local database persists a validated record, rejects stale writes and bad data',()=>{
  const db=openDeviceStore(':memory:')
  try {
    const first=empty()
    assert.deepEqual(db.read(),{revision:0,data:null})
    assert.equal(db.write(0,first),1)
    assert.equal(db.write(0,first),1)
    const second={...first,done:['1-Learn']}
    assert.equal(db.write(1,second),2)
    assert.equal(db.write(1,first),null)
    assert.throws(()=>db.write(2,{...second,version:44}))
    assert.deepEqual(db.read(),{revision:2,data:second})
  } finally {db.close()}
})

test('rapid changes coalesce and keep only the newest draft',async t=>{
  const calls=[]
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    const {data,revision}=JSON.parse(options.body)
    calls.push([revision,data.settings.teacher])
    return Response.json({revision:revision+1})
  })
  const writer=new DeviceWriter(3)
  const data=empty()
  const states=[]
  const report=s=>states.push(s)
  const first=writer.save(data,report)
  for(const teacher of ['A','AB','ABC']) void writer.save({...data,settings:{...data.settings,teacher}},report)
  await first
  assert.deepEqual(calls,[[3,''],[4,'ABC']])
  assert.deepEqual(states,['saving','ready'])
})

test('a stale tab suspends server writes after a conflict',async t=>{
  const mock=t.mock.method(globalThis,'fetch',async()=>Response.json({},{status:409}))
  const writer=new DeviceWriter(1)
  const states=[]
  await writer.save(empty(),s=>states.push(s))
  await writer.save(empty(),s=>states.push(s))
  assert.equal(mock.mock.callCount(),1)
  assert.deepEqual(states,['saving','conflict'])
})
