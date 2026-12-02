/**
 * Pipeline de imágenes de producto.
 *
 * Toma fotografías reales desde references/products/<id>.(jpg|jpeg|png|webp)
 * y genera:
 *   public/products/<id>-400.webp
 *   public/products/<id>-800.webp
 *   public/products/<id>-1200.webp
 * y actualiza `images` del producto con ese <id> en src/data/products.json
 * (incluye dimensiones y un placeholder blur en base64 para evitar CLS).
 *
 * Sin fotos: no hace nada. Los placeholders SVG del mockup se mantienen.
 * Uso: npm run images
 */
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = process.cwd()
const inputDir = path.join(root, 'references', 'products')
const outputDir = path.join(root, 'public', 'products')
const dataFile = path.join(root, 'src', 'data', 'products.json')

const WIDTHS = [400, 800, 1200]
const QUALITY = 78

const files = await readdir(inputDir).catch(() => [])
const photos = files.filter((file) => /\.(jpe?g|png|webp)$/i.test(file))

if (photos.length === 0) {
  console.log('· images: no hay fotos en references/products, no hay nada que convertir')
  process.exit(0)
}

await mkdir(outputDir, { recursive: true })
const products = JSON.parse(await readFile(dataFile, 'utf8'))

for (const file of photos) {
  const id = path.basename(file, path.extname(file))
  const product = products.find((item) => item.id === id)

  if (!product) {
    console.warn(`· images: "${file}" no coincide con ningún id de producto, se omite`)
    continue
  }

  const source = sharp(path.join(inputDir, file)).rotate()
  const meta = await source.metadata()
  const ratio = (meta.height ?? 5) / (meta.width ?? 4)

  const sources = []
  for (const width of WIDTHS) {
    const height = Math.round(width * ratio)
    const outFile = `${id}-${width}.webp`
    await sharp(path.join(inputDir, file))
      .rotate()
      .resize({ width, height, fit: 'cover', position: 'centre' })
      .webp({ quality: QUALITY, effort: 5 })
      .toFile(path.join(outputDir, outFile))
    sources.push({ width, height, src: `/products/${outFile}` })
  }

  const blurBuffer = await sharp(path.join(inputDir, file))
    .rotate()
    .resize({ width: 24 })
    .webp({ quality: 45 })
    .toBuffer()
  const blur = `data:image/webp;base64,${blurBuffer.toString('base64')}`

  const main = sources[sources.length - 2] ?? sources[0]
  product.images = [
    {
      src: main.src,
      srcset: sources.map((item) => `${item.src} ${item.width}w`).join(', '),
      width: main.width,
      height: main.height,
      blur,
    },
  ]
  product.placeholder = false
  console.log(`✔ images: ${id} -> ${sources.map((item) => item.width).join('/')}w webp`)
}

await writeFile(dataFile, `${JSON.stringify(products, null, 2)}\n`, 'utf8')
