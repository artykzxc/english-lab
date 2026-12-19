import { build } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

// A classroom copy must run from a USB drive without a server or a network.
const result = await build({
  logLevel:'error',
  build: {
    write:false, copyPublicDir:false, cssCodeSplit:false,
    modulePreload:false, assetsInlineLimit:()=>true,
    rolldownOptions:{output:{codeSplitting:false}},
  },
})
const outputs = Array.isArray(result)?result.flatMap(r=>r.output):result.output
const chunks = outputs.filter(file=>file.type==='chunk')
const styles = outputs.filter(file=>file.fileName.endsWith('.css'))
if(chunks.length!==1||styles.length!==1) throw Error('Expected one JavaScript file and one stylesheet.')
const assets = {
  'book.svg':'image/svg+xml',
  'oxford.webp':'image/webp',
  'English-Lab-Workbook.pdf':'application/pdf',
}
let extras = ''
let icon = ''
for(const [name,mime] of Object.entries(assets)) {
  const bytes = await readFile('public/'+name)
  const uri = 'data:'+mime+';base64,'+bytes.toString('base64')
  if(name==='book.svg') icon=uri
  extras += '<script type="application/octet-stream" id="asset-'+name+'">'+uri+'</script>\n'
}
const notices = await readFile('public/THIRD-PARTY-NOTICES.txt','utf8')
const script = chunks[0].code.replace(/<\/script/gi,'<\\/script')
const css = styles[0].source.toString()
if (/url\((?!["']?(data:|%23|#))/i.test(css)) throw Error('Styles still reference external files.')
const html = (await readFile('index.html','utf8'))
  .replace('./book.svg',icon)
  .replace('</head>',()=>'<style>'+css+'</style></head>')
  .replace('<script type="module" src="./src/main.tsx"></script>',()=>extras+
    '<script type="text/plain" id="third-party-notices">'+notices+'</script>\n<script type="module">'+script+'</script>')
await mkdir('offline',{recursive:true})
await writeFile('offline/English-Lab.html',html)
console.log('Offline classroom copy · offline/English-Lab.html · '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB')
