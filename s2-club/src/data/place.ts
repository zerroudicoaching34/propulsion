import { CATALOG_BY_ID } from './catalog'
import type { PlacedItem } from '../engine/analysis'
import { localRectPoly, polyBounds } from '../engine/geometry'

/**
 * Aide à l'implantation : place un équipement pour que le rectangle englobant de sa ZONE OPÉRATIONNELLE
 * (empreinte + dégagements) commence au coin (x0, z0). Les rotations sont des multiples de 90°.
 *   rot 0   : avant vers le bas du plan (+z)      rot 180 : avant vers le haut (−z)
 *   rot 90  : avant vers la gauche (−x)           rot 270 : avant vers la droite (+x)
 */
/** Équipement non implanté (en réserve). */
export function reserve(uid: string, defId: string): PlacedItem {
  return { uid, defId, x: 0, z: 0, rot: 0, state: 'reserve', enabled: true }
}

export function zoneAt(
  uid: string, defId: string, rot: number, x0: number, z0: number,
  state: PlacedItem['state'] = 'deployed', enabled = true,
): PlacedItem {
  const def = CATALOG_BY_ID[defId]
  if (!def) throw new Error(`Équipement inconnu : ${defId}`)
  const s = state === 'stored' && def.stored ? def.stored : null
  const L = s ? s.L : def.L, W = s ? s.W : def.W
  const cl = s ? s.clearance : def.clearance
  const b = polyBounds(localRectPoly(0, 0, rot, -W / 2 - cl.left, W / 2 + cl.right, -L / 2 - cl.back, L / 2 + cl.front))
  const r = (v: number) => Math.round(v * 1000) / 1000
  return { uid, defId, x: r(x0 - b.x0), z: r(z0 - b.z0), rot, state, enabled }
}

/** Taille (x, z) du rectangle englobant de la zone opérationnelle pour une rotation donnée. */
export function zoneSize(defId: string, rot: number, state: PlacedItem['state'] = 'deployed') {
  const def = CATALOG_BY_ID[defId]
  const s = state === 'stored' && def.stored ? def.stored : null
  const L = s ? s.L : def.L, W = s ? s.W : def.W
  const cl = s ? s.clearance : def.clearance
  const b = polyBounds(localRectPoly(0, 0, rot, -W / 2 - cl.left, W / 2 + cl.right, -L / 2 - cl.back, L / 2 + cl.front))
  return { x: b.x1 - b.x0, z: b.z1 - b.z0 }
}
