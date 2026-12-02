import { site } from '../site.config.js'
import { CartIcon, Icon } from './Icon.jsx'
import { LiveStock } from './LiveStock.jsx'
import { Logo } from './Logo.jsx'

export function Header({ cartCount, onOpenCart, lastUpdated }) {
  return (
    <header className="site-header">
      <div className="ticker">
        <div className="container ticker__inner">
          <p className="ticker__text">
            <span className="ticker__spark" aria-hidden="true" />
            {site.shipping.headline} · {site.location.label}
          </p>
          <LiveStock lastUpdated={lastUpdated} label="Stock en vivo" />
        </div>
      </div>

      <div className="site-header__bar">
        <div className="container site-header__inner">
          <a className="site-header__brand" href="#top" aria-label={`${site.brand.name}, ir al inicio`}>
            <Logo />
          </a>

          <nav className="site-nav" aria-label="Secciones">
            <a href="#catalogo">Catálogo</a>
            <a href="#como-comprar">Cómo comprar</a>
            <a href="#envios">Envíos</a>
          </nav>

          <div className="site-header__actions">
            <a
              className="ghost-link"
              href={site.instagram.dm}
              target="_blank"
              rel="noreferrer noopener"
            >
              <Icon name="instagram" size={18} />
              <span>DM</span>
            </a>
            <button
              type="button"
              className="cart-button"
              onClick={onOpenCart}
              aria-haspopup="dialog"
              aria-label={`Abrir carrito, ${cartCount} ${cartCount === 1 ? 'producto' : 'productos'}`}
            >
              <CartIcon size={24} />
              {cartCount > 0 ? (
                <span className="cart-button__badge" aria-hidden="true">
                  {cartCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
