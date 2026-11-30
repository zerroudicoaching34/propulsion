import { useStore, type Tab } from '../state/store'
import { AnimationPanel } from './panels/AnimationPanel'
import { BudgetPanel } from './panels/BudgetPanel'
import { ConfigsPanel } from './panels/ConfigsPanel'
import { EditorPanel } from './panels/EditorPanel'
import { InventoryPanel } from './panels/InventoryPanel'
import { PlanPanel } from './panels/PlanPanel'
import { SurfacesPanel } from './panels/SurfacesPanel'
import { ViewPanel } from './panels/ViewPanel'
import { VisitPanel } from './panels/VisitPanel'

export const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'iso', label: 'Vue 3D', icon: '◇' },
  { id: 'plan', label: 'Plan 2D', icon: '▦' },
  { id: 'visit', label: 'Visite', icon: '◉' },
  { id: 'editor', label: 'Implantation', icon: '✥' },
  { id: 'inventory', label: 'Inventaire', icon: '☰' },
  { id: 'budget', label: 'Budget', icon: '€' },
  { id: 'surfaces', label: 'Surfaces', icon: '▭' },
  { id: 'configs', label: 'Configurations', icon: '⧉' },
  { id: 'animation', label: 'Animation', icon: '▶' },
]

export function Sidebar({ onClose }: { onClose: () => void }) {
  const tab = useStore((s) => s.tab)
  const setTab = useStore((s) => s.setTab)
  return (
    <div className="flex h-full flex-col overflow-hidden border-t border-gold/25 bg-[#120e18]/92 backdrop-blur-md md:rounded-xl md:border">
      <div className="flex items-center gap-1 overflow-x-auto border-b border-gold/15 px-1.5 py-1.5 panel-scroll md:flex-wrap md:overflow-visible">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition ${tab === t.id ? 'bg-gold text-violet' : 'text-ivory/80 hover:bg-white/5'}`}
          >
            <span className="opacity-80">{t.icon}</span>{t.label}
          </button>
        ))}
        <button className="ml-auto shrink-0 rounded-md px-2 py-1 text-xs text-ivory/60 hover:text-ivory" onClick={onClose} title="Masquer le panneau">✕</button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 panel-scroll">
        {tab === 'iso' && <ViewPanel />}
        {tab === 'plan' && <PlanPanel />}
        {tab === 'visit' && <VisitPanel />}
        {tab === 'editor' && <EditorPanel />}
        {tab === 'inventory' && <InventoryPanel />}
        {tab === 'budget' && <BudgetPanel />}
        {tab === 'surfaces' && <SurfacesPanel />}
        {tab === 'configs' && <ConfigsPanel />}
        {tab === 'animation' && <AnimationPanel />}
      </div>
    </div>
  )
}
