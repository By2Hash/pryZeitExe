import { buildWhatsappUrl } from '../lib/order.js'
import { site } from '../site.config.js'
import { Icon } from './Icon.jsx'
import { Logo } from './Logo.jsx'

export function Footer() {
  const whatsappUrl = buildWhatsappUrl(
    site.whatsapp.number,
    'Hola zeit.exe, quería consultar por un producto.',
  )

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <Logo size="lg" />
          <p className="site-footer__claim">{site.brand.claim}</p>
          <p className="site-footer__meta mono">
            {site.location.label} · {site.hours}
          </p>
        </div>

        <nav className="site-footer__links" aria-label="Contacto">
          <a href={site.instagram.url} target="_blank" rel="noreferrer noopener">
            <Icon name="instagram" size={18} />
            <span>@{site.instagram.handle}</span>
            <Icon name="arrowUpRight" size={14} />
          </a>
          <a href={whatsappUrl} target="_blank" rel="noreferrer noopener">
            <Icon name="chat" size={18} />
            <span>WhatsApp {site.whatsapp.label}</span>
            <Icon name="arrowUpRight" size={14} />
          </a>
          <a href="#catalogo">
            <Icon name="truck" size={18} />
            <span>Envíos a todo el país</span>
          </a>
        </nav>
      </div>

      <div className="container site-footer__legal">
        <p>© {new Date().getFullYear()} {site.brand.name}. Precios en ARS.</p>
        <p>Stock sujeto a disponibilidad · Venta online</p>
      </div>
    </footer>
  )
}
