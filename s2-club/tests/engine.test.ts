import { describe, expect, it } from 'vitest'
import { CATALOG, CATALOG_BY_ID } from '../src/data/catalog'
import { DEFAULT_BUILDING, ROOMS_FORMATION_XL } from '../src/data/building'
import { BUILTIN_CONFIGS } from '../src/data/layouts'
import { zoneAt, zoneSize } from '../src/data/place'
import { analyse, itemGeom, type Configuration } from '../src/engine/analysis'
import { deriveBuilding } from '../src/engine/building'
import { computeBudget } from '../src/engine/budget'
import { convexOverlap, Grid, localRectPoly, polyArea } from '../src/engine/geometry'
import { formationSeats } from '../src/engine/rooms'

const b = deriveBuilding(DEFAULT_BUILDING)

describe('géométrie architecturale (données client)', () => {
  it('respecte les surfaces du cahier des charges', () => {
    expect(b.areas.geometric).toBeCloseTo(276.48, 6)
    expect(b.areas.sportGross).toBeCloseTo(212.48, 6)
    expect(b.areas.annexGross).toBeCloseTo(64, 6)
    expect(b.areas.stairEnvelope).toBeCloseTo(9, 6)
    expect(b.areas.sportNet).toBeCloseTo(203.48, 6)
  })
  it('déduit l’épaisseur des cloisons des surfaces utiles', () => {
    expect(b.areas.roomsUseful).toBeLessThan(64)
    expect(b.areas.roomsUseful + b.areas.partitionLoss).toBeCloseTo(64, 6)
    const bureau = b.rooms.find((r) => r.def.id === 'bureau')!
    expect(bureau.usefulArea).toBeCloseTo(2.95 * 3.9, 6)
  })
  it('inscrit un escalier conforme à Blondel dans l’enveloppe 5 × 1,80 m', () => {
    expect(b.stair.blondel).toBeGreaterThanOrEqual(0.6)
    expect(b.stair.blondel).toBeLessThanOrEqual(0.65)
    expect(b.stair.core.x1 - b.stair.core.x0).toBeCloseTo(5, 6)
    expect(b.stair.core.z1 - b.stair.core.z0).toBeCloseTo(1.8, 6)
    expect(b.warnings).toEqual([])
  })
  it('suit la hauteur sous plafond paramétrable', () => {
    const b2 = deriveBuilding({ ...DEFAULT_BUILDING, ceilingHeight: 4 })
    expect(b2.stair.floorToFloor).toBeCloseTo(4.3, 6)
    expect(b2.walls.find((w) => w.id === 'ext-n')!.rect).toEqual(b.walls.find((w) => w.id === 'ext-n')!.rect)
  })
  it('fusionner deux locaux supprime la cloison et cumule la surface', () => {
    const rooms = DEFAULT_BUILDING.rooms.map((r, i) => (i === 0 ? { ...r, mergeWithNext: true } : r))
    const b2 = deriveBuilding({ ...DEFAULT_BUILDING, rooms })
    expect(b2.rooms.length).toBe(5)
    expect(b2.rooms[0].usefulArea).toBeCloseTo((6 - 0.05) * 3.9, 6)
  })
})

describe('collisions et surfaces', () => {
  it('détecte le chevauchement de rectangles orientés (SAT)', () => {
    const a = localRectPoly(0, 0, 0, -1, 1, -1, 1)
    const c = localRectPoly(1.5, 0, 45, -1, 1, -1, 1)
    const d = localRectPoly(4, 0, 30, -1, 1, -1, 1)
    expect(convexOverlap(a, c)).toBeGreaterThan(0)
    expect(convexOverlap(a, d)).toBe(0)
    expect(polyArea(c)).toBeCloseTo(4, 6)
  })
  it('trouve le plus grand rectangle libre', () => {
    const g = new Grid({ x0: 0, z0: 0, x1: 10, z1: 5 }, 0.1)
    g.paintRect({ x0: 0, z0: 0, x1: 4, z1: 5 }, 1)
    const r = g.largestFreeRect(1)
    expect(r.area).toBeCloseTo(30, 1)
  })
  it('respecte les dimensions du catalogue (jamais réduites)', () => {
    const given: Record<string, [number, number]> = {
      'prime-xp139': [2.82, 1.2], 'watson-legpress': [2.5, 1.37], 'newtech-hipthrust': [1.955, 1.625],
      'prime-h115': [1.68, 1.14], 'prime-h126': [1.78, 1.5], 'shogun-nordex': [1.045, 0.644],
      'prime-p120': [1.88, 1.78], 'prime-h129': [0.94, 1.5], 'prime-row': [1.5, 1.42], 'prime-p127': [2.11, 1.12], sealrow: [2.0, 0.75],
    }
    for (const [id, [L, W]] of Object.entries(given)) {
      expect(CATALOG_BY_ID[id].L).toBe(L)
      expect(CATALOG_BY_ID[id].W).toBe(W)
      const g = itemGeom({ uid: 'x', defId: id, x: 5, z: 10, rot: 37, state: 'deployed', enabled: true })
      expect(g.footArea).toBeCloseTo(L * W, 6)
    }
  })
  it('zoneAt place la zone opérationnelle au coin demandé', () => {
    for (const rot of [0, 90, 180, 270]) {
      const it = zoneAt('t', 'prime-p120', rot, 2, 6)
      const g = itemGeom(it)
      const xs = g.zone.map((p) => p.x), zs = g.zone.map((p) => p.z)
      expect(Math.min(...xs)).toBeCloseTo(2, 6)
      expect(Math.min(...zs)).toBeCloseTo(6, 6)
      const sz = zoneSize('prime-p120', rot)
      expect(Math.max(...xs) - 2).toBeCloseTo(sz.x, 6)
    }
  })
})

