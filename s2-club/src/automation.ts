/**
 * API de pilotage exposée sur window.__s2 — utilisée par les scripts de capture et de rendu vidéo
 * (scripts/capture.mjs, scripts/render-video.mjs). Sans effet sur l'utilisation normale.
 */
import { advance } from '@react-three/fiber'
import { useStore } from './state/store'
import { cine, orbitRef, setCineTime } from './three/Scene'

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
  camera(p: [number, number, number], t: [number, number, number], fov = 40) {
    const c = orbitRef.current
    if (!c) return false
    const cam = c.object as import('three').PerspectiveCamera
    cam.position.set(...p); cam.fov = fov; cam.updateProjectionMatrix()
    c.target.set(...t); c.update()
    return true
  },
}
