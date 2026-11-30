import type { ReactNode } from 'react'
import { CATEGORY_LABEL, type EquipDef } from '../data/catalog'
import type { ItemGeom } from '../engine/analysis'
import { eur } from '../engine/budget'
import { fmtM } from '../engine/geometry'

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="toggle" title={hint}>
      <span>{label}</span>
      <span className={`relative h-4 w-7 rounded-full transition ${checked ? 'bg-gold' : 'bg-white/15'}`}>
        <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-[#120e18] transition ${checked ? 'left-3.5' : 'left-0.5'}`} />
      </span>
      <input type="checkbox" className="hidden" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  )
}

export function Section({ title, children, right }: { title: string; children: ReactNode; right?: ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between"><h3 className="h-section">{title}</h3>{right}</div>
      {children}
    </div>
  )
}

export function KV({ k, v, strong }: { k: ReactNode; v: ReactNode; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-white/5 py-1 text-xs">
      <span className="text-ivory/70">{k}</span>
      <span className={`text-right tabular-nums ${strong ? 'font-semibold text-gold' : ''}`}>{v}</span>
    </div>
  )
}

export function StatusChip({ status }: { status: string }) {
  const c = status === 'validée' ? 'border-emerald-400/60 text-emerald-300' : status === 'optionnelle' ? 'border-sky-400/60 text-sky-300' : 'border-amber-400/60 text-amber-300'
  return <span className={`chip ${c}`}>{status}</span>
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="mt-2 rounded-md border border-gold/20 bg-gold/5 p-2 text-[11px] leading-relaxed text-ivory/80">{children}</p>
}

/** Fiche équipement. */
export function EquipCard({ def, geom }: { def: EquipDef; geom?: ItemGeom }) {
  return (
    <div className="mt-2 rounded-lg border border-gold/30 bg-black/25 p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[10px] uppercase tracking-[.18em] text-gold">{CATEGORY_LABEL[def.category]}</div>
          <div className="text-sm font-semibold">{def.name}</div>
          <div className="text-[11px] text-ivory/70">{def.brand} — {def.ref}</div>
        </div>
        <StatusChip status={def.status} />
      </div>
      <div className="mt-2">
        <KV k="Dimensions (L × l × h)" v={`${fmtM(def.L)} × ${fmtM(def.W)} × ${fmtM(def.H)} m`} />
        <KV k="Source des dimensions" v={def.dimsSource === 'client' ? 'fournie par Smart & Strong' : 'estimation à confirmer'} />
        <KV k="Poids" v={`≈ ${def.weightKg} kg (estimation)`} />
        <KV k="Charge au sol moyenne" v={`≈ ${Math.round(def.weightKg / (def.L * def.W))} kg/m² hors utilisateur et disques`} />
        <KV k="Prix" v={`${eur(def.price)} HT (${def.priceStatus})`} />
        <KV k="Surface physique" v={`${fmtM(def.L * def.W, 2)} m²`} />
        <KV k="Surface opérationnelle" v={`${fmtM((def.L + def.clearance.front + def.clearance.back) * (def.W + def.clearance.left + def.clearance.right), 2)} m²`} />
        <KV k="Dégagements av. / arr. / g. / d." v={`${def.clearance.front} / ${def.clearance.back} / ${def.clearance.left} / ${def.clearance.right} m`} />
        <KV k="Postes simultanés" v={def.stations} />
        {def.stored && <KV k="Position rangée" v={`${def.stored.label} (${fmtM(def.stored.L)} × ${fmtM(def.stored.W)} m)`} />}
        {geom && <KV k="Position (centre)" v={`x ${fmtM(geom.item.x)} · z ${fmtM(geom.item.z)} · ${geom.item.rot}°`} />}
      </div>
      {def.notes && <p className="mt-2 text-[11px] leading-relaxed text-ivory/70">{def.notes}</p>}
      {def.url && <a className="mt-2 inline-block text-[11px] text-gold underline" href={def.url} target="_blank" rel="noreferrer">Site constructeur (référence à vérifier)</a>}
      <p className="mt-2 text-[10px] text-ivory/50">Modèle 3D : approximation géométrique à l’échelle, pas un modèle constructeur.</p>
    </div>
  )
}

export function download(name: string, data: string | Blob, type = 'application/json') {
  const blob = typeof data === 'string' ? new Blob([data], { type }) : data
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
