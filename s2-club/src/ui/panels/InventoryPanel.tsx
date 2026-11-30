import { CATALOG, CATALOG_BY_ID, CATEGORY_LABEL, LOOSE_EQUIPMENT } from '../../data/catalog'
import { fmtM } from '../../engine/geometry'
import { useDerived } from '../../state/derived'
import { useActiveConfig, useStore } from '../../state/store'
import { EquipCard, Note, Section, StatusChip } from '../common'

export function InventoryPanel() {
  const cfg = useActiveConfig()
  const { a } = useDerived()
  const select = useStore((s) => s.select)
  const selected = useStore((s) => s.selected)
  const updateItem = useStore((s) => s.updateItem)
  const addItem = useStore((s) => s.addItem)
  const sel = cfg.items.find((i) => i.uid === selected)
  return (
    <div>
      <Section title={`Inventaire — configuration ${cfg.short}`}>
        <p className="text-[11px] text-ivory/70">Cliquez une ligne pour afficher la fiche. Les équipements optionnels sont désactivés par défaut : activez-les pour mesurer leur impact sur la surface.</p>
      </Section>
      {Object.entries(CATEGORY_LABEL).map(([cat, label]) => {
        const defs = CATALOG.filter((d) => d.category === cat)
        if (!defs.length) return null
        return (
          <Section key={cat} title={label}>
            <div className="space-y-1">
              {defs.map((d) => {
                const items = cfg.items.filter((i) => i.defId === d.id)
                const on = items.filter((i) => i.enabled)
                return (
                  <div key={d.id} className="rounded-md border border-white/5 bg-black/20 p-2">
                    <div className="flex items-start justify-between gap-2">
                      <button className="text-left" onClick={() => items[0] && select(items[0].uid)}>
                        <div className="text-xs font-semibold">{d.name} <span className="text-ivory/50">× {on.length}</span></div>
                        <div className="text-[10px] text-ivory/60">{d.brand} · {d.ref} · {fmtM(d.L)} × {fmtM(d.W)} m{d.dimsSource === 'estimation' ? ' (estim.)' : ''}</div>
                      </button>
                      <StatusChip status={d.status} />
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {items.map((i) => {
                        const geomOk = a.geoms.some((g) => g.item.uid === i.uid)
                        const c = a.conflictUids.get(i.uid)
                        return (
                          <button key={i.uid} onClick={() => select(i.uid)} className={`chip ${selected === i.uid ? 'border-white text-white' : c === 'red' ? 'border-red-400 text-red-300' : c === 'orange' ? 'border-orange-300 text-orange-200' : 'border-gold/40 text-ivory/80'}`}>
                            #{i.uid.split('#')[1]} {!i.enabled ? 'désactivé' : i.state === 'reserve' ? 'réserve' : i.state === 'stored' ? 'rangé' : geomOk ? 'en service' : ''}
                          </button>
                        )
                      })}
                      {d.optional && items.map((i) => (
                        <button key={`t${i.uid}`} className="btn !py-0.5" onClick={() => updateItem(i.uid, { enabled: !i.enabled })}>{i.enabled ? 'Désactiver' : 'Activer l’option'}</button>
                      ))}
                      {d.optional && items.length === 0 && <button className="btn !py-0.5" onClick={() => addItem(d.id, 8, 10.5)}>Ajouter</button>}
                    </div>
                  </div>
                )
              })}
            </div>
          </Section>
        )
      })}
      <Section title="Petit matériel (budget)">
        {LOOSE_EQUIPMENT.map((l) => <div key={l.label} className="flex justify-between border-b border-white/5 py-1 text-[11px]"><span>{l.label}</span><span className="text-ivory/60">× {l.qty}</span></div>)}
      </Section>
      {sel && <Section title="Fiche"><EquipCard def={CATALOG_BY_ID[sel.defId]} geom={a.geoms.find((g) => g.item.uid === sel.uid)} /></Section>}
      <Note>Machines écartées précédemment : non intégrées. Aucune machine dédiée au développé épaules ni machine bras indépendante dans la configuration de base (Smart Arm et Panatta en option).</Note>
    </div>
  )
}
