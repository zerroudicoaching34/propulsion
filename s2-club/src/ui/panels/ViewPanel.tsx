import { CATALOG_BY_ID } from '../../data/catalog'
import { useDerived } from '../../state/derived'
import { useStore, type PeopleScenario } from '../../state/store'
import { camPresets, orbitRef } from '../../three/Scene'
import { captureHD } from '../capture'
import { EquipCard, Note, Section, Toggle } from '../common'

const VIEWS: { id: string; label: string; p: [number, number, number]; t: [number, number, number]; fov?: number }[] = [
  { id: 'iso', label: 'Isométrique', p: [...camPresets.iso.p] as [number, number, number], t: [...camPresets.iso.t] as [number, number, number] },
  { id: 'top', label: 'Dessus', p: [...camPresets.top.p] as [number, number, number], t: [...camPresets.top.t] as [number, number, number], fov: 32 },
  { id: 'nw', label: 'Depuis les labs', p: [-6, 12, 22], t: [7, 0, 10] },
  { id: 'entry', label: 'Entrée', p: [12, 6, 21], t: [6, 0, 9] },
  { id: 'annex', label: 'Locaux', p: [8, 11, -9], t: [8, 0, 3] },
]

export const PEOPLE: { id: PeopleScenario; label: string }[] = [
  { id: 'none', label: 'Aucune silhouette' },
  { id: 'heights', label: 'Gabarits 1,50 → 2,10 m' },
  { id: 'coaching', label: '4 coachs + 4 clients' },
  { id: 'members', label: '8 membres autonomes' },
  { id: 'group10', label: 'Groupe de 10 sportifs' },
  { id: 'training15', label: '15 personnes en formation' },
]

export function goView(id: string) {
  const v = VIEWS.find((x) => x.id === id)
  const c = orbitRef.current
  if (!v || !c) return
  const cam = c.object as import('three').PerspectiveCamera
  cam.position.set(...v.p)
  cam.fov = v.fov ?? 40
  cam.updateProjectionMatrix()
  c.target.set(...v.t)
  c.update()
}

export function ViewPanel() {
  const view = useStore((s) => s.view)
  const setView = useStore((s) => s.setView)
  const selected = useStore((s) => s.selected)
  const { a } = useDerived()
  const g = a.geoms.find((x) => x.item.uid === selected)
  return (
    <div>
      <Section title="Vue isométrique">
        <div className="flex flex-wrap gap-1">
          {VIEWS.map((v) => <button key={v.id} className="btn" onClick={() => goView(v.id)}>{v.label}</button>)}
        </div>
        <p className="mt-2 text-[11px] text-ivory/60">Rotation : clic gauche · panoramique : clic droit · zoom : molette ou pincement. Cliquez une machine pour afficher sa fiche.</p>
      </Section>
      <Section title="Affichage">
        <Toggle label="Plafond" checked={view.ceiling} onChange={(v) => setView({ ceiling: v })} />
        <Toggle label="Toiture" checked={view.roof} onChange={(v) => setView({ roof: v })} />
        <Toggle label="Cloisons des locaux" checked={view.partitions} onChange={(v) => setView({ partitions: v })} />
        <Toggle label="Dégagements (surfaces opérationnelles)" checked={view.clearances} onChange={(v) => setView({ clearances: v })} />
        <Toggle label="Noms des machines" checked={view.labels} onChange={(v) => setView({ labels: v })} />
        <Toggle label="Vue éclatée des zones" checked={view.exploded} onChange={(v) => setView({ exploded: v })} />
        <Toggle label="Bâtiment extérieur" checked={view.exterior} onChange={(v) => setView({ exterior: v })} />
        <Toggle label="Haute qualité (ombres)" checked={view.quality === 'high'} onChange={(v) => setView({ quality: v ? 'high' : 'low' })} />
      </Section>
      <Section title="Simulation d’occupation">
        <select className="field" value={view.people} onChange={(e) => setView({ people: e.target.value as PeopleScenario })}>
          {PEOPLE.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <Note>Silhouettes indicatives pour apprécier volumes et circulations ; elles ne certifient pas l’ergonomie réelle des machines.</Note>
      </Section>
      <Section title="Captures">
        <button className="btn btn-gold w-full" onClick={() => captureHD(`s2-vue-${Date.now()}.png`)}>Capture haute définition (PNG)</button>
      </Section>
      {g && <Section title="Équipement sélectionné"><EquipCard def={CATALOG_BY_ID[g.item.defId]} geom={g} /></Section>}
    </div>
  )
}
