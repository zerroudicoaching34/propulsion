/**
 * Analyse en ligne de commande des configurations intégrées :
 *   npm run analyse            → tableau de synthèse + conflits
 *   npm run analyse -- --map A → carte ASCII de la configuration A (25 cm par caractère)
 */
import { DEFAULT_BUILDING } from '../src/data/building'
import { BUILTIN_CONFIGS } from '../src/data/layouts'
import { deriveBuilding } from '../src/engine/building'
import { analyse } from '../src/engine/analysis'
import { pointInConvex } from '../src/engine/geometry'

const b = deriveBuilding(DEFAULT_BUILDING)
const args = process.argv.slice(2)
const mapId = args.includes('--map') ? args[args.indexOf('--map') + 1] : null

console.log('Bâtiment :', JSON.stringify(b.areas), b.warnings)
console.log(`Escalier : ${b.stair.risersPerFlight * 2} contremarches de ${(b.stair.rise * 100).toFixed(1)} cm, giron ${(b.stair.going * 100).toFixed(1)} cm, Blondel ${(b.stair.blondel * 100).toFixed(1)} cm`)
for (const r of b.rooms) console.log(`  ${r.label.padEnd(24)} ${r.usefulArea.toFixed(2)} m² utiles`)

for (const cfg of BUILTIN_CONFIGS) {
  const a = analyse(b, cfg)
  const s = a.surfaces
  console.log(`\n=== ${cfg.short} — ${cfg.name}`)
  console.log(`occupée ${s.occupied.toFixed(1)} | opérationnelle ${s.operational.toFixed(1)} | circulation ${s.circulation.toFixed(1)} | libre ${s.free.toFixed(1)} | centrale ${s.central.area.toFixed(1)} (${(s.central.x1 - s.central.x0).toFixed(2)}×${(s.central.z1 - s.central.z0).toFixed(2)} @ ${s.central.x0.toFixed(2)},${s.central.z0.toFixed(2)}) | arrêt: libre ${s.idleFree.toFixed(1)} continue ${s.idleCentral.area.toFixed(1)} (${(s.idleCentral.x1 - s.idleCentral.x0).toFixed(2)}×${(s.idleCentral.z1 - s.idleCentral.z0).toFixed(2)} @ ${s.idleCentral.x0.toFixed(2)},${s.idleCentral.z0.toFixed(2)}) | postes ${a.stations} | machines ${a.machineCount} (rangées ${a.storedCount})`)
  const red = a.conflicts.filter((c) => c.severity === 'red'), orange = a.conflicts.filter((c) => c.severity === 'orange')
  console.log(`conflits rouges ${red.length}, orange ${orange.length}`)
  for (const c of a.conflicts) console.log(`  [${c.severity}] ${c.message}`)

  if (mapId === cfg.short) {
    const res = 0.25
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    a.geoms.forEach((g, i) => console.log(`  ${letters[i]} = ${g.item.uid} (${g.item.state})`))
    for (let z = 0; z < b.params.length; z += res) {
      let line = ''
      for (let x = 0; x < b.params.width; x += res) {
        const p = { x: x + res / 2, z: z + res / 2 }
        let ch = ' '
        if (p.z < b.params.annexDepth) ch = '░'
        else if (p.z < b.corridor.z1) ch = '·'
        if (p.x >= b.stair.core.x0 && p.z >= b.stair.core.z0) ch = '▓'
        for (const zr of cfg.zones) if (p.x >= zr.rect.x0 && p.x <= zr.rect.x1 && p.z >= zr.rect.z0 && p.z <= zr.rect.z1) ch = zr.kind === 'circulation' ? ':' : '~'
        let nz = 0
        a.geoms.forEach((g) => { if (pointInConvex(p, g.zone)) nz++ })
        if (nz === 1) ch = '+'
        if (nz > 1) ch = '#'
        a.geoms.forEach((g, i) => { if (pointInConvex(p, g.foot)) ch = letters[i] })
        line += ch
      }
      console.log(line)
    }
  }
}
