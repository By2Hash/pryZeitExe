# zeit.exe — catálogo con stock real

Demo de tienda online para **zeit.exe**, el emprendimiento de accesorios y ropa de General Alvear (Mendoza). La web muestra el catálogo con stock actualizado, arma el pedido en un carrito y lo envía por **WhatsApp** o **Instagram** listo para que la dueña confirme.

> **Es una demo.** Los productos, precios y el número de WhatsApp son de ejemplo y se editan en dos archivos. Las fotos son ilustraciones SVG: el pipeline para convertir fotos reales a WebP ya está listo (ver [Imágenes](#imágenes)).

---

## Qué incluye

- Landing de una sola página: hero, catálogo, cómo comprar, envíos y footer.
- Catálogo con filtros por categoría, buscador, switch de agotados y contador de unidades reales.
- Ficha de producto en modal con selector de cantidad.
- Carrito lateral persistente (`localStorage`) que se **autocorrige** si el stock cambia.
- Checkout con validación de nombre, teléfono y ciudad, y envío del pedido por WhatsApp o Instagram.
- Estado de stock en vivo ("actualizado hace X") y banner sin conexión.
- PWA instalable con precache de la app y del catálogo.
- Sistema de diseño propio (negro cálido + marfil + champagne), tipografía serif editorial + mono.
- Pipeline de marca (`npm run brand`) y de imágenes de producto (`npm run images`).

## Stack

| Pieza | Tecnología |
|---|---|
| UI | React 19 + Vite 8 |
| Estilos | CSS plano con design tokens (sin Tailwind) |
| PWA | `vite-plugin-pwa` + Workbox |
| Imágenes | `sharp` (WebP 400/800/1200 + blur) |
| Catálogo demo | `products.json` + simulación de stock |
| Catálogo real | Cloudflare Pages Functions + D1 (opcional) |

### Comandos

```bash
npm install
npm run dev        # desarrollo en http://localhost:5173
npm run build      # build de producción en dist/
npm run preview    # sirve dist/ para probar el build
npm run lint       # ESLint
```

Scripts de assets (necesitan las referencias del negocio):

```bash
npm run brand        # logo, favicon, íconos PWA, OG image y máscara del carrito
npm run placeholders # 10 ilustraciones SVG provisorias de producto
npm run images       # fotos reales -> WebP responsive + blur
```

---

## Estructura

```
├─ functions/api/products.js   # Pages Function: GET /api/products (D1 + ETag)
├─ db/schema.sql               # tabla products
├─ db/seed.sql                 # catálogo de demo
├─ wrangler.toml               # config de Pages (binding D1 opcional, comentado)
├─ public/
│  ├─ brand/                   # mark, íconos, favicon, og.jpg, cart-mask.png
│  └─ products/                # imágenes de producto (SVG de demo o WebP reales)
├─ references/                 # material original del negocio (logo, carrito, captura)
├─ scripts/
│  ├─ brand.mjs                # genera assets de marca con sharp
│  ├─ placeholders.mjs         # genera los SVG de demo
│  └─ images.mjs               # convierte fotos a WebP y actualiza products.json
└─ src/
   ├─ site.config.js           # ⚠️ datos del negocio (contacto, envíos, categorías)
   ├─ data/products.json       # ⚠️ catálogo de demo (nombres, precios, stock)
   ├─ lib/
   │  ├─ catalog/              # providers mock y api + selector
   │  ├─ order.js              # mensaje del pedido, URL de WhatsApp, clipboard
   │  └─ format.js             # precios ARS, "hace X", etiquetas de stock
   ├─ cart/                    # CartProvider + hook + contexto
   ├─ hooks/                   # catálogo, ticker, foco, scroll, escape, online
   ├─ components/              # Header, Hero, Catalog, Modal, Drawer, Checkout...
   └─ styles/                  # fonts, tokens, base, components, cart, sections
```

---

## Datos del negocio

Todo lo editable sin tocar componentes está en **`src/site.config.js`**:

```js
whatsapp: { number: '5493515999008', label: '+54 9 351 599-9008' },
instagram: {
  handle: 'zeit.exe',
  url: 'https://www.instagram.com/zeit.exe',
  dm: 'https://ig.me/m/zeit.exe',                     // abre el DM desde cualquier dispositivo
  dmThread: 'https://www.instagram.com/direct/t/…',   // hilo real (solo en la sesión de la dueña)
},
location: { city: 'General Alvear', province: 'Mendoza' },
shipping: { headline: 'Envíos a todo el país', promises: [...] },
catalog:  { source: 'mock', lowStockThreshold: 3, ... },
```

> El número `5493515999008` y los textos son **de ejemplo**. Cambiá `whatsapp.number` por el número real (formato internacional, sin `+` ni espacios) antes de publicar.

**Sobre Instagram:** el link `instagram.com/direct/t/…` solo abre el hilo si estás logueada como la dueña. Por eso la web usa `https://ig.me/m/zeit.exe`, que abre el DM de la cuenta en cualquier dispositivo. Al elegir Instagram, el pedido se copia al portapapeles y se abre el chat para pegarlo.

---

## Catálogo y stock

### Productos

`src/data/products.json` es la única fuente del catálogo de demo. Cada producto:

```json
{
  "id": "cinto",
  "name": "Cinto de cuero trenzado",
  "category": "accesorios",
  "price": 18500,
  "stock": 4,
  "sku": "ZE-ACC-01",
  "tag": "nuevo",
  "description": "…",
  "images": [{ "src": "/products/cinto.svg", "width": 1000, "height": 1250, "blur": "" }],
  "placeholder": true
}
```

- `id` además es el nombre de archivo de la imagen (`/products/<id>.svg` o `<id>-800.webp`).
- `stock` es la cantidad real de unidades.
- `tag` acepta `"nuevo"` o `null`.
- `category` debe existir en `site.categories` (`accesorios`, `ropa`).

### Estados de stock

| Unidades | Etiqueta | En el catálogo |
|---|---|---|
| 0 | Agotado | oculto (el visitante puede activar "Ver agotados") |
| 1 | Última unidad | visible, destacado |
| 2–3 | Últimas N | visible, destacado |
| 4+ | Disponible | visible |

El umbral sale de `catalog.lowStockThreshold`. El carrito nunca permite pedir más unidades de las que hay: si el stock baja, el carrito se ajusta y aparece un aviso ("Ajustamos…" o "se agotó y salió del carrito").

### Fuente de datos: `mock` vs `api`

Se elige con `catalog.source` en `site.config.js` (o `VITE_CATALOG_SOURCE=api` al buildear).

**`mock` (por defecto, ideal para la demo)**
`src/lib/catalog/mockProvider.js` parte de `products.json` y cada **45 s** simula una venta o una reposición. El stock simulado se guarda en `localStorage` y se sincroniza entre pestañas con `BroadcastChannel`, así se puede ver el catálogo actualizándose en vivo sin backend.

Para "reiniciar" el stock simulado: dev tools → Application → Local Storage → borrar `zeit.mock.stock.v1`, o

```js
localStorage.removeItem('zeit.mock.stock.v1')
```

**`api` (producción)**
`src/lib/catalog/apiProvider.js` consulta `GET /api/products` cada **30 s**:

- pausa el polling cuando la pestaña está oculta y refresca al volver;
- usa `ETag` / `If-None-Match` y no vuelve a transferir el catálogo si no cambió (respuesta `304`);
- reintenta con backoff exponencial si hay errores.

La Function (`functions/api/products.js`) lee D1 y devuelve `{ products, updatedAt }` con un ETag corto.

### Cambiar el stock

**Demo (mock):** editá `stock` en `src/data/products.json` y recargá.

**Producción (D1):**

```bash
# una pieza
npx wrangler d1 execute zeit-catalogo --remote \
  --command "UPDATE products SET stock = 3, updated_at = datetime('now') WHERE id = 'cinto';"

# marcar agotado
npx wrangler d1 execute zeit-catalogo --remote \
  --command "UPDATE products SET stock = 0 WHERE id = 'lentes';"
```

La web lo refleja en el siguiente polling (≤ 30 s) y el carrito de los clientes se corrige solo.

---

## Flujo de pedido

1. El cliente elige una pieza → modal con cantidad → **Agregar**.
2. En el carrito revisa cantidades y subtotal → **Hacer el pedido**.
3. Completa nombre, teléfono, ciudad, forma de entrega (envío / retiro) y notas.
4. Elige **Enviar por WhatsApp** o **Enviar por Instagram**.

El mensaje se arma en `src/lib/order.js` y siempre tiene la misma forma:

```text
Hola zeit.exe, quiero hacer este pedido:

2× Cinto de cuero trenzado — $ 37.000

Subtotal: $ 37.000
Nombre: Lucía Pérez
Teléfono: 351 555 0101
Ciudad / provincia: General Alvear, Mendoza
Entrega: Envío a domicilio
Notas: …

¿Me confirmás disponibilidad y cómo seguimos?
```

- **WhatsApp:** abre `wa.me/<número>?text=…` con el mensaje ya escrito. El cliente solo aprieta enviar.
- **Instagram:** copia el pedido al portapapeles y abre `ig.me/m/zeit.exe`; el cliente lo pega en el chat.
- La web **nunca cobra ni envía nada sola**: no hay pasarela de pago ni backend de pedidos. El pago y el envío se coordinan por chat, como hace el negocio hoy.

---

## Imágenes

### Fotos reales (recomendado antes de mostrar la demo al cliente)

1. Guardá una foto por producto en `references/products/<id>.jpg` (o `.png` / `.webp`). El `<id>` tiene que coincidir con `products.json`: `cinto`, `cartera`, `lentes`, `aros`, `gorro`, `remera`, `camisa`, `buzo`, `panuelo`, `falda`.
2. Corré:

```bash
npm run images
```

Genera `public/products/<id>-400.webp`, `-800.webp` y `-1200.webp` (calidad 78, recorte 4:5 desde el centro), calcula un blur base64 y actualiza `images` y `placeholder: false` en `products.json`. Los `srcset` se usan automáticamente en las cards, el modal y el carrito.

Si querés otro encuadre, recortá la foto antes: el script hace `cover` centrado.

### Placeholders de la demo

`npm run placeholders` regenera las 10 ilustraciones SVG (`public/products/*.svg`) dibujadas con el trazo marfil/champagne de la marca. Son provisorias y se reemplazan solas al correr `npm run images` con fotos.

### Marca y PWA

`npm run brand` toma de `references/`:

- `logo.jpg` → `mark-ivory.png` / `mark-noir.png` con transparencia (usa la luminancia como alfa).
- Genera `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `og.jpg` (1200×630) y `favicon.svg`.
- Copia `imagenCarrito.png` como `cart-mask.png`.

El carrito se pinta con **CSS mask** (`mask: url('/brand/cart-mask.png')`) y `background-color: currentColor`, así el PNG original hereda el color del tema (marfil, champagne al hover) sin duplicar archivos.

---

## PWA

- Manifest en `vite.config.js`: nombre, colores (`theme_color: #0C0B0A`), íconos normal y maskable, `display: standalone`.
- Workbox precachea HTML, JS, CSS, fuentes y productos; el catálogo de `/api/products` usa `NetworkFirst` con timeout de 3 s y las imágenes `StaleWhileRevalidate`.
- `registerSW({ immediate: true })` solo en producción. En `npm run dev` no hay service worker (para no cachear durante el desarrollo).
- Si el cliente está sin conexión, se muestra un banner y se sigue viendo el último catálogo guardado.

Probar la PWA: `npm run build && npm run preview`, abrir en Chrome y usar "Instalar aplicación".

---

## Deploy en Cloudflare Pages

1. Subí el repo a GitHub/GitLab.
2. En Cloudflare → **Workers & Pages → Create → Pages → Connect to Git**.
3. Configuración de build:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Deployá. `wrangler.toml` viene **sin bindings activos**, así que el build no depende de nada externo.

> **Importante:** no dejes un `[[d1_databases]]` con un `database_id` de ejemplo. Wrangler lo valida contra la API y el deploy falla con `Failed: error occurred while running deploy command`. El binding está comentado a propósito en `wrangler.toml`.

### (Opcional) Catálogo real con D1

Recién cuando quieras que el stock viva en una base:

```bash
npx wrangler d1 create zeit-catalogo
# copiar el database_id real en wrangler.toml y descomentar el bloque [[d1_databases]]
npx wrangler d1 execute zeit-catalogo --remote --file=db/schema.sql
npx wrangler d1 execute zeit-catalogo --remote --file=db/seed.sql
```

Después, en el proyecto de Pages → **Settings → Environment variables** agregá
`VITE_CATALOG_SOURCE = api` y volvé a deployar (la variable se inlinea en el build).

Sin D1, dejá `VITE_CATALOG_SOURCE` sin definir o en `mock`: la demo funciona con
`products.json` y el stock simulado.

> Las Pages Functions de `functions/` se despliegan solas con el proyecto.

### Si el deploy sigue fallando

- **Proyecto creado como Worker:** `wrangler deploy` busca un entrypoint de Worker y con un sitio estático falla. Hay que crear un proyecto **Pages** y conectar el repo.
- **Alternativa manual:**

```bash
npm run build
npx wrangler pages deploy dist --project-name <nombre-del-proyecto>
```


---

## Diseño

Sistema de tokens en `src/styles/tokens.css`:

| Rol | Valor |
|---|---|
| Fondo | `#0C0B0A` (negro cálido, no puro) |
| Superficies | `#141311`, `#1B1917`, `#23201D` |
| Texto | `#F3EDE2` (marfil, no blanco puro) |
| Acento | `#C7A15A` (champagne) |
| Alertas | `#D97A63` |
| Display | Cormorant Garamond (self-hosted, subset latin) |
| Texto | Inter |
| Datos / etiquetas | IBM Plex Mono |

- Escala tipográfica fluida con `clamp()`, grilla de 4 px y radios casi rectos (2–3 px) para el aire editorial.
- Grain sutil con un SVG inline (sin peso extra), foco visible champagne, `prefers-reduced-motion` respetado.
- Todo el texto y las acciones son bilingües con la marca: microcopy en español rioplatense.

## Accesibilidad

- Skip link, landmarks (`header`, `main`, `nav`, `footer`) y jerarquía de encabezados.
- Diálogos nativos `<dialog>`; el carrito atrapa el foco, cierra con `Escape` y bloquea el scroll del fondo.
- `aria-live` para toasts, contador de resultados y cantidades; `aria-invalid` + mensajes asociados en el formulario.
- Botones de solo ícono con `aria-label`; imágenes decorativas con `alt=""`.

## Rendimiento

- Build de ~82 KB gzip de JS, CSS ~7,5 KB gzip.
- Fuentes locales (woff2, subset latin) con `font-display: swap`; no se piden a Google Fonts.
- Imágenes lazy en catálogo, `fetchPriority="high"` en la del hero, dimensiones explícitas para evitar CLS.
- ETag + pausa de polling en pestañas ocultas cuando se usa el provider `api`.

---

## Limitaciones de la demo

- Productos, precios, textos y número de WhatsApp son inventados.
- Las imágenes son ilustraciones SVG, no fotos del stock real.
- No hay pago online ni panel de administración: el stock se edita en `products.json` (demo) o con SQL en D1 (producción).
- El stock "en vivo" del modo demo es una simulación local; no representa ventas reales.
- Instagram depende del portapapeles del navegador para llevar el pedido al chat.

## Próximos pasos sugeridos

1. Reemplazar los placeholders por fotos reales (`npm run images`).
2. Cargar el número de WhatsApp definitivo y textos legales.
3. Pasar a D1 para que el stock lo maneje la dueña desde el celular (o un panel mínimo).
4. Analítica privacy-first (Cloudflare Web Analytics) y dominio propio.
5. Reseñas / "combiná con" y códigos de descuento, si el negocio lo pide.

---

## Créditos

- Tipografías: Cormorant Garamond, Inter e IBM Plex Mono (SIL Open Font License; licencias en `src/assets/fonts/`).
- Logo, carrito y datos del negocio: material provisto por zeit.exe.
- Placeholders y assets generados con `sharp` a partir de ese material.
