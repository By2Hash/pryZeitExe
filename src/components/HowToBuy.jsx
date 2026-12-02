import { Icon } from './Icon.jsx'

const steps = [
  {
    number: '01',
    title: 'Elegí y sumá',
    body: 'Filtrá por categoría y agregá al carrito. Cada pieza muestra cuántas unidades quedan realmente.',
  },
  {
    number: '02',
    title: 'Mandá tu pedido',
    body: 'Completá tus datos y el pedido se arma solo. Se envía por WhatsApp o por Instagram, como prefieras.',
  },
  {
    number: '03',
    title: 'Coordinamos el resto',
    body: 'Te confirmamos stock, forma de pago y envío. Despachamos a todo el país y también hay retiro en General Alvear.',
  },
]

export function HowToBuy() {
  return (
    <section className="how" id="como-comprar" aria-labelledby="como-comprar-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Tres pasos</p>
            <h2 className="section-title" id="como-comprar-title">
              Cómo comprar
            </h2>
          </div>
          <a className="ghost-link" href="#catalogo">
            Ir al catálogo
            <Icon name="arrowRight" size={16} />
          </a>
        </div>

        <ol className="steps">
          {steps.map((step) => (
            <li className="step" key={step.number}>
              <span className="step__number mono">{step.number}</span>
              <h3 className="step__title">{step.title}</h3>
              <p className="step__body">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
