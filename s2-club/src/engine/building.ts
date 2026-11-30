import type { BuildingParams, RoomDef } from '../data/building'
import { type Rect, type V2, rectArea } from './geometry'

export interface WallSeg {
  id: string
  kind: 'exterior' | 'partition' | 'glass' | 'lintel'
  rect: Rect
  y0: number
  y1: number
}

export interface Door {
  id: string
  label: string
  kind: 'room' | 'club' | 'exterior'
  /** Axe du mur qui porte la porte. 'x' = mur parallèle à x. */
  wallAxis: 'x' | 'z'
  /** Début et fin de l'ouverture le long du mur. */
  from: number
  to: number
  /** Coordonnée du nu du mur côté ouverture du vantail. */
  at: number
  /** Côté du débattement : +1 vers les coordonnées croissantes, −1 vers les décroissantes. */
  swing: 1 | -1
  /** Charnière au début (from) ou à la fin (to) de l'ouverture. */
  hinge: 'from' | 'to'
  floorY: number
  height: number
}

export interface Room {
  def: RoomDef
  ids: string[]
  label: string
  axisX0: number
  axisX1: number
  useful: Rect
  usefulArea: number
}

export interface StairGeom {
  floorToFloor: number
  risersPerFlight: number
  rise: number
  going: number
  blondel: number
  flightWidth: number
  core: Rect
  hole: Rect
  topLanding: Rect
  midLanding: Rect
  /** Volée basse (côté mur extérieur) montant vers +x, volée haute montant vers −x. */
  lowerFlight: Rect
  upperFlight: Rect
}

export interface DerivedBuilding {
  params: BuildingParams
  plateau: Rect
  annex: Rect
  corridor: Rect
  entry: Rect
  stair: StairGeom
  rooms: Room[]
  walls: WallSeg[]
  doors: Door[]
  /** Obstacles 2D pour la visite immersive. */
  obstacles: Rect[]
  areas: {
    geometric: number
    sportGross: number
    annexGross: number
    stairEnvelope: number
    sportNet: number
    roomsUseful: number
    partitionLoss: number
  }
  warnings: string[]
}

const TOP_LANDING = 1.4
const MID_LANDING = 0.9
const DOOR_H = 2.1

