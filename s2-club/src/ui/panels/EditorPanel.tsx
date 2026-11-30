import { useState } from 'react'
import { CATALOG, CATALOG_BY_ID, CATEGORY_LABEL } from '../../data/catalog'
import { fmtM } from '../../engine/geometry'
import { useDerived } from '../../state/derived'
import { useActiveConfig, useStore } from '../../state/store'
import { EquipCard, KV, Note, Section, Toggle } from '../common'

function Num({ label, value, step = 0.05, onChange, min, max }: { label: string; value: number; step?: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <label className="flex flex-col gap-0.5 text-[10px] uppercase tracking-wider text-ivory/60">
      {label}
      <input type="number" className="field" step={step} min={min} max={max} value={Number.isFinite(value) ? +value.toFixed(3) : 0} onChange={(e) => onChange(parseFloat(e.target.value))} />
    </label>
  )
}

export function EditorPanel() {
  const { a, b } = useDerived()
  const cfg = useActiveConfig()
  const selected = useStore((s) => s.selected)
  const select = useStore((s) => s.select)
  const updateItem = useStore((s) => s.updateItem)
  const removeItem = useStore((s) => s.removeItem)
  const addItem = useStore((s) => s.addItem)
  const building = useStore((s) => s.building)
  const setBuilding = useStore((s) => s.setBuilding)
  const updateRoom = useStore((s) => s.updateRoom)
  const setRoomsPreset = useStore((s) => s.setRoomsPreset)
  const resetBuilding = useStore((s) => s.resetBuilding)
  const resetConfig = useStore((s) => s.resetConfig)
  const [addId, setAddId] = useState(CATALOG[0].id)
  const it = cfg.items.find((i) => i.uid === selected)
  const def = it ? CATALOG_BY_ID[it.defId] : null
  const g = a.geoms.find((x) => x.item.uid === selected)
  const reds = a.conflicts.filter((c) => c.severity === 'red')
  const oranges = a.conflicts.filter((c) => c.severity === 'orange')
  const sumW = building.rooms.reduce((s, r) => s + r.width, 0)
  return (
    <div>
      <Section title="Éditeur d’implantation" right={cfg.builtin ? <button className="btn" onClick={() => resetConfig(cfg.id)}>Réinitialiser {cfg.short}</button> : undefined}>
        <p className="text-[11px] text-ivory/70">Glissez une machine sur le plan (pas de 5 cm). Clavier : <b>R</b> rotation 90°, <b>Maj+R</b> −15°, flèches ±5 cm (Maj : 50 cm). Les modifications sont sauvegardées automatiquement dans ce navigateur.</p>
      </Section>
      {it && def ? (
        <Section title="Machine sélectionnée">
          <div className="grid grid-cols-3 gap-1.5">
            <Num label="x centre (m)" value={it.x} onChange={(v) => updateItem(it.uid, { x: v })} />
            <Num label="z centre (m)" value={it.z} onChange={(v) => updateItem(it.uid, { z: v })} />
            <Num label="rotation (°)" value={it.rot} step={15} onChange={(v) => updateItem(it.uid, { rot: ((v % 360) + 360) % 360 })} />
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {[0, 90, 180, 270].map((r) => <button key={r} className={`btn ${it.rot === r ? 'btn-gold' : ''}`} onClick={() => updateItem(it.uid, { rot: r })}>{r}°</button>)}
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            <button className={`btn ${it.state === 'deployed' ? 'btn-gold' : ''}`} onClick={() => updateItem(it.uid, { state: 'deployed' })}>En service</button>
            {def.stored && <button className={`btn ${it.state === 'stored' ? 'btn-gold' : ''}`} onClick={() => updateItem(it.uid, { state: 'stored' })}>Rangé</button>}
            <button className={`btn ${it.state === 'reserve' ? 'btn-gold' : ''}`} onClick={() => updateItem(it.uid, { state: 'reserve' })}>En réserve</button>
            <button className="btn" onClick={() => removeItem(it.uid)}>Supprimer</button>
          </div>
          {def.optional && <Toggle label="Équipement optionnel activé" checked={it.enabled} onChange={(v) => updateItem(it.uid, { enabled: v })} />}
          <EquipCard def={def} geom={g} />
        </Section>
      ) : (
        <Note>Sélectionnez une machine sur le plan pour modifier ses coordonnées, sa rotation ou son état (en service, rangé, en réserve).</Note>
      )}
      <Section title={`Alertes (${reds.length} rouges · ${oranges.length} orange)`}>
        <div className="max-h-56 space-y-1 overflow-y-auto panel-scroll">
          {a.conflicts.length === 0 && <p className="text-[11px] text-emerald-300">Aucun conflit détecté.</p>}
          {a.conflicts.map((c, i) => (
            <button key={i} onClick={() => select(c.a)} className={`block w-full rounded-md border px-2 py-1 text-left text-[11px] ${c.severity === 'red' ? 'border-red-500/50 bg-red-500/10' : 'border-orange-400/40 bg-orange-400/5'}`}>
              {c.message}
            </button>
          ))}
        </div>
        <Note>Rouge : la machine empiète sur un mur, une autre machine, un dégagement nécessaire ou une circulation principale — ou n’a pas de place (réserve). Orange : deux surfaces opérationnelles se superposent ; à arbitrer, jamais à masquer.</Note>
      </Section>
      <Section title="Ajouter un équipement">
        <div className="flex gap-1">
          <select className="field" value={addId} onChange={(e) => setAddId(e.target.value)}>
            {Object.entries(CATEGORY_LABEL).map(([k, lab]) => (
              <optgroup key={k} label={lab}>
                {CATALOG.filter((d) => d.category === k).map((d) => <option key={d.id} value={d.id}>{d.name}{d.optional ? ' (option)' : ''}</option>)}
              </optgroup>
            ))}
          </select>
          <button className="btn btn-gold" onClick={() => addItem(addId, 8, 10.5)}>Ajouter</button>
        </div>
      </Section>
      <Section title="Cloisons des locaux annexes">
        <p className="mb-1 text-[11px] text-ivory/60">Largeurs d’axe en axe (somme {fmtM(sumW)} m / {fmtM(building.width)} m). Fusionner supprime la cloison avec le local suivant.</p>
        {building.rooms.map((r, i) => {
          const room = b.rooms.find((x) => x.ids.includes(r.id))
          return (
            <div key={r.id} className="mb-1 grid grid-cols-[1fr_70px_auto] items-center gap-1.5 text-[11px]">
              <span className="truncate">{r.label}{room && room.ids[0] === r.id ? <span className="text-gold"> · {fmtM(room.usefulArea)} m²</span> : null}</span>
              <input type="number" className="field" step={0.05} value={r.width} onChange={(e) => updateRoom(i, { width: parseFloat(e.target.value) })} />
              {i < building.rooms.length - 1 ? (
                <label className="flex items-center gap-1 text-[10px]"><input type="checkbox" checked={!!r.mergeWithNext} onChange={(e) => updateRoom(i, { mergeWithNext: e.target.checked })} />fusion</label>
              ) : <span />}
            </div>
          )
        })}
        <div className="mt-1 flex flex-wrap gap-1">
          <button className="btn" onClick={() => setRoomsPreset('default')}>Découpage provisoire</button>
          <button className="btn" onClick={() => setRoomsPreset('xl')}>Variante formation 15 places</button>
        </div>
        {b.warnings.map((w, i) => <p key={i} className="mt-1 text-[11px] text-red-300">⚠ {w}</p>)}
      </Section>
      <Section title="Dimensions paramétrables" right={<button className="btn" onClick={resetBuilding}>Valeurs initiales</button>}>
        <div className="grid grid-cols-2 gap-1.5">
          <Num label="Hauteur sous plafond (m)" value={building.ceilingHeight} step={0.05} min={2.5} max={6} onChange={(v) => setBuilding({ ceilingHeight: v })} />
          <Num label="Dalle (m)" value={building.slabThickness} step={0.01} onChange={(v) => setBuilding({ slabThickness: v })} />
          <Num label="Cloisons (m)" value={building.partition} step={0.01} min={0.05} max={0.3} onChange={(v) => setBuilding({ partition: v })} />
          <Num label="Murs extérieurs (m)" value={building.exteriorWall} step={0.05} onChange={(v) => setBuilding({ exteriorWall: v })} />
          <Num label="Circulation principale (m)" value={building.corridorWidth} step={0.05} min={0.9} max={2} onChange={(v) => setBuilding({ corridorWidth: v })} />
          <Num label="Profondeur locaux (m)" value={building.annexDepth} step={0.05} min={3} max={6} onChange={(v) => setBuilding({ annexDepth: v })} />
        </div>
        <KV k="Escalier" v={`${b.stair.risersPerFlight * 2} marches · h ${fmtM(b.stair.rise * 100, 1)} cm · g ${fmtM(b.stair.going * 100, 1)} cm · 2h+g ${fmtM(b.stair.blondel * 100, 1)} cm`} />
        <Note>La largeur (16 m) et la longueur (17,28 m) sont des données client et ne sont pas modifiables ici, pour ne pas atteindre artificiellement 300 m².</Note>
      </Section>
    </div>
  )
}
