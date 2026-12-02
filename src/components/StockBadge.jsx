import { site } from '../site.config.js'
import { stockLabel } from '../lib/format.js'

export function StockBadge({ stock, threshold = site.catalog.lowStockThreshold }) {
  const state = stock <= 0 ? 'out' : stock <= threshold ? 'low' : 'in'
  const label = state === 'out' ? 'Agotado' : stockLabel(stock, threshold)

  return (
    <span className={`stock stock--${state}`}>
      {state === 'in' ? <span className="stock__dot" aria-hidden="true" /> : null}
      {label}
    </span>
  )
}
