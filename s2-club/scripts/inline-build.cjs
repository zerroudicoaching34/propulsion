/**
 * Produit une version « un seul fichier » de l'application (JS, CSS et polices intégrés) à partir de dist/,
 * pour l'héberger là où seuls des fichiers HTML autonomes sont acceptés.
 *   npm run build && node scripts/inline-build.cjs dist/s2-club-standalone.html [--fragment]
 * --fragment : sans <!doctype>/<html>/<head>/<body> (hébergeurs qui ajoutent leur propre squelette).
 */
const fs = require('node:fs')
const path = require('node:path')
const dist = path.resolve(__dirname, '..', 'dist')
const out = path.resolve(process.argv[2] || path.join(dist, 's2-club-standalone.html'))
const fragment = process.argv.includes('--fragment')
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const jsFile = html.match(/<script type="module" crossorigin src="\.\/(assets\/[^"]+\.js)"><\/script>/)[1]
const cssFile = html.match(/<link rel="stylesheet" crossorigin href="\.\/(assets\/[^"]+\.css)">/)[1]
let css = fs.readFileSync(path.join(dist, cssFile), 'utf8')
css = css.replace(/url\((?:\.\/|\/)?([^)'"]*?\.ttf)\)/g, (_, f) => {
  const file = path.join(dist, 'assets', path.basename(f))
  return `url(data:font/ttf;base64,${fs.readFileSync(file).toString('base64')})`
})
const js = fs.readFileSync(path.join(dist, jsFile), 'utf8').replace(/<\/script/gi, '<\\/script')
const head = '<title>S² Private Members Club</title>\n<meta name="description" content="Maquette 3D interactive du club Smart &amp; Strong">\n'
const body = `<style>${css}</style>\n<div id="root"></div>\n<script type="module">${js}</script>\n`
const doc = fragment ? head + body : `<!doctype html><html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">${head}</head><body>${body}</body></html>`
fs.writeFileSync(out, doc)
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2), 'Mo')
