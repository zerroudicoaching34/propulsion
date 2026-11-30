import * as THREE from 'three'

/** Palette Smart & Strong S². */
export const PALETTE = {
  violet: '#21132F',
  champagne: '#C8A66B',
  noir: '#141414',
  graphite: '#343438',
  ivoire: '#EFE8DB',
}

function canvasTex(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void, repeat = 1, srgb = true) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const ctx = cv.getContext('2d')!
  draw(ctx, size)
  const t = new THREE.CanvasTexture(cv)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(repeat, repeat)
  t.anisotropy = 8
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Générateur pseudo-aléatoire déterministe. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}

const cache = new Map<string, THREE.Material>()
function memo<T extends THREE.Material>(key: string, make: () => T): T {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key) as T
}

export const M = {
  /** Sol sportif caoutchouc noir premium (granulats EPDM graphite). */
  rubber: () => memo('rubber', () => {
    const map = canvasTex(512, (c, s) => {
      c.fillStyle = '#121214'; c.fillRect(0, 0, s, s)
      const r = rng(7)
      for (let i = 0; i < 9000; i++) {
        const g = 24 + Math.floor(r() * 30)
        c.fillStyle = `rgb(${g},${g},${g + 3})`
        c.fillRect(r() * s, r() * s, 1 + r() * 2.2, 1 + r() * 2.2)
      }
      // joints de dalles 1 m
      c.strokeStyle = 'rgba(0,0,0,0.55)'; c.lineWidth = 2; c.strokeRect(0, 0, s, s)
    })
    return new THREE.MeshStandardMaterial({ map, roughness: 0.92, metalness: 0 })
  }),
  /** Variation de revêtement (zone centrale / préparation physique) : caoutchouc graphite plus clair. */
  rubberZone: () => memo('rubberZone', () => {
    const map = canvasTex(512, (c, s) => {
      c.fillStyle = '#1d1d21'; c.fillRect(0, 0, s, s)
      const r = rng(11)
      for (let i = 0; i < 7000; i++) {
        const g = 34 + Math.floor(r() * 30)
        c.fillStyle = `rgb(${g},${g},${g + 4})`
        c.fillRect(r() * s, r() * s, 1 + r() * 2, 1 + r() * 2)
      }
    })
    return new THREE.MeshStandardMaterial({ map, roughness: 0.9 })
  }),
  concrete: () => memo('concrete', () => {
    const map = canvasTex(512, (c, s) => {
      c.fillStyle = '#5d5c5a'; c.fillRect(0, 0, s, s)
      const r = rng(3)
      for (let i = 0; i < 2600; i++) {
        const a = r() * 0.06
        c.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`
        const w = 4 + r() * 40
        c.fillRect(r() * s, r() * s, w, w * (0.3 + r()))
      }
      for (let i = 0; i < 160; i++) {
        c.fillStyle = 'rgba(30,30,30,0.35)'
        c.beginPath(); c.arc(r() * s, r() * s, 0.8 + r() * 1.6, 0, Math.PI * 2); c.fill()
      }
    })
    return new THREE.MeshStandardMaterial({ map, roughness: 0.85 })
  }),
  graphiteWall: () => memo('graphiteWall', () => new THREE.MeshStandardMaterial({ color: PALETTE.graphite, roughness: 0.8 })),
  violetWall: () => memo('violetWall', () => new THREE.MeshStandardMaterial({ color: PALETTE.violet, roughness: 0.75 })),
  ivoryWall: () => memo('ivoryWall', () => new THREE.MeshStandardMaterial({ color: '#d9d2c4', roughness: 0.85 })),
  wood: () => memo('wood', () => {
    const map = canvasTex(512, (c, s) => {
      const r = rng(5)
      for (let y = 0; y < s; y += 64) {
        const base = 38 + Math.floor(r() * 10)
        c.fillStyle = `rgb(${base + 14},${base},${base - 12})`
        c.fillRect(0, y, s, 64)
        for (let k = 0; k < 40; k++) {
          c.strokeStyle = `rgba(20,10,5,${0.08 + r() * 0.15})`
          c.beginPath(); const yy = y + r() * 64; c.moveTo(0, yy)
          c.bezierCurveTo(s * 0.3, yy + r() * 6 - 3, s * 0.6, yy + r() * 6 - 3, s, yy); c.stroke()
        }
        c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(0, y, s, 1.5)
        c.fillRect(Math.floor(r() * s), y, 1.5, 64)
      }
    })
    return new THREE.MeshStandardMaterial({ map, roughness: 0.6 })
  }),
  tiles: () => memo('tiles', () => {
    const map = canvasTex(512, (c, s) => {
      c.fillStyle = '#2a2a2d'; c.fillRect(0, 0, s, s)
      const r = rng(9)
      for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.03})`; c.fillRect(r() * s, r() * s, 2, 2) }
      c.strokeStyle = '#1a1a1c'; c.lineWidth = 3
      for (let k = 0; k <= 2; k++) { c.beginPath(); c.moveTo(k * s / 2, 0); c.lineTo(k * s / 2, s); c.stroke(); c.beginPath(); c.moveTo(0, k * s / 2); c.lineTo(s, k * s / 2); c.stroke() }
    })
    return new THREE.MeshStandardMaterial({ map, roughness: 0.55 })
  }),
  ceiling: () => memo('ceiling', () => new THREE.MeshStandardMaterial({ color: '#1b1b1e', roughness: 0.95, side: THREE.DoubleSide })),
  frame: () => memo('frame', () => new THREE.MeshStandardMaterial({ color: '#17171a', roughness: 0.42, metalness: 0.55 })),
  frameViolet: () => memo('frameViolet', () => new THREE.MeshStandardMaterial({ color: '#2c1a3d', roughness: 0.4, metalness: 0.5 })),
  champagne: () => memo('champagne', () => new THREE.MeshStandardMaterial({ color: PALETTE.champagne, roughness: 0.28, metalness: 0.92 })),
  chrome: () => memo('chrome', () => new THREE.MeshStandardMaterial({ color: '#d8d8dc', roughness: 0.15, metalness: 1 })),
  steel: () => memo('steel', () => new THREE.MeshStandardMaterial({ color: '#8b8b90', roughness: 0.35, metalness: 0.9 })),
  padBlack: () => memo('padBlack', () => new THREE.MeshStandardMaterial({ color: '#0f0f11', roughness: 0.55, metalness: 0.05 })),
  padViolet: () => memo('padViolet', () => new THREE.MeshStandardMaterial({ color: '#3a2152', roughness: 0.5, metalness: 0.05 })),
  plate: () => memo('plate', () => new THREE.MeshStandardMaterial({ color: '#111113', roughness: 0.6, metalness: 0.2 })),
  rubberGrip: () => memo('rubberGrip', () => new THREE.MeshStandardMaterial({ color: '#0b0b0c', roughness: 0.9 })),
  plastic: () => memo('plastic', () => new THREE.MeshStandardMaterial({ color: '#1e1e22', roughness: 0.5, metalness: 0.1 })),
  screen: () => memo('screen', () => new THREE.MeshStandardMaterial({ color: '#0a0d12', emissive: '#1d3a52', emissiveIntensity: 0.6, roughness: 0.2 })),
  glass: () => memo('glass', () => new THREE.MeshPhysicalMaterial({ color: '#2a2630', roughness: 0.08, metalness: 0, transmission: 0.55, transparent: true, opacity: 0.55, thickness: 0.02 })),
  mirror: () => memo('mirror', () => new THREE.MeshStandardMaterial({ color: '#8d939c', roughness: 0.12, metalness: 0.75, envMapIntensity: 1.6 })),
  led: () => memo('led', () => new THREE.MeshStandardMaterial({ color: '#ffe9c4', emissive: '#ffd9a0', emissiveIntensity: 2.2 })),
  ledCool: () => memo('ledCool', () => new THREE.MeshStandardMaterial({ color: '#f4f0ff', emissive: '#e9e2ff', emissiveIntensity: 1.6 })),
  ivory: () => memo('ivory', () => new THREE.MeshStandardMaterial({ color: PALETTE.ivoire, roughness: 0.4 })),
  smokedGlass: () => memo('smokedGlass', () => new THREE.MeshStandardMaterial({ color: '#15121a', roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.42 })),
  water: () => memo('water', () => new THREE.MeshStandardMaterial({ color: '#f2f2f2', roughness: 0.15, metalness: 0.1 })),
  ground: () => memo('ground', () => new THREE.MeshStandardMaterial({ color: '#2b2b2d', roughness: 0.95 })),
  cladding: () => memo('cladding', () => {
    const map = canvasTex(256, (c, s) => {
      c.fillStyle = '#4a4a51'; c.fillRect(0, 0, s, s)
      for (let x = 0; x < s; x += 32) { c.fillStyle = '#35353b'; c.fillRect(x, 0, 6, s); c.fillStyle = '#5a5a62'; c.fillRect(x + 6, 0, 2, s) }
    })
    return new THREE.MeshStandardMaterial({ map, roughness: 0.55, metalness: 0.5 })
  }),
}

export type MatKey = keyof typeof M
export const mat = (k: MatKey) => M[k]()

/** Texture de texte (signalétique) — police Montserrat chargée par le document. */
export function textTexture(lines: { text: string; size: number; color: string; weight?: number; spacing?: number }[], w = 1024, h = 256, bg?: string) {
  const cv = document.createElement('canvas')
  cv.width = w; cv.height = h
  const c = cv.getContext('2d')!
  if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h) }
  const total = lines.reduce((s, l) => s + l.size * 1.25, 0)
  let y = (h - total) / 2
  for (const l of lines) {
    c.font = `${l.weight ?? 600} ${l.size}px Montserrat, Arial, sans-serif`
    c.fillStyle = l.color
    c.textAlign = 'center'
    c.textBaseline = 'top'
    if ('letterSpacing' in c) (c as unknown as { letterSpacing: string }).letterSpacing = `${l.spacing ?? 0}px`
    c.fillText(l.text, w / 2, y)
    y += l.size * 1.25
  }
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
