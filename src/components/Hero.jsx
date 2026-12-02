import { site } from '../site.config.js'
import { formatPrice, stockLabel } from '../lib/format.js'
import { Icon } from './Icon.jsx'
import { LiveStock } from './LiveStock.jsx'

export function Hero({ products, lastUpdated }) {
  const available = products.filter((product) => product.stock > 0)
  const featured = available.find((product) => product.tag === 'nuevo') ?? available[0] ?? null
  const totalUnits = available.reduce((total, product) => total + product.stock, 0)

  return (
    <section className="hero" id="top">
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="eyebrow">Solo venta online · ARG</p>
          <h1 className="hero__title">
            Accesorios para <em>elevar</em> tus outfits
          </h1>
          <p className="hero__lead">{site.brand.intro}</p>

          <div className="hero__actions">
            <a className="btn btn--primary" href="#catalogo">
              Ver catálogo
              <Icon name="arrowRight" size={18} />
            </a>
            <a className="btn btn--ghost" href="#como-comprar">
              Cómo comprar
            </a>
          </div>

          <dl className="hero__stats">
            <div>
              <dt>Piezas disponibles</dt>
              <dd>{products.length === 0 ? '—' : totalUnits}</dd>
            </div>
            <div>
              <dt>Envíos</dt>
              <dd>Todo el país</dd>
            </div>
            <div>
              <dt>Actualización</dt>
              <dd>Automática</dd>
            </div>
          </dl>

          <LiveStock lastUpdated={lastUpdated} label="Catálogo sincronizado" />
        </div>

        <div className="hero__visual">
          {featured ? (
            <figure className="hero__figure">
              <div className="hero__figure-top">
                <span className="mono">CATÁLOGO / 01</span>
                <span className="mono">{featured.sku}</span>
              </div>
              <img
                className="hero__image"
                src={featured.images[0].src}
                width={featured.images[0].width}
                height={featured.images[0].height}
                alt={featured.name}
                fetchPriority="high"
              />
              <figcaption className="hero__caption">
                <div>
                  <p className="hero__caption-name">{featured.name}</p>
                  <p className="hero__caption-stock mono">
                    {stockLabel(featured.stock, site.catalog.lowStockThreshold)}
                  </p>
                </div>
                <p className="hero__caption-price">{formatPrice(featured.price)}</p>
              </figcaption>
            </figure>
          ) : (
            <div className="hero__figure hero__figure--loading" aria-hidden="true" />
          )}

          <div className="hero__seal">
            <img src="/brand/mark-ivory.png" alt="" width="64" height="64" decoding="async" />
            <div className="hero__seal-copy">
              <p className="mono">{site.location.label}</p>
              <p className="hero__seal-note">Hecho y despachado desde acá.</p>
            </div>
            <span className="hero__seal-tag mono">{site.hours}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
