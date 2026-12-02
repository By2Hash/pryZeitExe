/**
 * Cloudflare Pages Function — GET /api/products
 *
 * Devuelve el catálogo desde D1 con ETag para que el polling sea barato.
 * Se activa poniendo VITE_CATALOG_SOURCE=api (ver README).
 */

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'public, max-age=15, stale-while-revalidate=30',
}

function buildImages(id, placeholder) {
  if (placeholder) {
    return [{ src: `/products/${id}.svg`, width: 1000, height: 1250, blur: '' }]
  }

  const widths = [400, 800, 1200]
  return [
    {
      src: `/products/${id}-800.webp`,
      srcset: widths.map((width) => `/products/${id}-${width}.webp ${width}w`).join(', '),
      width: 800,
      height: 1000,
      blur: '',
    },
  ]
}

export async function onRequestGet({ env, request }) {
  if (!env?.DB) {
    return new Response(JSON.stringify({ error: 'D1 no está configurada' }), {
      status: 500,
      headers: JSON_HEADERS,
    })
  }

  try {
    const { results } = await env.DB.prepare(
      `SELECT id, slug, name, category, price, currency, stock, sku, tag, description,
              placeholder, updated_at
       FROM products
       ORDER BY sort_order ASC, name ASC`,
    ).all()

    const updatedAt = results.reduce(
      (latest, row) => (row.updated_at > latest ? row.updated_at : latest),
      new Date(0).toISOString(),
    )

    const products = results.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      category: row.category,
      price: row.price,
      currency: row.currency ?? 'ARS',
      stock: Math.max(0, row.stock ?? 0),
      sku: row.sku,
      tag: row.tag || null,
      description: row.description ?? '',
      images: buildImages(row.id, Boolean(row.placeholder)),
      placeholder: Boolean(row.placeholder),
      updatedAt: row.updated_at,
    }))

    const body = JSON.stringify({ products, updatedAt })
    const etag = `"${await hash(body)}"`

    if (request.headers.get('If-None-Match') === etag) {
      return new Response(null, { status: 304, headers: { ...JSON_HEADERS, etag } })
    }

    return new Response(body, { headers: { ...JSON_HEADERS, etag } })
  } catch (error) {
    return new Response(
      JSON.stringify({ error: 'No pudimos leer el catálogo', detail: String(error) }),
      { status: 502, headers: JSON_HEADERS },
    )
  }
}

/** Hash corto y estable para el ETag (FNV-1a de 32 bits). */
async function hash(value) {
  let result = 0x811c9dc5
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index)
    result = Math.imul(result, 0x01000193)
  }
  return (result >>> 0).toString(16)
}
