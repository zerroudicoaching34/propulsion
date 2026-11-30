import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { memo, useRef } from 'react'
import * as THREE from 'three'
import type { Category } from '../data/catalog'
import type { ItemGeom } from '../engine/analysis'
import { Static } from './kit'
import { MODELS } from './models'

const DEG = Math.PI / 180
export const EXPLODE_LEVEL: Record<Category, number> = {
  lower: 1, chest: 2, back: 2, arms: 2, free: 3, cables: 3, cardio: 4, prep: 4, storage: 3,
}

const zoneMat = {
  ok: new THREE.MeshBasicMaterial({ color: '#C8A66B', transparent: true, opacity: 0.13, depthWrite: false }),
  orange: new THREE.MeshBasicMaterial({ color: '#ff9b2f', transparent: true, opacity: 0.3, depthWrite: false }),
  red: new THREE.MeshBasicMaterial({ color: '#ff2d2d', transparent: true, opacity: 0.38, depthWrite: false }),
  stored: new THREE.MeshBasicMaterial({ color: '#8f8aa0', transparent: true, opacity: 0.12, depthWrite: false }),
}
const lineMat = {
  ok: new THREE.LineBasicMaterial({ color: '#C8A66B' }),
  orange: new THREE.LineBasicMaterial({ color: '#ff9b2f' }),
  red: new THREE.LineBasicMaterial({ color: '#ff3b3b' }),
  sel: new THREE.LineBasicMaterial({ color: '#ffffff' }),
}
const PLANE = new THREE.PlaneGeometry(1, 1)

function RectOutline({ x0, x1, z0, z1, y, m }: { x0: number; x1: number; z0: number; z1: number; y: number; m: THREE.LineBasicMaterial }) {
  const g = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(x0, y, z0), new THREE.Vector3(x1, y, z0), new THREE.Vector3(x1, y, z1), new THREE.Vector3(x0, y, z1), new THREE.Vector3(x0, y, z0),
  ])
  return <primitive object={new THREE.Line(g, m)} />
}

interface Props {
  g: ItemGeom
  selected: boolean
  conflict?: 'red' | 'orange'
  showZone: boolean
  showLabel: boolean
  exploded: boolean
  onSelect?: (uid: string) => void
}

export const Equipment = memo(function Equipment({ g, selected, conflict, showZone, showLabel, exploded, onSelect }: Props) {
  const ref = useRef<THREE.Group>(null)
  const { item, def, L, W, H, clearance: cl } = g
  const stored = item.state === 'stored'
  const Model = MODELS[def.model]
  const target = exploded ? EXPLODE_LEVEL[def.category] * 1.1 : 0
  useFrame((_, dt) => {
    if (!ref.current) return
    const y = ref.current.position.y
    if (Math.abs(y - target) > 0.001) ref.current.position.y = THREE.MathUtils.damp(y, target, 6, dt)
  })
  const key = conflict ?? (stored ? 'stored' : 'ok')
  const lk = conflict ?? 'ok'
  const zx0 = -W / 2 - cl.left, zx1 = W / 2 + cl.right, zz0 = -L / 2 - cl.back, zz1 = L / 2 + cl.front
  return (
    <group ref={ref} position={[item.x, 0, item.z]}>
      <group rotation={[0, -item.rot * DEG, 0]}>
        <group
          onClick={(e) => { e.stopPropagation(); onSelect?.(item.uid) }}
          onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer' }}
          onPointerOut={() => { document.body.style.cursor = '' }}
        >
          <Static k={`${def.id}|${L}|${W}|${H}|${stored}`}>
            <Model L={L} W={W} H={H} up={def.upholstery === 'violet' ? 'padViolet' : 'padBlack'} stored={stored} />
          </Static>
        </group>
        {(showZone || selected || conflict) && (
          <group>
            <mesh geometry={PLANE} rotation={[-Math.PI / 2, 0, 0]} position={[(zx0 + zx1) / 2, 0.012, (zz0 + zz1) / 2]} scale={[zx1 - zx0, zz1 - zz0, 1]} material={zoneMat[key]} />
            <RectOutline x0={zx0} x1={zx1} z0={zz0} z1={zz1} y={0.016} m={lineMat[lk]} />
            <RectOutline x0={-W / 2} x1={W / 2} z0={-L / 2} z1={L / 2} y={0.02} m={selected ? lineMat.sel : lineMat[lk]} />
            {/* flèche « avant » */}
            <mesh position={[0, 0.018, L / 2 + Math.min(0.25, cl.front * 0.6)]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.07, 3, Math.PI / 2]} />
              <meshBasicMaterial color={conflict === 'red' ? '#ff3b3b' : '#C8A66B'} />
            </mesh>
          </group>
        )}
      </group>
      {(showLabel || selected) && (
        <Html position={[0, H + 0.35, 0]} center distanceFactor={14} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className={`s2-label ${selected ? 's2-label-sel' : ''} ${conflict ? `s2-label-${conflict}` : ''}`}>
            {def.name}{stored ? ' · rangé' : ''}
          </div>
        </Html>
      )}
    </group>
  )
})
