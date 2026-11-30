import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { computeBudget, eur } from './engine/budget'
import { fmtM } from './engine/geometry'
import { useDerived } from './state/derived'
import { useStore, type Tab } from './state/store'
import { Scene } from './three/Scene'
import { CinematicOverlay } from './ui/CinematicOverlay'
import { PlanView } from './ui/PlanView'
import { Sidebar } from './ui/Sidebar'
import { TouchControls } from './ui/TouchControls'

function Monogram({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-label="S²">
      <circle cx="32" cy="32" r="29" fill="none" stroke="#C8A66B" strokeWidth="1.6" />
      <circle cx="32" cy="32" r="26.5" fill="none" stroke="#C8A66B" strokeWidth="0.6" />
      <text x="29" y="43" fontFamily="Montserrat" fontWeight="500" fontSize="32" fill="#C8A66B" textAnchor="middle">S</text>
      <text x="44" y="27" fontFamily="Montserrat" fontWeight="600" fontSize="13" fill="#C8A66B" textAnchor="middle">2</text>
    </svg>
  )
}

function Stat({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="flex flex-col px-2 md:px-3">
      <span className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-[.16em] text-gold/80">{label}</span>
      <span className={`whitespace-nowrap text-xs md:text-sm font-semibold tabular-nums ${warn ? 'text-red-400' : 'text-ivory'}`}>{value}</span>
    </div>
  )
}

function TopBar() {
  const { b, a, cfg } = useDerived()
  const quotes = useStore((s) => s.quotes)
  const budget = useMemo(() => computeBudget(cfg, quotes), [cfg, quotes])
  const reds = a.conflicts.filter((c) => c.severity === 'red').length
  const oranges = a.conflicts.length - reds
  const [fs, setFs] = useState(false)
  useEffect(() => {
    const f = () => setFs(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', f)
    return () => document.removeEventListener('fullscreenchange', f)
  }, [])
  return (
    <div className="pointer-events-auto flex items-center gap-1 overflow-x-auto rounded-xl border border-gold/25 bg-[#120e18]/85 px-2 py-1.5 backdrop-blur-md panel-scroll">
      <div className="flex items-center gap-2 pr-2">
        <Monogram />
        <div className="hidden leading-tight xl:block">
          <div className="text-[11px] font-semibold tracking-[.18em]">SMART &amp; STRONG</div>
          <div className="text-[9px] tracking-[.2em] text-gold">PRIVATE MEMBERS CLUB</div>
        </div>
      </div>
      <div className="mx-1 h-8 w-px bg-gold/20" />
      <Stat label="Totale" value={`${fmtM(b.areas.geometric)} m²`} />
      <Stat label="Sportive nette" value={`${fmtM(b.areas.sportNet)} m²`} />
      <Stat label="Occupée" value={`${fmtM(a.surfaces.occupied, 1)} m²`} />
      <Stat label="Libre centrale" value={`${fmtM(a.surfaces.central.area, 1)} m²`} />
      <Stat label="Équipements" value={`${a.machineCount}${a.reserveCount ? ` +${a.reserveCount} rés.` : ''}`} />
      <Stat label="Budget" value={eur(budget.total)} />
      <Stat label="Conflits" value={`${reds} · ${oranges}`} warn={reds > 0} />
      <div className="ml-auto flex items-center gap-1 pl-2">
        <span className="chip whitespace-nowrap border-gold/50 text-gold">{cfg.short} · {cfg.name}</span>
        <button className="btn" title="Plein écran (présentation)" onClick={() => (fs ? document.exitFullscreen() : document.documentElement.requestFullscreen())}>
          {fs ? '⤡' : '⤢'}
        </button>
      </div>
    </div>
  )
}

const MAIN_2D: Tab[] = ['plan', 'editor']

export function App() {
  const tab = useStore((s) => s.tab)
  const [panelOpen, setPanelOpen] = useState(true)
  const is2D = MAIN_2D.includes(tab)
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0e0c12]">
      <div className="absolute inset-0" style={{ visibility: is2D ? 'hidden' : 'visible' }}>
        <Scene active={!is2D} />
      </div>
      {is2D && (
        <div className={`absolute inset-0 pt-[64px] pb-[46vh] md:pb-0 ${panelOpen ? 'md:pl-[392px]' : ''}`}>
          <PlanView editable={tab === 'editor'} />
        </div>
      )}
      {tab === 'visit' && <TouchControls />}
      {tab === 'animation' && <CinematicOverlay />}
      {!(tab === 'animation' && !panelOpen) && (
        <div className="pointer-events-none absolute inset-x-2 top-2 z-20 md:left-[392px] md:right-3" style={{ left: panelOpen ? undefined : 8 }}>
          <TopBar />
        </div>
      )}
      <AnimatePresence initial={false}>
        {panelOpen && (
          <motion.div
            key="panel"
            initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }}
            className="absolute bottom-0 left-0 right-0 z-30 h-[46vh] md:bottom-2 md:left-2 md:right-auto md:top-2 md:h-auto md:w-[380px]"
          >
            <Sidebar onClose={() => setPanelOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>
      {!panelOpen && (
        <button className={`btn btn-gold absolute bottom-3 left-3 z-30 ${tab === 'animation' ? 'opacity-30 hover:opacity-100' : ''}`} data-ui="panel-open" onClick={() => setPanelOpen(true)}>☰ Panneau</button>
      )}
    </div>
  )
}
