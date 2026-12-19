import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { createInterface } from 'node:readline'

export function localVoice(project) {
  const dir=join(project,'.english-lab','voice')
  const python=join(dir,'env',process.platform==='win32'?'Scripts/python.exe':'bin/python')
  const installed=[python,join(dir,'alba.onnx'),join(dir,'alba.onnx.json')].every(existsSync)
  const requests=[]
  let child, idle
  function close() {
    clearTimeout(idle)
    const active=child
    child=null
    active?.kill()
    for(const entry of requests.splice(0)) {
      clearTimeout(entry.timer)
      entry.fail(Error('Voice unavailable'))
    }
  }
  function start() {
    const worker=spawn(python,['-I',join(project,'scripts/voice.py')],{
      cwd:dir,stdio:['pipe','pipe','ignore'],windowsHide:true,
    })
    child=worker
    const fail=()=>{if(child===worker)close()}
    worker.on('error',fail)
    worker.on('exit',fail)
    worker.stdin.on('error',fail)
    const lines=createInterface({input:worker.stdout})
    lines.on('line',line=>{
      if (child!==worker) return
      const entry=requests.shift()
      if(!entry) return
      clearTimeout(entry.timer)
      if(!requests.length) idle=setTimeout(close,120000)
      if (line) entry.done(Buffer.from(line,'base64'))
      else entry.fail(Error('Unable to pronounce this text'))
    })
  }
  function speak(text,slow) {
    if(!installed||requests.length>4) throw Error('Voice unavailable')
    if(!child)start()
    clearTimeout(idle)
    return new Promise((done,fail)=>{
      requests.push({done,fail,timer:setTimeout(close,12000)})
      child.stdin.write(JSON.stringify({text,slow})+'\n')
    })
  }
  async function handle(req,res) {
    if(!installed||req.method!=='POST'||req.headers['x-english-lab']!=='1'||req.headers['content-type']!=='application/json') {
      return res.writeHead(404).end()
    }
    const chunks=[]
    let bytes=0
    for await(const chunk of req) {
      bytes+=chunk.length
      if(bytes>2048) return res.writeHead(413).end()
      chunks.push(chunk)
    }
    let text,slow
    try { ({text,slow}=JSON.parse(Buffer.concat(chunks).toString('utf8'))) }
    catch {return res.writeHead(400).end()}
    if(typeof text!=='string'||typeof slow!=='boolean'||!/[A-Za-z]/.test(text)||!/^[-A-Za-z0-9.,'’"?! –—/()]{1,300}$/.test(text)){
      return res.writeHead(400).end()
    }
    const wav=await speak(text,slow)
    res.writeHead(200,{'Content-Type':'audio/wav','Content-Length':wav.length}).end(wav)
  }
  return {installed,handle,close}
}
