import { site } from '../site.config.js'
import { Icon } from './Icon.jsx'

export function ShippingSection() {
  const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(
    `${site.location.city}, ${site.location.province}, ${site.location.country}`,
  )}`

  return (
    <section className="shipping" id="envios" aria-labelledby="envios-title">
      <div className="container shipping__inner">
        <div className="shipping__copy">
          <p className="eyebrow">Pensado para que llegue</p>
          <h2 className="section-title" id="envios-title">
            {site.shipping.headline}
          </h2>
          <p className="shipping__lead">{site.shipping.note}</p>

          <ul className="shipping__list">
            {site.shipping.promises.map((item) => (
              <li key={item.title}>
                <span className="shipping__icon" aria-hidden="true">
                  <Icon name="check" size={16} />
                </span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="shipping__card">
          <img src="/brand/mark-ivory.png" alt="" width="72" height="72" />
          <dl className="shipping__data">
            <div>
              <dt>
                <Icon name="pin" size={15} /> Base
              </dt>
              <dd>
                <a href={mapsUrl} target="_blank" rel="noreferrer noopener">
                  {site.location.city}, {site.location.province}
                </a>
              </dd>
            </div>
            <div>
              <dt>
                <Icon name="clock" size={15} /> Atención
              </dt>
              <dd>{site.hours}</dd>
            </div>
            <div>
              <dt>
                <Icon name="instagram" size={15} /> Instagram
              </dt>
              <dd>
                <a href={site.instagram.url} target="_blank" rel="noreferrer noopener">
                  @{site.instagram.handle}
                </a>
              </dd>
            </div>
          </dl>
          <a
            className="btn btn--outline btn--block"
            href={site.instagram.dm}
            target="_blank"
            rel="noreferrer noopener"
          >
            Escribinos por DM
            <Icon name="arrowUpRight" size={16} />
          </a>
        </div>
      </div>
    </section>
  )
}
