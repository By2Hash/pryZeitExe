/**
 * Placeholders editoriales de producto (SVG 4:5, 1000x1250).
 *
 * Son provisorios: cuando existan fotos reales en references/products/<id>.jpg
 * `npm run images` genera los WebP y reemplaza estas imágenes en products.json.
 *
 * Uso: npm run placeholders
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const outDir = path.join(process.cwd(), 'public', 'products')

const art = {
  cinto: `
    <g transform="translate(500 545) rotate(-16)">
      <ellipse rx="212" ry="252"/>
      <ellipse rx="176" ry="212"/>
      <ellipse cx="-6" cy="26" rx="176" ry="212"/>
      <path d="M-150 40c80 78 220 78 300 0"/>
    </g>
    <rect x="352" y="838" width="164" height="108" rx="16"/>
    <path d="M408 838v108M352 892h56"/>`,
  cartera: `
    <path d="M392 566c0-118 216-118 216 0"/>
    <rect x="300" y="556" width="400" height="286" rx="26"/>
    <path d="M300 712h400"/>
    <rect x="462" y="694" width="76" height="34" rx="8"/>
    <path d="M300 760v56M700 760v56"/>`,
  lentes: `
    <ellipse cx="368" cy="572" rx="126" ry="94"/>
    <ellipse cx="632" cy="572" rx="126" ry="94"/>
    <path d="M494 566c4-10 8-10 12 0M242 536l-44-34M758 536l44-34"/>
    <path d="M300 540c40-26 96-26 136 0" opacity=".35"/>`,
  aros: `
    <circle cx="432" cy="530" r="128"/>
    <circle cx="610" cy="650" r="86"/>
    <path d="M432 402v-42M610 564v-34"/>
    <circle cx="432" cy="352" r="9" class="solid"/>
    <circle cx="610" cy="522" r="7" class="solid"/>`,
  gorro: `
    <path d="M330 706c0-206 340-206 340 0"/>
    <path d="M330 706h340"/>
    <rect x="306" y="706" width="388" height="108" rx="54"/>
    <path d="M400 560c0 78 0 122 0 146M500 520v186M600 560v146" opacity=".45"/>`,
  remera: `
    <path d="M410 300l-84 44-56 152 96 34 12-44v454h244V486l12 44 96-34-56-152-84-44c-44 52-136 52-180 0Z"/>
    <path d="M438 306c26 30 98 30 124 0" opacity=".5"/>`,
  camisa: `
    <path d="M412 302l-86 46-58 150 98 36 12-44v448h244V490l12 44 98-36-58-150-86-46-78 72-88-72Z"/>
    <path d="M500 376v556" opacity=".55"/>
    <path d="M470 470h60" opacity=".4"/>
    <circle cx="500" cy="560" r="7" class="solid"/>
    <circle cx="500" cy="650" r="7" class="solid"/>
    <circle cx="500" cy="740" r="7" class="solid"/>`,
  buzo: `
    <path d="M410 314l-86 46-58 150 98 36 12-44v440h244V502l12 44 98-36-58-150-86-46Z"/>
    <path d="M408 316c10 62 40 96 92 96s82-34 92-96"/>
    <path d="M470 412v92M530 412v92" opacity=".5"/>
    <path d="M470 504h-14M530 504h14" opacity=".5"/>`,
  panuelo: `
    <path d="M318 520l352-84 54 330-352 84z"/>
    <path d="M318 520l54 330M404 500l54 330M490 480l54 330M576 460l54 330" opacity=".35"/>
    <path d="M330 606l360-86" class="gold"/>`,
  falda: `
    <rect x="360" y="418" width="280" height="56" rx="6"/>
    <path d="M360 474l-42 432c114 26 250 26 364 0l-42-432"/>
    <path d="M428 490l-16 404M500 490v404M572 490l16 404" opacity=".35"/>`,
}

const ids = Object.keys(art)

await mkdir(outDir, { recursive: true })

for (const id of ids) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1250" viewBox="0 0 1000 1250" fill="none">
<defs>
<radialGradient id="light" cx="34%" cy="26%" r="72%">
<stop offset="0" stop-color="#C7A15A" stop-opacity=".16"/>
<stop offset=".55" stop-color="#C7A15A" stop-opacity=".04"/>
<stop offset="1" stop-color="#0C0B0A" stop-opacity="0"/>
</radialGradient>
<radialGradient id="vignette" cx="50%" cy="46%" r="72%">
<stop offset=".55" stop-color="#0C0B0A" stop-opacity="0"/>
<stop offset="1" stop-color="#000000" stop-opacity=".55"/>
</radialGradient>
</defs>
<rect width="1000" height="1250" fill="#100F0D"/>
<rect width="1000" height="1250" fill="url(#light)"/>
<rect width="1000" height="1250" fill="url(#vignette)"/>
<g stroke="#F3EDE2" stroke-opacity=".62" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${art[id]}</g>
<g stroke="#C7A15A" stroke-opacity=".55" stroke-width="3" stroke-linecap="round">
<path d="M120 1120h96"/>
</g>
</svg>
`

  // los puntos "solid" de cada dibujo deben ir rellenos y sin trazo
  const withSolids = svg
    .replaceAll('class="solid"', 'fill="#F3EDE2" stroke="none"')
    .replaceAll('class="gold"', 'stroke="#C7A15A" stroke-opacity=".9"')

  await writeFile(path.join(outDir, `${id}.svg`), withSolids, 'utf8')
}

console.log(`✔ placeholders: ${ids.length} SVG generados en public/products`)
