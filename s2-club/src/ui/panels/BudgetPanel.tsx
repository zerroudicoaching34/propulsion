import { useMemo, useState } from 'react'
import { CATEGORY_LABEL } from '../../data/catalog'
import { computeBudget, eur } from '../../engine/budget'
import { useActiveConfig, useStore } from '../../state/store'
import { download, KV, Note, Section } from '../common'

export function BudgetPanel() {
  const cfg = useActiveConfig()
  const quotes = useStore((s) => s.quotes)
  const setQuote = useStore((s) => s.setQuote)
  const bud = useMemo(() => computeBudget(cfg, quotes), [cfg, quotes])
  const [edit, setEdit] = useState<string | null>(null)
  const [price, setPrice] = useState('')
  const [supplier, setSupplier] = useState('')
  const cats = [...new Set(bud.lines.map((l) => l.category))]
  const csv = () => {
    const rows = [['Catégorie', 'Équipement', 'Référence', 'Qté', 'Prix unitaire HT', 'Total HT', 'Source', 'Fournisseur'],
      ...bud.lines.map((l) => [CATEGORY_LABEL[l.category], l.label, l.ref, l.qty, l.unit, l.total, l.source, l.supplier ?? ''])]
    download(`budget-s2-${cfg.short}.csv`, rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n'), 'text/csv')
  }
  return (
    <div>
      <Section title={`Budget prévisionnel — ${cfg.short}`} right={<button className="btn" onClick={csv}>CSV</button>}>
        <KV k="Prix estimés (indicatifs)" v={eur(bud.estimated)} />
        <KV k="Devis confirmés" v={eur(bud.quoted)} />
        <KV k="Total équipements HT" v={eur(bud.total)} strong />
        <Note>Les prix « estimé » sont des ordres de grandeur non contractuels (hors livraison, installation, TVA, renforcement de plancher). Saisissez un devis pour remplacer une estimation.</Note>
      </Section>
      {cats.map((cat) => (
        <Section key={cat} title={CATEGORY_LABEL[cat]} right={<span className="text-[11px] text-gold">{eur(bud.lines.filter((l) => l.category === cat).reduce((s, l) => s + l.total, 0))}</span>}>
          {bud.lines.filter((l) => l.category === cat).map((l) => (
            <div key={l.key} className="border-b border-white/5 py-1.5 text-[11px]">
              <div className="flex justify-between gap-2">
                <span className="font-semibold">{l.label} <span className="text-ivory/50">× {l.qty}</span>{l.placed < l.qty && <span className="text-red-300"> ({l.qty - l.placed} non implanté)</span>}</span>
                <span className="tabular-nums">{eur(l.total)}</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-ivory/55">
                <span className="truncate">{l.ref}</span>
                <button className={`chip ${l.source === 'devis' ? 'border-emerald-400/60 text-emerald-300' : 'border-amber-400/50 text-amber-200'}`} onClick={() => { setEdit(l.key); setPrice(String(l.unit)); setSupplier(l.supplier ?? '') }}>
                  {l.source === 'devis' ? `devis ${l.supplier ?? ''}` : 'estimé · saisir devis'}
                </button>
              </div>
              {edit === l.key && (
                <div className="mt-1 grid grid-cols-[1fr_1fr_auto_auto] gap-1">
                  <input className="field" placeholder="Prix unitaire HT" value={price} onChange={(e) => setPrice(e.target.value)} />
                  <input className="field" placeholder="Fournisseur" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
                  <button className="btn btn-gold" onClick={() => { const v = parseFloat(price.replace(',', '.')); if (v > 0) setQuote(l.key, { price: v, supplier, date: new Date().toISOString().slice(0, 10) }); setEdit(null) }}>OK</button>
                  <button className="btn" onClick={() => { setQuote(l.key, null); setEdit(null) }}>Estimé</button>
                </div>
              )}
            </div>
          ))}
        </Section>
      ))}
    </div>
  )
}
