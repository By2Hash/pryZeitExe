import { useEffect, useRef, useState } from 'react'
import { useCart } from '../cart/useCart.js'
import { useLockScroll } from '../hooks/useLockScroll.js'
import { formatPrice } from '../lib/format.js'
import { site } from '../site.config.js'
import { Icon } from './Icon.jsx'
import { StockBadge } from './StockBadge.jsx'

const categoryLabel = (id) => site.categories.find((item) => item.id === id)?.label ?? id

export function ProductModal({ product, onClose }) {
  const dialogRef = useRef(null)
  const [qty, setQty] = useState(1)
  const { add, open } = useCart()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (product && !dialog.open) dialog.showModal()
    if (!product && dialog.open) dialog.close()
  }, [product])

  useLockScroll(Boolean(product))

  if (!product) {
    return <dialog className="product-modal" ref={dialogRef} onClose={onClose} />
  }

  const image = product.images[0]
  const soldOut = product.stock <= 0

  const handleAdd = () => {
    const added = add(product, qty)
    if (added) {
      dialogRef.current?.close()
      open()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="product-modal"
      aria-labelledby="producto-titulo"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close()
      }}
    >
      <div className="product-modal__inner">
        <button
          type="button"
          className="icon-button product-modal__close"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar detalle"
        >
          <Icon name="close" />
        </button>

        <div className="product-modal__media">
          <img
            src={image.src}
            srcSet={image.srcset || undefined}
            sizes="(max-width: 900px) 90vw, 440px"
            width={image.width}
            height={image.height}
            alt={product.name}
          />
        </div>

        <div className="product-modal__body">
          <p className="eyebrow">
            {categoryLabel(product.category)} · {product.sku}
          </p>
          <h2 className="product-modal__title" id="producto-titulo">
            {product.name}
          </h2>
          <p className="product-modal__price">{formatPrice(product.price)}</p>
          <p className="product-modal__description">{product.description}</p>

          <div className="product-modal__stock">
            <StockBadge stock={product.stock} />
            <span className="mono product-modal__stock-note">
              {soldOut ? 'sin unidades por ahora' : `${product.stock} en stock`}
            </span>
          </div>

          <div className="product-modal__buy">
            <div className="stepper stepper--lg" aria-label="Cantidad">
              <button
                type="button"
                onClick={() => setQty((value) => Math.max(1, value - 1))}
                disabled={qty <= 1}
                aria-label="Restar una unidad"
              >
                <Icon name="minus" size={18} />
              </button>
              <output aria-live="polite">{qty}</output>
              <button
                type="button"
                onClick={() => setQty((value) => Math.min(product.stock, value + 1))}
                disabled={qty >= product.stock}
                aria-label="Sumar una unidad"
              >
                <Icon name="plus" size={18} />
              </button>
            </div>

            <button
              type="button"
              className="btn btn--primary btn--block"
              onClick={handleAdd}
              disabled={soldOut}
            >
              {soldOut ? 'Agotado' : `Agregar · ${formatPrice(product.price * qty)}`}
            </button>
          </div>

          <p className="product-modal__note">
            {site.shipping.note} El pago se coordina por mensaje, esta web no cobra nada.
          </p>
        </div>
      </div>
    </dialog>
  )
}
