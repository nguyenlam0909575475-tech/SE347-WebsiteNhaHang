// Converts curated real photographs into cohesive, warm-dark WebP assets in /public/images.
// Every photo is self-hosted locally (no external hotlinking) and receives a subtle editorial
// warm-charcoal grade + soft corner vignette so the entire site shares Grilli's lighting mood.
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const G = path.resolve(root, '../grilli/assets/images')
const L = path.resolve(root, '../LUN-RA-Hotel-website/public/images')
const U = path.resolve(root, '_staging/unsplash')
const C = path.resolve(root, '_staging/curated')
const out = path.resolve(root, 'public/images')

const u = (id) => path.join(U, `photo-${id}.jpg`)
const c = (name) => path.join(C, `${name}.jpg`)

function vignetteSvg(w, h, strength = 0.32) {
  return Buffer.from(
    `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="v" cx="50%" cy="50%" r="72%">
          <stop offset="45%" stop-color="#0e0c0a" stop-opacity="0"/>
          <stop offset="100%" stop-color="#0b0908" stop-opacity="${strength}"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#v)"/>
    </svg>`,
  )
}

/**
 * [output name, source file, max width, quality, grade options]
 * grade: { brightness, saturation, warm, vignette, cropBottom }
 */
const jobs = [
  // Hero (Grilli originals — lifted cleanly so dishes glow vibrantly behind typography)
  ['hero-1', path.join(G, 'hero-slider-1.jpg'), 1920, 82, { brightness: 1.14, saturation: 1.08 }],
  ['hero-2', path.join(G, 'hero-slider-2.jpg'), 1920, 82, { brightness: 1.14, saturation: 1.08 }],
  ['hero-3', path.join(G, 'hero-slider-3.jpg'), 1920, 82, { brightness: 1.14, saturation: 1.08 }],

  // Culinary Pillars (Grilli 3-column intro between Hero & Story)
  ['pillar-1', c('us-grill-flame'), 900, 78, { brightness: 0.96, vignette: 0.28 }],
  ['pillar-2', path.join(G, 'service-2.jpg'), 900, 80, { vignette: 0.2 }],
  ['pillar-3', path.join(G, 'service-3.jpg'), 900, 80, { vignette: 0.2 }],

  // Story (Real charcoal grill embers + steak plating hands — zero Western chef mismatch)
  ['story-main', c('us-grill-sizzle'), 1000, 80, { brightness: 0.96, vignette: 0.28 }],
  ['story-small', c('ss-steak-pass'), 500, 82, { brightness: 0.88, warm: true, vignette: 0.36 }],

  // Signature Dishes (4 dark-plated / charcoal-grilled hero dishes)
  ['sig-wagyu', u('1558030006-450675393462'), 1400, 80, { vignette: 0.26 }],
  ['sig-salmon', u('1519708227418-c8fd9a32b7a2'), 1400, 80, { vignette: 0.22 }],
  ['sig-seabass', c('px-grill-fish'), 1400, 80, { brightness: 0.92, warm: true, vignette: 0.34 }],
  ['sig-mousse', u('1565958011703-44f9829ba187'), 1400, 80, { brightness: 0.94, vignette: 0.28 }],

  // Menu (20 items — cohesive warm-dark editorial food grading)
  ['menu-tomato-soup', u('1534939561126-855b8675edd7'), 800, 78, { brightness: 0.92, vignette: 0.34 }],
  ['menu-sprout-salad', u('1540189549336-e6e99c3679fe'), 800, 78, { brightness: 0.92, vignette: 0.32 }],
  ['menu-dumplings', u('1534422298391-e4f8c172dddb'), 800, 78, { brightness: 0.94, vignette: 0.3 }],
  ['menu-avocado-salad', u('1512621776951-a57141f2eefd'), 800, 78, { brightness: 0.84, warm: true, vignette: 0.42 }],
  ['menu-ribs', u('1544025162-d76694265947'), 800, 78, { brightness: 0.92, vignette: 0.32 }],
  ['menu-skewers', c('px-yakitori'), 800, 78, { brightness: 0.86, warm: true, vignette: 0.44 }],
  ['menu-chicken', u('1598103442097-8b74394b95c6'), 800, 78, { brightness: 0.94, vignette: 0.3 }],
  ['menu-tagliatelle', u('1551183053-bf91a1d81141'), 800, 78, { brightness: 0.9, vignette: 0.34 }],
  ['menu-risotto', c('us-risotto-dk'), 800, 78, { brightness: 0.88, warm: true, vignette: 0.42 }],
  ['menu-pannacotta', u('1488477181946-6428a0291777'), 800, 78, { brightness: 0.9, vignette: 0.34 }],
  ['menu-brownie', u('1606313564200-e75d5e30476c'), 800, 78, { brightness: 0.92, vignette: 0.32 }],
  ['menu-old-fashioned', u('1470337458703-46ad1756a187'), 800, 78, { vignette: 0.24 }],
  ['menu-orange-cocktail', u('1514362545857-3bc16c4c7d1b'), 800, 78, { vignette: 0.24 }],
  ['menu-spritz', u('1560512823-829485b8bf24'), 800, 78, { brightness: 0.92, vignette: 0.3 }],
  ['menu-watermelon', u('1527661591475-527312dd65f5'), 800, 78, { brightness: 0.9, vignette: 0.34 }],
  ['menu-red-wine', u('1510812431401-41d2bd2722f3'), 800, 78, { vignette: 0.26 }],

  // Chef (Roaring charcoal grill & steaks in smoky dark kitchen — matches Trần Minh Khôi's charcoal story)
  ['chef', c('px-chef-smoke'), 1100, 82, { brightness: 0.95, warm: true, vignette: 0.3 }],

  // Gallery (16 distinct real DSLR photos — zero duplicates, cohesive evening charcoal & wine grade)
  ['gal-room-dark', u('1517248135467-4c7edcad34c4'), 1400, 80, { vignette: 0.24 }],
  ['gal-room-window', c('px-3534750'), 1400, 80, { brightness: 0.96, warm: true, vignette: 0.26 }],
  ['gal-room-warm', c('px-30479386'), 1400, 80, { brightness: 0.96, warm: true, vignette: 0.26 }],
  ['gal-room-top', c('px-31071253'), 1200, 80, { brightness: 0.98, warm: true, vignette: 0.28 }],
  ['gal-table', c('px-new-room'), 1400, 80, { brightness: 0.96, warm: true, vignette: 0.26 }],
  ['gal-steak-spread', c('px-16845482'), 1400, 80, { brightness: 0.94, warm: true, vignette: 0.3 }],
  ['gal-grill-platter', u('1555939594-58d7cb561ad1'), 1200, 80, { brightness: 0.94, vignette: 0.28 }],
  ['gal-pasta', c('px-2878738'), 1200, 80, { brightness: 0.92, warm: true, vignette: 0.32 }],
  ['gal-shrimp', c('px-dark-prawns'), 1400, 80, { brightness: 0.9, warm: true, vignette: 0.34 }],
  ['gal-bar', c('px-bartender-dark'), 1400, 80, { brightness: 0.94, warm: true, vignette: 0.3 }],
  ['gal-whisky', u('1470337458703-46ad1756a187'), 1400, 80, { vignette: 0.24 }],
  ['gal-spritz', c('px-new-winebar'), 1200, 80, { brightness: 0.92, warm: true, vignette: 0.32 }],
  ['gal-flames', c('px-chef-fire2'), 1400, 80, { cropLeft: 0.25, brightness: 0.98, warm: true, vignette: 0.28 }],
  ['gal-chopping', c('rp-fine-plate'), 1200, 80, { brightness: 0.9, warm: true, vignette: 0.34 }],
  ['gal-grill', c('px-36101015'), 1400, 80, { brightness: 0.96, warm: true, vignette: 0.28 }],
  ['gal-toast', c('px-38598631'), 1400, 80, { brightness: 0.96, warm: true, vignette: 0.26 }],

  // Experience (4 distinct dark-evening signature experiences)
  ['exp-chef-table', u('1577219491135-ce391730fb2c'), 1100, 82, { brightness: 0.92, warm: true, vignette: 0.32 }],
  ['exp-private', c('px-din1'), 1100, 82, { cropBottom: 0.62, brightness: 0.94, warm: true, vignette: 0.3 }],
  ['exp-wine', c('px-wine-pour2'), 1100, 82, { brightness: 0.94, warm: true, vignette: 0.3 }],
  ['exp-acoustic', c('px-7715350'), 1100, 82, { brightness: 0.96, warm: true, vignette: 0.26 }],

  // Backgrounds & Real Testimonial Avatars
  ['testimonial-bg', u('1552566626-52f8b828add9'), 1920, 84, { brightness: 1.0, saturation: 1.06 }],
  ['footer-bg', path.join(G, 'footer-bg.jpg'), 1920, 84, { brightness: 1.2, saturation: 1.1 }],
  ['reservation-bg', path.join(L, 'restaurant.jpg'), 1600, 80, { brightness: 0.96, warm: true, vignette: 0.24 }],
  ['avatar-1', c('avatar-1'), 240, 84, { brightness: 1.02, saturation: 1.02 }],
  ['avatar-2', c('avatar-2'), 240, 84, { brightness: 1.02, saturation: 1.02 }],
  ['avatar-3', c('avatar-3'), 240, 84, { brightness: 1.02, saturation: 1.02 }],
  ['avatar-4', c('avatar-4'), 240, 84, { brightness: 1.02, saturation: 1.02 }],
]

