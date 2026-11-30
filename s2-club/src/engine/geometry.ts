/** Géométrie 2D du plan (x, z) — mètres. */

export interface V2 { x: number; z: number }
export interface Rect { x0: number; z0: number; x1: number; z1: number }

export const rectW = (r: Rect) => r.x1 - r.x0
export const rectD = (r: Rect) => r.z1 - r.z0
export const rectArea = (r: Rect) => Math.max(0, rectW(r)) * Math.max(0, rectD(r))
export const rectPoly = (r: Rect): V2[] => [
  { x: r.x0, z: r.z0 }, { x: r.x1, z: r.z0 }, { x: r.x1, z: r.z1 }, { x: r.x0, z: r.z1 },
]

const DEG = Math.PI / 180

/** Rotation du plan : world = centre + R(rot)·local, R = [[cos, −sin], [sin, cos]] (sens horaire à l'écran). */
export function rotate(p: V2, rotDeg: number): V2 {
  const a = rotDeg * DEG
  const c = Math.cos(a), s = Math.sin(a)
  return { x: p.x * c - p.z * s, z: p.x * s + p.z * c }
}

/** Rectangle local [lx0,lx1]×[lz0,lz1] transformé en polygone monde. */
export function localRectPoly(cx: number, cz: number, rotDeg: number, lx0: number, lx1: number, lz0: number, lz1: number): V2[] {
  return [
    { x: lx0, z: lz0 }, { x: lx1, z: lz0 }, { x: lx1, z: lz1 }, { x: lx0, z: lz1 },
  ].map((p) => {
    const r = rotate(p, rotDeg)
    return { x: r.x + cx, z: r.z + cz }
  })
}

export function polyArea(poly: V2[]): number {
  let a = 0
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length]
    a += p.x * q.z - q.x * p.z
  }
  return Math.abs(a) / 2
}

export function polyBounds(poly: V2[]): Rect {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity
  for (const p of poly) {
    x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z)
  }
  return { x0, z0, x1, z1 }
}

/**
 * Profondeur de pénétration entre deux polygones convexes (théorème de l'axe séparateur).
 * Renvoie 0 si séparés ou simplement en contact (tolérance eps).
 */
export function convexOverlap(a: V2[], b: V2[], eps = 0.005): number {
  let min = Infinity
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length]
      const nx = -(q.z - p.z), nz = q.x - p.x
      const len = Math.hypot(nx, nz) || 1
      const ax = nx / len, az = nz / len
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity
      for (const v of a) { const d = v.x * ax + v.z * az; a0 = Math.min(a0, d); a1 = Math.max(a1, d) }
      for (const v of b) { const d = v.x * ax + v.z * az; b0 = Math.min(b0, d); b1 = Math.max(b1, d) }
      const o = Math.min(a1, b1) - Math.max(a0, b0)
      if (o <= eps) return 0
      min = Math.min(min, o)
    }
  }
  return min
}

export function pointInConvex(p: V2, poly: V2[]): boolean {
  let sign = 0
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length]
    const cr = (b.x - a.x) * (p.z - a.z) - (b.z - a.z) * (p.x - a.x)
    if (Math.abs(cr) < 1e-12) continue
    const s = cr > 0 ? 1 : -1
    if (sign === 0) sign = s
    else if (s !== sign) return false
  }
  return true
}

/** Le polygone est-il entièrement contenu dans le rectangle ? */
export function polyInsideRect(poly: V2[], r: Rect, eps = 0.005): boolean {
  return poly.every((p) => p.x >= r.x0 - eps && p.x <= r.x1 + eps && p.z >= r.z0 - eps && p.z <= r.z1 + eps)
}

/** Grille de rastérisation pour les unions de surfaces et la recherche de la plus grande zone libre. */
export class Grid {
  readonly nx: number
  readonly nz: number
  readonly cells: Uint8Array
  constructor(readonly bounds: Rect, readonly res = 0.05) {
    this.nx = Math.round(rectW(bounds) / res)
    this.nz = Math.round(rectD(bounds) / res)
    this.cells = new Uint8Array(this.nx * this.nz)
  }
  /** Marque (OR binaire) les cellules dont le centre est dans le polygone convexe. */
  paintConvex(poly: V2[], bit: number) {
    const b = polyBounds(poly)
    const i0 = Math.max(0, Math.floor((b.x0 - this.bounds.x0) / this.res))
    const i1 = Math.min(this.nx - 1, Math.ceil((b.x1 - this.bounds.x0) / this.res))
    const j0 = Math.max(0, Math.floor((b.z0 - this.bounds.z0) / this.res))
    const j1 = Math.min(this.nz - 1, Math.ceil((b.z1 - this.bounds.z0) / this.res))
    for (let j = j0; j <= j1; j++) {
      const z = this.bounds.z0 + (j + 0.5) * this.res
      for (let i = i0; i <= i1; i++) {
        const x = this.bounds.x0 + (i + 0.5) * this.res
        if (pointInConvex({ x, z }, poly)) this.cells[j * this.nx + i] |= bit
      }
    }
  }
  paintRect(r: Rect, bit: number) { this.paintConvex(rectPoly(r), bit) }
  /** Surface (m²) des cellules qui ont au moins un bit de `any` et aucun bit de `none`. */
  area(any: number, none = 0): number {
    let n = 0
    for (let k = 0; k < this.cells.length; k++) {
      const v = this.cells[k]
      if ((v & any) && !(v & none)) n++
    }
    return n * this.res * this.res
  }
  /** Surface des cellules sans aucun bit de `mask`. */
  freeArea(mask: number): number {
    let n = 0
    for (let k = 0; k < this.cells.length; k++) if (!(this.cells[k] & mask)) n++
    return n * this.res * this.res
  }
  /** Plus grand rectangle (aligné) de cellules libres de `mask` — algorithme de l'histogramme. */
  largestFreeRect(mask: number): Rect & { area: number } {
    const h = new Int32Array(this.nx)
    let best = { area: 0, i0: 0, i1: 0, j0: 0, j1: 0 }
    for (let j = 0; j < this.nz; j++) {
      for (let i = 0; i < this.nx; i++) h[i] = this.cells[j * this.nx + i] & mask ? 0 : h[i] + 1
      const stack: number[] = []
      for (let i = 0; i <= this.nx; i++) {
        const cur = i === this.nx ? 0 : h[i]
        while (stack.length && h[stack[stack.length - 1]] >= cur) {
          const top = stack.pop()!
          const height = h[top]
          const left = stack.length ? stack[stack.length - 1] + 1 : 0
          const area = height * (i - left)
          if (area > best.area) best = { area, i0: left, i1: i, j0: j - height + 1, j1: j + 1 }
        }
        stack.push(i)
      }
    }
    const r = this.res
    return {
      x0: this.bounds.x0 + best.i0 * r, x1: this.bounds.x0 + best.i1 * r,
      z0: this.bounds.z0 + best.j0 * r, z1: this.bounds.z0 + best.j1 * r,
      area: best.area * r * r,
    }
  }
}

export const fmtM = (v: number, d = 2) => v.toFixed(d).replace('.', ',')
export const fmtM2 = (v: number, d = 1) => `${v.toFixed(d).replace('.', ',')} m²`
