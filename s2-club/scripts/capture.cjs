/**
 * Captures haute définition (PNG) de vues prédéfinies, lues directement sur le canvas WebGL.
 *   npm run build && npx vite preview --port 4173 &
 *   node scripts/capture.cjs --out captures --width 1920 --height 1080
 */
const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d }
const OUT = path.resolve(arg('out', 'captures')), W = +arg('width', 1920), H = +arg('height', 1080), URL = arg('url', 'http://localhost:4173/')
const only = arg('only', '')

const SHOTS = [
  { id: '01-vue-aerienne-A', cfg: 'A', view: {}, p: [19, 16, 23], t: [8, 0, 9.5], fov: 40 },
  { id: '02-vue-dessus-A', cfg: 'A', view: { clearances: true }, p: [8, 34, 8.66], t: [8, 0, 8.64], fov: 32 },
  { id: '03-lower-body-lab', cfg: 'A', view: {}, p: [6.7, 2.6, 4.9], t: [3.6, 0.6, 9.5], fov: 55 },
  { id: '04-chest-back-lab', cfg: 'A', view: {}, p: [5.2, 2.4, 16.2], t: [8.6, 0.6, 11.5], fov: 55 },
  { id: '05-performance-ergometres', cfg: 'A', view: {}, p: [10.4, 2.5, 6.0], t: [14.2, 0.6, 11.5], fov: 58 },
  { id: '06-charges-libres', cfg: 'A', view: {}, p: [5.2, 2.2, 14.4], t: [0.3, 1.0, 10.5], fov: 58 },
  { id: '07-entree-escalier', cfg: 'A', view: { ceiling: true }, p: [9.6, 1.75, 12.2], t: [11.6, 1.2, 16.2], fov: 64 },
  { id: '08-vestiaire', cfg: 'A', view: { ceiling: true }, p: [7.9, 1.65, 3.75], t: [6.4, 1.0, 0.8], fov: 72 },
  { id: '09-propulsion-academy', cfg: 'A', view: { ceiling: true }, p: [5.6, 1.7, 3.55], t: [3.9, 0.9, 0.6], fov: 72 },
  { id: '10-occupation-4-coachs-4-clients', cfg: 'A', view: { people: 'coaching' }, p: [-4, 14, 22], t: [7, 0, 10], fov: 40 },
  { id: '11-configuration-C-groupe', cfg: 'C', view: { people: 'group10', clearances: true }, p: [-4, 14, 22], t: [7, 0, 10], fov: 40 },
  { id: '12-vue-eclatee', cfg: 'A', view: { exploded: true }, p: [21, 15, 22], t: [8, 2, 9], fov: 42 },
  { id: '13-exterieur', cfg: 'A', view: { exterior: true }, p: [26, 3, 34], t: [9, 1.5, 15], fov: 40 },
]

;(async () => {
  fs.mkdirSync(OUT, { recursive: true })
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  for (const s of SHOTS.filter((x) => !only || only.split(',').includes(x.id))) {
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
    const view = Object.assign({ ceiling: false, roof: false, partitions: true, clearances: false, labels: false, exploded: false, exterior: false, people: 'none', eyeHeight: 1.65, quality: 'high' }, s.view)
    await page.addInitScript(([v, cfg]) => localStorage.setItem('s2-club-v1', JSON.stringify({ state: { view: v, activeId: cfg }, version: 0 })), [view, s.cfg])
    await page.goto(URL, { waitUntil: 'load' })
    await page.waitForFunction(() => window.__s2 && document.querySelector('canvas'), null, { timeout: 90000 })
    await page.waitForTimeout(4000)
    await page.evaluate(() => window.__s2.manual(true))
    await page.waitForTimeout(300)
    await page.evaluate(([p, t, f]) => window.__s2.camera(p, t, f), [s.p, s.t, s.fov])
    const url = await page.evaluate(async () => {
      for (let i = 0; i < 10; i++) { await window.__s2.frame(); if (i % 5 === 0) await new Promise((r) => setTimeout(r, 50)) }
      return document.querySelector('canvas').toDataURL('image/png')
    })
    fs.writeFileSync(path.join(OUT, `${s.id}.png`), Buffer.from(url.split(',')[1], 'base64'))
    console.log('✓', s.id)
    await page.close()
  }
  await browser.close()
})()
