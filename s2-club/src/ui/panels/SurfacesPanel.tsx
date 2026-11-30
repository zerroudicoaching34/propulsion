import { CATALOG_BY_ID } from '../../data/catalog'
import { HYPOTHESES, REGULATORY_CHECKS } from '../../data/building'
import { activeItems } from '../../engine/analysis'
import { fmtM } from '../../engine/geometry'
import { formationSeats } from '../../engine/rooms'
import { useDerived } from '../../state/derived'
import { groupCapacity } from '../../three/People'
import { KV, Note, Section } from '../common'

export function SurfacesPanel() {
  const { b, a, cfg } = useDerived()
  const s = a.surfaces
  const ar = b.areas
  const formation = b.rooms.find((r) => r.def.kind === 'formation' || r.ids.includes('formation'))
  const fDoor = formation ? b.doors.find((d) => d.id === `door-${formation.ids.find((x) => x === 'formation') ?? formation.ids[0]}`) : undefined
  const seatsT = formation && fDoor ? formationSeats(formation, 'tablettes', fDoor.from, fDoor.to).length : 0
  const seatsTables = formation && fDoor ? formationSeats(formation, 'tables', fDoor.from, fDoor.to).length : 0
  // Besoin théorique du programme complet (toutes les machines en service, dégagements non superposés)
  const need = activeItems(cfg).reduce((sum, i) => {
    const d = CATALOG_BY_ID[i.defId]
    return sum + (d.L + d.clearance.front + d.clearance.back) * (d.W + d.clearance.left + d.clearance.right)
  }, 0)
  const capacity = groupCapacity(b, a)
  return (
    <div>
      <Section title="Bâtiment (données client)">
        <KV k="Surface géométrique totale 16 × 17,28" v={`${fmtM(ar.geometric)} m²`} />
        <KV k="Plateau sportif brut 16 × 13,28" v={`${fmtM(ar.sportGross)} m²`} />
        <KV k="Locaux annexes bruts 16 × 4" v={`${fmtM(ar.annexGross)} m²`} />
        <KV k="Enveloppe escalier 5 × 1,80" v={`${fmtM(ar.stairEnvelope)} m²`} />
        <KV k="Plateau sportif net" v={`${fmtM(ar.sportNet)} m²`} strong />
        <Note>Le projet est désigné « 300 m² » ; la géométrie fournie donne 276,48 m². Les dimensions n’ont pas été modifiées.</Note>
      </Section>
      <Section title="Locaux annexes (surfaces utiles)">
        {b.rooms.map((r) => <KV key={r.def.id} k={r.label} v={`${fmtM(r.usefulArea)} m² (${fmtM(r.useful.x1 - r.useful.x0)} × ${fmtM(r.useful.z1 - r.useful.z0)})`} />)}
        <KV k="Total utile / perte en cloisons" v={`${fmtM(ar.roomsUseful)} / ${fmtM(ar.partitionLoss)} m²`} />
        {formation && (
          <Note>
            Salle de formation : {fmtM(formation.usefulArea)} m² utiles → environ <b>{seatsT} places</b> en chaises à tablette, <b>{seatsTables}</b> en tables (estimation). {seatsT < 15
              ? '15 élèves ne tiennent pas dans 12 m² : utilisez la « Variante formation 15 places » (onglet Implantation) ou fusionnez des locaux.'
              : 'La capacité de 15 élèves est atteinte en chaises à tablette ; effectif à valider (ERP).'}
          </Note>
        )}
      </Section>
      <Section title={`Plateau — configuration ${cfg.short}`}>
        <KV k="Surface physique occupée" v={`${fmtM(s.occupied, 1)} m²`} />
        <KV k="Surface opérationnelle (empreintes + dégagements)" v={`${fmtM(s.operational, 1)} m²`} />
        <KV k="Surface de circulation principale" v={`${fmtM(s.circulation, 1)} m²`} />
        <KV k="Surface libre restante" v={`${fmtM(s.free, 1)} m²`} />
        <KV k="Plus grande zone centrale libre continue" v={`${fmtM(s.central.area, 1)} m² (${fmtM(s.central.x1 - s.central.x0)} × ${fmtM(s.central.z1 - s.central.z0)} m)`} strong />
        <KV k="Zone continue machines à l’arrêt" v={`${fmtM(s.idleCentral.area, 1)} m² (${fmtM(s.idleCentral.x1 - s.idleCentral.x0)} × ${fmtM(s.idleCentral.z1 - s.idleCentral.z0)} m)`} />
        <KV k="Postes utilisables simultanément" v={a.stations} />
        <KV k="Équipements implantés / rangés / en réserve" v={`${a.deployedCount} / ${a.storedCount} / ${a.reserveCount}`} />
        <KV k="Conflits rouges / superpositions" v={`${a.conflicts.filter((c) => c.severity === 'red').length} / ${a.conflicts.filter((c) => c.severity === 'orange').length}`} />
        <KV k="Personnes posables (1,25 m d’écart, machines à l’arrêt)" v={capacity} />
      </Section>
      <Section title="Diagnostic de capacité">
        <KV k="Besoin du programme (tout en service, sans superposition)" v={`${fmtM(need, 1)} m²`} />
        <KV k="Plateau net − circulations principales" v={`${fmtM(ar.sportNet - s.circulation, 1)} m²`} />
        <KV k="Objectif zone centrale" v="40 à 55 m²" />
        <Note>
          {need + 40 > ar.sportNet - s.circulation
            ? `Avec les dégagements retenus, le programme complet demande ${fmtM(need, 0)} m² pour ${fmtM(ar.sportNet - s.circulation, 0)} m² disponibles hors circulations : une zone centrale de 40 m² n’est pas atteignable sans retirer ou ranger environ ${fmtM(Math.max(0, need + 40 - (ar.sportNet - s.circulation)), 0)} m² de surfaces opérationnelles (≈ 3 à 5 machines), ni sans superposer des dégagements.`
            : 'Le programme laisse théoriquement la place à une zone centrale de 40 m² ; vérifier la continuité sur le plan.'}
        </Note>
      </Section>
      <Section title="Hypothèses de travail">
        <ul className="space-y-1 text-[11px] text-ivory/75">{HYPOTHESES.map((h) => <li key={h.id}><b className="text-gold">{h.id}</b> {h.text}</li>)}</ul>
      </Section>
      <Section title="À faire vérifier (1er étage, ERP)">
        <ul className="list-disc space-y-1 pl-4 text-[11px] text-ivory/75">{REGULATORY_CHECKS.map((c) => <li key={c}>{c}</li>)}</ul>
        <Note>Cette maquette n’est pas un plan architectural réglementaire validé ; la conformité ERP / PMR n’est pas établie.</Note>
      </Section>
    </div>
  )
}
