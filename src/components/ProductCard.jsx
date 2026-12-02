import { formatPrice } from '../lib/format.js'
import { Icon } from './Icon.jsx'
import { StockBadge } from './StockBadge.jsx'

export function ProductCard({ product, onOpen, onAdd }) {
  const soldOut = product.stock <= 0
  const image = product.images[0]

  return (
    <li className={`card${soldOut ? ' card--soldout' : ''}`}>
      <div className="card__media">
        <img
          className="card__image"
          src={image.src}
          srcSet={image.srcset || undefined}
          sizes={image.srcset ? '(max-width: 640px) 50vw, (max-width: 1100px) 33vw, 300px' : undefined}
          width={image.width}
          height={image.height}
          alt={product.name}
          loading="lazy"
          decoding="async"
        />

        <button
          type="button"
          className="card__hit"
          onClick={() => onOpen(product)}
          aria-label={`Ver detalle de ${product.name}`}
        />

        {product.tag ? <span className="card__tag">{product.tag}</span> : null}

        <div className="card__stock">
          <StockBadge stock={product.stock} />
        </div>

        <button
          type="button"
          className="card__add"
          onClick={() => onAdd(product)}
          disabled={soldOut}
          aria-label={soldOut ? `${product.name} agotado` : `Agregar ${product.name} al carrito`}
        >
          <Icon name="plus" size={18} />
        </button>
      </div>

      <div className="card__body">
        <h3 className="card__name">
          <button type="button" onClick={() => onOpen(product)} className="card__name-button">
            {product.name}
          </button>
        </h3>
        <p className="card__price">{formatPrice(product.price)}</p>
      </div>
    </li>
  )
}
