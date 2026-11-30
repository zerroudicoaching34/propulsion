import { CATALOG_BY_ID, type Clearance, type EquipDef } from '../data/catalog'
import type { DerivedBuilding } from './building'
import {
  Grid, type Rect, type V2, convexOverlap, localRectPoly, polyArea, polyInsideRect, rectPoly,
} from './geometry'

export interface PlacedItem {
  uid: string
  defId: string
  x: number
  z: number
  /** Rotation en degrés (sens horaire sur le plan). 0 = avant de la machine vers le bas du plan (+z). */
  rot: number
  /** deployed = en service · stored = rangé (mobile/rabattable) · reserve = non implanté faute de place. */
  state: 'deployed' | 'stored' | 'reserve'
  enabled: boolean
  /** Équipement installé dans la zone d'un autre (ex. banc FID dans un rack) : pas de conflit avec son hôte. */
  host?: string
}

export interface ZoneRect { id: string; label: string; rect: Rect; kind: 'circulation' | 'activity' }

export interface Configuration {
  id: string
  name: string
  short: string
  description: string
  items: PlacedItem[]
  /** Zones supplémentaires (circulations secondaires, trajectoire temporaire du sled…). */
  zones: ZoneRect[]
  builtin?: boolean
}

export interface ItemGeom {
  item: PlacedItem
  def: EquipDef
  L: number
  W: number
  H: number
  clearance: Clearance
  foot: V2[]
  zone: V2[]
  footArea: number
  zoneArea: number
}

export type ConflictType = 'mur' | 'machine' | 'dégagement' | 'circulation' | 'superposition' | 'escalier' | 'réserve'

export interface Conflict {
  severity: 'red' | 'orange'
  type: ConflictType
  a: string
  b?: string
  depth: number
  message: string
}

export interface Analysis {
  geoms: ItemGeom[]
  conflicts: Conflict[]
  conflictUids: Map<string, 'red' | 'orange'>
  surfaces: {
    sportNet: number
    occupied: number
    operational: number
    circulation: number
    free: number
    central: Rect & { area: number }
    /** Surface praticable machines à l'arrêt (hors empreintes, circulations et noyau). */
    idleFree: number
    /** Plus grande zone continue machines à l'arrêt (groupes, formation). */
    idleCentral: Rect & { area: number }
  }
  stations: number
  machineCount: number
  reserveCount: number
  deployedCount: number
  storedCount: number
}

export function itemGeom(item: PlacedItem, def: EquipDef = CATALOG_BY_ID[item.defId]): ItemGeom {
  const s = item.state === 'stored' && def.stored ? def.stored : null
  const L = s ? s.L : def.L, W = s ? s.W : def.W, H = s ? s.H : def.H
  const cl = s ? s.clearance : def.clearance
  const foot = localRectPoly(item.x, item.z, item.rot, -W / 2, W / 2, -L / 2, L / 2)
  const zone = localRectPoly(item.x, item.z, item.rot, -W / 2 - cl.left, W / 2 + cl.right, -L / 2 - cl.back, L / 2 + cl.front)
  return { item, def, L, W, H, clearance: cl, foot, zone, footArea: polyArea(foot), zoneArea: polyArea(zone) }
}

const nameOf = (g: ItemGeom) => g.def.name

export function activeItems(cfg: Configuration): PlacedItem[] {
  return cfg.items.filter((i) => i.enabled && CATALOG_BY_ID[i.defId])
}

