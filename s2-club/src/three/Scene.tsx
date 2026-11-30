import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useReducer, useRef } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitImpl } from 'three-stdlib'
import { useDerived } from '../state/derived'
import { useStore } from '../state/store'
import { BuildingMesh } from './Building'
import { DURATION, makePath } from './cinematic'
import { Equipment } from './Equipment'
import { Exterior, ExteriorLights } from './Exterior'
import { FirstPerson } from './FirstPerson'
import { People } from './People'
import { Rooms } from './Rooms'

/** Horloge de la visite cinématique, pilotée par l'interface (lecture, pause, saut de séquence). */
export const cine = { t: 0, playing: false, speed: 1, listeners: new Set<(t: number) => void>() }
export function setCineTime(t: number) {
  cine.t = Math.max(0, Math.min(DURATION, t))
  cine.listeners.forEach((f) => f(cine.t))
}

function CinematicCamera() {
  const { camera } = useThree()
  const { b } = useDerived()
  const path = useMemo(() => makePath(b), [b])
  useFrame((_, dt) => {
    if (cine.playing) {
      setCineTime(cine.t + Math.min(dt, 0.1) * cine.speed)
      if (cine.t >= DURATION) cine.playing = false
    }
    const { p, l } = path.sample(cine.t)
    camera.position.copy(p)
    camera.lookAt(l)
    const cam = camera as THREE.PerspectiveCamera
    if (cam.fov !== 55) { cam.fov = 55; cam.updateProjectionMatrix() }
  })
  return null
}

export const camPresets = {
  iso: { p: [26, 22, 30] as const, t: [8, 0, 10] as const, fov: 40 },
  top: { p: [8, 34, 8.66 + 0.01] as const, t: [8, 0, 8.64] as const, fov: 32 },
}
export const orbitRef: { current: OrbitImpl | null } = { current: null }

function Orbit() {
  const { camera } = useThree()
  const ref = useRef<OrbitImpl>(null)
  useEffect(() => {
    orbitRef.current = ref.current
    const c = camPresets.iso
    camera.position.set(...c.p)
    ;(camera as THREE.PerspectiveCamera).fov = c.fov
    camera.updateProjectionMatrix()
    ref.current?.target.set(...c.t)
    ref.current?.update()
  }, [camera])
  return <OrbitControls ref={ref as never} makeDefault enableDamping dampingFactor={0.08} maxPolarAngle={Math.PI / 2 - 0.02} minDistance={2} maxDistance={90} />
}

function Lights({ quality }: { quality: 'high' | 'low' }) {
  return (
    <>
      <hemisphereLight args={['#f3ead9', '#2a2230', 0.9]} />
      <directionalLight
        position={[14, 26, 22]} intensity={1.4} color="#fff3e0" castShadow={quality === 'high'}
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14}
        shadow-camera-bottom={-14} shadow-camera-near={1} shadow-camera-far={70} shadow-bias={-0.0004}
      />
      {[[4, 9], [12, 9], [4, 14], [12, 14], [8, 6.5]].map(([x, z], i) => (
        <pointLight key={i} position={[x, 3.0, z]} intensity={6} distance={9} decay={1.6} color="#ffe2b8" />
      ))}
      {/* cage d'escalier */}
      <pointLight position={[13.8, -0.8, 16.4]} intensity={5} distance={7} decay={1.3} color="#ffe2b8" />
      {[1.5, 4.5, 7.5, 10, 12.5, 15].map((x) => <pointLight key={x} position={[x, 2.9, 2]} intensity={2.2} distance={4.2} decay={1.4} color="#fff0dc" />)}
      <Environment frames={1} resolution={256}>
        <color attach="background" args={['#0d0b10']} />
        {[-6, -2, 2, 6].map((z) => <Lightformer key={z} form="rect" intensity={2.2} color="#fff1dc" position={[0, 6, z]} rotation-x={Math.PI / 2} scale={[14, 0.5, 1]} />)}
        <Lightformer form="rect" intensity={1.2} color="#C8A66B" position={[-9, 2, 0]} rotation-y={Math.PI / 2} scale={[20, 1, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#6e4f99" position={[9, 2, 0]} rotation-y={-Math.PI / 2} scale={[20, 1, 1]} />
      </Environment>
    </>
  )
}

function World() {
  const { b, a } = useDerived()
  const tab = useStore((s) => s.tab)
  const view = useStore((s) => s.view)
  const selected = useStore((s) => s.selected)
  const select = useStore((s) => s.select)
  const cinematic = tab === 'animation'
  const visit = tab === 'visit'
  const showExterior = view.exterior || cinematic
  const v = {
    ceiling: visit || cinematic || view.ceiling,
    partitions: view.partitions || visit || cinematic,
  }
  const [, force] = useReducerTick()
  useEffect(() => {
    if (!cinematic) return
    const f = () => force()
    cine.listeners.add(f)
    return () => { cine.listeners.delete(f) }
  }, [cinematic, force])
  // Dernière séquence : vue aérienne en coupe (toit et plafond masqués)
  const aerialCut = cinematic && cine.t > 109.5
  const roofOn = !aerialCut && (view.roof || (showExterior && !visit))
  return (
    <group onPointerMissed={() => select(null)}>
      <BuildingMesh b={b} view={{ ceiling: aerialCut ? false : v.ceiling, roof: roofOn, partitions: v.partitions }} centralRect={a.surfaces.central.area > 4 ? a.surfaces.central : undefined} />
      <Rooms b={b} />
      {showExterior && <><Exterior b={b} /><ExteriorLights b={b} /></>}
      {a.geoms.map((g) => (
        <Equipment
          key={g.item.uid} g={g} selected={!cinematic && !visit && selected === g.item.uid} conflict={cinematic || visit ? undefined : a.conflictUids.get(g.item.uid)}
          showZone={!cinematic && !visit && view.clearances} showLabel={!cinematic && !visit && view.labels}
          exploded={view.exploded && !cinematic && !visit} onSelect={cinematic || visit ? undefined : select}
        />
      ))}
      <People scenario={view.people} b={b} a={a} />
    </group>
  )
}

function useReducerTick() {
  return useReducer((x: number) => (x + 1) % 1e9, 0)
}

export function Scene({ active = true }: { active?: boolean }) {
  const tab = useStore((s) => s.tab)
  const quality = useStore((s) => s.view.quality)
  const eyeHeight = useStore((s) => s.view.eyeHeight)
  const manual = useStore((s) => s.manualFrames)
  const { b, a } = useDerived()
  const mode = tab === 'visit' ? 'visit' : tab === 'animation' ? 'cine' : 'orbit'
  return (
    <Canvas
      frameloop={manual || !active ? 'never' : 'always'}
      shadows={quality === 'high'}
      dpr={quality === 'high' ? [1, 2] : [0.75, 1.25]}
      gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      camera={{ position: [26, 22, 30], fov: 40, near: 0.05, far: 400 }}
      onCreated={({ gl }) => { (window as unknown as { __s2gl: THREE.WebGLRenderer }).__s2gl = gl }}
    >
      <color attach="background" args={['#0e0c12']} />
      <fog attach="fog" args={['#0e0c12', 60, 160]} />
      <Suspense fallback={null}>
        <Lights quality={quality} />
        <World />
      </Suspense>
      {mode === 'orbit' && <Orbit key="orbit" />}
      {mode === 'visit' && <FirstPerson key="fps" b={b} a={a} eyeHeight={eyeHeight} />}
      {mode === 'cine' && <CinematicCamera key="cine" />}
    </Canvas>
  )
}
