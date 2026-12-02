import { useMemo, useState } from 'react'
import { site } from '../site.config.js'
import { Icon } from './Icon.jsx'
import { LiveStock } from './LiveStock.jsx'
import { ProductCard } from './ProductCard.jsx'

function SkeletonGrid() {
  return (
    <ul className="grid" aria-hidden="true">
      {Array.from({ length: 8 }).map((_, index) => (
        <li className="card card--skeleton" key={index}>
          <div className="card__media" />
          <div className="card__body">
            <span className="skeleton-line" />
            <span className="skeleton-line skeleton-line--short" />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function CatalogSection({ products, status, lastUpdated, onOpen, onAdd }) {
  const [category, setCategory] = useState('todos')
  const [query, setQuery] = useState('')
  const [showSoldOut, setShowSoldOut] = useState(site.catalog.showSoldOutByDefault)

  const counts = useMemo(() => {
    const result = { todos: 0 }
    for (const product of products) {
      if (product.stock <= 0) continue
      result.todos += 1
      result[product.category] = (result[product.category] ?? 0) + 1
    }
    return result
  }, [products])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()

    return products
      .filter((product) => {
        if (!showSoldOut && product.stock <= 0) return false
        if (category !== 'todos' && product.category !== category) return false
        if (!term) return true
        return `${product.name} ${product.description} ${product.sku}`
          .toLowerCase()
          .includes(term)
      })
      .sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0))
  }, [products, category, query, showSoldOut])

  const units = visible.reduce((total, product) => total + product.stock, 0)
  const isFiltered = category !== 'todos' || query.trim() !== '' || showSoldOut
  const resetFilters = () => {
    setCategory('todos')
    setQuery('')
    setShowSoldOut(false)
  }

  return (
    <section className="catalog" id="catalogo" aria-labelledby="catalogo-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Disponible ahora</p>
            <h2 className="section-title" id="catalogo-title">
              Catálogo
            </h2>
          </div>
          <LiveStock lastUpdated={lastUpdated} />
        </div>

        <div className="catalog__toolbar">
          <div className="chips" role="group" aria-label="Filtrar por categoría">
            {site.categories.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`chip${category === item.id ? ' is-active' : ''}`}
                aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}
              >
                {item.label}
                <span className="chip__count" aria-hidden="true">
                  {counts[item.id] ?? 0}
                </span>
              </button>
            ))}
          </div>

          <div className="catalog__tools">
            <label className="search">
              <Icon name="search" size={18} />
              <span className="sr-only">Buscar productos</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar por nombre o código"
              />
            </label>

            <label className="switch">
              <input
                type="checkbox"
                checked={showSoldOut}
                onChange={(event) => setShowSoldOut(event.target.checked)}
              />
              <span className="switch__track" aria-hidden="true">
                <span className="switch__thumb" />
              </span>
              <span className="switch__label">Ver agotados</span>
            </label>
          </div>
        </div>

        <p className="catalog__meta" role="status">
          {status === 'loading' ? (
            'Cargando catálogo…'
          ) : (
            <>
              <strong>{visible.length}</strong> {visible.length === 1 ? 'pieza' : 'piezas'} ·{' '}
              <strong>{units}</strong> {units === 1 ? 'unidad disponible' : 'unidades disponibles'}
              {status === 'error' ? ' · sin conexión con el catálogo' : ''}
            </>
          )}
        </p>

        {status === 'loading' ? (
          <SkeletonGrid />
        ) : visible.length === 0 ? (
          <div className="empty">
            <img src="/brand/mark-ivory.png" alt="" width="72" height="72" />
            <h3>Nada por acá</h3>
            <p>No encontramos piezas con esos filtros. Probá con otra búsqueda.</p>
            {isFiltered ? (
              <button type="button" className="btn btn--ghost" onClick={resetFilters}>
                Limpiar filtros
              </button>
            ) : null}
          </div>
        ) : (
          <ul className="grid">
            {visible.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpen={onOpen}
                onAdd={onAdd}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
