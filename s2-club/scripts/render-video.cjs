/**
 * Rendu image par image de la visite cinématique en MP4 (Playwright + FFmpeg).
 *   npm run build && npx vite preview --port 4173 &
 *   node scripts/render-video.cjs --out captures/s2-visite.mp4 --fps 24 --width 1280 --height 720 --workers 3 --quality low
 * Le temps de la cinématique est piloté image par image (window.__s2.setCineTime) : le résultat est
 * reproductible et indépendant de la puissance de la machine.
 */
const { chromium } = require('playwright')
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d }
const URL = arg('url', 'http://localhost:4173/')
const FPS = +arg('fps', 24), W = +arg('width', 1280), H = +arg('height', 720)
const WORKERS = +arg('workers', 2), QUALITY = arg('quality', 'low')
const OUT = path.resolve(arg('out', 'captures/s2-visite-cinematique.mp4'))
const FRAMES = path.resolve(arg('frames', 'captures/frames'))
const DURATION = +arg('duration', 120)
const total = Math.round(DURATION * FPS)

async function worker(id, from, to) {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const page = await browser.newPage({ viewport: { width: W, height: H } })
  await page.addInitScript((q) => localStorage.setItem('s2-club-v1', JSON.stringify({ state: { view: { ceiling: false, roof: false, partitions: true, clearances: false, labels: false, exploded: false, exterior: false, people: 'none', eyeHeight: 1.65, quality: q } }, version: 0 })), QUALITY)
  await page.goto(URL, { waitUntil: 'load' })
  await page.waitForFunction(() => window.__s2, null, { timeout: 90000 })
  await page.evaluate(() => {
    window.__s2.store.getState().setTab('animation')
    const b = [...document.querySelectorAll('button')].find((x) => x.title === 'Masquer le panneau'); b && b.click()
  })
  await page.waitForTimeout(5000)
  await page.evaluate(() => window.__s2.manual(true))
  await page.waitForTimeout(500)
  await page.addStyleTag({ content: '[data-ui="panel-open"]{display:none!important}' })
  for (let f = from; f < to; f++) {
    const file = path.join(FRAMES, `${String(f).padStart(5, '0')}.jpg`)
    if (fs.existsSync(file)) continue
    await page.evaluate((t) => window.__s2.frame(t), f / FPS)
    await page.screenshot({ path: file, type: 'jpeg', quality: 90, timeout: 120000 })
    if (f % 48 === 0) console.log(`[w${id}] ${f}/${total}`)
  }
  await browser.close()
}

;(async () => {
  fs.mkdirSync(FRAMES, { recursive: true })
  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  const per = Math.ceil(total / WORKERS)
  await Promise.all(Array.from({ length: WORKERS }, (_, i) => worker(i, i * per, Math.min(total, (i + 1) * per))))
  execFileSync('ffmpeg', ['-y', '-framerate', String(FPS), '-i', path.join(FRAMES, '%05d.jpg'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], { stdio: 'inherit' })
  console.log('Vidéo :', OUT)
})()
