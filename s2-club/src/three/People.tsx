import { Html } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import type { Analysis } from '../engine/analysis'
import type { DerivedBuilding } from '../engine/building'
import { Grid } from '../engine/geometry'
import type { PeopleScenario } from '../state/store'

const DEG = Math.PI / 180
const mats = {
  coach: new THREE.MeshStandardMaterial({ color: '#C8A66B', roughness: 0.5, metalness: 0.3 }),
  client: new THREE.MeshStandardMaterial({ color: '#cfc8bb', roughness: 0.6 }),
  member: new THREE.MeshStandardMaterial({ color: '#7d6a96', roughness: 0.55 }),
}

/** Silhouette schématique proportionnée à la taille (proportions anthropométriques moyennes). */
export function Mannequin({ h, x, z, ry = 0, kind, label }: { h: number; x: number; z: number; ry?: number; kind: keyof typeof mats; label?: string }) {
  const m = mats[kind]
  const head = h * 0.13, leg = h * 0.47, torso = h * 0.3, sh = h * 0.13
  return (
    <group position={[x, 0, z]} rotation={[0, ry, 0]}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * sh * 0.35, leg / 2, 0]} material={m} castShadow>
          <capsuleGeometry args={[h * 0.035, leg - h * 0.07, 4, 10]} />
        </mesh>
      ))}
      <mesh position={[0, leg + torso / 2, 0]} material={m} castShadow>
        <capsuleGeometry args={[sh * 0.75, torso - sh * 0.8, 4, 12]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * sh * 1.05, leg + torso * 0.45, 0.02]} rotation={[0.15, 0, s * 0.08]} material={m} castShadow>
          <capsuleGeometry args={[h * 0.028, h * 0.33, 4, 8]} />
        </mesh>
      ))}
      <mesh position={[0, h - head / 2, 0]} material={m} castShadow>
        <sphereGeometry args={[head / 2, 16, 12]} />
      </mesh>
      {label && (
        <Html position={[0, h + 0.18, 0]} center distanceFactor={12} style={{ pointerEvents: 'none' }}>
          <div className="s2-label">{label}</div>
        </Html>
      )}
    </group>
  )
}

/** Points libres sur une trame, triés par proximité d'un centre — pour poser des groupes sans tricher. */
function freeSpots(b: DerivedBuilding, a: Analysis, spacing: number, center: { x: number; z: number }, n: number, zones: boolean) {
  const g = new Grid(b.plateau, 0.1)
  for (const ge of a.geoms) g.paintConvex(zones ? ge.zone : ge.foot, 1)
  g.paintRect(b.corridor, 1)
  g.paintRect({ x0: b.stair.core.x0 - 0.3, z0: b.stair.core.z0 - 0.3, x1: b.stair.core.x1, z1: b.stair.core.z1 }, 1)
  const spots: { x: number; z: number; d: number }[] = []
  for (let z = b.plateau.z0 + 0.45; z < b.plateau.z1 - 0.3; z += spacing) {
    for (let x = b.plateau.x0 + 0.45; x < b.plateau.x1 - 0.3; x += spacing) {
      let ok = true
      for (let dz = -0.3; dz <= 0.3 && ok; dz += 0.1) for (let dx = -0.3; dx <= 0.3 && ok; dx += 0.1) {
        const i = Math.floor((x + dx - g.bounds.x0) / g.res), j = Math.floor((z + dz - g.bounds.z0) / g.res)
        if (i < 0 || j < 0 || i >= g.nx || j >= g.nz || g.cells[j * g.nx + i]) ok = false
      }
      if (ok) spots.push({ x, z, d: Math.hypot(x - center.x, z - center.z) })
    }
  }
  return spots.sort((p, q) => p.d - q.d).slice(0, n)
}

function stationPoint(a: Analysis, uid: string, side: 'user' | 'coach') {
  const g = a.geoms.find((x) => x.item.uid === uid && x.item.state === 'deployed')
  if (!g) return null
  const r = g.item.rot * DEG
  // repère local → monde (cf. geometry.rotate)
  const toW = (lx: number, lz: number) => ({ x: g.item.x + lx * Math.cos(r) - lz * Math.sin(r), z: g.item.z + lx * Math.sin(r) + lz * Math.cos(r) })
  const p = side === 'user' ? toW(0, g.L / 2 + 0.35) : toW(g.W / 2 + Math.min(0.35, g.clearance.right * 0.7), g.L / 2 + 0.2)
  return { ...p, ry: -g.item.rot * DEG + Math.PI }
}

export function People({ scenario, b, a }: { scenario: PeopleScenario; b: DerivedBuilding; a: Analysis }) {
  const people = useMemo(() => {
    const out: { h: number; x: number; z: number; ry: number; kind: keyof typeof mats; label?: string }[] = []
    const heights = [1.5, 1.65, 1.8, 1.95, 2.1]
    const c = a.surfaces.idleCentral
    const center = { x: (c.x0 + c.x1) / 2, z: (c.z0 + c.z1) / 2 }
    if (scenario === 'heights') {
      const spots = freeSpots(b, a, 0.8, center, 5, false)
      spots.forEach((s, i) => out.push({ h: heights[i], x: s.x, z: s.z, ry: 0, kind: 'member', label: `${heights[i].toFixed(2).replace('.', ',')} m` }))
    }
    if (scenario === 'coaching') {
      const stations = ['prime-xp139#1', 'prime-p120#1', 'watson-legpress#1', 'cable#1']
      stations.forEach((uid, i) => {
        const u = stationPoint(a, uid, 'user'), co = stationPoint(a, uid, 'coach')
        if (u) out.push({ h: heights[(i + 1) % 5], x: u.x, z: u.z, ry: u.ry, kind: 'client' })
        if (co) out.push({ h: heights[(i + 2) % 5], x: co.x, z: co.z, ry: co.ry, kind: 'coach', label: i === 0 ? 'Coach' : undefined })
      })
    }
    if (scenario === 'members') {
      const stations = ['prime-xp139#1', 'prime-p127#1', 'prime-row#1', 'newtech-hipthrust#1', 'curvedtm#1', 'rack#1', 'cable#2', 'prime-h129#1']
      stations.forEach((uid, i) => {
        const u = stationPoint(a, uid, 'user')
        if (u) out.push({ h: heights[i % 5], x: u.x, z: u.z, ry: u.ry, kind: 'member' })
      })
    }
    if (scenario === 'group10' || scenario === 'training15') {
      const n = scenario === 'group10' ? 10 : 15
      const spots = freeSpots(b, a, 1.25, center, n, false)
      spots.forEach((s, i) => out.push({ h: heights[i % 5], x: s.x, z: s.z, ry: Math.atan2(center.x - s.x, center.z - s.z), kind: i === 0 ? 'coach' : 'member', label: i === 0 ? 'Coach' : undefined }))
    }
    return out
  }, [scenario, b, a])
  if (scenario === 'none') return null
  return <group>{people.map((p, i) => <Mannequin key={i} {...p} />)}</group>
}

/** Nombre de personnes effectivement posées (≥ 0,60 m de diamètre libre) pour un scénario de groupe. */
export function groupCapacity(b: DerivedBuilding, a: Analysis, spacing = 1.25) {
  const c = a.surfaces.idleCentral
  return freeSpots(b, a, spacing, { x: (c.x0 + c.x1) / 2, z: (c.z0 + c.z1) / 2 }, 200, false).length
}

