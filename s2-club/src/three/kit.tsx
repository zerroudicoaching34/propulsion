/**
 * Primitives de modélisation procédurale (mètres). Géométries unitaires partagées, mises à l'échelle :
 * un équipement est composé de tubes, profilés, coussins, disques et piles de charges.
 */
import * as THREE from 'three'
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { mat, type MatKey } from './materials'

const BOX = new THREE.BoxGeometry(1, 1, 1)
const CYL = new THREE.CylinderGeometry(1, 1, 1, 20)
const CYL_LO = new THREE.CylinderGeometry(1, 1, 1, 10)
const SPH = new THREE.SphereGeometry(1, 20, 14)
const TORUS = new THREE.TorusGeometry(1, 0.08, 10, 36)
const RBOX = (() => {
  // Boîte aux arêtes adoucies (coussins) : boîte subdivisée dont les sommets sont arrondis.
  const g = new THREE.BoxGeometry(1, 1, 1, 6, 6, 6)
  const p = g.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const k = 0.42
    const cx = Math.max(-k, Math.min(k, v.x)), cy = Math.max(-k, Math.min(k, v.y)), cz = Math.max(-k, Math.min(k, v.z))
    const d = new THREE.Vector3(v.x - cx, v.y - cy, v.z - cz)
    if (d.length() > 0) d.setLength(0.08)
    p.setXYZ(i, cx + d.x, cy + d.y, cz + d.z)
  }
  g.computeVertexNormals()
  return g
})()

type V3 = [number, number, number]
const up = new THREE.Vector3(0, 1, 0)

export function Box({ p, s, m = 'frame', r }: { p: V3; s: V3; m?: MatKey; r?: V3 }) {
  return <mesh geometry={BOX} position={p} scale={s} rotation={r} material={mat(m)} castShadow receiveShadow />
}

export function Pad({ p, s, m = 'padBlack', r }: { p: V3; s: V3; m?: MatKey; r?: V3 }) {
  return <mesh geometry={RBOX} position={p} scale={s} rotation={r} material={mat(m)} castShadow receiveShadow />
}

export function Ball({ p, r: rad, m = 'plate' }: { p: V3; r: number; m?: MatKey }) {
  return <mesh geometry={SPH} position={p} scale={[rad, rad, rad]} material={mat(m)} castShadow />
}

export function Ring({ p, r: rad, m = 'champagne', rot = [0, 0, 0] }: { p: V3; r: number; m?: MatKey; rot?: V3 }) {
  return <mesh geometry={TORUS} position={p} rotation={rot} scale={[rad, rad, rad]} material={mat(m)} castShadow />
}

/** Tube cylindrique entre deux points. */
export function Tube({ a, b, r = 0.03, m = 'frame', lo }: { a: V3; b: V3; r?: number; m?: MatKey; lo?: boolean }) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b)
  const dir = vb.clone().sub(va)
  const len = dir.length()
  const q = new THREE.Quaternion().setFromUnitVectors(up, dir.normalize())
  const mid = va.add(vb).multiplyScalar(0.5)
  return <mesh geometry={lo ? CYL_LO : CYL} position={mid} quaternion={q} scale={[r, len, r]} material={mat(m)} castShadow receiveShadow />
}

/** Profilé carré entre deux points (châssis acier). */
export function Beam({ a, b, s = 0.075, m = 'frame' }: { a: V3; b: V3; s?: number; m?: MatKey }) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b)
  const dir = vb.clone().sub(va)
  const len = dir.length()
  const q = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize())
  const mid = va.add(vb).multiplyScalar(0.5)
  return <mesh geometry={BOX} position={mid} quaternion={q} scale={[s, len, s]} material={mat(m)} castShadow receiveShadow />
}

/** Disque de musculation ; axis = axe du disque. */
export function Plate({ p, r = 0.225, t = 0.05, axis = 'x', m = 'plate', ring = true }: { p: V3; r?: number; t?: number; axis?: 'x' | 'y' | 'z'; m?: MatKey; ring?: boolean }) {
  const rot: V3 = axis === 'x' ? [0, 0, Math.PI / 2] : axis === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0]
  const ringRot: V3 = axis === 'x' ? [0, Math.PI / 2, 0] : axis === 'z' ? [0, 0, 0] : [Math.PI / 2, 0, 0]
  return (
    <group position={p}>
      <mesh geometry={CYL} rotation={rot} scale={[r, t, r]} material={mat(m)} castShadow />
      {ring && <mesh geometry={TORUS} rotation={ringRot} scale={[r * 0.62, r * 0.62, r * 0.5]} material={mat('champagne')} />}
    </group>
  )
}

