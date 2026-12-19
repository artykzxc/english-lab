import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'

export async function withApp(run) {
  const base = '/english-lab/'
  const root = resolve('dist')
  const server = createServer(async (req,res) => {
    const url = new URL(req.url, 'http://localhost')
    const file = resolve(root, url.pathname.slice(base.length) || 'index.html')
    const mime = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.webp':'image/webp', '.svg':'image/svg+xml', '.pdf':'application/pdf'}
    try {
      if (!url.pathname.startsWith(base) || !file.startsWith(root+sep)) throw Error()
      const data = await readFile(file)
      res.setHeader('Content-Type',mime[extname(file)] || 'application/octet-stream')
      res.end(data)
    } catch { res.writeHead(404).end() }
  })
  await new Promise((resolve,reject) => server.once('error',reject).listen(0,'127.0.0.1',resolve))
  let browser
  try {
    const executablePath = process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)
    browser = await chromium.launch({executablePath})
    await run(browser, 'http://127.0.0.1:' + server.address().port + base)
  } finally {
    await browser?.close()
    server.close()
  }
}
