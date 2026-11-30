import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { doorGeometry } from '../engine/building'
import { fmtM, type V2 } from '../engine/geometry'
import { useDerived } from '../state/derived'
import { useStore } from '../state/store'

const C = {
  bg: '#0f0d13', grid: 'rgba(239,232,219,0.05)', grid5: 'rgba(239,232,219,0.12)', wall: '#6b6872', wallFill: '#2e2c33',
  part: '#8d8994', glass: '#7fa6c4', text: '#EFE8DB', dim: '#C8A66B', foot: '#3a2a4d', footStroke: '#C8A66B',
  zone: 'rgba(200,166,107,0.10)', zoneStroke: 'rgba(200,166,107,0.45)', red: '#ff3b3b', orange: '#ff9b2f', circ: 'rgba(120,150,200,0.13)',
}
const pts = (p: V2[]) => p.map((v) => `${v.x.toFixed(3)},${v.z.toFixed(3)}`).join(' ')

function Dim({ x0, z0, x1, z1, off, label, vertical }: { x0: number; z0: number; x1: number; z1: number; off: number; label: string; vertical?: boolean }) {
  const t = 0.12
  if (!vertical) {
    const y = z0 + off
    return (
      <g stroke={C.dim} strokeWidth={0.02} fill="none">
        <line x1={x0} y1={z0} x2={x0} y2={y + Math.sign(off) * t} />
        <line x1={x1} y1={z1} x2={x1} y2={y + Math.sign(off) * t} />
        <line x1={x0} y1={y} x2={x1} y2={y} />
        <line x1={x0 - t} y1={y + t} x2={x0 + t} y2={y - t} />
        <line x1={x1 - t} y1={y + t} x2={x1 + t} y2={y - t} />
        <text x={(x0 + x1) / 2} y={y - 0.1} fill={C.dim} stroke="none" fontSize={0.3} textAnchor="middle">{label}</text>
      </g>
    )
  }
  const x = x0 + off
  return (
    <g stroke={C.dim} strokeWidth={0.02} fill="none">
      <line x1={x0} y1={z0} x2={x + Math.sign(off) * t} y2={z0} />
      <line x1={x1} y1={z1} x2={x + Math.sign(off) * t} y2={z1} />
      <line x1={x} y1={z0} x2={x} y2={z1} />
      <line x1={x - t} y1={z0 + t} x2={x + t} y2={z0 - t} />
      <line x1={x - t} y1={z1 + t} x2={x + t} y2={z1 - t} />
      <text x={x + 0.12} y={(z0 + z1) / 2} fill={C.dim} stroke="none" fontSize={0.3} textAnchor="middle" transform={`rotate(-90 ${x + 0.12} ${(z0 + z1) / 2})`}>{label}</text>
    </g>
  )
}