await mkdir(out, { recursive: true })
let done = 0
for (const [name, src, width, quality, opts = {}] of jobs) {
  if (!existsSync(src)) {
    console.warn('missing source', name, src)
    continue
  }
  let img = sharp(src).rotate()
  if (opts.cropBottom || opts.cropLeft) {
    const meta = await img.metadata()
    if (meta.width && meta.height) {
      const left = opts.cropLeft ? Math.round(meta.width * opts.cropLeft) : 0
      const ch = opts.cropBottom ? Math.round(meta.height * opts.cropBottom) : meta.height
      img = img.extract({ left, top: meta.height - ch, width: meta.width - left, height: ch })
    }
  }
  img = img.resize({ width, withoutEnlargement: true })
  if (opts.brightness || opts.saturation) {
    img = img.modulate({
      brightness: opts.brightness ?? 1,
      saturation: opts.saturation ?? 0.95,
    })
  }
  if (opts.warm) {
    // Subtle warm amber highlight lift & cool-blue suppression to match Grilli's candle/charcoal palette
    img = img.recomb([
      [1.05, 0.02, 0.0],
      [0.01, 1.0, 0.0],
      [0.0, 0.0, 0.88],
    ])
  }
  const buf = await img.toBuffer()
  const rmeta = await sharp(buf).metadata()
  let finalPipe = sharp(buf)
  if (opts.vignette && rmeta.width && rmeta.height) {
    finalPipe = finalPipe.composite([{ input: vignetteSvg(rmeta.width, rmeta.height, opts.vignette), blend: 'multiply' }])
  }
  await finalPipe.webp({ quality, effort: 5 }).toFile(path.join(out, `${name}.webp`))
  done++
}
console.log(`optimized ${done}/${jobs.length} images -> public/images`)