/** Tenon de chargement avec disques. */
export function Horn({ p, axis = 'x', dir = 1, len = 0.3, plates = 2 }: { p: V3; axis?: 'x' | 'z'; dir?: 1 | -1; len?: number; plates?: number }) {
  const off = (k: number): V3 => axis === 'x' ? [p[0] + dir * k, p[1], p[2]] : [p[0], p[1], p[2] + dir * k]
  return (
    <group>
      <Tube a={p} b={off(len)} r={0.026} m="chrome" />
      {Array.from({ length: plates }, (_, i) => (
        <Plate key={i} p={off(0.06 + i * 0.055)} axis={axis} r={i === 0 ? 0.225 : 0.19} t={0.045} />
      ))}
    </group>
  )
}

/** Pile de charges sélectorisée avec ses guides et son carter. */
export function Stack({ p, w = 0.3, d = 0.12, h = 1.35, shroud = true }: { p: V3; w?: number; d?: number; h?: number; shroud?: boolean }) {
  const n = 14
  const ph = 0.04
  return (
    <group position={p}>
      {Array.from({ length: n }, (_, i) => (
        <Box key={i} p={[0, 0.12 + i * (ph + 0.004), 0]} s={[w, ph, d]} m={i % 5 === 4 ? 'champagne' : 'plate'} />
      ))}
      <Tube a={[-w * 0.3, 0.05, 0]} b={[-w * 0.3, h, 0]} r={0.011} m="chrome" />
      <Tube a={[w * 0.3, 0.05, 0]} b={[w * 0.3, h, 0]} r={0.011} m="chrome" />
      {shroud && <Box p={[0, h / 2 + 0.05, -d / 2 - 0.02]} s={[w + 0.12, h + 0.1, 0.02]} m="smokedGlass" />}
      <Box p={[0, h + 0.05, 0]} s={[w + 0.14, 0.06, d + 0.06]} m="frame" />
    </group>
  )
}

/** Poignée (barre transversale gainée). */
export function Handle({ a, b }: { a: V3; b: V3 }) {
  return <Tube a={a} b={b} r={0.017} m="rubberGrip" />
}

export function G({ children, p = [0, 0, 0], r = [0, 0, 0], s }: { children: ReactNode; p?: V3; r?: V3; s?: V3 }) {
  return <group position={p} rotation={r} scale={s}>{children}</group>
}

/**
 * Fusionne les maillages statiques enfants par matériau (réduit fortement les appels de dessin).
 * Les originaux restent dans la scène, invisibles : la sélection par clic continue de fonctionner.
 */
export function Static({ children, k }: { children: ReactNode; k: string }) {
  const ref = useRef<THREE.Group>(null)
  const [merged, setMerged] = useState<THREE.Group | null>(null)
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    root.visible = true
    root.updateWorldMatrix(true, true)
    const inv = root.matrixWorld.clone().invert()
    const byMat = new Map<THREE.Material, THREE.BufferGeometry[]>()
    root.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh || Array.isArray(m.material)) return
      let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
      for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
      if (!g.attributes.uv) {
        g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2))
      }
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld))
      g = g.index ? g.toNonIndexed() : g
      const list = byMat.get(m.material) ?? []
      list.push(g)
      byMat.set(m.material, list)
    })
    const out = new THREE.Group()
    for (const [material, geoms] of byMat) {
      const geo = mergeGeometries(geoms, false)
      geoms.forEach((x) => x.dispose())
      if (!geo) continue
      const mesh = new THREE.Mesh(geo, material)
      mesh.castShadow = true
      mesh.receiveShadow = true
      out.add(mesh)
    }
    root.visible = false
    setMerged(out)
    return () => {
      out.traverse((o) => (o as THREE.Mesh).geometry?.dispose())
    }
  }, [k])
  return (
    <>
      <group ref={ref}>{children}</group>
      {merged && <primitive object={merged} />}
    </>
  )
}

/** Boîte aux UV à l'échelle du monde (1 répétition de texture tous les 2 m) : pas d'étirement sur les grands murs. */
export function worldBox(w: number, h: number, d: number) {
  const g = new THREE.BoxGeometry(w, h, d)
  const uv = g.attributes.uv as THREE.BufferAttribute
  // ordre des faces : +x, −x, +y, −y, +z, −z (4 sommets chacune)
  const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k
    uv.setXY(i, uv.getX(i) * dims[f][0] / 2, uv.getY(i) * dims[f][1] / 2)
  }
  return g
}


/** Boîte à UV monde (bardage, béton) : la texture garde son échelle quelle que soit la taille. */
export function WBox({ p, s, m = 'concrete' }: { p: V3; s: V3; m?: MatKey }) {
  const geo = useMemo(() => worldBox(s[0], s[1], s[2]), [s[0], s[1], s[2]])
  return <mesh geometry={geo} position={p} material={mat(m)} castShadow receiveShadow />
}
