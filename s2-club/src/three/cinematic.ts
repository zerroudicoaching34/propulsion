import * as THREE from 'three'
import type { DerivedBuilding } from '../engine/building'

export interface Sequence { id: string; t0: number; t1: number; title: string; subtitle?: string }

export const DURATION = 120

export const SEQUENCES: Sequence[] = [
  { id: 'ext', t0: 0, t1: 10, title: 'S² Private Members Club', subtitle: 'Smart & Strong' },
  { id: 'stairs', t0: 10, t1: 20, title: 'Accès sécurisé', subtitle: 'Escalier, palier, badge' },
  { id: 'reveal', t0: 20, t1: 35, title: 'Le plateau sportif', subtitle: '16 × 13,28 m' },
  { id: 'lower', t0: 35, t1: 50, title: 'S² Lower Body Lab', subtitle: 'Pendulum Squat · Animal Leg Press · Torture Hip Thrust' },
  { id: 'upper', t0: 50, t1: 65, title: 'S² Chest & Back Lab', subtitle: 'PRIME Incline Press · Seated Row · Pulldown · H-129' },
  { id: 'free', t0: 65, t1: 80, title: 'Charges libres & poulies', subtitle: 'Racks · haltères · zone centrale' },
  { id: 'perf', t0: 80, t1: 95, title: 'S² Performance', subtitle: 'Ergomètres · préparation physique · HYROX' },
  { id: 'annex', t0: 95, t1: 110, title: 'Vestiaires · Bureau · Propulsion Academy' },
  { id: 'aerial', t0: 110, t1: 120, title: 'Smart & Strong', subtitle: 'La force a son élégance.' },
]

type K = { t: number; p: [number, number, number]; l: [number, number, number] }

/** Images clés de caméra (position p, cible l) calées sur la géométrie dérivée du bâtiment. */
export function keyframes(b: DerivedBuilding): K[] {
  const ff = b.stair.floorToFloor
  const s = b.stair
  const L = b.params.length, W = b.params.width
  const door = b.doors.find((d) => d.id === 'door-ext')!
  const dx = (door.from + door.to) / 2
  const zl = (s.lowerFlight.z0 + s.lowerFlight.z1) / 2, zu = (s.upperFlight.z0 + s.upperFlight.z1) / 2
  const ey = 1.6
  return [
    { t: 0, p: [W / 2 + 18, 9, L + 22], l: [W / 2, 0, L / 2] },
    { t: 6, p: [W / 2 + 6, 3, L + 14], l: [W / 2 + 1, 0.5, L] },
    { t: 10, p: [dx, -ff + 1.7, L + 5.5], l: [dx, -ff + 1.5, L] },
    { t: 12, p: [dx, -ff + 1.65, L - 0.35], l: [s.midLanding.x0, -ff / 2 + 1.0, zl] },
    { t: 14.5, p: [(s.lowerFlight.x0 + s.lowerFlight.x1) / 2, -ff * 0.73 + ey, zl], l: [W, -ff / 2 + ey, zl] },
    { t: 16.2, p: [s.midLanding.x0 + 0.45, -ff / 2 + ey, zl], l: [s.midLanding.x0 + 0.45, -ff / 2 + ey, s.core.z0 - 2] },
    { t: 17.2, p: [s.midLanding.x0 + 0.4, -ff / 2 + ey, zu], l: [s.upperFlight.x0, 0.9, zu] },
    { t: 18.8, p: [(s.upperFlight.x0 + s.upperFlight.x1) / 2, -ff * 0.27 + ey, zu], l: [s.core.x0 - 2, ey, zu] },
    { t: 20.3, p: [s.core.x0 + 0.6, ey, zu], l: [s.core.x0 - 4, ey, zu - 0.2] },
    { t: 23, p: [s.core.x0 - 1.4, 2.0, zu - 0.4], l: [6, 1.2, 10] },
    { t: 29, p: [8.8, 3.1, 15.9], l: [4, 0.8, 7] },
    { t: 35, p: [14.5, 3.2, 6.2], l: [5, 0.8, 12] },
    { t: 39, p: [6.6, 1.9, 5.6], l: [3.6, 0.9, 8] },
    { t: 45, p: [6.6, 1.8, 10.5], l: [3.4, 0.8, 12] },
    { t: 50, p: [6.2, 2.0, 15.0], l: [3.6, 0.9, 11] },
    { t: 54, p: [6.0, 1.9, 13.0], l: [8.6, 0.9, 13.5] },
    { t: 59, p: [6.2, 1.9, 9.0], l: [8.6, 1.0, 9.0] },
    { t: 65, p: [10.3, 2.1, 9.0], l: [12.0, 1.1, 6.2] },
    { t: 69, p: [5.5, 2.2, 12.8], l: [0.6, 1.2, 11.0] },
    { t: 74, p: [5.0, 1.9, 13.5], l: [5.0, 1.0, 17.2] },
    { t: 80, p: [3.4, 2.4, 13.9], l: [0.5, 1.0, 16.4] },
    { t: 84, p: [10.4, 2.0, 7.2], l: [13.5, 1.0, 9.5] },
    { t: 89, p: [10.4, 2.0, 11.2], l: [14.5, 0.9, 13.2] },
    { t: 95, p: [12.4, 2.3, 6.0], l: [15.8, 1.6, 7.8] },
    { t: 98, p: [8.0, 1.7, 5.0], l: [7.2, 1.4, 3.0] },
    { t: 101, p: [6.6, 1.65, 3.4], l: [6.6, 1.2, 0.6] },
    { t: 103, p: [6.6, 1.7, 4.6], l: [3.6, 1.3, 4.0] },
    { t: 105.5, p: [3.6, 1.65, 3.3], l: [3.8, 1.0, 0.6] },
    { t: 108, p: [3.6, 1.7, 4.7], l: [1.6, 1.1, 2.4] },
    { t: 110, p: [6, 9, 18], l: [8, 0, 10] },
    { t: 115, p: [W / 2 + 9, 24, L + 10], l: [W / 2, 0, L / 2] },
    { t: 120, p: [W / 2 + 3, 30, L + 5], l: [W / 2, 0, L / 2] },
  ]
}

export function makePath(b: DerivedBuilding) {
  const k = keyframes(b)
  const pos = new THREE.CatmullRomCurve3(k.map((x) => new THREE.Vector3(...x.p)), false, 'centripetal')
  const look = new THREE.CatmullRomCurve3(k.map((x) => new THREE.Vector3(...x.l)), false, 'centripetal')
  return {
    sample(t: number) {
      const tt = THREE.MathUtils.clamp(t, 0, DURATION)
      let i = 0
      while (i < k.length - 2 && k[i + 1].t <= tt) i++
      const frac = (tt - k[i].t) / (k[i + 1].t - k[i].t || 1)
      const u = (i + frac) / (k.length - 1)
      return { p: pos.getPoint(u), l: look.getPoint(u) }
    },
  }
}

export const sequenceAt = (t: number) => SEQUENCES.find((s) => t >= s.t0 && t < s.t1) ?? SEQUENCES[SEQUENCES.length - 1]