export function PlanView({ editable }: { editable: boolean }) {
  const { b, a, cfg } = useDerived()
  const view = useStore((s) => s.view)
  const selected = useStore((s) => s.selected)
  const select = useStore((s) => s.select)
  const updateItem = useStore((s) => s.updateItem)
  const svgRef = useRef<SVGSVGElement>(null)
  const p = b.params
  const [vb, setVb] = useState({ x: -1.6, y: -1.5, w: p.width + 3.6, h: p.length + 3.2 })
  const drag = useRef<{ uid?: string; ox: number; oz: number; pan?: { x: number; y: number; vx: number; vy: number } } | null>(null)

  const toPlan = useCallback((cx: number, cy: number) => {
    const svg = svgRef.current!
    const pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy
    const r = pt.matrixTransform(svg.getScreenCTM()!.inverse())
    return { x: r.x, z: r.y }
  }, [])

  const snap = (v: number) => Math.round(v / 0.05) * 0.05

  const onDown = (e: React.PointerEvent, uid?: string) => {
    e.stopPropagation()
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
    const pp = toPlan(e.clientX, e.clientY)
    if (uid) {
      select(uid)
      if (!editable) return
      const it = cfg.items.find((i) => i.uid === uid)!
      drag.current = { uid, ox: pp.x - it.x, oz: pp.z - it.z }
    } else {
      select(null)
      drag.current = { ox: 0, oz: 0, pan: { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y } }
    }
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    if (d.uid) {
      const pp = toPlan(e.clientX, e.clientY)
      updateItem(d.uid, { x: Math.round(snap(pp.x - d.ox) * 1000) / 1000, z: Math.round(snap(pp.z - d.oz) * 1000) / 1000 })
    } else if (d.pan) {
      const svg = svgRef.current!
      const k = vb.w / svg.clientWidth
      setVb((v) => ({ ...v, x: d.pan!.vx - (e.clientX - d.pan!.x) * k, y: d.pan!.vy - (e.clientY - d.pan!.y) * k }))
    }
  }
  const onUp = () => { drag.current = null }

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const f = e.deltaY > 0 ? 1.1 : 1 / 1.1
      const pp = toPlan(e.clientX, e.clientY)
      setVb((v) => {
        const w = Math.min(60, Math.max(3, v.w * f)), h = v.h * (w / v.w)
        return { x: pp.x - (pp.x - v.x) * (w / v.w), y: pp.z - (pp.z - v.y) * (h / v.h), w, h }
      })
    }
    svg.addEventListener('wheel', wheel, { passive: false })
    return () => svg.removeEventListener('wheel', wheel)
  }, [toPlan])

  useEffect(() => {
    if (!editable) return
    const key = (e: KeyboardEvent) => {
      const st = useStore.getState()
      if (!st.selected || (e.target as HTMLElement).tagName === 'INPUT') return
      const it = st.configs.find((c) => c.id === st.activeId)!.items.find((i) => i.uid === st.selected)
      if (!it) return
      if (e.key === 'r' || e.key === 'R') st.updateItem(it.uid, { rot: ((it.rot + (e.shiftKey ? -15 : 90)) % 360 + 360) % 360 })
      const step = e.shiftKey ? 0.5 : 0.05
      const mv: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
      if (mv[e.key]) { e.preventDefault(); st.updateItem(it.uid, { x: +(it.x + mv[e.key][0]).toFixed(3), z: +(it.z + mv[e.key][1]).toFixed(3) }) }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [editable])

  const grid = useMemo(() => {
    const lines = []
    for (let x = 0; x <= p.width + 1e-6; x += 1) lines.push(<line key={`x${x}`} x1={x} y1={0} x2={x} y2={p.length} stroke={x % 5 === 0 ? C.grid5 : C.grid} strokeWidth={0.015} />)
    for (let z = 0; z <= p.length + 1e-6; z += 1) lines.push(<line key={`z${z}`} x1={0} y1={z} x2={p.width} y2={z} stroke={z % 5 === 0 ? C.grid5 : C.grid} strokeWidth={0.015} />)
    return lines
  }, [p.width, p.length])

  const s = b.stair
  const steps = []
  for (let i = 0; i <= s.risersPerFlight - 1; i++) {
    const xl = s.lowerFlight.x0 + i * s.going
    steps.push(<line key={`l${i}`} x1={xl} y1={s.lowerFlight.z0} x2={xl} y2={s.lowerFlight.z1} stroke={C.part} strokeWidth={0.012} />)
    steps.push(<line key={`u${i}`} x1={xl} y1={s.upperFlight.z0} x2={xl} y2={s.upperFlight.z1} stroke={C.part} strokeWidth={0.012} />)
  }
  const c = a.surfaces.central
  const ic = a.surfaces.idleCentral

  const zoom = (f: number) => setVb((v) => {
    const w = Math.min(60, Math.max(3, v.w * f)), h = v.h * (w / v.w)
    return { x: v.x + (v.w - w) / 2, y: v.y + (v.h - h) / 2, w, h }
  })
  return (
    <div className="relative h-full w-full">
    <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-1">
      <button className="btn btn-gold !px-3" onClick={() => zoom(1 / 1.25)}>+</button>
      <button className="btn !bg-[#120e18] !px-3" onClick={() => zoom(1.25)}>−</button>
      <button className="btn !bg-[#120e18] !px-3" title="Recentrer" onClick={() => setVb({ x: -1.6, y: -1.5, w: p.width + 3.6, h: p.length + 3.2 })}>⟲</button>
    </div>
    <svg
      id="s2-plan" ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      className="w-full h-full touch-none select-none" preserveAspectRatio="xMidYMid meet" style={{ background: C.bg, fontFamily: 'Montserrat, Arial, sans-serif' }}
      onPointerDown={(e) => onDown(e)} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}
    >
      <defs>
        <pattern id="hatch" width="0.15" height="0.15" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="0.15" stroke={C.wall} strokeWidth="0.03" />
        </pattern>
        <pattern id="circ" width="0.3" height="0.3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="0.3" stroke="rgba(127,166,196,0.35)" strokeWidth="0.02" />
        </pattern>
      </defs>
      {grid}
      {/* Locaux annexes */}
      {b.rooms.map((r) => (
        <g key={r.def.id}>
          <rect x={r.useful.x0} y={r.useful.z0} width={r.useful.x1 - r.useful.x0} height={r.useful.z1 - r.useful.z0} fill="rgba(52,52,56,0.55)" />
          <text x={(r.useful.x0 + r.useful.x1) / 2} y={1.6} fill={C.text} fontSize={0.26} textAnchor="middle" fontWeight={600}>{r.label.length > 22 ? r.label.split(' + ').map((t, i) => <tspan key={i} x={(r.useful.x0 + r.useful.x1) / 2} dy={i ? 0.32 : 0}>{t}</tspan>) : r.label}</text>
          <text x={(r.useful.x0 + r.useful.x1) / 2} y={2.15} fill={C.dim} fontSize={0.24} textAnchor="middle">{fmtM(r.usefulArea)} m² utiles</text>
        </g>
      ))}
      {/* Circulations */}
      <rect x={b.corridor.x0} y={b.corridor.z0} width={b.corridor.x1 - b.corridor.x0} height={b.corridor.z1 - b.corridor.z0} fill="url(#circ)" />
      <rect x={b.entry.x0} y={b.entry.z0} width={b.entry.x1 - b.entry.x0} height={b.entry.z1 - b.entry.z0} fill="url(#circ)" />
      {cfg.zones.map((z) => (
        <g key={z.id}>
          <rect x={z.rect.x0} y={z.rect.z0} width={z.rect.x1 - z.rect.x0} height={z.rect.z1 - z.rect.z0} fill={z.kind === 'circulation' ? 'url(#circ)' : 'rgba(200,166,107,0.06)'} stroke={z.kind === 'activity' ? C.dim : 'none'} strokeDasharray="0.2 0.12" strokeWidth={0.025} />
          {z.kind === 'activity' && <text x={(z.rect.x0 + z.rect.x1) / 2} y={(z.rect.z0 + z.rect.z1) / 2} fill={C.dim} fontSize={0.2} textAnchor="middle" transform={`rotate(-90 ${(z.rect.x0 + z.rect.x1) / 2} ${(z.rect.z0 + z.rect.z1) / 2})`}>{z.label}</text>}
        </g>
      ))}
      {/* Zone centrale libre (plus grand rectangle continu) */}
      {c.area > 0.5 && (
        <g>
          <rect x={c.x0} y={c.z0} width={c.x1 - c.x0} height={c.z1 - c.z0} fill="rgba(200,166,107,0.08)" stroke={C.dim} strokeWidth={0.03} strokeDasharray="0.25 0.12" />
          <text x={(c.x0 + c.x1) / 2} y={(c.z0 + c.z1) / 2} fill={C.dim} fontSize={0.22} textAnchor="middle">libre {fmtM(c.area, 1)} m²</text>
        </g>
      )}
      {ic.area > 0.5 && view.clearances && (
        <rect x={ic.x0} y={ic.z0} width={ic.x1 - ic.x0} height={ic.z1 - ic.z0} fill="none" stroke="rgba(239,232,219,0.35)" strokeWidth={0.02} strokeDasharray="0.06 0.08" />
      )}
      {/* Équipements */}
      {a.geoms.map((g) => {
        const conf = a.conflictUids.get(g.item.uid)
        const sel = selected === g.item.uid
        const stroke = conf === 'red' ? C.red : conf === 'orange' ? C.orange : C.footStroke
        const cx = g.item.x, cz = g.item.z
        const front = { x: cx - Math.sin(g.item.rot * Math.PI / 180) * (g.L / 2 - 0.12), z: cz + Math.cos(g.item.rot * Math.PI / 180) * (g.L / 2 - 0.12) }
        return (
          <g key={g.item.uid} onPointerDown={(e) => onDown(e, g.item.uid)} style={{ cursor: editable ? 'move' : 'pointer' }}>
            {view.clearances && <polygon points={pts(g.zone)} fill={conf === 'red' ? 'rgba(255,59,59,0.16)' : conf === 'orange' ? 'rgba(255,155,47,0.14)' : C.zone} stroke={conf ? stroke : C.zoneStroke} strokeWidth={0.018} strokeDasharray="0.1 0.06" />}
            <polygon points={pts(g.foot)} fill={g.item.state === 'stored' ? '#2b2733' : C.foot} stroke={sel ? '#ffffff' : stroke} strokeWidth={sel ? 0.05 : 0.03} />
            <circle cx={front.x} cy={front.z} r={0.06} fill={stroke} />
            {view.labels && (
              <text x={cx} y={cz} fill={C.text} fontSize={Math.min(0.2, Math.max(0.12, Math.min(g.L, g.W) * 0.16))} textAnchor="middle" dominantBaseline="middle" style={{ pointerEvents: 'none' }}>
                {g.def.short ?? g.def.name}
              </text>
            )}
          </g>
        )
      })}
      {/* Murs */}
      {b.walls.map((w) => {
        if (w.kind === 'lintel') return null
        if (!view.partitions && w.kind === 'partition' && !w.id.startsWith('core')) return null
        const r = w.rect
        return <rect key={w.id} x={r.x0} y={r.z0} width={r.x1 - r.x0} height={r.z1 - r.z0} fill={w.kind === 'exterior' ? 'url(#hatch)' : w.kind === 'glass' ? C.glass : C.part} stroke={w.kind === 'exterior' ? C.wall : 'none'} strokeWidth={0.02} />
      })}
      {/* Portes et débattements */}
      {b.doors.filter((d) => d.floorY === 0).map((d) => {
        const g = doorGeometry(d)
        const w = d.to - d.from
        const sweep = (d.wallAxis === 'x' ? (d.hinge === 'from' ? d.swing < 0 : d.swing > 0) : (d.hinge === 'from' ? d.swing > 0 : d.swing < 0)) ? 0 : 1
        return (
          <g key={d.id} stroke={d.kind === 'club' ? C.dim : C.text} strokeWidth={0.02} fill="none">
            <line x1={g.hinge.x} y1={g.hinge.z} x2={g.open.x} y2={g.open.z} strokeWidth={0.04} />
            <path d={`M ${g.open.x} ${g.open.z} A ${w} ${w} 0 0 ${sweep} ${g.closed.x} ${g.closed.z}`} strokeDasharray="0.06 0.05" />
          </g>
        )
      })}
      {/* Escalier */}
      <g>
        <rect x={s.core.x0} y={s.core.z0} width={s.core.x1 - s.core.x0} height={s.core.z1 - s.core.z0} fill="rgba(20,20,24,0.8)" />
        {steps}
        <rect x={s.midLanding.x0} y={s.midLanding.z0} width={s.midLanding.x1 - s.midLanding.x0} height={s.midLanding.z1 - s.midLanding.z0} fill="rgba(80,80,90,0.35)" />
        <line x1={s.lowerFlight.x0} y1={s.lowerFlight.z0} x2={s.midLanding.x0} y2={s.lowerFlight.z0} stroke={C.part} strokeWidth={0.04} />
        <polyline points={`${s.lowerFlight.x0 + 0.2},${(s.lowerFlight.z0 + s.lowerFlight.z1) / 2} ${s.midLanding.x0 + 0.45},${(s.lowerFlight.z0 + s.lowerFlight.z1) / 2} ${s.midLanding.x0 + 0.45},${(s.upperFlight.z0 + s.upperFlight.z1) / 2} ${s.topLanding.x1 - 0.2},${(s.upperFlight.z0 + s.upperFlight.z1) / 2}`} fill="none" stroke={C.dim} strokeWidth={0.025} markerEnd="" />
        <text x={(s.hole.x0 + s.hole.x1) / 2} y={s.core.z0 - 0.15} fill={C.dim} fontSize={0.2} textAnchor="middle">Escalier {s.risersPerFlight * 2} × {fmtM(s.rise * 100, 1)} cm · giron {fmtM(s.going * 100, 1)} cm</text>
        <text x={s.topLanding.x0 + 0.7} y={s.core.z1 - 0.3} fill={C.text} fontSize={0.17} textAnchor="middle">palier</text>
        <text x={b.entry.x0 - 0.05} y={b.entry.z1 + 0.25} fill={C.dim} fontSize={0.18} textAnchor="end">Accès badge / QR</text>
      </g>
      {/* Cotations */}
      <Dim x0={0} z0={0} x1={p.width} z1={0} off={-0.85} label={`${fmtM(p.width)} m`} />
      {(() => {
        let x = 0
        return p.rooms.map((r) => {
          const el = <Dim key={r.id} x0={x} z0={0} x1={x + r.width} z1={0} off={-0.4} label={fmtM(r.width)} />
          x += r.width
          return el
        })
      })()}
      <Dim x0={p.width} z0={0} x1={p.width} z1={p.length} off={1.25} label={`${fmtM(p.length)} m`} vertical />
      <Dim x0={p.width} z0={0} x1={p.width} z1={p.annexDepth} off={0.6} label={fmtM(p.annexDepth)} vertical />
      <Dim x0={p.width} z0={p.annexDepth} x1={p.width} z1={p.length} off={0.6} label={fmtM(p.length - p.annexDepth)} vertical />
      <Dim x0={s.core.x0} z0={p.length} x1={p.width} z1={p.length} off={0.7} label={`escalier ${fmtM(p.stair.width)}`} />
      <Dim x0={0} z0={p.length} x1={s.core.x0} z1={p.length} off={0.7} label={fmtM(s.core.x0)} />
      <Dim x0={0} z0={s.core.z0} x1={0} z1={p.length} off={-0.6} label={fmtM(p.stair.depth)} vertical />
      <text x={0} y={p.length + 1.35} fill={C.text} fontSize={0.24}>S² Smart & Strong — plan d’implantation {cfg.short} « {cfg.name} » · maquette d’étude, non réglementaire · cotes en mètres</text>
      <text x={0} y={p.length + 1.65} fill="rgba(239,232,219,0.6)" fontSize={0.18}>Plateau net {fmtM(b.areas.sportNet, 2)} m² · occupée {fmtM(a.surfaces.occupied, 1)} m² · opérationnelle {fmtM(a.surfaces.operational, 1)} m² · circulations {fmtM(a.surfaces.circulation, 1)} m² · zone centrale libre {fmtM(c.area, 1)} m²</text>
      {/* Nord conventionnel */}
      <g transform={`translate(${p.width + 1.2} ${-0.9})`}>
        <circle r={0.3} fill="none" stroke={C.text} strokeWidth={0.02} />
        <path d="M 0 -0.28 L 0.09 0.05 L 0 0 L -0.09 0.05 Z" fill={C.text} />
        <text y={0.55} fill={C.text} fontSize={0.18} textAnchor="middle">N ?</text>
      </g>
    </svg>
    </div>
  )
}
