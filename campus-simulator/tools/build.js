import { welcome } from './build-welcome.js'
import { build } from 'esbuild'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
const admin = process.argv.includes('--local-flight')
const hosted = process.argv.includes('--hosted')
const multiplayer = hosted || process.argv.includes('--room')
const output = multiplayer && !hosted ? '.cache/room' : admin ? '.cache/local-flight' : 'dist'
let file
async function bundle() {
  const result = await build({
    entryPoints: ['src/game.js'],
    bundle: true,
    loader: { '.png': 'dataurl', '.mp3': 'dataurl' },
    define: { HOSTED: String(hosted), LOCAL_ROOM: String(multiplayer), LOCAL_FLIGHT: String(admin) },
    minify: true,
    write: false,
    legalComments: 'inline',
    format: 'iife',
  })
  let font = readFileSync(
    'node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2',
  ).toString('base64')
  const licenses = ['three', '@fontsource-variable/dm-sans']
    .map((pkg) => readFileSync('node_modules/' + pkg + '/LICENSE', 'utf8'))
    .join('\n')
  file = readFileSync('src/page.html', 'utf8')
    .replace('ICON', 'data:image/png;base64,' + readFileSync('src/icon.png').toString('base64'))
    .replace('/*STYLE*/', () => readFileSync('src/ui.css', 'utf8').replace('FONTBASE64', font))
    .replace('/*SCRIPT*/', () => result.outputFiles[0].text.replaceAll('</script', '<\\/script'))
  if (!admin)
    file = file
      .replace('<div id="loading">', () => welcome() + '<div id="loading">')
      .replace(/<button id="fly".*?<\/button>/, '')
      .replace(/<div id="climb"[\s\S]*?<\/div>/, '')
  file = file.replace(
    '</body>',
    () => '<script type="text/plain" id="licenses">' + licenses + '</script></body>',
  )
  mkdirSync(output, { recursive: true })
  writeFileSync(output + '/index.html', file)
  console.log('Built ' + output + '/index.html', file.length)
}
await bundle()
if (process.argv.includes('--serve')) {
  createServer(async (req, res) => {
    if (req.url.startsWith('/favicon')) return res.writeHead(204).end()
    try {
      await bundle()
      res.writeHead(200, { 'content-type': 'text/html', 'cache-control': 'no-store' }).end(file)
    } catch (e) {
      res.writeHead(500).end(String(e))
    }
  }).listen(4173, '127.0.0.1', () => console.log('http://127.0.0.1:4173'))
}
