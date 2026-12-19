import type { Progress } from './model.ts'
import { loadProgress, parseProgress, saveProgress, storageKey } from './storage.ts'

export type DiskState = 'browser' | 'ready' | 'saving' | 'error' | 'conflict'
const headers = { 'X-English-Lab':'1', 'Content-Type':'application/json' }
const pendingKey = storageKey+'.pending'

function pending(revision?:number) {
  try {
    if (revision===undefined) localStorage.removeItem(pendingKey)
    else localStorage.setItem(pendingKey,String(revision))
  } catch { /* The disk copy is still usable if browser storage is disabled. */ }
}

// Serialize writes, keeping only the latest snapshot while a request is in flight.
export class DeviceWriter {
  private revision:number
  private queued?:Progress
  private busy=false
  private conflict=false
  constructor(revision:number) { this.revision=revision }

  async save(data:Progress,report:(state:DiskState)=>void) {
    if (this.conflict) return
    this.queued=data
    pending(this.revision)
    if (this.busy) return
    this.busy=true
    report('saving')
    try {
      while(this.queued) {
        const body=JSON.stringify({revision:this.revision,data:this.queued})
        this.queued=undefined
        const response=await fetch('/api/progress',{
          method:'PUT',headers,body,keepalive:body.length<18000,signal:AbortSignal.timeout(5000),
        })
        if (response.status===409) {
          this.conflict=true
          pending()
          report('conflict')
          return
        }
        if (!response.ok) throw Error('Storage unavailable')
        const {revision}=await response.json()
        if (!Number.isSafeInteger(revision)) throw Error('Invalid disk response')
        this.revision=revision
        if (this.queued) pending(this.revision)
      }
      pending()
      report('ready')
    } catch {
      report('error')
    } finally { this.busy=false }
  }
}

export type InitialState = ReturnType<typeof loadProgress> & {writer?:DeviceWriter; disk:DiskState; dirty?:boolean}

export async function initialise():Promise<InitialState> {
  const local=loadProgress()
  if (!document.querySelector('meta[name="english-lab-device"]')) return {...local,disk:'browser'}
  try {
    const response = await fetch('/api/progress',{headers,signal:AbortSignal.timeout(4500)})
    if (!response.ok) throw Error('Storage unavailable')
    const {revision,data}=await response.json()
    if (!Number.isSafeInteger(revision)) throw Error('Invalid revision')
    const writer=new DeviceWriter(revision)
    let unsaved=false
    let cached=false
    try {
      cached=!!localStorage.getItem(storageKey) && !local.warning
      unsaved=cached && localStorage.getItem(pendingKey)===String(revision)
    } catch { /* The local server can work on its own. */ }
    if (data===null || unsaved) return {...local,disk:'ready',writer,dirty:cached}
    const checked=parseProgress(JSON.stringify(data))
    pending()
    saveProgress(checked)
    return {data:checked,disk:'ready',writer,warning:''}
  } catch {
    return {...local,disk:'error'}
  }
}
