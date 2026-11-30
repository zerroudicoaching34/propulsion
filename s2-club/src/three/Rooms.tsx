import { useMemo } from 'react'
import type { DerivedBuilding, Room } from '../engine/building'
import { formationSeats } from '../engine/rooms'
import { logoTexture } from './Building'
import { Ball, Box, Pad, Ring, Static, Tube } from './kit'

function Chair({ x, z, ry = 0, tablet = false }: { x: number; z: number; ry?: number; tablet?: boolean }) {
  return (
    <group position={[x, 0, z]} rotation={[0, ry, 0]}>
      <Pad p={[0, 0.46, 0]} s={[0.44, 0.06, 0.42]} m="padViolet" />
      <Pad p={[0, 0.78, -0.2]} s={[0.42, 0.5, 0.05]} m="padViolet" />
      {[-1, 1].map((sx) => [-1, 1].map((sz) => <Tube key={`${sx}${sz}`} a={[sx * 0.19, 0, sz * 0.18]} b={[sx * 0.19, 0.44, sz * 0.18]} r={0.012} m="frame" lo />))}
      {tablet && <Box p={[0.22, 0.7, 0.12]} s={[0.25, 0.02, 0.32]} m="wood" />}
    </group>
  )
}

function Bureau({ room, door }: { room: Room; door: [number, number] }) {
  const r = room.useful
  const mono = useMemo(() => logoTexture(512), [])
  const cx = r.x0 + Math.min(1.3, (r.x1 - r.x0) * 0.42)
  return (
    <group>
      {/* rangements intégrés pleine largeur */}
      <Box p={[(r.x0 + r.x1) / 2, 1.1, r.z0 + 0.3]} s={[r.x1 - r.x0 - 0.02, 2.2, 0.6]} m="wood" />
      <Box p={[(r.x0 + r.x1) / 2, 1.1, r.z0 + 0.605]} s={[r.x1 - r.x0 - 0.1, 0.01, 0.01]} m="champagne" />
      <mesh position={[(r.x0 + r.x1) / 2, 2.6, r.z0 + 0.01]}>
        <planeGeometry args={[0.7, 0.7]} />
        <meshStandardMaterial map={mono} transparent emissive="#ffffff" emissiveMap={mono} emissiveIntensity={0.4} />
      </mesh>
      {/* bureau de direction */}
      <Box p={[cx, 0.74, r.z0 + 1.65]} s={[1.6, 0.04, 0.8]} m="wood" />
      <Box p={[cx - 0.75, 0.37, r.z0 + 1.65]} s={[0.05, 0.72, 0.75]} m="champagne" />
      <Box p={[cx + 0.75, 0.37, r.z0 + 1.65]} s={[0.05, 0.72, 0.75]} m="champagne" />
      <Box p={[cx, 0.95, r.z0 + 1.5]} s={[0.55, 0.34, 0.02]} m="screen" />
      <Chair x={cx} z={r.z0 + 1.05} ry={Math.PI} />
      <Chair x={cx - 0.4} z={r.z0 + 2.55} />
      <Chair x={cx + 0.4} z={r.z0 + 2.55} />
      {door[0] > cx + 1 && <Ball p={[r.x0 + 0.35, 0.3, r.z1 - 0.4]} r={0.28} m="plastic" />}
    </group>
  )
}

function Formation({ room, door }: { room: Room; door: [number, number] }) {
  const r = room.useful
  const seats = formationSeats(room, 'tablettes', door[0], door[1])
  return (
    <group>
      <Box p={[(r.x0 + r.x1) / 2, 1.55, r.z0 + 0.04]} s={[Math.min(2.2, r.x1 - r.x0 - 0.4), 1.2, 0.05]} m="screen" />
      <Box p={[(r.x0 + r.x1) / 2, 0.37, r.z0 + 0.75]} s={[1.2, 0.74, 0.5]} m="wood" />
      {seats.map((s, i) => <Chair key={i} x={s.x} z={s.z} ry={Math.PI} tablet />)}
      <Box p={[r.x1 - 0.2, 1.0, (r.z0 + r.z1) / 2]} s={[0.35, 2.0, 1.4]} m="wood" />
    </group>
  )
}

