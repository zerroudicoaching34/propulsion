import { useMemo, type JSX } from 'react'
import * as THREE from 'three'
import type { DerivedBuilding, Door } from '../engine/building'
import type { Rect } from '../engine/geometry'
import { Box, Static, Tube, worldBox } from './kit'
import { M, mat, textTexture, type MatKey } from './materials'

const PLANE = new THREE.PlaneGeometry(1, 1)

function Floor({ r, m, y = 0 }: { r: Rect; m: THREE.Material; y?: number }) {
  const w = r.x1 - r.x0, d = r.z1 - r.z0
  const material = useMemo(() => {
    const mm = (m as THREE.MeshStandardMaterial).clone()
    if (mm.map) { mm.map = mm.map.clone(); mm.map.repeat.set(w, d); mm.map.needsUpdate = true }
    return mm
  }, [m, w, d])
  return <mesh geometry={PLANE} rotation={[-Math.PI / 2, 0, 0]} position={[(r.x0 + r.x1) / 2, y, (r.z0 + r.z1) / 2]} scale={[w, d, 1]} material={material} receiveShadow />
}

function WallBox({ r, y0, y1, m }: { r: Rect; y0: number; y1: number; m: MatKey }) {
  const w = r.x1 - r.x0, h = y1 - y0, d = r.z1 - r.z0
  const geo = useMemo(() => worldBox(w, h, d), [w, h, d])
  return <mesh geometry={geo} position={[(r.x0 + r.x1) / 2, (y0 + y1) / 2, (r.z0 + r.z1) / 2]} material={mat(m)} castShadow receiveShadow />
}

