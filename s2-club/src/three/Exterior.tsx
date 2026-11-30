import { useMemo } from 'react'
import type { DerivedBuilding } from '../engine/building'
import { logoTexture } from './Building'
import { Box, Static, WBox } from './kit'
import { M } from './materials'

/** Enveloppe extérieure d'ambiance (hypothèse H11 : gabarit non relevé). */
export function Exterior({ b }: { b: DerivedBuilding }) {
  const p = b.params
  const e = p.exteriorWall
  const ff = b.stair.floorToFloor
  const H = p.ceilingHeight
  const W = p.width, L = p.length
  const door = b.doors.find((d) => d.id === 'door-ext')!
  const logo = useMemo(() => logoTexture(1024, { tagline: true }), [])
  const y0 = -ff, y1 = -p.slabThickness
  const ground = useMemo(() => {
    const m = M.ground().clone()
    return m
  }, [])
  return (
    <Static k={JSON.stringify(p)}>
      {/* sol extérieur et parvis */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[W / 2, y0 - 0.01, L / 2 + 6]} material={ground} receiveShadow>
        <planeGeometry args={[90, 70]} />
      </mesh>
      <WBox p={[W / 2, y0 + 0.005, L + e + 3]} s={[W + 8, 0.01, 6]} m="concrete" />
      {Array.from({ length: 7 }, (_, i) => (
        <Box key={i} p={[-3 + i * 2.6, y0 + 0.012, L + e + 9]} s={[0.08, 0.01, 4.8]} m="ivory" />
      ))}
      {/* rez-de-chaussée (bardage) avec ouverture de porte */}
      <WBox p={[W / 2, (y0 + y1) / 2, -e / 2]} s={[W + 2 * e, y1 - y0, e]} m="cladding" />
      <WBox p={[-e / 2, (y0 + y1) / 2, L / 2]} s={[e, y1 - y0, L]} m="cladding" />
      <WBox p={[W + e / 2, (y0 + y1) / 2, L / 2]} s={[e, y1 - y0, L]} m="cladding" />
      <WBox p={[(-e + door.from) / 2, (y0 + y1) / 2, L + e / 2]} s={[door.from + e, y1 - y0, e]} m="cladding" />
      <WBox p={[(door.to + W + e) / 2, (y0 + y1) / 2, L + e / 2]} s={[W + e - door.to, y1 - y0, e]} m="cladding" />
      <WBox p={[(door.from + door.to) / 2, (y0 + door.height + y1) / 2, L + e / 2]} s={[door.to - door.from, y1 - y0 - door.height, e]} m="cladding" />
      {/* bandeau de dalle et acrotère */}
      {/* nez de dalle et acrotère : anneaux périphériques (ne bouchent ni la trémie ni la vue aérienne) */}
      {[[-p.slabThickness / 2, p.slabThickness], [H + 0.3, 0.6]].map(([y, h], k) => (
        <group key={k}>
          <Box p={[W / 2, y, -e - 0.03]} s={[W + 2 * e + 0.12, h, 0.06]} m="graphiteWall" />
          <Box p={[W / 2, y, L + e + 0.03]} s={[W + 2 * e + 0.12, h, 0.06]} m="graphiteWall" />
          <Box p={[-e - 0.03, y, L / 2]} s={[0.06, h, L + 2 * e]} m="graphiteWall" />
          <Box p={[W + e + 0.03, y, L / 2]} s={[0.06, h, L + 2 * e]} m="graphiteWall" />
        </group>
      ))}
      {/* bardage de l'étage (face extérieure des murs) */}
      {[
        [W / 2, L + e + 0.011, W + 2 * e, 0.02],
        [W / 2, -e - 0.011, W + 2 * e, 0.02],
      ].map(([x, z, w, d], i) => <Box key={i} p={[x, H / 2, z]} s={[w, H, d]} m="cladding" />)}
      <WBox p={[-e - 0.011, H / 2, L / 2]} s={[0.02, H, L + 2 * e]} m="cladding" />
      <WBox p={[W + e + 0.011, H / 2, L / 2]} s={[0.02, H, L + 2 * e]} m="cladding" />
      {/* auvent d'entrée + signalétique */}
      <Box p={[(door.from + door.to) / 2, y0 + 2.75, L + e + 0.8]} s={[2.4, 0.12, 1.6]} m="frame" />
      <Box p={[(door.from + door.to) / 2, y0 + 2.68, L + e + 0.8]} s={[2.2, 0.01, 1.4]} m="led" />
      <mesh position={[(door.from + door.to) / 2 + 3.2, H * 0.55, L + e + 0.05]}>
        <planeGeometry args={[4.2, 2.6]} />
        <meshStandardMaterial map={logo} transparent emissive="#ffffff" emissiveMap={logo} emissiveIntensity={0.8} />
      </mesh>
      <Box p={[(door.from + door.to) / 2 + 3.2, H * 0.55, L + e + 0.03]} s={[4.4, 2.8, 0.02]} m="frame" />
      {/* bandeau champagne et éclairage de façade */}
      <Box p={[W / 2, -p.slabThickness / 2, L + e + 0.04]} s={[W + 2 * e, 0.06, 0.04]} m="champagne" />
      <Box p={[W / 2, -p.slabThickness - 0.02, L + e + 0.08]} s={[W + 2 * e, 0.02, 0.05]} m="led" />
    </Static>
  )
}

/** Éclairage d'ambiance extérieur (monté uniquement quand l'extérieur est affiché). */
export function ExteriorLights({ b }: { b: DerivedBuilding }) {
  const L = b.params.length, W = b.params.width
  return (
    <>
      <spotLight position={[W / 2 + 4, 6, L + 14]} target-position={[W / 2, 0, L]} angle={0.9} penumbra={0.8} intensity={60} distance={40} color="#ffe6c4" />
      <pointLight position={[b.stair.core.x0 + 0.65, -b.stair.floorToFloor + 2.4, L + 1.4]} intensity={6} distance={8} color="#ffdcae" />
    </>
  )
}
