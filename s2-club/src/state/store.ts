import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_BUILDING, DEFAULT_ROOMS, ROOMS_FORMATION_XL, type BuildingParams } from '../data/building'
import { BUILTIN_CONFIGS } from '../data/layouts'
import { CATALOG_BY_ID } from '../data/catalog'
import { type Configuration, type PlacedItem, makeUid } from '../engine/analysis'

export type Tab = 'iso' | 'plan' | 'visit' | 'editor' | 'inventory' | 'budget' | 'surfaces' | 'configs' | 'animation'

export type PeopleScenario = 'none' | 'heights' | 'coaching' | 'members' | 'group10' | 'training15'

export interface Quote { price: number; supplier: string; date: string }

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v))

interface State {
  building: BuildingParams
  configs: Configuration[]
  activeId: string
  tab: Tab
  selected: string | null
  quotes: Record<string, Quote>
  /** Rendu piloté image par image (scripts de capture vidéo) — non sauvegardé. */
  manualFrames: boolean
  view: {
    ceiling: boolean
    roof: boolean
    partitions: boolean
    clearances: boolean
    labels: boolean
    exploded: boolean
    exterior: boolean
    people: PeopleScenario
    eyeHeight: number
    quality: 'high' | 'low'
  }
  // Actions
  setTab: (t: Tab) => void
  select: (uid: string | null) => void
  setView: (v: Partial<State['view']>) => void
  setActive: (id: string) => void
  updateItem: (uid: string, patch: Partial<PlacedItem>) => void
  addItem: (defId: string, x: number, z: number) => void
  removeItem: (uid: string) => void
  duplicateConfig: (name: string) => void
  renameConfig: (id: string, name: string) => void
  deleteConfig: (id: string) => void
  resetConfig: (id: string) => void
  importConfig: (cfg: Configuration) => void
  setBuilding: (patch: Partial<BuildingParams>) => void
  setRoomsPreset: (preset: 'default' | 'xl') => void
  updateRoom: (index: number, patch: Partial<BuildingParams['rooms'][number]>) => void
  resetBuilding: () => void
  setQuote: (defId: string, q: Quote | null) => void
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      building: clone(DEFAULT_BUILDING),
      configs: clone(BUILTIN_CONFIGS),
      activeId: 'A',
      tab: 'iso',
      selected: null,
      quotes: {},
      manualFrames: false,
      view: {
        ceiling: false, roof: false, partitions: true, clearances: true, labels: false, exploded: false,
        exterior: false, people: 'none', eyeHeight: 1.65, quality: 'high',
      },
      setTab: (tab) => set({ tab }),
      select: (selected) => set({ selected }),
      setView: (v) => set({ view: { ...get().view, ...v } }),
      setActive: (activeId) => set({ activeId, selected: null }),
      updateItem: (uid, patch) => set({
        configs: get().configs.map((c) => c.id !== get().activeId ? c : {
          ...c, items: c.items.map((i) => (i.uid === uid ? { ...i, ...patch } : i)),
        }),
      }),
      addItem: (defId, x, z) => set({
        configs: get().configs.map((c) => {
          if (c.id !== get().activeId) return c
          const uid = makeUid(defId, c.items)
          return { ...c, items: [...c.items, { uid, defId, x, z, rot: 0, state: 'deployed', enabled: true }] }
        }),
      }),
      removeItem: (uid) => set({
        selected: null,
        configs: get().configs.map((c) => c.id !== get().activeId ? c : { ...c, items: c.items.filter((i) => i.uid !== uid) }),
      }),
      duplicateConfig: (name) => {
        const src = get().configs.find((c) => c.id === get().activeId)!
        const id = `U${Date.now().toString(36)}`
        const copy: Configuration = { ...clone(src), id, short: id.slice(-3).toUpperCase(), name, builtin: false, description: `Copie de « ${src.name} »` }
        set({ configs: [...get().configs, copy], activeId: id })
      },
      renameConfig: (id, name) => set({ configs: get().configs.map((c) => (c.id === id ? { ...c, name } : c)) }),
      deleteConfig: (id) => {
        const cfgs = get().configs.filter((c) => c.id !== id || c.builtin)
        set({ configs: cfgs, activeId: cfgs.some((c) => c.id === get().activeId) ? get().activeId : 'A' })
      },
      resetConfig: (id) => {
        const orig = BUILTIN_CONFIGS.find((c) => c.id === id)
        if (!orig) return
        set({ configs: get().configs.map((c) => (c.id === id ? clone(orig) : c)), selected: null })
      },
      importConfig: (cfg) => {
        const valid = cfg.items.filter((i) => CATALOG_BY_ID[i.defId])
        const id = `U${Date.now().toString(36)}`
        set({ configs: [...get().configs, { ...cfg, items: valid, zones: cfg.zones ?? [], id, short: id.slice(-3).toUpperCase(), builtin: false }], activeId: id })
      },
      setBuilding: (patch) => set({ building: { ...get().building, ...patch } }),
      setRoomsPreset: (p) => set({ building: { ...get().building, rooms: clone(p === 'xl' ? ROOMS_FORMATION_XL : DEFAULT_ROOMS) } }),
      updateRoom: (index, patch) => set({
        building: { ...get().building, rooms: get().building.rooms.map((r, k) => (k === index ? { ...r, ...patch } : r)) },
      }),
      resetBuilding: () => set({ building: clone(DEFAULT_BUILDING) }),
      setQuote: (defId, q) => {
        const quotes = { ...get().quotes }
        if (q) quotes[defId] = q
        else delete quotes[defId]
        set({ quotes })
      },
    }),
    {
      name: 's2-club-v1',
      partialize: (s) => ({ building: s.building, configs: s.configs, activeId: s.activeId, quotes: s.quotes, view: s.view }),
    },
  ),
)

export const useActiveConfig = () => useStore((s) => s.configs.find((c) => c.id === s.activeId) ?? s.configs[0])
