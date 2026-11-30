import { useState } from 'react'
import { useDerived } from '../../state/derived'
import { useStore } from '../../state/store'
import { download, Note, Section, Toggle } from '../common'

function svgString() {
  const el = document.getElementById('s2-plan') as SVGSVGElement | null
  if (!el) return null
  const clone = el.cloneNode(true) as SVGSVGElement
  clone.setAttribute('width', '1600')
  clone.setAttribute('height', String(Math.round(1600 * (el.viewBox.baseVal.height / el.viewBox.baseVal.width))))
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(clone)
}

export function exportSVG(name: string) {
  const s = svgString()
  if (s) download(name, s, 'image/svg+xml')
}

export function exportPDF() {
  const s = svgString()
  if (!s) return
  const w = window.open('', '_blank')
  if (!w) return
  w.document.write(`<!doctype html><html><head><title>Plan S² — impression PDF</title><style>@page{size:A3 landscape;margin:10mm}html,body{margin:0;background:#0f0d13}svg{width:100%;height:auto;display:block}</style></head><body>${s.replace(/^<\?xml[^>]*>/, '')}<script>setTimeout(()=>print(),400)</script></body></html>`)
  w.document.close()
}

export function PlanPanel() {
  const view = useStore((s) => s.view)
  const setView = useStore((s) => s.setView)
  const { cfg } = useDerived()
  const [msg, setMsg] = useState('')
  return (
    <div>
      <Section title="Plan architectural coté">
        <p className="text-[11px] text-ivory/70">Vue orthographique de dessus, quadrillage métrique (1 m, renfort tous les 5 m), cotes en mètres, surfaces utiles des locaux, débattements de portes et dégagements. Molette : zoom · glisser le fond : déplacement.</p>
        <Toggle label="Dégagements" checked={view.clearances} onChange={(v) => setView({ clearances: v })} />
        <Toggle label="Noms des machines" checked={view.labels} onChange={(v) => setView({ labels: v })} />
        <Toggle label="Cloisons" checked={view.partitions} onChange={(v) => setView({ partitions: v })} />
      </Section>
      <Section title="Légende">
        <ul className="space-y-1 text-[11px] text-ivory/80">
          <li><span className="mr-2 inline-block h-2.5 w-4 bg-[#3a2a4d] align-middle outline outline-1 outline-gold" />Empreinte physique (point = avant)</li>
          <li><span className="mr-2 inline-block h-2.5 w-4 border border-dashed border-gold/60 bg-gold/10 align-middle" />Surface opérationnelle (dégagements)</li>
          <li><span className="mr-2 inline-block h-2.5 w-4 bg-sky-300/30 align-middle" />Circulations principales</li>
          <li><span className="mr-2 inline-block h-2.5 w-4 border border-dashed border-gold align-middle" />Plus grande zone centrale libre</li>
          <li><span className="mr-2 inline-block h-2.5 w-4 border border-dotted border-ivory/50 align-middle" />Plus grande zone continue machines à l’arrêt</li>
          <li><span className="mr-2 inline-block h-2.5 w-4 bg-red-500/40 align-middle" />Conflit (rouge) · <span className="text-orange-300">superposition (orange)</span></li>
        </ul>
      </Section>
      <Section title="Exports">
        <div className="flex flex-wrap gap-1">
          <button className="btn btn-gold" onClick={() => exportSVG(`plan-s2-${cfg.short}.svg`)}>Exporter le plan (SVG)</button>
          <button className="btn" onClick={async () => { const s = svgString(); try { if (s) { await navigator.clipboard.writeText(s); setMsg('SVG copié dans le presse-papiers.') } } catch { setMsg('Copie refusée par le navigateur.') } }}>Copier le SVG</button>
          <button className="btn" onClick={exportPDF}>Imprimer / PDF (A3)</button>
        </div>
        {msg && <p className="mt-1 text-[11px] text-gold">{msg}</p>}
        <p className="mt-1 text-[10px] text-ivory/50">Dans l’aperçu Claude, les téléchargements et l’impression sont bloqués : utilisez « Copier », ou lancez l’application en local (README).</p>
        <Note>Maquette d’étude : ce plan n’est pas un plan d’exécution ni un document réglementaire (ERP, PMR, structure) — à faire valider par un architecte et un bureau de contrôle.</Note>
      </Section>
    </div>
  )
}
