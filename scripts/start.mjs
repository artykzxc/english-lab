import { createServer } from 'node:http'
import { readFile, mkdir, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join, extname } from 'node:path'
import { execFileSync } from 'node:child_process'
import { localVoice } from './speech.mjs'
import { openDeviceStore } from './device-store.mjs'

export const address = '127.0.0.1'
export const port = 4317
const project=dirname(dirname(fileURLToPath(import.meta.url)))
const web=join(project,'dist')
const home=join(project,'.english-lab','progress.sqlite')
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml',
  '.webp':'image/webp','.woff2':'font/woff2','.pdf':'application/pdf','.txt':'text/plain; charset=utf-8'}

async function api(req,res,store) {
  const reply=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json'}).end(JSON.stringify(body))}
  if(req.headers['x-english-lab']!=='1') return reply(403,{error:'Local app required'})
  if(req.method==='GET') return reply(200,store.read())
  if(req.method!=='PUT'||req.headers['content-type']!=='application/json') return reply(405,{})
  const chunks=[]
  let bytes=0
  for await (const chunk of req) {
    bytes+=chunk.length
    if(bytes>12*1024*1024) return reply(413,{error:'Record too large'})
    chunks.push(chunk)
  }
  try {
    const {revision,data}=JSON.parse(Buffer.concat(chunks).toString('utf8'))
    const saved=store.write(revision,data)
    return saved===null?reply(409,{error:'A newer record exists'}):reply(200,{revision:saved})
  } catch(error) {
    if(error.code?.startsWith('ERR_SQLITE')) throw error
    return reply(400,{error:'Invalid progress record'})
  }
}

export async function serve(portNumber=port,dbPath=home) {
  const files=new Map()
  for(const dir of ['','assets']) {
    for(const file of await readdir(join(web,dir),{withFileTypes:true})){
      if(!file.isFile()||!mime[extname(file.name)]) continue
      const name = (dir ? '/'+dir : '')+'/'+file.name
      files.set(name,join(web,dir,file.name))
    }
  }
  const voice=localVoice(project)
  const index = (await readFile(join(web,'index.html'),'utf8'))
    .replace('<head>','<head><meta name="english-lab-device" content="1">'+(voice.installed?'<meta name="english-lab-voice" content="alba">':''))
  if(dbPath!==':memory:') await mkdir(dirname(dbPath),{recursive:true,mode:0o700})
  const store=openDeviceStore(dbPath)
  const server=createServer(async(req,res)=>{
    const host=address+':'+server.address().port
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('Cross-Origin-Resource-Policy','same-origin')
    res.setHeader('X-Frame-Options','DENY')
    if(req.headers.host!==host || (req.headers.origin && req.headers.origin!=='http://'+host)){
      res.writeHead(403).end()
      return
    }
    try {
      const path=req.url.split('?')[0]
      if (path==='/api/speech') return await voice.handle(req,res)
      if (path==='/api/progress') return await api(req,res,store)
      const route=path==='/'?'/index.html':path
      const file=files.get(route)
      if(!file || !['GET','HEAD'].includes(req.method)) return res.writeHead(404).end()
      const body=route==='/index.html'?index:await readFile(file)
      res.writeHead(200,{'Content-Type':mime[extname(file)]}).end(req.method==='HEAD'?undefined:body)
    } catch {
      if(!res.headersSent)res.writeHead(500)
      res.end()
    }
  })
  server.once('close',()=>{voice.close();store.close()})
  try {
    await new Promise((resolve,reject)=>server.once('error',reject).listen(portNumber,address,resolve))
    return server
  } catch(error) {
    store.close()
    throw error
  }
}
async function prepare() {
  const installed=existsSync(join(project,'node_modules','vite','package.json'))
  if(!installed && existsSync(join(web,'index.html'))) return
  if(!installed) {
    console.log('Первый запуск. Установка пакетов из package-lock.json…')
    execFileSync(process.execPath,[process.env.npm_execpath,'ci','--prefer-offline','--no-audit','--no-fund'],{cwd:project,stdio:'inherit'})
  }
  const {build}=await import('vite')
  await build({root:project,logLevel:'error'})
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const url='http://'+address+':'+port+'/'
  try {
    await prepare()
    await serve()
    console.log('\n  ENGLISH LAB · Academic Edition\n  Откройте '+url+'\n  Данные на этом компьютере: '+home+'\n  Для остановки нажмите Ctrl+C.\n')
  } catch(error) {
    console.error(error.code==='EADDRINUSE' ? 'Порт занят. Проверьте, не запущен ли уже English Lab по адресу '+url : error.message)
    process.exitCode=1
  }
}
