import { useMemo, useRef, useState } from 'react'
import { analyse, type Configuration } from '../../engine/analysis'
import { computeBudget, eur } from '../../engine/budget'
import { fmtM } from '../../engine/geometry'
import { useDerived } from '../../state/derived'
import { useStore } from '../../state/store'
import { download, Note, Section } from '../common'

export function ConfigsPanel() {
  const configs = useStore((s) => s.configs)
  const activeId = useStore((s) => s.activeId)
  const setActive = useStore((s) => s.setActive)
  const duplicate = useStore((s) => s.duplicateConfig)
  const rename = useStore((s) => s.renameConfig)
  const del = useStore((s) => s.deleteConfig)
  const reset = useStore((s) => s.resetConfig)
  const importConfig = useStore((s) => s.importConfig)
  const building = useStore((s) => s.building)
  const quotes = useStore((s) => s.quotes)
  const { b } = useDerived()
  const [name, setName] = useState('')
  const [armed, setArmed] = useState<string | null>(null)
  const [renaming, setRenaming] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const rows = useMemo(() => configs.map((c) => {
    const a = analyse(b, c)
    return { c, a, budget: computeBudget(c, quotes).total }
  }), [configs, b, quotes])
  const active = configs.find((c) => c.id === activeId)!
  const exportJSON = (c: Configuration) => download(`s2-configuration-${c.short}.json`, JSON.stringify({ format: 's2-club/configuration@1', exportedAt: new Date().toISOString(), building, configuration: c }, null, 2))
  const onImport = async (f: File) => {
    try {
      const j = JSON.parse(await f.text())
      const c = j.configuration ?? j
      if (!Array.isArray(c.items)) throw new Error('format')
      importConfig({ ...c, name: `${c.name ?? 'Import'} (import)` })
      setMsg('Configuration importée.')
    } catch { setMsg('Fichier JSON non reconnu : exportez-le depuis cette application (format s2-club).') }
  }
  return (
    <div>
      <Section title="Configurations">
        <div className="space-y-1">
          {rows.map(({ c, a, budget }) => (
            <button key={c.id} onClick={() => setActive(c.id)} className={`block w-full rounded-lg border p-2 text-left ${c.id === activeId ? 'border-gold bg-gold/10' : 'border-white/10 bg-black/20 hover:border-gold/40'}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold"><span className="text-gold">{c.short}</span> · {c.name}</span>
                <span className="text-[10px] text-ivory/60">{c.builtin ? 'intégrée' : 'sauvegardée'}</span>
              </div>
              <p className="mt-0.5 text-[10px] leading-snug text-ivory/60">{c.description}</p>
              <div className="mt-1 grid grid-cols-4 gap-1 text-[10px] tabular-nums text-ivory/80">
                <span>libre {fmtM(a.surfaces.central.area, 1)} m²</span>
                <span>postes {a.stations}</span>
                <span className={a.conflicts.some((x) => x.severity === 'red') ? 'text-red-300' : ''}>{a.conflicts.filter((x) => x.severity === 'red').length} rouge · {a.conflicts.filter((x) => x.severity === 'orange').length} or.</span>
                <span>{eur(budget)}</span>
              </div>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Comparatif">
        <div className="overflow-x-auto panel-scroll">
          <table className="w-full text-[10px] tabular-nums">
            <thead><tr className="text-gold"><th className="text-left">Indicateur</th>{rows.map(({ c }) => <th key={c.id} className="px-1 text-right">{c.short}</th>)}</tr></thead>
            <tbody>
              {[
                ['Occupée (m²)', (r: typeof rows[0]) => fmtM(r.a.surfaces.occupied, 1)],
                ['Opérationnelle (m²)', (r: typeof rows[0]) => fmtM(r.a.surfaces.operational, 1)],
                ['Circulation (m²)', (r: typeof rows[0]) => fmtM(r.a.surfaces.circulation, 1)],
                ['Libre totale (m²)', (r: typeof rows[0]) => fmtM(r.a.surfaces.free, 1)],
                ['Centrale continue (m²)', (r: typeof rows[0]) => fmtM(r.a.surfaces.central.area, 1)],
                ['Continue à l’arrêt (m²)', (r: typeof rows[0]) => fmtM(r.a.surfaces.idleCentral.area, 1)],
                ['Postes simultanés', (r: typeof rows[0]) => String(r.a.stations)],
                ['Rangés / réserve', (r: typeof rows[0]) => `${r.a.storedCount} / ${r.a.reserveCount}`],
              ].map(([k, f]) => (
                <tr key={k as string} className="border-t border-white/5"><td className="py-0.5 text-ivory/70">{k as string}</td>{rows.map((r) => <td key={r.c.id} className="px-1 text-right">{(f as (r: typeof rows[0]) => string)(r)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Sauvegarder / gérer">
        <div className="flex gap-1">
          <input className="field" placeholder={`Variante de ${active.name}`} value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn btn-gold" onClick={() => { duplicate(name || `Variante de ${active.name}`); setName('') }}>Sauvegarder sous</button>
        </div>
        <div className="mt-1 flex flex-wrap gap-1">
          {!active.builtin && (renaming === null
            ? <button className="btn" onClick={() => setRenaming(active.name)}>Renommer</button>
            : <span className="flex gap-1"><input id="cfg-rename" className="field" value={renaming} onChange={(e) => setRenaming(e.target.value)} /><button className="btn btn-gold" onClick={() => { if (renaming.trim()) rename(active.id, renaming.trim()); setRenaming(null) }}>OK</button></span>)}
          {!active.builtin && <button className={`btn ${armed === 'del' ? '!border-red-400 text-red-300' : ''}`} onClick={() => { if (armed === 'del') { del(active.id); setArmed(null) } else setArmed('del') }}>{armed === 'del' ? 'Confirmer la suppression' : 'Supprimer'}</button>}
          {active.builtin && <button className={`btn ${armed === 'reset' ? '!border-red-400 text-red-300' : ''}`} onClick={() => { if (armed === 'reset') { reset(active.id); setArmed(null) } else setArmed('reset') }}>{armed === 'reset' ? 'Confirmer la réinitialisation' : 'Réinitialiser le plan'}</button>}
        </div>
      </Section>
      <Section title="Export / import JSON">
        <div className="flex flex-wrap gap-1">
          <button className="btn btn-gold" onClick={() => exportJSON(active)}>Exporter {active.short} (JSON)</button>
          <button className="btn" onClick={() => download('s2-toutes-configurations.json', JSON.stringify({ format: 's2-club/bundle@1', building, configurations: configs }, null, 2))}>Tout exporter</button>
          <button className="btn" onClick={async () => { try { await navigator.clipboard.writeText(JSON.stringify({ format: 's2-club/configuration@1', building, configuration: active }, null, 2)); setMsg('JSON copié dans le presse-papiers.') } catch { setMsg('Copie refusée par le navigateur : utilisez « Exporter ».') } }}>Copier le JSON</button>
          <button className="btn" onClick={() => file.current?.click()}>Importer…</button>
          <input ref={file} type="file" accept="application/json" className="hidden" onChange={(e) => e.target.files?.[0] && onImport(e.target.files[0])} />
        </div>
        {msg && <p className="mt-1 text-[11px] text-gold">{msg}</p>}
        <Note>Les configurations sont sauvegardées automatiquement dans ce navigateur. Le JSON contient les paramètres du bâtiment et la position de chaque équipement (centre x, z en mètres, rotation en degrés).</Note>
      </Section>
    </div>
  )
}
