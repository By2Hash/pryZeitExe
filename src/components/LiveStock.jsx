import { useTicker } from '../hooks/useTicker.js'
import { formatUpdatedAt } from '../lib/format.js'

export function LiveStock({ lastUpdated, label = 'Stock en vivo' }) {
  const now = useTicker()
  const relative = formatUpdatedAt(lastUpdated, now)

  return (
    <span className="live" title="El catálogo se actualiza automáticamente">
      <span className="live__dot" aria-hidden="true" />
      <span className="live__label">{label}</span>
      <span className="live__time">
        <span aria-hidden="true">· </span>
        {lastUpdated ? `actualizado ${relative}` : 'conectando'}
      </span>
    </span>
  )
}
