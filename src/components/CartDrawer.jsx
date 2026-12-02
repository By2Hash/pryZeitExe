import { useRef } from 'react'
import { useCart } from '../cart/useCart.js'
import { useEscapeKey } from '../hooks/useEscapeKey.js'
import { useFocusTrap } from '../hooks/useFocusTrap.js'
import { useLockScroll } from '../hooks/useLockScroll.js'
import { formatPrice } from '../lib/format.js'
import { site } from '../site.config.js'
import { Icon } from './Icon.jsx'

export function CartDrawer() {
  const { isOpen, items, count, subtotal, close, setQty, remove, openCheckout } = useCart()
  const panelRef = useRef(null)

  useLockScroll(isOpen)
  useFocusTrap(panelRef, isOpen)
  useEscapeKey(isOpen, close)

  if (!isOpen) return null

  return (
    <div className="drawer">
      <div className="drawer__backdrop" onClick={close} aria-hidden="true" />

      <aside
        className="drawer__panel"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="carrito-title"
      >
        <header className="drawer__head">
          <div>
            <p className="eyebrow">Tu selección</p>
            <h2 id="carrito-title">
              Carrito{' '}
              <span className="drawer__count">
                {count} {count === 1 ? 'pieza' : 'piezas'}
              </span>
            </h2>
          </div>
          <button type="button" className="icon-button" onClick={close} aria-label="Cerrar carrito">
            <Icon name="close" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="empty empty--cart">
            <img src="/brand/mark-ivory.png" alt="" width="64" height="64" />
            <h3>El carrito está vacío</h3>
            <p>Elegí una pieza del catálogo y volvé cuando quieras: queda guardado en este dispositivo.</p>
            <button type="button" className="btn btn--ghost" onClick={close}>
              Ver catálogo
            </button>
          </div>
        ) : (
          <>
            <ul className="drawer__lines">
              {items.map(({ product, qty }) => (
                <li className="line" key={product.id}>
                  <img
                    className="line__thumb"
                    src={product.images[0].src}
                    alt=""
                    width={product.images[0].width}
                    height={product.images[0].height}
                  />
                  <div className="line__info">
                    <p className="line__name">{product.name}</p>
                    <p className="line__price">{formatPrice(product.price * qty)}</p>
                    <div className="stepper" aria-label={`Cantidad de ${product.name}`}>
                      <button
                        type="button"
                        onClick={() => setQty(product.id, qty - 1)}
                        aria-label={`Restar una unidad de ${product.name}`}
                      >
                        <Icon name="minus" size={16} />
                      </button>
                      <output aria-live="polite">{qty}</output>
                      <button
                        type="button"
                        onClick={() => setQty(product.id, qty + 1)}
                        disabled={qty >= product.stock}
                        aria-label={`Sumar una unidad de ${product.name}`}
                      >
                        <Icon name="plus" size={16} />
                      </button>
                    </div>
                    {qty >= product.stock ? (
                      <p className="line__limit mono">
                        Máx. {product.stock} {product.stock === 1 ? 'unidad' : 'unidades'}
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className="line__remove"
                    onClick={() => remove(product.id)}
                    aria-label={`Quitar ${product.name} del carrito`}
                  >
                    <Icon name="close" size={16} />
                  </button>
                </li>
              ))}
            </ul>

            <footer className="drawer__foot">
              <div className="drawer__total">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <p className="drawer__note">
                {site.shipping.note} No se cobra nada en la web.
              </p>
              <button type="button" className="btn btn--primary btn--block" onClick={openCheckout}>
                Hacer el pedido
                <Icon name="arrowRight" size={18} />
              </button>
              <button type="button" className="text-button" onClick={close}>
                Seguir mirando
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