export function deriveBuilding(p: BuildingParams): DerivedBuilding {
  const W = p.width, L = p.length, A = p.annexDepth, t = p.partition, H = p.ceilingHeight
  const warnings: string[] = []
  const walls: WallSeg[] = []
  const doors: Door[] = []

  // ── Enveloppe extérieure (murs hors dimensions intérieures)
  const e = p.exteriorWall
  walls.push(
    { id: 'ext-n', kind: 'exterior', rect: { x0: -e, z0: -e, x1: W + e, z1: 0 }, y0: 0, y1: H },
    { id: 'ext-s', kind: 'exterior', rect: { x0: -e, z0: L, x1: W + e, z1: L + e }, y0: 0, y1: H },
    { id: 'ext-w', kind: 'exterior', rect: { x0: -e, z0: 0, x1: 0, z1: L }, y0: 0, y1: H },
    { id: 'ext-e', kind: 'exterior', rect: { x0: W, z0: 0, x1: W + e, z1: L }, y0: 0, y1: H },
  )

  // ── Locaux annexes : axes de cloisons et fusions
  const totalW = p.rooms.reduce((s, r) => s + r.width, 0)
  if (Math.abs(totalW - W) > 0.005) {
    warnings.push(`La somme des largeurs de locaux (${totalW.toFixed(2)} m) diffère de la largeur intérieure (${W} m).`)
  }
  const bounds: number[] = [0]
  for (const r of p.rooms) bounds.push(bounds[bounds.length - 1] + r.width)

  const rooms: Room[] = []
  let i = 0
  while (i < p.rooms.length) {
    let j = i
    while (p.rooms[j].mergeWithNext && j < p.rooms.length - 1) j++
    const ax0 = bounds[i], ax1 = Math.min(bounds[j + 1], W)
    const useful: Rect = {
      x0: ax0 + (i === 0 ? 0 : t / 2),
      x1: ax1 - (j === p.rooms.length - 1 ? 0 : t / 2),
      z0: 0,
      z1: A - t,
    }
    const defs = p.rooms.slice(i, j + 1)
    rooms.push({
      def: defs[0],
      ids: defs.map((d) => d.id),
      label: defs.length > 1 ? defs.map((d) => d.label).join(' + ') : defs[0].label,
      axisX0: ax0, axisX1: ax1, useful, usefulArea: rectArea(useful),
    })
    if (j < p.rooms.length - 1) {
      walls.push({ id: `cl-${j}`, kind: 'partition', rect: { x0: ax1 - t / 2, z0: 0, x1: ax1 + t / 2, z1: A - t }, y0: 0, y1: H })
    }
    i = j + 1
  }

  // ── Cloison longue (annexes / plateau) avec les portes des locaux
  const openings: [number, number][] = []
  p.rooms.forEach((r, k) => {
    const d0 = bounds[k] + r.doorOffset
    const d1 = d0 + r.doorWidth
    if (d1 > bounds[k + 1] - t / 2 + 0.001 || d0 < bounds[k] + (k === 0 ? 0 : t / 2) - 0.001) {
      warnings.push(`La porte du local « ${r.label} » déborde de ses cloisons.`)
    }
    openings.push([d0, d1])
    doors.push({
      id: `door-${r.id}`, label: r.label, kind: 'room', wallAxis: 'x', from: d0, to: d1, at: A - t,
      swing: -1, hinge: r.kind === 'bureau' ? 'to' : 'from', floorY: 0, height: DOOR_H,
    })
  })
  openings.sort((a, b) => a[0] - b[0])
  let cursor = 0
  openings.forEach(([d0, d1], k) => {
    if (d0 > cursor) walls.push({ id: `pl-${k}`, kind: 'partition', rect: { x0: cursor, z0: A - t, x1: d0, z1: A }, y0: 0, y1: H })
    walls.push({ id: `pl-lin-${k}`, kind: 'lintel', rect: { x0: d0, z0: A - t, x1: d1, z1: A }, y0: DOOR_H, y1: H })
    cursor = d1
  })
  if (cursor < W) walls.push({ id: 'pl-end', kind: 'partition', rect: { x0: cursor, z0: A - t, x1: W, z1: A }, y0: 0, y1: H })

  // ── Escalier (hypothèse H5 : deux volées + palier intermédiaire)
  const sw = p.stair.width, sd = p.stair.depth, g = p.glazing
  const core: Rect = { x0: W - sw, z0: L - sd, x1: W, z1: L }
  const ff = H + p.slabThickness
  const risersTotal = Math.max(2, Math.ceil(ff / 0.175))
  const risersPerFlight = Math.ceil(risersTotal / 2)
  const rise = ff / (risersPerFlight * 2)
  const treads = risersPerFlight - 1
  const going = (sw - TOP_LANDING - MID_LANDING) / treads
  const fw = sd / 2
  const stair: StairGeom = {
    floorToFloor: ff, risersPerFlight, rise, going, blondel: 2 * rise + going, flightWidth: fw,
    core,
    hole: { x0: core.x0 + TOP_LANDING, z0: core.z0, x1: W, z1: L },
    topLanding: { x0: core.x0, z0: core.z0, x1: core.x0 + TOP_LANDING, z1: L },
    midLanding: { x0: W - MID_LANDING, z0: core.z0, x1: W, z1: L },
    lowerFlight: { x0: core.x0 + TOP_LANDING, z0: core.z0 + fw, x1: W - MID_LANDING, z1: L },
    upperFlight: { x0: core.x0 + TOP_LANDING, z0: core.z0, x1: W - MID_LANDING, z1: core.z0 + fw },
  }
  if (going < 0.24 || going > 0.32) warnings.push(`Giron d'escalier hors plage usuelle : ${(going * 100).toFixed(1)} cm.`)
  if (stair.blondel < 0.58 || stair.blondel > 0.66) warnings.push(`Relation de Blondel hors plage (2h + g = ${(stair.blondel * 100).toFixed(1)} cm).`)
  if (fw < 0.9) warnings.push('Volées inférieures à 0,90 m (1 UP).')

  // Noyau d'escalier : paroi pleine côté plateau (nord), paroi vitrée côté ouest avec la porte contrôlée
  const clubDoor = { from: core.z0 + 0.04, to: core.z0 + 0.04 + 0.93 }
  walls.push(
    { id: 'core-n', kind: 'partition', rect: { x0: core.x0 - g, z0: core.z0 - g, x1: W, z1: core.z0 }, y0: 0, y1: H },
    { id: 'glass-w1', kind: 'glass', rect: { x0: core.x0 - g, z0: core.z0, x1: core.x0, z1: clubDoor.from }, y0: 0, y1: H },
    { id: 'glass-w2', kind: 'glass', rect: { x0: core.x0 - g, z0: clubDoor.to, x1: core.x0, z1: L }, y0: 0, y1: H },
    { id: 'glass-lin', kind: 'lintel', rect: { x0: core.x0 - g, z0: clubDoor.from, x1: core.x0, z1: clubDoor.to }, y0: DOOR_H + 0.1, y1: H },
  )
  doors.push({
    id: 'door-club', label: 'Accès club (badge / QR code)', kind: 'club', wallAxis: 'z',
    from: clubDoor.from, to: clubDoor.to, at: core.x0 - g, swing: -1, hinge: 'from', floorY: 0, height: DOOR_H + 0.1,
  })
  doors.push({
    id: 'door-ext', label: 'Entrée rez-de-chaussée (hypothèse)', kind: 'exterior', wallAxis: 'x',
    from: core.x0 + 0.15, to: core.x0 + 1.15, at: L + e, swing: 1, hinge: 'from', floorY: -ff, height: 2.3,
  })

  const plateau: Rect = { x0: 0, z0: A, x1: W, z1: L }
  const corridor: Rect = { x0: 0, z0: A, x1: W, z1: A + p.corridorWidth }
  const entry: Rect = { x0: core.x0 - g - 1.2, z0: core.z0 - 0.3, x1: core.x0 - g, z1: clubDoor.to + 0.3 }

  const obstacles: Rect[] = [
    ...walls.filter((w) => w.kind !== 'lintel').map((w) => w.rect),
    stair.hole,
  ]

  const roomsUseful = rooms.reduce((s, r) => s + r.usefulArea, 0)
  return {
    params: p, plateau, annex: { x0: 0, z0: 0, x1: W, z1: A }, corridor, entry, stair, rooms, walls, doors, obstacles,
    areas: {
      geometric: W * L,
      sportGross: W * (L - A),
      annexGross: W * A,
      stairEnvelope: sw * sd,
      sportNet: W * (L - A) - sw * sd,
      roomsUseful,
      partitionLoss: W * A - roomsUseful,
    },
    warnings,
  }
}

/** Points d'articulation d'une porte (pour le tracé de l'arc de débattement). */
export function doorGeometry(d: Door): { hinge: V2; closed: V2; open: V2 } {
  const w = d.to - d.from
  const hingeAlong = d.hinge === 'from' ? d.from : d.to
  const freeAlong = d.hinge === 'from' ? d.to : d.from
  if (d.wallAxis === 'x') {
    return {
      hinge: { x: hingeAlong, z: d.at },
      closed: { x: freeAlong, z: d.at },
      open: { x: hingeAlong, z: d.at + d.swing * w },
    }
  }
  return {
    hinge: { x: d.at, z: hingeAlong },
    closed: { x: d.at, z: freeAlong },
    open: { x: d.at + d.swing * w, z: hingeAlong },
  }
}
