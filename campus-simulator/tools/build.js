import { build } from 'esbuild'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
let file
async function bundle() {
  const result = await build({
    entryPoints: ['src/game.js'],
    bundle: true,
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
    .replace('/*STYLE*/', () => readFileSync('src/ui.css', 'utf8').replace('FONTBASE64', font))
    .replace('/*SCRIPT*/', () => result.outputFiles[0].text.replaceAll('</script', '<\\/script'))
  file = file.replace(
    '</body>',
    () => '<script type="text/plain" id="licenses">' + licenses + '</script></body>',
  )
  mkdirSync('dist', { recursive: true })
  writeFileSync('dist/index.html', file)
  console.log('Built dist/index.html', file.length)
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