function Vestiaire({ room, door }: { room: Room; door: [number, number] }) {
  const r = room.useful
  const w = r.x1 - r.x0
  const doorLeft = (door[0] + door[1]) / 2 < (r.x0 + r.x1) / 2
  const lockX = doorLeft ? r.x1 - 0.25 : r.x0 + 0.25
  const sinkX = doorLeft ? r.x0 + 0.25 : r.x1 - 0.25
  const cols = Math.floor((r.z1 - 1.15 - 0.1) / 0.42)
  return (
    <group>
      {/* 2 douches individuelles au fond */}
      {[0, 1].map((k) => {
        const sw = Math.min(0.95, (w - 0.05) / 2)
        const x0 = r.x0 + k * (sw + 0.03)
        return (
          <group key={k}>
            <Box p={[x0 + sw / 2, 0.01, r.z0 + 0.5]} s={[sw, 0.02, 0.95]} m="concrete" />
            <Box p={[x0 + sw, 1.05, r.z0 + 0.5]} s={[0.03, 2.1, 0.98]} m="smokedGlass" />
            <Box p={[x0 + sw / 2, 1.05, r.z0 + 1.0]} s={[sw - 0.05, 2.1, 0.02]} m="smokedGlass" />
            <Tube a={[x0 + sw / 2, 2.05, r.z0 + 0.06]} b={[x0 + sw / 2, 2.05, r.z0 + 0.3]} r={0.015} m="champagne" />
            <Ball p={[x0 + sw / 2, 2.05, r.z0 + 0.32]} r={0.09} m="champagne" />
          </group>
        )
      })}
      {/* casiers individuels premium (2 niveaux) */}
      {Array.from({ length: cols }, (_, i) => [0, 1].map((lv) => (
        <group key={`${i}-${lv}`}>
          <Box p={[lockX, 0.55 + lv * 0.98, r.z0 + 1.35 + i * 0.42]} s={[0.5, 0.94, 0.4]} m="wood" />
          <Box p={[lockX + (doorLeft ? -0.252 : 0.252), 0.75 + lv * 0.98, r.z0 + 1.35 + i * 0.42 + 0.12]} s={[0.005, 0.1, 0.018]} m="champagne" />
        </group>
      )))}
      {/* banc central */}
      <Pad p={[(r.x0 + r.x1) / 2 + (doorLeft ? 0.15 : -0.15), 0.45, (r.z0 + 1.2 + r.z1 - 0.5) / 2]} s={[0.4, 0.08, Math.min(1.6, r.z1 - r.z0 - 2.2)]} m="wood" />
      {/* vasques + miroir rétroéclairé */}
      <Box p={[sinkX, 0.85, r.z0 + 1.9]} s={[0.5, 0.06, 1.2]} m="wood" />
      {[1.6, 2.2].map((z) => <group key={z} scale={[1, 0.45, 1]}><Ball p={[sinkX, 0.9 / 0.45, r.z0 + z]} r={0.16} m="water" /></group>)}
      <Box p={[r.x0 + (doorLeft ? 0.012 : w - 0.012), 1.6, r.z0 + 1.9]} s={[0.02, 0.9, 1.2]} m="mirror" />
      <Box p={[r.x0 + (doorLeft ? 0.006 : w - 0.006), 1.6, r.z0 + 1.9]} s={[0.01, 0.98, 1.28]} m="led" />
    </group>
  )
}

function Pmr({ room }: { room: Room }) {
  const r = room.useful
  const cx = (r.x0 + r.x1) / 2
  return (
    <group>
      {/* rangement intégré / local ménage */}
      <Box p={[cx, 1.1, r.z0 + 0.3]} s={[r.x1 - r.x0 - 0.02, 2.2, 0.6]} m="wood" />
      {/* WC suspendu, barres d'appui */}
      <Pad p={[r.x0 + 0.45, 0.42, r.z0 + 1.0]} s={[0.38, 0.32, 0.55]} m="ivory" />
      <Tube a={[r.x0 + 0.05, 0.75, r.z0 + 0.8]} b={[r.x0 + 0.05, 0.75, r.z0 + 1.55]} r={0.016} m="champagne" />
      <Tube a={[r.x0 + 0.8, 0.75, r.z0 + 0.8]} b={[r.x0 + 0.8, 0.75, r.z0 + 1.4]} r={0.016} m="champagne" />
      {/* lave-mains */}
      <Box p={[r.x1 - 0.25, 0.8, r.z0 + 1.8]} s={[0.45, 0.12, 0.5]} m="ivory" />
      <Box p={[r.x1 - 0.012, 1.45, r.z0 + 1.8]} s={[0.02, 0.7, 0.5]} m="mirror" />
      {/* aire de rotation Ø 1,50 m (repère au sol) */}
      <Ring p={[cx, 0.006, Math.min(r.z1 - 0.8, r.z0 + 2.6)]} r={0.75} rot={[Math.PI / 2, 0, 0]} />
    </group>
  )
}

export function Rooms({ b }: { b: DerivedBuilding }) {
  return (
    <Static k={JSON.stringify(b.params)}>
      {b.rooms.map((room) => {
        const d = b.doors.find((x) => x.id === `door-${room.ids[0]}`)
        const door: [number, number] = d ? [d.from, d.to] : [room.useful.x0, room.useful.x0 + 0.9]
        switch (room.def.kind) {
          case 'bureau': return <Bureau key={room.def.id} room={room} door={door} />
          case 'formation': return <Formation key={room.def.id} room={room} door={door} />
          case 'pmr': return <Pmr key={room.def.id} room={room} />
          default: return <Vestiaire key={room.def.id} room={room} door={door} />
        }
      })}
    </Static>
  )
}
