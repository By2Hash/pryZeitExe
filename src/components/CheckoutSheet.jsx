import { useEffect, useMemo, useRef, useState } from 'react'
import { useCart } from '../cart/useCart.js'
import { useLockScroll } from '../hooks/useLockScroll.js'
import { formatPrice } from '../lib/format.js'
import { buildOrderMessage, buildWhatsappUrl, copyText } from '../lib/order.js'
import { site } from '../site.config.js'
import { Icon } from './Icon.jsx'
import { useToast } from './toastContext.js'

const initialValues = { name: '', phone: '', city: '', delivery: 'envio', notes: '' }

function validate(values) {
  const errors = {}
  if (values.name.trim().length < 2) errors.name = 'Contanos tu nombre.'
  if (!/^[+\d][\d\s()-]{5,}$/.test(values.phone.trim())) {
    errors.phone = 'Ingresá un teléfono con código de área.'
  }
  if (values.city.trim().length < 2) errors.city = 'Ciudad o localidad de entrega.'
  return errors
}

export function CheckoutSheet() {
  const { isCheckoutOpen, items, subtotal, closeCheckout, clear } = useCart()
  const { push } = useToast()
  const dialogRef = useRef(null)
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isCheckoutOpen && !dialog.open) {
      dialog.showModal()
      setSent(false)
    }
    if (!isCheckoutOpen && dialog.open) dialog.close()
  }, [isCheckoutOpen])

  useLockScroll(isCheckoutOpen)

  const deliveryLabel = useMemo(
    () => site.deliveryOptions.find((option) => option.id === values.delivery)?.label ?? '',
    [values.delivery],
  )

  const message = useMemo(
    () => buildOrderMessage({ items, subtotal, customer: values, delivery: deliveryLabel }),
    [items, subtotal, values, deliveryLabel],
  )

  const whatsappUrl = buildWhatsappUrl(site.whatsapp.number, message)

  const update = (field) => (event) => {
    const { value } = event.target
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)

    if (Object.keys(found).length > 0) {
      const [first] = Object.keys(found)
      dialogRef.current?.querySelector(`[name="${first}"]`)?.focus()
      return
    }

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
    setSent(true)
  }

  const handleInstagram = async () => {
    const copied = await copyText(message)
    window.open(site.instagram.dm, '_blank', 'noopener,noreferrer')
    push(
      copied
        ? 'Pedido copiado. Pegalo en el chat de Instagram.'
        : 'Abrimos Instagram. Usá “Copiar pedido” y pegá el mensaje.',
      { tone: copied ? 'default' : 'warn', duration: 7000 },
    )
  }

  const handleCopy = async () => {
    const copied = await copyText(message)
    push(copied ? 'Pedido copiado al portapapeles' : 'No pudimos copiar el pedido', {
      tone: copied ? 'default' : 'warn',
    })
  }

  const handleFinish = () => {
    clear()
    dialogRef.current?.close()
  }

  return (
    <dialog
      ref={dialogRef}
      className="checkout"
      aria-labelledby="checkout-title"
      onClose={closeCheckout}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close()
      }}
    >
      <div className="checkout__inner">
        <header className="checkout__head">
          <div>
            <p className="eyebrow">Paso final</p>
            <h2 id="checkout-title">
              {sent ? 'Pedido listo' : 'Tus datos para el pedido'}
            </h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar"
          >
            <Icon name="close" />
          </button>
        </header>

        {sent ? (
          <div className="checkout__done">
            <span className="checkout__check" aria-hidden="true">
              <Icon name="check" size={26} />
            </span>
            <h3>Te esperamos en el chat</h3>
            <p>
              Se abrió WhatsApp con el pedido escrito. Revisalo y apretá enviar: te confirmamos
              stock, pago y envío desde ahí.
            </p>

            <ul className="checkout__summary">
              {items.map(({ product, qty }) => (
                <li key={product.id}>
                  <span>
                    {qty}× {product.name}
                  </span>
                  <span>{formatPrice(product.price * qty)}</span>
                </li>
              ))}
              <li className="is-total">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </li>
            </ul>

            <div className="checkout__actions">
              <a
                className="btn btn--primary btn--block"
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer noopener"
              >
                Abrir WhatsApp
                <Icon name="arrowUpRight" size={18} />
              </a>
              <button type="button" className="btn btn--ghost btn--block" onClick={handleCopy}>
                Copiar pedido
              </button>
              <button type="button" className="text-button" onClick={handleFinish}>
                Listo, gracias
              </button>
            </div>
          </div>
        ) : (
          <form className="checkout__form" onSubmit={handleSubmit} noValidate>
            <div className="checkout__grid">
              <div className="field">
                <label htmlFor="checkout-name">Nombre y apellido</label>
                <input
                  id="checkout-name"
                  name="name"
                  autoComplete="name"
                  value={values.name}
                  onChange={update('name')}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'error-name' : undefined}
                />
                {errors.name ? (
                  <p className="field__error" id="error-name">
                    {errors.name}
                  </p>
                ) : null}
              </div>

              <div className="field">
                <label htmlFor="checkout-phone">Teléfono</label>
                <input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="351 555 5555"
                  value={values.phone}
                  onChange={update('phone')}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'error-phone' : undefined}
                />
                {errors.phone ? (
                  <p className="field__error" id="error-phone">
                    {errors.phone}
                  </p>
                ) : null}
              </div>

              <div className="field field--full">
                <label htmlFor="checkout-city">Ciudad / localidad</label>
                <input
                  id="checkout-city"
                  name="city"
                  autoComplete="address-level2"
                  placeholder="Ej. General Alvear, Mendoza"
                  value={values.city}
                  onChange={update('city')}
                  aria-invalid={Boolean(errors.city)}
                  aria-describedby={errors.city ? 'error-city' : undefined}
                />
                {errors.city ? (
                  <p className="field__error" id="error-city">
                    {errors.city}
                  </p>
                ) : null}
              </div>

              <fieldset className="field field--full field--fieldset">
                <legend>¿Cómo lo querés recibir?</legend>
                <div className="segmented">
                  {site.deliveryOptions.map((option) => (
                    <label
                      key={option.id}
                      className={`segmented__option${
                        values.delivery === option.id ? ' is-active' : ''
                      }`}
                    >
                      <input
                        type="radio"
                        name="delivery"
                        value={option.id}
                        checked={values.delivery === option.id}
                        onChange={update('delivery')}
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="field field--full">
                <label htmlFor="checkout-notes">
                  Notas <span className="field__optional">(opcional)</span>
                </label>
                <textarea
                  id="checkout-notes"
                  name="notes"
                  rows="2"
                  placeholder="Talle, color alternativo, horario para recibir…"
                  value={values.notes}
                  onChange={update('notes')}
                />
              </div>
            </div>

            <ul className="checkout__summary">
              {items.map(({ product, qty }) => (
                <li key={product.id}>
                  <span>
                    {qty}× {product.name}
                  </span>
                  <span>{formatPrice(product.price * qty)}</span>
                </li>
              ))}
              <li className="is-total">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </li>
            </ul>

            <div className="checkout__actions">
              <button type="submit" className="btn btn--primary btn--block">
                Enviar pedido por WhatsApp
                <Icon name="arrowRight" size={18} />
              </button>
              <button type="button" className="btn btn--ghost btn--block" onClick={handleInstagram}>
                Enviar por Instagram
                <Icon name="instagram" size={18} />
              </button>
              <button type="button" className="text-button" onClick={handleCopy}>
                Copiar pedido y enviarlo yo
              </button>
            </div>

            <p className="checkout__legal">
              Se abre WhatsApp con el pedido escrito. No se envía nada solo: vos apretás enviar.
              El envío se cotiza según tu zona. Precios en ARS.
            </p>
          </form>
        )}
      </div>
    </dialog>
  )
}
