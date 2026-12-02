/**
 * Genera los assets de marca a partir de las referencias:
 *   references/logo.jpg          -> mark con transparencia (marfil y negro)
 *   references/imagenCarrito.png -> máscara CSS del carrito
 *   -> íconos PWA, apple-touch y OG image
 *
 * Uso: npm run brand
 */
import { mkdir, copyFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = process.cwd()
const refs = path.join(root, 'references')
const out = path.join(root, 'public', 'brand')

const NOIR = { r: 12, g: 11, b: 10 }
const IVORY = { r: 243, g: 237, b: 226 }

await mkdir(out, { recursive: true })

/**
 * Convierte el logo (blanco sobre negro) en un PNG con transparencia
 * usando la luminancia como canal alfa y pintando el trazo de un color plano.
 */
async function buildMark({ color, size, file }) {
  const { data, info } = await sharp(path.join(refs, 'logo.jpg'))
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const rgb = Buffer.alloc(info.width * info.height * 4)
  for (let i = 0, p = 0; i < data.length; i += 1, p += 4) {
    const lum = data[i]
    // Curva suave: el fondo casi negro queda en alfa 0 y evita halos.
    const alpha = lum < 24 ? 0 : Math.min(255, Math.round(((lum - 24) / (255 - 24)) * 255))
    rgb[p] = color.r
    rgb[p + 1] = color.g
    rgb[p + 2] = color.b
    rgb[p + 3] = alpha
  }

  await sharp(rgb, { raw: { width: info.width, height: info.height, channels: 4 } })
    .trim({ threshold: 1 })
    .resize({ width: size, height: size, fit: 'contain', background: { ...color, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(path.join(out, file))
}

const ivoryMark = await buildMark({ color: IVORY, size: 480, file: 'mark-ivory.png' })
const noirMark = await buildMark({ color: NOIR, size: 480, file: 'mark-noir.png' })
void ivoryMark
void noirMark

/** Ícono cuadrado opaco con el sello centrado. */
async function buildIcon({ size, file, padding = 0.16, background = NOIR }) {
  const inner = Math.round(size * (1 - padding * 2))
  const mark = await sharp(path.join(out, 'mark-ivory.png'))
    .resize({ width: inner, height: inner, fit: 'contain', background: { ...IVORY, alpha: 0 } })
    .png()
    .toBuffer()

  await sharp({
    create: { width: size, height: size, channels: 4, background: { ...background, alpha: 1 } },
  })
    .composite([{ input: mark, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(out, file))
}

await buildIcon({ size: 192, file: 'icon-192.png' })
await buildIcon({ size: 512, file: 'icon-512.png' })
await buildIcon({ size: 512, file: 'icon-maskable-512.png', padding: 0.24 })
await buildIcon({ size: 180, file: 'apple-touch-icon.png', padding: 0.18 })

/** OG image 1200x630. */
const ogMark = await sharp(path.join(out, 'mark-ivory.png'))
  .resize({ width: 300, height: 300, fit: 'contain', background: { ...IVORY, alpha: 0 } })
  .png()
  .toBuffer()

await sharp({
  create: { width: 1200, height: 630, channels: 4, background: { ...NOIR, alpha: 1 } },
})
  .composite([{ input: ogMark, gravity: 'center' }])
  .jpeg({ quality: 88, chromaSubsampling: '4:4:4' })
  .toFile(path.join(out, 'og.jpg'))

/** El carrito de referencia se usa como máscara CSS (hereda currentColor). */
await copyFile(path.join(refs, 'imagenCarrito.png'), path.join(out, 'cart-mask.png'))

/** Favicon simplificado, legible a 16px. */
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="zeit.exe">
  <rect width="64" height="64" rx="12" fill="#0C0B0A"/>
  <path fill="#F3EDE2" d="M20 12h24c2.6 0 4 1.6 4 4.2 0 5.3-3 10.8-8.6 15.6a2 2 0 0 0 0 3.1C45 39.7 48 45.2 48 50.5c0 2.6-1.4 4.2-4 4.2H20c-2.6 0-4-1.6-4-4.2 0-5.3 3-10.8 8.6-15.6a2 2 0 0 0 0-3.1C19 27 16 21.5 16 16.2c0-2.6 1.4-4.2 4-4.2Z"/>
  <path fill="#0C0B0A" d="M31 22c0-3 2.4-5.2 5.6-5.2 2.2 0 3.8 1 4.8 2.4-2 .6-3.2 1.8-3.6 3.6-.5 2.4-2.4 4-4.8 4.4-1.2.2-2-.2-2-1.4V22Zm2 20c0 3 2.4 5.2 5.6 5.2 2.2 0 3.8-1 4.8-2.4-2-.6-3.2-1.8-3.6-3.6-.5-2.4-2.4-4-4.8-4.4-1.2-.2-2 .2-2 1.4V42Z"/>
</svg>
`
await writeFile(path.join(out, 'favicon.svg'), favicon, 'utf8')

console.log('✔ brand: mark-ivory, mark-noir, icon-192/512, maskable, apple-touch, og.jpg, cart-mask, favicon')