describe('configurations intégrées', () => {
  it('contiennent les équipements validés en quantité exacte', () => {
    for (const cfg of BUILTIN_CONFIGS) {
      const count = (id: string) => cfg.items.filter((i) => i.defId === id && i.enabled).length
      expect(count('prime-h115')).toBe(2)
      expect(count('rack')).toBe(2)
      expect(count('fid-bench')).toBe(2)
      expect(count('cable')).toBe(2)
      expect(count('curvedtm')).toBe(2)
      const ergs = ['skierg', 'rowerg', 'bikeerg', 'echobike', 'curvedtm', 'strengtherg'].reduce((s, id) => s + count(id), 0)
      expect(ergs).toBe(7)
      for (const opt of CATALOG.filter((d) => d.optional)) expect(count(opt.id)).toBe(0)
    }
  })
  it('n’ont aucune collision avec un mur, une machine ou une circulation', () => {
    for (const cfg of BUILTIN_CONFIGS) {
      const a = analyse(b, cfg)
      const hard = a.conflicts.filter((c) => c.severity === 'red' && c.type !== 'réserve')
      expect(hard, `${cfg.short}: ${hard.map((c) => c.message).join(' | ')}`).toEqual([])
    }
  })
  it('signalent honnêtement ce qui ne rentre pas', () => {
    const a = analyse(b, BUILTIN_CONFIGS[0])
    expect(a.reserveCount).toBeGreaterThanOrEqual(1)
    expect(a.conflicts.some((c) => c.type === 'réserve')).toBe(true)
  })
  it('alertent en rouge quand une machine est déplacée sur une autre', () => {
    const cfg: Configuration = JSON.parse(JSON.stringify(BUILTIN_CONFIGS[0]))
    const p = cfg.items.find((i) => i.uid === 'prime-xp139#1')!
    const q = cfg.items.find((i) => i.uid === 'watson-legpress#1')!
    p.x = q.x; p.z = q.z
    const a = analyse(b, cfg)
    expect(a.conflicts.some((c) => c.type === 'machine' && c.severity === 'red')).toBe(true)
  })
})

describe('budget et formation', () => {
  it('distingue estimations et devis', () => {
    const cfg = BUILTIN_CONFIGS[0]
    const est = computeBudget(cfg, {})
    expect(est.quoted).toBe(0)
    const q = computeBudget(cfg, { 'prime-xp139': { price: 10000, supplier: 'PRIME', date: '2026-11-30' } })
    expect(q.quoted).toBe(10000)
    expect(q.total).toBe(est.total - CATALOG_BY_ID['prime-xp139'].price + 10000)
  })
  it('ne prétend pas loger 15 élèves dans 12 m² ; la variante élargie le permet', () => {
    const f = b.rooms.find((r) => r.def.kind === 'formation')!
    const d = b.doors.find((x) => x.id === 'door-formation')!
    expect(formationSeats(f, 'tablettes', d.from, d.to).length).toBeLessThan(15)
    const bx = deriveBuilding({ ...DEFAULT_BUILDING, rooms: ROOMS_FORMATION_XL })
    const fx = bx.rooms.find((r) => r.def.kind === 'formation')!
    const dx = bx.doors.find((x) => x.id === 'door-formation')!
    expect(formationSeats(fx, 'tablettes', dx.from, dx.to).length).toBeGreaterThanOrEqual(15)
    expect(bx.warnings).toEqual([])
  })
})