export function analyse(b: DerivedBuilding, cfg: Configuration): Analysis {
  const all = activeItems(cfg)
  const reserve = all.filter((i) => i.state === 'reserve')
  const items = all.filter((i) => i.state !== 'reserve')
  const geoms = items.map((i) => itemGeom(i))
  const conflicts: Conflict[] = reserve.map((i) => ({
    severity: 'red' as const, type: 'réserve' as const, a: i.uid, depth: 0,
    message: `${CATALOG_BY_ID[i.defId].name} : non implanté faute de place (en réserve, à arbitrer).`,
  }))
  const g = b.params.glazing
  const core = { x0: b.stair.core.x0 - g, z0: b.stair.core.z0 - g, x1: b.stair.core.x1, z1: b.stair.core.z1 }
  const corePoly = rectPoly(core)
  const circ: ZoneRect[] = [
    { id: 'corridor', label: 'Circulation principale (locaux annexes)', rect: b.corridor, kind: 'circulation' },
    { id: 'entry', label: 'Palier d’entrée / ouverture de porte', rect: b.entry, kind: 'circulation' },
    ...cfg.zones.filter((z) => z.kind === 'circulation'),
  ]

  for (const ga of geoms) {
    // Murs : l'empreinte et le dégagement doivent rester dans le plateau
    if (!polyInsideRect(ga.foot, b.plateau)) {
      conflicts.push({ severity: 'red', type: 'mur', a: ga.item.uid, depth: 0, message: `${nameOf(ga)} empiète sur un mur ou sort du plateau.` })
    } else if (!polyInsideRect(ga.zone, b.plateau)) {
      conflicts.push({ severity: 'red', type: 'mur', a: ga.item.uid, depth: 0, message: `${nameOf(ga)} : dégagement insuffisant contre un mur.` })
    }
    const dCore = convexOverlap(ga.foot, corePoly)
    if (dCore > 0) {
      conflicts.push({ severity: 'red', type: 'escalier', a: ga.item.uid, depth: dCore, message: `${nameOf(ga)} empiète sur le noyau d’escalier.` })
    } else if (convexOverlap(ga.zone, corePoly) > 0) {
      conflicts.push({ severity: 'red', type: 'escalier', a: ga.item.uid, depth: 0, message: `${nameOf(ga)} : dégagement contre la paroi de l’escalier.` })
    }
    for (const z of circ) {
      const d = convexOverlap(ga.zone, rectPoly(z.rect))
      if (d > 0) {
        conflicts.push({
          severity: 'red', type: 'circulation', a: ga.item.uid, b: z.id, depth: d,
          message: `${nameOf(ga)} empiète de ${(d * 100).toFixed(0)} cm sur « ${z.label} ».`,
        })
      }
    }
  }

  for (let i = 0; i < geoms.length; i++) {
    for (let j = i + 1; j < geoms.length; j++) {
      const ga = geoms[i], gb = geoms[j]
      if (ga.item.host === gb.item.uid || gb.item.host === ga.item.uid) continue
      const ff = convexOverlap(ga.foot, gb.foot)
      if (ff > 0) {
        conflicts.push({ severity: 'red', type: 'machine', a: ga.item.uid, b: gb.item.uid, depth: ff, message: `${nameOf(ga)} et ${nameOf(gb)} se chevauchent (${(ff * 100).toFixed(0)} cm).` })
        continue
      }
      const fz = Math.max(convexOverlap(ga.foot, gb.zone), convexOverlap(gb.foot, ga.zone))
      if (fz > 0) {
        conflicts.push({ severity: 'red', type: 'dégagement', a: ga.item.uid, b: gb.item.uid, depth: fz, message: `${nameOf(ga)} / ${nameOf(gb)} : une machine empiète de ${(fz * 100).toFixed(0)} cm sur le dégagement de l’autre.` })
        continue
      }
      const zz = convexOverlap(ga.zone, gb.zone)
      if (zz > 0) {
        conflicts.push({ severity: 'orange', type: 'superposition', a: ga.item.uid, b: gb.item.uid, depth: zz, message: `${nameOf(ga)} / ${nameOf(gb)} : dégagements superposés sur ${(zz * 100).toFixed(0)} cm.` })
      }
    }
  }

  const conflictUids = new Map<string, 'red' | 'orange'>()
  for (const c of conflicts) {
    for (const u of [c.a, c.b]) {
      if (!u) continue
      if (c.severity === 'red' || !conflictUids.has(u)) conflictUids.set(u, c.severity)
    }
  }

  // Surfaces (grille 5 cm sur le plateau)
  const grid = new Grid(b.plateau, 0.05)
  const FOOT = 1, ZONE = 2, CIRC = 4, CORE = 8
  grid.paintRect(core, CORE)
  for (const z of circ) grid.paintRect(z.rect, CIRC)
  for (const ge of geoms) { grid.paintConvex(ge.zone, ZONE); grid.paintConvex(ge.foot, FOOT) }
  const sportNet = grid.freeArea(CORE)
  const occupied = grid.area(FOOT, CORE)
  const operational = grid.area(FOOT | ZONE, CORE)
  const circulation = grid.area(CIRC, CORE | FOOT | ZONE)
  const free = grid.freeArea(FOOT | ZONE | CIRC | CORE)
  const central = grid.largestFreeRect(FOOT | ZONE | CIRC | CORE)
  const idleFree = grid.freeArea(FOOT | CIRC | CORE)
  const idleCentral = grid.largestFreeRect(FOOT | CIRC | CORE)

  const deployed = geoms.filter((x) => x.item.state === 'deployed')
  return {
    geoms, conflicts, conflictUids,
    surfaces: { sportNet, occupied, operational, circulation, free, central, idleFree, idleCentral },
    stations: deployed.filter((x) => !x.item.host).reduce((s, x) => s + x.def.stations, 0),
    machineCount: geoms.length,
    reserveCount: reserve.length,
    deployedCount: deployed.length,
    storedCount: geoms.length - deployed.length,
  }
}

/** Nouvelle uid lisible. */
export function makeUid(defId: string, existing: PlacedItem[]): string {
  let n = 1
  while (existing.some((i) => i.uid === `${defId}#${n}`)) n++
  return `${defId}#${n}`
}
