/**
 * API de pilotage exposée sur window.__s2 — utilisée par les scripts de capture et de rendu vidéo
 * (scripts/capture.mjs, scripts/render-video.mjs). Sans effet sur l'utilisation normale.
 */
import { advance } from '@react-three/fiber'
import { useStore } from './state/store'
import { cine, orbitRef, setCineTime } from './three/Scene'
import { sequenceAt } from './three/cinematic'

declare global { interface Window { __s2: unknown } }

window.__s2 = {
  store: useStore,
  setCineTime,
  cine,
  /** Rend une image (mode manuel) puis attend que le navigateur l'affiche. */
  async frame(t?: number) {
    if (t !== undefined) setCineTime(t)
    advance(performance.now(), true)
    advance(performance.now(), true)
    await new Promise((r) => requestAnimationFrame(() => r(null)))
  },
  manual(on: boolean) { useStore.setState({ manualFrames: on }) },
  /**
   * Image de la cinématique au temps t, composée avec les bandes et les titres (mêmes règles que
   * CinematicOverlay), lue directement sur le canvas WebGL — bien plus rapide qu'une capture d'écran.
   */
  frameImage(t: number, quality = 0.9) {
    setCineTime(t)
    advance(performance.now(), true)
    const src = document.querySelector('canvas') as HTMLCanvasElement
    const W = src.width, H = src.height
    const cv = document.createElement('canvas')
    cv.width = W; cv.height = H
    const c = cv.getContext('2d')!
    c.drawImage(src, 0, 0)
    c.fillStyle = '#000'
    c.fillRect(0, 0, W, H * 0.09); c.fillRect(0, H * 0.91, W, H * 0.09)
    const s = sequenceAt(t)
    const local = t - s.t0
    const big = s.id === 'ext' || s.id === 'aerial'
    const hold = big ? s.t1 - s.t0 - 0.6 : 4.2
    const cl = (v: number) => Math.max(0, Math.min(1, v))
    const a = cl(local / 0.9) * cl((hold - local) / 0.8 + 1)
    if (a > 0.001) {
      c.save()
      c.globalAlpha = a
      const dy = (1 - cl(local / 0.9)) * 12 * (H / 720)
      const k = H / 720
      const sp = (ctx: CanvasRenderingContext2D, px: number) => { if ('letterSpacing' in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = `${px}px` }
      c.textAlign = 'center'; c.textBaseline = 'alphabetic'
      c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 12 * k
      let y = big ? H * 0.36 + dy : H * 0.87 - 22 * k + dy
      if (big) {
        const r = 40 * k, cx = W / 2, cy = y + r
        c.strokeStyle = '#C8A66B'; c.lineWidth = 1.6 * k
        c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke()
        c.fillStyle = '#C8A66B'
        c.font = `500 ${44 * k}px Montserrat`; c.fillText('S', cx - 4 * k, cy + 15 * k)
        c.font = `600 ${18 * k}px Montserrat`; c.fillText('2', cx + 17 * k, cy - 8 * k)
        y = cy + r + 50 * k
      }
      const tSize = (big ? 36 : 24) * k
      c.font = `600 ${tSize}px Montserrat`; sp(c, tSize * 0.22); c.fillStyle = '#EFE8DB'
      c.fillText(s.title.toUpperCase(), W / 2, y)
      if (s.subtitle) {
        const st = 14 * k
        c.font = `500 ${st}px Montserrat`; sp(c, st * 0.3); c.fillStyle = '#C8A66B'
        c.fillText(s.subtitle, W / 2, y + tSize * 0.95)
      }
      c.restore()
    }
    return cv.toDataURL('image/jpeg', quality)
  },
  camera(p: [number, number, number], t: [number, number, number], fov = 40) {
    const c = orbitRef.current
    if (!c) return false
    const cam = c.object as import('three').PerspectiveCamera
    cam.position.set(...p); cam.fov = fov; cam.updateProjectionMatrix()
    c.target.set(...t); c.update()
    return true
  },
}
