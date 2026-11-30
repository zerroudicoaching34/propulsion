import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { Analysis } from '../engine/analysis'
import type { DerivedBuilding } from '../engine/building'
import { pointInConvex, type V2 } from '../engine/geometry'

/** Entrées tactiles partagées avec l'interface (joystick + regard). */
export const touchInput = { mx: 0, mz: 0, lookDX: 0, lookDY: 0 }

const RADIUS = 0.25

export function FirstPerson({ b, a, eyeHeight }: { b: DerivedBuilding; a: Analysis; eyeHeight: number }) {
  const { camera, gl } = useThree()
  const st = useRef({ x: 10.2, z: 14.6, yaw: Math.PI * 0.82, pitch: -0.05, keys: new Set<string>(), locked: false })

  useEffect(() => {
    camera.position.set(st.current.x, eyeHeight, st.current.z)
    ;(camera as THREE.PerspectiveCamera).fov = 70
    camera.updateProjectionMatrix()
    const kd = (e: KeyboardEvent) => { st.current.keys.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault() }
    const ku = (e: KeyboardEvent) => st.current.keys.delete(e.code)
    const el = gl.domElement
    const click = () => { if (!('ontouchstart' in window)) el.requestPointerLock?.() }
    const plc = () => { st.current.locked = document.pointerLockElement === el }
    const mm = (e: MouseEvent) => {
      if (!st.current.locked) return
      st.current.yaw -= e.movementX * 0.0022
      st.current.pitch = THREE.MathUtils.clamp(st.current.pitch - e.movementY * 0.0022, -1.3, 1.3)
    }
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku)
    el.addEventListener('click', click); document.addEventListener('pointerlockchange', plc); document.addEventListener('mousemove', mm)
    return () => {
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku)
      el.removeEventListener('click', click); document.removeEventListener('pointerlockchange', plc); document.removeEventListener('mousemove', mm)
      if (document.pointerLockElement === el) document.exitPointerLock()
    }
  }, [camera, gl, eyeHeight])

  const blocked = (x: number, z: number) => {
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * Math.PI * 2
      const p: V2 = { x: x + Math.cos(ang) * RADIUS, z: z + Math.sin(ang) * RADIUS }
      for (const r of b.obstacles) if (p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1) return true
      for (const g of a.geoms) if (pointInConvex(p, g.foot)) return true
    }
    // limites extérieures
    return x < -0.1 || z < -0.1 || x > b.params.width + 0.1 || z > b.params.length + 0.1
  }

  useFrame((_, dt) => {
    const s = st.current
    const k = s.keys
    let f = 0, r = 0
    if (k.has('KeyW') || k.has('KeyZ') || k.has('ArrowUp')) f += 1
    if (k.has('KeyS') || k.has('ArrowDown')) f -= 1
    if (k.has('KeyA') || k.has('KeyQ')) r -= 1
    if (k.has('KeyD')) r += 1
    if (k.has('ArrowLeft')) s.yaw += 1.8 * dt
    if (k.has('ArrowRight')) s.yaw -= 1.8 * dt
    f += -touchInput.mz; r += touchInput.mx
    s.yaw -= touchInput.lookDX * 0.005; s.pitch = THREE.MathUtils.clamp(s.pitch - touchInput.lookDY * 0.005, -1.3, 1.3)
    touchInput.lookDX = 0; touchInput.lookDY = 0
    const speed = (k.has('ShiftLeft') ? 2.6 : 1.4) * Math.min(dt, 0.05)
    const fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw)
    const rx = Math.cos(s.yaw), rz = -Math.sin(s.yaw)
    const dx = (fx * f + rx * r) * speed, dz = (fz * f + rz * r) * speed
    if (dx && !blocked(s.x + dx, s.z)) s.x += dx
    if (dz && !blocked(s.x, s.z + dz)) s.z += dz
    camera.position.set(s.x, eyeHeight, s.z)
    camera.rotation.set(s.pitch, s.yaw, 0, 'YXZ')
  })
  return null
}