export function logoTexture(size = 512, opts: { tagline?: boolean; bg?: string } = {}) {
  const cv = document.createElement('canvas')
  cv.width = size; cv.height = opts.tagline ? size * 0.62 : size
  const c = cv.getContext('2d')!
  if (opts.bg) { c.fillStyle = opts.bg; c.fillRect(0, 0, cv.width, cv.height) }
  const cx = cv.width / 2, cy = opts.tagline ? cv.height * 0.36 : cv.height / 2
  const R = size * (opts.tagline ? 0.2 : 0.4)
  c.strokeStyle = '#C8A66B'; c.lineWidth = size * 0.008
  c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke()
  c.lineWidth = size * 0.003
  c.beginPath(); c.arc(cx, cy, R * 0.92, 0, Math.PI * 2); c.stroke()
  c.fillStyle = '#C8A66B'; c.textAlign = 'center'; c.textBaseline = 'middle'
  c.font = `500 ${R * 1.15}px Montserrat, Arial, sans-serif`
  c.fillText('S', cx - R * 0.1, cy + R * 0.06)
  c.font = `600 ${R * 0.45}px Montserrat, Arial, sans-serif`
  c.fillText('2', cx + R * 0.38, cy - R * 0.34)
  if (opts.tagline) {
    c.font = `600 ${size * 0.055}px Montserrat, Arial, sans-serif`
    if ('letterSpacing' in c) (c as unknown as { letterSpacing: string }).letterSpacing = `${size * 0.012}px`
    c.fillStyle = '#EFE8DB'
    c.fillText('SMART & STRONG', cx, cv.height * 0.76)
    c.font = `500 ${size * 0.028}px Montserrat, Arial, sans-serif`
    c.fillStyle = '#C8A66B'
    c.fillText('PRIVATE MEMBERS CLUB', cx, cv.height * 0.87)
  }
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function Sign({ p, w, h, tex, ry = 0, emissive = 0.35 }: { p: [number, number, number]; w: number; h: number; tex: THREE.Texture; ry?: number; emissive?: number }) {
  return (
    <mesh position={p} rotation={[0, ry, 0]}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={tex} transparent emissive="#ffffff" emissiveMap={tex} emissiveIntensity={emissive} roughness={0.4} />
    </mesh>
  )
}

function DoorLeaf({ d, angle, kind }: { d: Door; angle: number; kind: 'wood' | 'glass' }) {
  const w = d.to - d.from
  const hingeAlong = d.hinge === 'from' ? d.from : d.to
  const sign = d.hinge === 'from' ? 1 : -1
  const a = angle * Math.PI / 180
  let hx: number, hz: number, dx: number, dz: number
  if (d.wallAxis === 'x') {
    hx = hingeAlong; hz = d.at
    dx = sign * Math.cos(a); dz = d.swing * Math.sin(a)
  } else {
    hx = d.at; hz = hingeAlong
    dz = sign * Math.cos(a); dx = d.swing * Math.sin(a)
  }
  const mx = hx + dx * w / 2, mz = hz + dz * w / 2
  const ry = Math.atan2(-dz, dx)
  const m: MatKey = kind === 'glass' ? 'smokedGlass' : 'wood'
  return (
    <group position={[mx, d.floorY + d.height / 2, mz]} rotation={[0, ry, 0]}>
      <mesh scale={[w - 0.02, d.height - 0.02, 0.045]} material={mat(m)} castShadow>
        <boxGeometry />
      </mesh>
      <Box p={[w / 2 - 0.12, -0.05, 0.04]} s={[0.025, 0.3, 0.025]} m="champagne" />
      <Box p={[w / 2 - 0.12, -0.05, -0.04]} s={[0.025, 0.3, 0.025]} m="champagne" />
      {kind === 'glass' && <Box p={[0, 0, 0]} s={[w - 0.02, d.height - 0.02, 0.012]} m="frame" />}
    </group>
  )
}

function Stairs({ b }: { b: DerivedBuilding }) {
  const s = b.stair
  const ff = s.floorToFloor
  const n = s.risersPerFlight
  const steps: JSX.Element[] = []
  for (let i = 1; i < n; i++) {
    const yTop = -ff + i * s.rise
    const x0 = s.lowerFlight.x0 + (i - 1) * s.going
    steps.push(<WallBox key={`l${i}`} r={{ x0, x1: x0 + s.going, z0: s.lowerFlight.z0 + 0.02, z1: s.lowerFlight.z1 }} y0={yTop - 0.2} y1={yTop} m="concrete" />)
    steps.push(<Box key={`ln${i}`} p={[x0 + 0.015, yTop + 0.003, (s.lowerFlight.z0 + s.lowerFlight.z1) / 2 + 0.01]} s={[0.03, 0.006, s.lowerFlight.z1 - s.lowerFlight.z0 - 0.04]} m="champagne" />)
    const yTop2 = -ff / 2 + i * s.rise
    const x1 = s.upperFlight.x1 - i * s.going
    steps.push(<WallBox key={`u${i}`} r={{ x0: x1, x1: x1 + s.going, z0: s.upperFlight.z0, z1: s.upperFlight.z1 - 0.02 }} y0={yTop2 - 0.2} y1={yTop2} m="concrete" />)
    steps.push(<Box key={`un${i}`} p={[x1 + 0.015, yTop2 + 0.003, (s.upperFlight.z0 + s.upperFlight.z1) / 2 - 0.01]} s={[0.03, 0.006, s.upperFlight.z1 - s.upperFlight.z0 - 0.04]} m="champagne" />)
  }
  const midY = -ff / 2
  const core = s.core
  const zMid = s.lowerFlight.z0
  // limons inclinés
  const lowerSlope = [
    [s.lowerFlight.x0, -ff, zMid + 0.02], [s.lowerFlight.x1, midY, zMid + 0.02],
  ] as const
  return (
    <group>
      {steps}
      {/* palier intermédiaire */}
      <WallBox r={s.midLanding} y0={midY - 0.25} y1={midY} m="concrete" />
      {/* palier d'arrivée (sol fini) */}
      <Floor r={s.topLanding} m={M.rubberZone()} y={0.001} />
      {/* sol du rez-de-chaussée sous l'escalier */}
      <Floor r={core} m={M.concrete()} y={-ff} />
      {/* parois du noyau sous le plancher */}
      <WallBox r={{ x0: core.x0 - 0.2, x1: core.x0, z0: core.z0, z1: core.z1 }} y0={-ff} y1={0} m="concrete" />
      <WallBox r={{ x0: core.x0, x1: core.x1, z0: core.z0 - 0.2, z1: core.z0 }} y0={-ff} y1={-0.3} m="concrete" />
      {/* mur d'échiffre entre les volées + main courante */}
      <WallBox r={{ x0: s.lowerFlight.x0, x1: s.lowerFlight.x1, z0: zMid - 0.03, z1: zMid + 0.03 }} y0={-ff} y1={-0.9} m="graphiteWall" />
      <Tube a={[lowerSlope[0][0], -ff + 0.95, zMid + 0.06]} b={[lowerSlope[1][0], midY + 0.95, zMid + 0.06]} r={0.022} m="champagne" />
      <Tube a={[s.upperFlight.x1, midY + 0.95, zMid - 0.06]} b={[s.upperFlight.x0, 0.95, zMid - 0.06]} r={0.022} m="champagne" />
      {/* garde-corps vitré autour de la trémie côté palier haut */}
      <Box p={[s.hole.x0, 0.55, (zMid + core.z1) / 2]} s={[0.02, 1.1, core.z1 - zMid]} m="glass" />
      <Tube a={[s.hole.x0, 1.1, zMid]} b={[s.hole.x0, 1.1, core.z1]} r={0.022} m="champagne" />
      <Box p={[(s.hole.x0 + s.midLanding.x0) / 2, 0.55, zMid]} s={[s.midLanding.x0 - s.hole.x0, 1.1, 0.02]} m="glass" />
      <Tube a={[s.hole.x0, 1.1, zMid]} b={[s.midLanding.x0, 1.1, zMid]} r={0.022} m="champagne" />
      {/* nez de dalle autour de la trémie */}
      <WallBox r={{ x0: s.hole.x0 - 0.02, x1: s.hole.x0, z0: core.z0, z1: core.z1 }} y0={-0.3} y1={0} m="concrete" />
    </group>
  )
}

function Ceiling({ b }: { b: DerivedBuilding }) {
  const { width: W, length: L, ceilingHeight: H } = b.params
  return (
    <group>
      <mesh geometry={PLANE} rotation={[Math.PI / 2, 0, 0]} position={[W / 2, H, L / 2]} scale={[W, L, 1]} material={M.ceiling()} />
    </group>
  )
}

function LightFixtures({ b }: { b: DerivedBuilding }) {
  const { width: W, length: L, ceilingHeight: H, annexDepth: A } = b.params
  const rows = [6.4, 9.0, 11.6, 14.2]
  return (
    <group>
      {/* profilés LED linéaires suspendus au-dessus du plateau */}
      {rows.map((z) => [1.0, 6.2, 11.4].map((x) => (
        <group key={`${x}-${z}`}>
          <Box p={[x + 1.8, H - 0.4, z]} s={[3.6, 0.05, 0.07]} m="frame" />
          <Box p={[x + 1.8, H - 0.43, z]} s={[3.55, 0.012, 0.05]} m="led" />
          <Tube a={[x + 0.3, H - 0.4, z]} b={[x + 0.3, H, z]} r={0.004} m="steel" lo />
          <Tube a={[x + 3.3, H - 0.4, z]} b={[x + 3.3, H, z]} r={0.004} m="steel" lo />
        </group>
      )))}
      {/* corniche lumineuse indirecte périphérique (or champagne) */}
      <Box p={[W / 2, H - 0.18, L - 0.06]} s={[W, 0.03, 0.04]} m="led" />
      <Box p={[0.06, H - 0.18, (A + L) / 2]} s={[0.04, 0.03, L - A]} m="led" />
      <Box p={[W - 0.06, H - 0.18, (A + L) / 2]} s={[0.04, 0.03, L - A]} m="led" />
      {/* plinthe lumineuse le long des locaux */}
      <Box p={[W / 2, 0.04, A + 0.02]} s={[W, 0.02, 0.02]} m="led" />
    </group>
  )
}

export function BuildingMesh({ b, view, centralRect }: {
  b: DerivedBuilding
  view: { ceiling: boolean; roof: boolean; partitions: boolean }
  centralRect?: Rect
}) {
  const p = b.params
  const H = p.ceilingHeight
  const textures = useMemo(() => ({
    logo: logoTexture(1024, { tagline: true }),
    mono: logoTexture(512),
    labs: {
      lower: textTexture([{ text: 'S² LOWER BODY LAB', size: 92, color: '#C8A66B', weight: 600, spacing: 14 }], 1400, 180),
      chest: textTexture([{ text: 'S² CHEST & BACK LAB', size: 92, color: '#C8A66B', weight: 600, spacing: 14 }], 1400, 180),
      perf: textTexture([{ text: 'S² PERFORMANCE', size: 92, color: '#C8A66B', weight: 600, spacing: 14 }], 1400, 180),
      free: textTexture([{ text: 'FREE WEIGHTS', size: 92, color: '#EFE8DB', weight: 600, spacing: 14 }], 1400, 180),
    },
    slogan: textTexture([{ text: 'LA FORCE A SON ÉLÉGANCE', size: 64, color: '#EFE8DB', weight: 500, spacing: 16 }], 1600, 140),
    members: textTexture([{ text: 'PRIVATE MEMBERS CLUB', size: 70, color: '#C8A66B', weight: 600, spacing: 12 }], 1400, 140),
  }), [])
  const plaques = useMemo(() => Object.fromEntries(b.doors.filter((d) => d.kind === 'room').map((d) => [
    d.id, textTexture([{ text: d.label.toUpperCase(), size: 30, color: '#C8A66B', weight: 600, spacing: 3 }], 512, 128),
  ])), [b.doors])
  const plateauFloor: Rect[] = [
    { x0: 0, x1: p.width, z0: p.annexDepth, z1: b.stair.core.z0 },
    { x0: 0, x1: b.stair.core.x0, z0: b.stair.core.z0, z1: p.length },
  ]
  const wallMat = (k: string): MatKey => k === 'exterior' ? 'concrete' : k === 'glass' ? 'smokedGlass' : 'graphiteWall'
  const key = JSON.stringify([p, view, centralRect])
  return (
    <Static k={key}>
      {/* Sols */}
      {plateauFloor.map((r, i) => <Floor key={i} r={r} m={M.rubber()} />)}
      <Floor r={b.corridor} m={M.rubberZone()} y={0.002} />
      {centralRect && centralRect.x1 > centralRect.x0 && <Floor r={centralRect} m={M.rubberZone()} y={0.003} />}
      {b.rooms.map((r) => (
        <Floor key={r.def.id} r={r.useful} m={r.def.kind === 'bureau' || r.def.kind === 'formation' ? M.wood() : M.tiles()} />
      ))}
      {/* liserés de circulation au sol (or champagne) */}
      <Box p={[p.width / 2, 0.004, b.corridor.z1]} s={[p.width, 0.004, 0.04]} m="champagne" />
      {/* Murs */}
      {b.walls.map((w) => {
        if (!view.partitions && (w.kind === 'partition' || w.kind === 'lintel') && !w.id.startsWith('core')) return null
        return <WallBox key={w.id} r={w.rect} y0={w.y0} y1={w.y1} m={wallMat(w.kind)} />
      })}
      {/* Dalle sous le club (épaisseur) */}
      <WallBox r={{ x0: -p.exteriorWall, x1: p.width + p.exteriorWall, z0: -p.exteriorWall, z1: b.stair.core.z0 }} y0={-p.slabThickness} y1={-0.001} m="concrete" />
      <WallBox r={{ x0: -p.exteriorWall, x1: b.stair.hole.x0, z0: b.stair.core.z0, z1: p.length + p.exteriorWall }} y0={-p.slabThickness} y1={-0.001} m="concrete" />
      {/* Portes */}
      {b.doors.map((d) => <DoorLeaf key={d.id} d={d} angle={d.kind === 'exterior' ? 0 : 78} kind={d.kind === 'room' ? 'wood' : 'glass'} />)}
      {/* Lecteur de badge / QR code côté escalier + bouton de sortie côté club */}
      {(() => {
        const d = b.doors.find((x) => x.id === 'door-club')!
        return (
          <group>
            <Box p={[d.at + p.glazing + 0.03, 1.15, d.to + 0.18]} s={[0.04, 0.16, 0.1]} m="frame" />
            <Box p={[d.at + p.glazing + 0.055, 1.17, d.to + 0.18]} s={[0.008, 0.06, 0.06]} m="screen" />
            <Box p={[d.at - 0.025, 1.15, d.to + 0.18]} s={[0.04, 0.1, 0.08]} m="champagne" />
          </group>
        )
      })()}
      <Stairs b={b} />
      {/* Signalétique S² — mur des locaux, face au plateau */}
      <Sign p={[8.0, 2.85, p.annexDepth + 0.006]} w={2.6} h={1.6} tex={textures.logo} emissive={0.5} />
      <Sign p={[3.2, 2.62, p.annexDepth + 0.006]} w={3.6} h={0.31} tex={textures.slogan} emissive={0.4} />
      {/* Entrée : monogramme dans le sas et mention club côté plateau */}
      <Sign p={[b.stair.core.x0 + 0.004, 2.3, b.stair.core.z1 - 0.45]} w={0.7} h={0.7} tex={textures.mono} ry={Math.PI / 2} emissive={0.6} />
      <Sign p={[13.5, 2.75, b.stair.core.z0 - p.glazing - 0.006]} w={3.6} h={0.36} tex={textures.members} ry={Math.PI} emissive={0.45} />
      {/* Panneaux suspendus des labs */}
      {[
        { t: textures.labs.lower, x: 4.6, z: 10.2, ry: 0 },
        { t: textures.labs.chest, x: 8.2, z: 10.2, ry: 0 },
        { t: textures.labs.perf, x: 13.3, z: 10.6, ry: 0 },
      ].map((s, i) => (
        <group key={i} position={[s.x, H - 0.75, s.z]}>
          <Box p={[0, 0, 0]} s={[2.9, 0.36, 0.04]} m="frame" />
          <Sign p={[0, 0, 0.022]} w={2.8} h={0.36} tex={s.t} emissive={0.6} />
          <Sign p={[0, 0, -0.022]} w={2.8} h={0.36} tex={s.t} ry={Math.PI} emissive={0.6} />
          <Tube a={[-1.2, 0.18, 0]} b={[-1.2, 0.75, 0]} r={0.004} m="steel" lo />
          <Tube a={[1.2, 0.18, 0]} b={[1.2, 0.75, 0]} r={0.004} m="steel" lo />
        </group>
      ))}
      <Sign p={[0.006, 2.85, 11.5]} w={3.0} h={0.38} tex={textures.labs.free} ry={Math.PI / 2} emissive={0.5} />
      {/* Miroirs de grande hauteur */}
      <Box p={[5.9, 2.0, p.length - 0.012]} s={[6.0, 2.0, 0.02]} m="mirror" />
      <Box p={[5.9, 3.02, p.length - 0.02]} s={[6.04, 0.03, 0.03]} m="champagne" />
      <Box p={[0.012, 1.9, 6.25]} s={[0.02, 2.2, 1.9]} m="mirror" />
      {/* Plaques de portes */}
      {b.doors.filter((d) => d.kind === 'room').map((d) => (
        <Sign key={d.id} p={[d.to + 0.22, 1.55, p.annexDepth + 0.006]} w={0.3} h={0.3 * 0.25}
          tex={plaques[d.id]} emissive={0.6} />
      ))}
      <LightFixtures b={b} />
      {view.ceiling && <Ceiling b={b} />}
      {view.roof && (
        <WallBox r={{ x0: -p.exteriorWall - 0.2, x1: p.width + p.exteriorWall + 0.2, z0: -p.exteriorWall - 0.2, z1: p.length + p.exteriorWall + 0.2 }} y0={H} y1={H + 0.45} m="graphiteWall" />
      )}
    </Static>
  )
}
