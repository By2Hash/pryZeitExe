import { formatPrice } from './format.js'

/**
 * Arma el texto del pedido. Es el mismo mensaje para WhatsApp e Instagram:
 * así la dueña recibe todo lo que necesita para responder en un solo bloque.
 */
export function buildOrderMessage({ items, subtotal, customer, delivery }) {
  const lines = items.map(
    ({ product, qty }) => `${qty}× ${product.name} — ${formatPrice(product.price * qty)}`,
  )

  const details = [
    customer?.name ? `Nombre: ${customer.name}` : null,
    customer?.phone ? `Teléfono: ${customer.phone}` : null,
    customer?.city ? `Ciudad / provincia: ${customer.city}` : null,
    delivery ? `Entrega: ${delivery}` : null,
    customer?.notes ? `Notas: ${customer.notes}` : null,
  ].filter(Boolean)

  return [
    'Hola zeit.exe, quiero hacer este pedido:',
    '',
    ...lines,
    '',
    `Subtotal: ${formatPrice(subtotal)}`,
    ...details,
    '',
    '¿Me confirmás disponibilidad y cómo seguimos?',
  ].join('\n')
}

export function buildWhatsappUrl(number, message) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export function buildInstagramDmUrl(dm) {
  return dm
}

/** Copia con fallback para navegadores sin permisos de clipboard. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  }
}
