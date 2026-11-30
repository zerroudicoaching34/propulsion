import { CATALOG_BY_ID, CATEGORY_LABEL, LOOSE_EQUIPMENT, type Category } from '../data/catalog'
import type { Configuration } from './analysis'

export interface BudgetLine {
  key: string
  label: string
  ref: string
  category: Category
  qty: number
  unit: number
  total: number
  source: 'estimé' | 'devis'
  supplier?: string
  status: string
  placed: number
}

export interface Quote { price: number; supplier: string; date: string }

export function computeBudget(cfg: Configuration, quotes: Record<string, Quote>) {
  const lines: BudgetLine[] = []
  const byDef = new Map<string, { qty: number; placed: number }>()
  for (const it of cfg.items) {
    if (!it.enabled) continue
    const cur = byDef.get(it.defId) ?? { qty: 0, placed: 0 }
    cur.qty++
    if (it.state !== 'reserve') cur.placed++
    byDef.set(it.defId, cur)
  }
  for (const [defId, { qty, placed }] of byDef) {
    const d = CATALOG_BY_ID[defId]
    const q = quotes[defId]
    const unit = q ? q.price : d.price
    lines.push({
      key: defId, label: d.name, ref: `${d.brand} — ${d.ref}`, category: d.category, qty, unit, total: unit * qty,
      source: q ? 'devis' : 'estimé', supplier: q?.supplier, status: d.status, placed,
    })
    for (const c of d.contents ?? []) {
      lines.push({ key: `${defId}:${c.label}`, label: c.label, ref: `Accessoire ${d.name}`, category: d.category, qty: c.qty * qty, unit: c.unitPrice, total: c.unitPrice * c.qty * qty, source: 'estimé', status: d.status, placed: c.qty * placed })
    }
  }
  for (const l of LOOSE_EQUIPMENT) {
    const key = `loose:${l.label}`
    const q = quotes[key]
    const unit = q ? q.price : l.unitPrice
    lines.push({ key, label: l.label, ref: l.note ?? 'Petit matériel', category: l.category, qty: l.qty, unit, total: unit * l.qty, source: q ? 'devis' : 'estimé', supplier: q?.supplier, status: 'validée', placed: l.qty })
  }
  const order = Object.keys(CATEGORY_LABEL)
  lines.sort((x, y) => order.indexOf(x.category) - order.indexOf(y.category) || y.total - x.total)
  const estimated = lines.filter((l) => l.source === 'estimé').reduce((s, l) => s + l.total, 0)
  const quoted = lines.filter((l) => l.source === 'devis').reduce((s, l) => s + l.total, 0)
  return { lines, estimated, quoted, total: estimated + quoted }
}

export const eur = (v: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(v)
