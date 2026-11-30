import type { BuildingParams } from '../data/building'
import { analyse, type Analysis, type Configuration } from '../engine/analysis'
import { deriveBuilding, type DerivedBuilding } from '../engine/building'
import { useActiveConfig, useStore } from './store'

// Cache partagé : l'analyse n'est recalculée qu'une fois par changement, quel que soit le nombre de composants.
let lastParams: BuildingParams | null = null
let lastB: DerivedBuilding | null = null
let lastCfg: Configuration | null = null
let lastA: Analysis | null = null

export function computeDerived(building: BuildingParams, cfg: Configuration) {
  if (building !== lastParams || !lastB) { lastParams = building; lastB = deriveBuilding(building); lastCfg = null }
  if (cfg !== lastCfg || !lastA) { lastCfg = cfg; lastA = analyse(lastB, cfg) }
  return { b: lastB, a: lastA, cfg }
}

/** Bâtiment dérivé + analyse de la configuration active. */
export function useDerived() {
  const building = useStore((s) => s.building)
  const cfg = useActiveConfig()
  return computeDerived(building, cfg)
}
