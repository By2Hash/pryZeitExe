const priceFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
})

export function formatPrice(value) {
  return priceFormatter.format(Number(value) || 0)
}

/** "hace 2 min" / "recién" — se usa para mostrar la frescura del stock. */
export function formatUpdatedAt(timestamp, now = Date.now()) {
  if (!timestamp) return 'sin datos'
  const seconds = Math.max(0, Math.round((now - timestamp) / 1000))
  if (seconds < 20) return 'recién'
  if (seconds < 60) return `hace ${seconds} s`
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `hace ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `hace ${hours} h`
  return `hace ${Math.round(hours / 24)} d`
}

export function stockLabel(stock, threshold = 3) {
  if (stock <= 0) return 'Agotado'
  if (stock === 1) return 'Última unidad'
  if (stock <= threshold) return `Últimas ${stock}`
  return 'Disponible'
}

export function pluralize(count, singular, plural) {
  return count === 1 ? `1 ${singular}` : `${count} ${plural}`
}
