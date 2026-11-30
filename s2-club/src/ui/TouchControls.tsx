import { useRef, useState } from 'react'
import { touchInput } from '../three/FirstPerson'

/** Joystick de déplacement + zone de regard pour la visite sur mobile et tablette. */
export function TouchControls() {
  const base = useRef<HTMLDivElement>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const look = useRef<{ x: number; y: number } | null>(null)
  const moveJoy = (cx: number, cy: number) => {
    const r = base.current!.getBoundingClientRect()
    let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2)
    const m = Math.hypot(dx, dy), R = r.width / 2
    if (m > R) { dx = dx / m * R; dy = dy / m * R }
    setKnob({ x: dx, y: dy })
    touchInput.mx = dx / R; touchInput.mz = dy / R
  }
  const end = () => { setKnob({ x: 0, y: 0 }); touchInput.mx = 0; touchInput.mz = 0 }
  return (
    <>
      <div
        className="absolute right-0 top-0 z-10 h-full w-1/2 touch-none md:hidden"
        onPointerDown={(e) => { look.current = { x: e.clientX, y: e.clientY } }}
        onPointerMove={(e) => { if (!look.current) return; touchInput.lookDX += e.clientX - look.current.x; touchInput.lookDY += e.clientY - look.current.y; look.current = { x: e.clientX, y: e.clientY } }}
        onPointerUp={() => { look.current = null }}
      />
      <div
        ref={base}
        className="absolute bottom-[48vh] left-6 z-40 h-28 w-28 touch-none rounded-full border border-gold/50 bg-black/30 backdrop-blur md:bottom-8 md:left-[410px]"
        onPointerDown={(e) => { (e.target as Element).setPointerCapture(e.pointerId); moveJoy(e.clientX, e.clientY) }}
        onPointerMove={(e) => e.buttons && moveJoy(e.clientX, e.clientY)}
        onPointerUp={end} onPointerCancel={end}
      >
        <div className="absolute left-1/2 top-1/2 h-10 w-10 rounded-full bg-gold/80" style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }} />
      </div>
    </>
  )
}
