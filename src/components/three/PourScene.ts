import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { gsap } from '../../lib/gsap'
import { type CameraPreset, type PourState, type WineKind } from './pourState'

/**
 * "Rót vang & Hương than hồng tại bàn" — Commercial-studio 1:1 scale (1 unit = 1m) PBR + GLSL Three.js scene:
 *  - Hybrid Studio Environment: Real photographic `brown_photostudio_02_1k.hdr` (loaded via `HDRLoader`)
 *    layered behind tall commercial wine-photography softbox strips in PMREM for both rich organic room
 *    sheen and unbroken vertical specular ribbons along bottle shoulders & crystal stemware.
 *  - Liquid Glass 3D Crystal Stemware (`MeshPhysicalMaterial` with r187 chromatic `dispersion`, `ior: 1.54`,
 *    whisper `iridescence`, rolled lip highlight) mounted in `glassPivot` for physical 3D sommelier swirling.
 *  - Custom GLSL Shaders:
 *      1. Refractive Wine Caustics projected onto the oiled American walnut tabletop (`AdditiveBlending`).
 *      2. Dynamic Fluid Meniscus & Capillary Wave Surface synced with a 3D tilting world `clipPlane`.
 *      3. Living 3-Wick Multi-Zone Candle Flames (cobalt base -> incandescent core -> swaying saffron tongue)
 *         + soft Mie-scattering optical halos on the scanned 3-arm brass candelabra.
 *      4. GPU Curl-Turbulence Charcoal Embers + Rising Culinary Steam Wisps above the seared pairing dish.
 *  - Flowing Helical Gravity Stream that continuously ripples downward at 60fps even while scroll is paused.
 *  - Bespoke 3-map (`2048×1536`) cotton-paper & hot-stamped antique gold-foil Bordeaux / Burgundy / Alsace bottles,
 *    plus an artisan scanned oak tasting board plated with varietal-matched charcoal-seared medallions.
 */

interface WineVisualSpec {
  shape: 'bordeaux' | 'burgundy' | 'alsace'
  glassColor: string
  glassAttenuation: string
  glassAttenuationDist: number
  glassTransmission: number
  liquid: string
  streamBright: string
  meniscus: string
  attenuation: string
  liquidTransmission: number
  capsuleColor: string
  foilInk: string
  paperBg: string
  inkMain: string
  inkSub: string
  estatePrefix: string
  estateHero: string
  estate: string
  cuvee: string
  appellation: string
  vintage: string
  lot: string
  abv: string
  auraColor: string
  tempNote: string
  aromaLine1: string
  aromaLine2: string
  jusColor: string
  searCrust: string
  searCenter: string
  searVeins: string
}

const WINES: Record<WineKind, WineVisualSpec> = {
  red: {
    shape: 'bordeaux',
    glassColor: '#355433',
    glassAttenuation: '#071408',
    glassAttenuationDist: 0.018,
    glassTransmission: 0.72,
    liquid: '#3b040e',
    streamBright: '#9e1424',
    meniscus: '#b81d30',
    attenuation: '#1d0105',
    liquidTransmission: 0.36,
    capsuleColor: '#2a0a10',
    foilInk: '#9c7222',
    paperBg: '#f7f0e2',
    inkMain: '#000000',
    inkSub: '#5c0614',
    estatePrefix: 'C H Â T E A U',
    estateHero: 'L’ORME',
    estate: 'CHÂTEAU L’ORME',
    cuvee: 'Cabernet Sauvignon',
    appellation: 'HAUT-MÉDOC · BORDEAUX',
    vintage: '2019',
    lot: 'RÉCOLTE 2019 · CAVE N° 0148',
    abv: '750 ML · 14.0% VOL',
    auraColor: '#21090e',
    tempNote: 'PHỤC VỤ Ở 16 – 18°C · Ủ SỒI PHÁP 14 THÁNG',
    aromaLine1: 'Tầng hương mận chín, gỗ tuyết tùng & vani khói dịu,',
    aromaLine2: 'hậu vị chát mượt ôm trọn vị ngọt thăn ngoại Wagyu.',
    jusColor: '#2d060c',
    searCrust: '#28150d',
    searCenter: '#8d242a',
    searVeins: '#e5b8ad',
  },
  rose: {
    shape: 'burgundy',
    glassColor: '#ffffff',
    glassAttenuation: '#ffeae6',
    glassAttenuationDist: 0.24,
    glassTransmission: 0.96,
    liquid: '#a83848',
    streamBright: '#df5c6e',
    meniscus: '#eb8696',
    attenuation: '#7d202e',
    liquidTransmission: 0.72,
    capsuleColor: '#b57b6a',
    foilInk: '#986c28',
    paperBg: '#f9f2ed',
    inkMain: '#000000',
    inkSub: '#681120',
    estatePrefix: 'D O M A I N E',
    estateHero: 'D’ÉTOILE',
    estate: 'DOMAINE D’ÉTOILE',
    cuvee: 'Grenache & Cinsault',
    appellation: 'CÔTES DE PROVENCE',
    vintage: '2022',
    lot: 'CUVÉE CÔTIÈRE · LOT N° 0219',
    abv: '750 ML · 12.5% VOL',
    auraColor: '#240d13',
    tempNote: 'GIỮ MÁT 10 – 12°C · CÔTES DE PROVENCE',
    aromaLine1: 'Sắc hồng cá hồi trong trẻo, hương bưởi đào & hoa cam,',
    aromaLine2: 'thanh mát cân bằng làn khói than củi nhãn dịu nhẹ.',
    jusColor: '#8d3b2b',
    searCrust: '#6e4120',
    searCenter: '#e6cfc0',
    searVeins: '#f7ebe2',
  },
  white: {
    shape: 'alsace',
    glassColor: '#8ba85c',
    glassAttenuation: '#2c4412',
    glassAttenuationDist: 0.042,
    glassTransmission: 0.86,
    liquid: '#b88e28',
    streamBright: '#dfa938',
    meniscus: '#f0d678',
    attenuation: '#8c6612',
    liquidTransmission: 0.8,
    capsuleColor: '#1f2d16',
    foilInk: '#947020',
    paperBg: '#f6f2e4',
    inkMain: '#000000',
    inkSub: '#223808',
    estatePrefix: 'C L O S   S A I N T E',
    estateHero: 'ODILE',
    estate: 'CLOS SAINTE-ODILE',
    cuvee: 'Riesling & Chardonnay',
    appellation: 'ALSACE GRAND CRU',
    vintage: '2021',
    lot: 'VENDANGE TARDIVE · LOT N° 0094',
    abv: '750 ML · 13.0% VOL',
    auraColor: '#1f1708',
    tempNote: 'ƯỚP LẠNH 8 – 10°C · ALSACE GRAND CRU',
    aromaLine1: 'Vị chua thanh sắc nét của táo xanh & mật ong rừng,',
    aromaLine2: 'hậu vị khoáng đá lửa tôn vị béo cá hồi áp chảo.',
    jusColor: '#b88928',
    searCrust: '#8c4722',
    searCenter: '#df7d57',
    searVeins: '#f6cbb4',
  },
}

// Rolled-rim single-walled crystal Bordeaux stemware in meters (height = 0.228m).
const GLASS_PROFILE: [number, number][] = [
  [0, 0.0],
  [0.039, 0.0],
  [0.0405, 0.0014],
  [0.039, 0.003],
  [0.011, 0.0075],
  [0.0044, 0.015],
  [0.0031, 0.052],
  [0.0033, 0.088],
  [0.0068, 0.096],
  [0.022, 0.105],
  [0.039, 0.122],
  [0.0472, 0.146],
  [0.0478, 0.164],
  [0.0442, 0.194],
  [0.0392, 0.2265],
  [0.0387, 0.228],
  [0.038, 0.2255],
]

const BOWL_WINE_PROFILE: [number, number][] = [
  [0, 0.1002],
  [0.006, 0.101],
  [0.0204, 0.1063],
  [0.0378, 0.122],
  [0.046, 0.146],
  [0.0466, 0.164],
  [0.0431, 0.194],
]

const BOTTLE_PROFILES: Record<
  'bordeaux' | 'burgundy' | 'alsace',
  { glass: [number, number][]; labelY: [number, number]; labelR: number; capsuleY: number }
> = {
  bordeaux: {
    glass: [
      [0, 0.022],
      [0.016, 0.014],
      [0.029, 0.002],
      [0.0355, 0.0],
      [0.0375, 0.006],
      [0.0376, 0.18],
      [0.0364, 0.194],
      [0.0308, 0.208],
      [0.0208, 0.221],
      [0.0146, 0.233],
      [0.0138, 0.287],
      [0.0156, 0.29],
      [0.0156, 0.2955],
      [0.0144, 0.298],
      [0.0098, 0.298],
      [0.0095, 0.255],
    ],
    labelY: [0.032, 0.174],
    labelR: 0.0381,
    capsuleY: 0.232,
  },
  burgundy: {
    glass: [
      [0, 0.02],
      [0.018, 0.012],
      [0.032, 0.002],
      [0.038, 0.0],
      [0.0406, 0.008],
      [0.0408, 0.122],
      [0.0382, 0.156],
      [0.0312, 0.188],
      [0.0222, 0.218],
      [0.0154, 0.242],
      [0.014, 0.287],
      [0.0157, 0.29],
      [0.0157, 0.2955],
      [0.0144, 0.298],
      [0.0098, 0.298],
      [0.0095, 0.255],
    ],
    labelY: [0.016, 0.128],
    labelR: 0.0412,
    capsuleY: 0.238,
  },
  alsace: {
    glass: [
      [0, 0.016],
      [0.016, 0.009],
      [0.028, 0.002],
      [0.0335, 0.0],
      [0.0355, 0.007],
      [0.0356, 0.118],
      [0.0332, 0.158],
      [0.0276, 0.198],
      [0.0204, 0.232],
      [0.015, 0.258],
      [0.0136, 0.287],
      [0.0153, 0.29],
      [0.0153, 0.2955],
      [0.0142, 0.298],
      [0.0096, 0.298],
      [0.0093, 0.255],
    ],
    labelY: [0.014, 0.122],
    labelR: 0.036,
    capsuleY: 0.246,
  },
}

const GLASS_X = -0.044
const GLASS_Z = 0.028
const BOARD_X = -0.132
const BOARD_Z = 0.092
const CANDLE_X = -0.154
const CANDLE_Z = -0.116
const FILL_MIN = 0.102
const FILL_MAX = 0.156
const TARGET_MOUTH_Y = 0.298
const BOTTLE_PIVOT_Y = 0.18
const Y_AXIS = new THREE.Vector3(0, 1, 0)
const UP_VEC = new THREE.Vector3(0, 1, 0)

// Exact local wick coordinates measured from `brass_candleholder_02` GLTF primitives
const CANDLE_WICKS: [number, number, number][] = [
  [0.0, 0.3775, -0.0003],
  [-0.1062, 0.3595, -0.0003],
  [0.1061, 0.359, -0.0003],
]

const lathe = (pts: [number, number][], segments = 96) =>
  new THREE.LatheGeometry(
    pts.map(([r, y]) => new THREE.Vector2(r, y)),
    segments,
  )

function buildInnerWineGeometry(glassPts: [number, number][]) {
  const wallInset = 0.0026
  const inner: [number, number][] = [[0, 0.025]]
  for (const [r, y] of glassPts) {
    if (y < 0.006) continue
    if (y > 0.284) break
    inner.push([Math.max(0.0085, r - wallInset), Math.max(0.025, y)])
  }
  inner.push([0, 0.284])
  return lathe(inner, 64)
}

function wineRadiusAt(y: number) {
  for (let i = 0; i < BOWL_WINE_PROFILE.length - 1; i++) {
    const [r0, y0] = BOWL_WINE_PROFILE[i]
    const [r1, y1] = BOWL_WINE_PROFILE[i + 1]
    if (y >= y0 && y <= y1) return r0 + ((y - y0) / (y1 - y0)) * (r1 - r0)
  }
  return BOWL_WINE_PROFILE[BOWL_WINE_PROFILE.length - 1][0]
}

function radialTexture(stops: [number, string][], size = 256) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  for (const [p, col] of stops) g.addColorStop(p, col)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * Procedural oiled American black-walnut woodgrain albedo so the table surface
 * exhibits warm organic cathedral grain under candlelight & ruby wine caustics.
 */
function createWalnutWoodTexture(maxAniso: number) {
  const W = 512
  const H = 512
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!

  ctx.fillStyle = '#221710'
  ctx.fillRect(0, 0, W, H)

  for (let y = 0; y < H; y++) {
    const ny = y / H
    for (let s = 0; s < 14; s++) {
      const wave = Math.sin(ny * Math.PI * 5 + s * 0.9) * 18 + Math.cos(ny * Math.PI * 11 + s) * 6
      const x = ((s + 0.5) / 14) * W + wave
      ctx.fillStyle = s % 2 === 0 ? 'rgba(14, 9, 6, 0.16)' : 'rgba(68, 44, 27, 0.13)'
      ctx.fillRect(x, y, 7 + (s % 4) * 3, 1.5)
    }
  }

  // Fine pore streaks
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(10, 6, 4, 0.22)' : 'rgba(78, 52, 32, 0.09)'
    ctx.fillRect(Math.random() * W, Math.random() * H, 1.2 + Math.random() * 2.2, 8 + Math.random() * 26)
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(1.6, 1.6)
  tex.anisotropy = maxAniso
  return tex
}

/**
 * Procedural 512px seared culinary medallion texture (charcoal grill crust + Maillard sear bars + marbling).
 */
function createSearedMedallionMaps(spec: WineVisualSpec) {
  const S = 256
  const c = document.createElement('canvas')
  c.width = c.height = S
  const ctx = c.getContext('2d')!

  // Outer caramelized charcoal-seared crust -> juicy center
  const rg = ctx.createRadialGradient(S * 0.5, S * 0.5, S * 0.08, S * 0.5, S * 0.5, S * 0.5)
  rg.addColorStop(0, spec.searCenter)
  rg.addColorStop(0.68, spec.searCenter)
  rg.addColorStop(0.88, spec.searCrust)
  rg.addColorStop(1, '#180d08')
  ctx.fillStyle = rg
  ctx.fillRect(0, 0, S, S)

  // Delicate intramuscular marbling / flaky grain
  ctx.strokeStyle = spec.searVeins
  ctx.globalAlpha = 0.28
  for (let i = 0; i < 24; i++) {
    ctx.lineWidth = 0.8 + Math.random() * 1.8
    ctx.beginPath()
    const sx = 40 + Math.random() * (S - 80)
    const sy = 40 + Math.random() * (S - 80)
    ctx.moveTo(sx, sy)
    ctx.quadraticCurveTo(sx + (Math.random() - 0.5) * 48, sy + (Math.random() - 0.5) * 48, sx + (Math.random() - 0.5) * 72, sy + (Math.random() - 0.5) * 60)
    ctx.stroke()
  }

  // Diagonal cast-iron charcoal grill sear marks
  ctx.globalAlpha = 0.48
  ctx.strokeStyle = '#140a06'
  ctx.lineWidth = 9
  for (let d = -S; d < S * 2; d += 46) {
    ctx.beginPath()
    ctx.moveTo(d, 0)
    ctx.lineTo(d + S * 0.65, S)
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * Commercial Wine Photography Studio Rig + Optional Real Photographic HDRI Dome (baked into PMREM):
 * Combines real-world studio bounce (`brown_photostudio_02_1k.hdr`) with tall vertical key/rim
 * softbox strips so glass shoulders & crystal stems catch razor-sharp unbroken specular ribbons.
 */
function buildWineStudioEnv(renderer: THREE.WebGLRenderer, hdrTex?: THREE.Texture) {
  const studio = new THREE.Scene()
  studio.background = new THREE.Color('#060504')

  if (hdrTex) {
    const domeMat = new THREE.MeshBasicMaterial({
      map: hdrTex,
      color: new THREE.Color('#664b36'),
      side: THREE.BackSide,
    })
    const dome = new THREE.Mesh(new THREE.SphereGeometry(11, 48, 24), domeMat)
    dome.rotation.y = -0.8
    studio.add(dome)
  }

  const panel = (w: number, h: number, color: string, intensity: number, pos: [number, number, number], rotY = 0, rotX = 0) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    })
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)
    m.position.set(...pos)
    m.rotation.set(rotX, rotY, 0)
    studio.add(m)
  }

  // Tall narrow left key softbox strip (signature unbroken highlight down bottle & crystal bowl)
  panel(0.92, 7.8, '#fff8ee', 4.1, [-3.5, 2.2, 2.7], 0.74, 0)
  // Crisp narrow right edge-definition strip
  panel(0.46, 6.9, '#ffe8c6', 3.2, [3.6, 2.0, 2.2], -0.84, 0)
  // Secondary subtle front-left fill strip for crystal rim sparkle
  panel(0.28, 5.2, '#fff4e4', 2.1, [-1.8, 2.6, 3.8], 0.35, 0)
  // Warm golden-amber cellar rim strip from behind-left
  panel(1.45, 6.2, '#ffa94a', 2.6, [-3.1, 1.8, -3.1], 2.35, 0)
  // Controlled narrow top highlight for bottle shoulder & wine meniscus sheen
  panel(2.2, 1.4, '#fff1dc', 1.45, [0.2, 5.4, 0.3], 0, Math.PI / 2)
  // Subtle warm walnut floor bounce
  panel(5.5, 5.5, '#2a190d', 0.52, [0, -2.2, 0], 0, -Math.PI / 2)

  const pmrem = new THREE.PMREMGenerator(renderer)
  const tex = pmrem.fromScene(studio, 0.018).texture
  pmrem.dispose()
  studio.traverse((o) => {
    const m = o as THREE.Mesh
    m.geometry?.dispose()
    ;(m.material as THREE.Material | undefined)?.dispose()
  })
  return tex
}

/**
 * Generates matched Portrait (`1024×1408`) textures (`albedo`, `roughness/metalness`)
 * matching the physical portrait wine-bottle label aspect ratio 1:1 (zero horizontal UV squish,
 * full 16x hardware anisotropic filtering, and deep jet-black letterpress ink).
 */
function drawFrontLabelCanvas(
  spec: WineVisualSpec,
  albedoCanvas: HTMLCanvasElement,
  foilCanvas: HTMLCanvasElement,
) {
  const W = albedoCanvas.width
  const H = albedoCanvas.height
  const ctx = albedoCanvas.getContext('2d')!
  const fctx = foilCanvas.getContext('2d')!

  ctx.clearRect(0, 0, W, H)
  fctx.setTransform(1, 0, 0, 1, 0, 0)
  // Matte cotton paper (G = 246 -> roughness 0.96, B = 0 -> zero metallic haze over black ink!)
  fctx.fillStyle = 'rgb(255, 246, 0)'
  fctx.fillRect(0, 0, foilCanvas.width, foilCanvas.height)
  fctx.scale(foilCanvas.width / W, foilCanvas.height / H)

  // Clean high-contrast ivory cotton paper (no horizontal scanlines behind text!)
  ctx.fillStyle = spec.paperBg
  ctx.fillRect(0, 0, W, H)

  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.34, W / 2, H / 2, H * 0.72)
  vg.addColorStop(0, 'rgba(0,0,0,0)')
  vg.addColorStop(1, 'rgba(28,18,10,0.08)')
  ctx.fillStyle = vg
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = 'rgba(12,9,6,0.65)'
  ctx.lineWidth = 8
  ctx.strokeRect(4, 4, W - 8, H - 8)

  const FOIL_MAT = 'rgb(255, 48, 210)'

  const strokeFoilRect = (x: number, y: number, w: number, h: number, lw: number) => {
    ctx.strokeStyle = spec.foilInk
    ctx.lineWidth = lw
    ctx.strokeRect(x, y, w, h)

    fctx.strokeStyle = FOIL_MAT
    fctx.lineWidth = lw + 4
    fctx.strokeRect(x, y, w, h)
  }

  ctx.strokeStyle = 'rgba(14,10,7,0.82)'
  ctx.lineWidth = 4.5
  ctx.strokeRect(24, 24, W - 48, H - 48)
  strokeFoilRect(44, 44, W - 88, H - 88, 10)
  strokeFoilRect(66, 66, W - 132, H - 132, 4)

  const cx = W / 2
  ctx.textAlign = 'center'
  fctx.textAlign = 'center'

  // Crisp, undistorted 1:1 portrait letterpress helper
  const maxTextW = W - 176
  const crispText = (text: string, y: number, font: string, color: string, strokeW = 0) => {
    ctx.font = font
    ctx.fillStyle = color
    if (strokeW > 0) {
      ctx.strokeStyle = color
      ctx.lineWidth = strokeW
      ctx.lineJoin = 'round'
      ctx.strokeText(text, cx, y, maxTextW)
    }
    ctx.fillText(text, cx, y, maxTextW)
  }

  crispText('GRILLI  ·  RESERVE', 164, '700 38px "Be Vietnam Pro", sans-serif', spec.inkSub, 0.9)

  // Hot-stamped Gold Chateau Crest Medallion
  const crestY = 294
  ;[ctx, fctx].forEach((c, idx) => {
    c.save()
    c.translate(cx, crestY)
    c.strokeStyle = idx === 0 ? spec.foilInk : FOIL_MAT
    c.lineWidth = idx === 1 ? 9 : 7
    c.beginPath()
    c.ellipse(0, 0, 116, 68, 0, 0, Math.PI * 2)
    c.stroke()
    c.beginPath()
    c.ellipse(0, 0, 98, 54, 0, 0, Math.PI * 2)
    c.lineWidth = 3.5
    c.stroke()

    c.lineWidth = 5.5
    c.beginPath()
    c.moveTo(-64, 24)
    c.lineTo(64, 24)
    c.moveTo(-44, 24)
    c.lineTo(-44, -10)
    c.lineTo(0, -36)
    c.lineTo(44, -10)
    c.lineTo(44, 24)
    c.moveTo(-16, 24)
    c.lineTo(-16, -4)
    c.lineTo(16, -4)
    c.lineTo(16, 24)
    c.moveTo(0, -36)
    c.lineTo(0, -46)
    c.stroke()
    c.restore()
  })

  // True 1:1 Portrait Grand Cru Hero Hierarchy (zero horizontal squish, razor-sharp jet-black stems!)
  crispText(spec.estatePrefix, 456, '700 48px "Be Vietnam Pro", sans-serif', spec.inkSub, 1.2)
  crispText(spec.estateHero, 634, '600 168px "Cormorant Garamond", Georgia, serif', spec.inkMain, 5.4)

  // Gold-foil diamond rule
  ;[ctx, fctx].forEach((c, idx) => {
    const col = idx === 0 ? spec.foilInk : FOIL_MAT
    c.strokeStyle = col
    c.fillStyle = col
    c.lineWidth = 6
    c.beginPath()
    c.moveTo(cx - 340, 714)
    c.lineTo(cx - 34, 714)
    c.moveTo(cx + 34, 714)
    c.lineTo(cx + 340, 714)
    c.stroke()
    c.save()
    c.translate(cx, 714)
    c.rotate(Math.PI / 4)
    c.fillRect(-12, -12, 24, 24)
    c.restore()
  })

  crispText(spec.cuvee.toUpperCase(), 834, '700 50px "Be Vietnam Pro", sans-serif', spec.inkMain, 1.1)
  crispText(spec.appellation, 928, '700 38px "Be Vietnam Pro", sans-serif', spec.inkSub, 0.8)
  crispText(spec.vintage, 1108, '700 124px "Be Vietnam Pro", sans-serif', spec.inkMain, 2.0)

  ctx.strokeStyle = spec.foilInk
  ctx.lineWidth = 5.5
  ctx.beginPath()
  ctx.moveTo(cx - 245, 1064)
  ctx.lineTo(cx - 145, 1064)
  ctx.moveTo(cx + 145, 1064)
  ctx.lineTo(cx + 245, 1064)
  ctx.stroke()

  crispText(spec.abv, 1252, '700 40px "Be Vietnam Pro", sans-serif', spec.inkMain, 0.8)
}

function createLuxuryLabelMaps(spec: WineVisualSpec, maxAniso: number) {
  // Portrait 1024×1408 matches physical bottle label proportions 1:1 (eliminating 2.3x horizontal mipmap blur!)
  const albedoCanvas = document.createElement('canvas')
  albedoCanvas.width = 1024
  albedoCanvas.height = 1408

  const foilCanvas = document.createElement('canvas')
  foilCanvas.width = 512
  foilCanvas.height = 704

  drawFrontLabelCanvas(spec, albedoCanvas, foilCanvas)

  const albedo = new THREE.CanvasTexture(albedoCanvas)
  albedo.colorSpace = THREE.SRGBColorSpace
  // LinearMipmapLinearFilter is REQUIRED by D3D11/ANGLE to activate full 16x hardware anisotropic filtering!
  albedo.minFilter = THREE.LinearMipmapLinearFilter
  albedo.magFilter = THREE.LinearFilter
  albedo.anisotropy = maxAniso

  const foil = new THREE.CanvasTexture(foilCanvas)
  foil.minFilter = THREE.LinearMipmapLinearFilter
  foil.anisotropy = maxAniso

  const redraw = () => {
    drawFrontLabelCanvas(spec, albedoCanvas, foilCanvas)
    albedo.needsUpdate = true
    foil.needsUpdate = true
  }

  return { albedo, foil, redraw }
}

function drawBackLabelCanvas(spec: WineVisualSpec, c: HTMLCanvasElement) {
  const W = c.width
  const H = c.height
  const ctx = c.getContext('2d')!

  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = spec.paperBg
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = 'rgba(14,10,7,0.78)'
  ctx.lineWidth = 4.5
  ctx.strokeRect(22, 22, W - 44, H - 44)
  ctx.strokeStyle = spec.foilInk
  ctx.lineWidth = 8
  ctx.strokeRect(40, 40, W - 80, H - 80)
  ctx.lineWidth = 3
  ctx.strokeRect(58, 58, W - 116, H - 116)

  const cx = W / 2
  const maxW = W - 156
  ctx.textAlign = 'center'

  const crisp = (t: string, y: number, font: string, col: string, sw = 0) => {
    ctx.font = font
    ctx.fillStyle = col
    if (sw > 0) {
      ctx.strokeStyle = col
      ctx.lineWidth = sw
      ctx.lineJoin = 'round'
      ctx.strokeText(t, cx, y, maxW)
    }
    ctx.fillText(t, cx, y, maxW)
  }

  crisp('HẦM VANG GRILLI · SOMMELIER', 168, '700 34px "Be Vietnam Pro", sans-serif', spec.inkSub, 0.7)
  crisp(spec.estate, 298, '600 84px "Cormorant Garamond", Georgia, serif', spec.inkMain, 3.2)
  crisp(`${spec.cuvee.toUpperCase()} · ${spec.vintage}`, 392, '700 38px "Be Vietnam Pro", sans-serif', spec.inkSub, 0.8)

  ctx.strokeStyle = spec.foilInk
  ctx.lineWidth = 4.5
  ctx.beginPath()
  ctx.moveTo(cx - 250, 446)
  ctx.lineTo(cx - 26, 446)
  ctx.moveTo(cx + 26, 446)
  ctx.lineTo(cx + 250, 446)
  ctx.stroke()

  crisp(spec.aromaLine1, 552, '700 32px "Be Vietnam Pro", sans-serif', spec.inkMain, 0.4)
  crisp(spec.aromaLine2, 616, '700 32px "Be Vietnam Pro", sans-serif', spec.inkMain, 0.4)

  ctx.strokeStyle = spec.foilInk
  ctx.lineWidth = 4
  ctx.strokeRect(92, 704, W - 184, 102)
  crisp(spec.tempNote, 768, '700 30px "Be Vietnam Pro", sans-serif', spec.inkSub, 0.6)

  crisp(spec.lot, 916, '700 30px "Be Vietnam Pro", sans-serif', spec.inkMain, 0.4)
  crisp(spec.abv, 1024, '700 40px "Be Vietnam Pro", sans-serif', spec.inkMain, 0.8)
}

function createBackLabelMap(spec: WineVisualSpec, maxAniso: number) {
  const c = document.createElement('canvas')
  c.width = 896
  c.height = 1152
  drawBackLabelCanvas(spec, c)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.anisotropy = maxAniso
  const redraw = () => {
    drawBackLabelCanvas(spec, c)
    tex.needsUpdate = true
  }
  return { tex, redraw }
}

/**
 * Multi-ring radial disc geometry (`radialRings × angularSegments`) so `SURFACE_WAVE_VERT`
 * can displace real 3D undulating liquid swells & plunge dimples across the wine surface!
 */
function createSubdividedDiscGeometry(segments = 72, rings = 28) {
  const vertexCount = (rings + 1) * (segments + 1)
  const positions = new Float32Array(vertexCount * 3)
  const uvs = new Float32Array(vertexCount * 2)
  const indices: number[] = []

  for (let rIdx = 0; rIdx <= rings; rIdx++) {
    const r = rIdx / rings
    for (let sIdx = 0; sIdx <= segments; sIdx++) {
      const a = (sIdx / segments) * Math.PI * 2
      const x = Math.cos(a) * r
      const y = Math.sin(a) * r
      const i = rIdx * (segments + 1) + sIdx
      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = 0
      uvs[i * 2] = x * 0.5 + 0.5
      uvs[i * 2 + 1] = y * 0.5 + 0.5
    }
  }

  for (let rIdx = 0; rIdx < rings; rIdx++) {
    for (let sIdx = 0; sIdx < segments; sIdx++) {
      const a = rIdx * (segments + 1) + sIdx
      const b = (rIdx + 1) * (segments + 1) + sIdx
      const c = (rIdx + 1) * (segments + 1) + (sIdx + 1)
      const d = rIdx * (segments + 1) + (sIdx + 1)
      indices.push(a, b, d, b, c, d)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

/**
 * Gravity-tapered wine stream with cached Frenet frames so `updateStreamFlow`
 * can animate living helical fluid waves down the stream at 60fps even while scroll is paused.
 */
interface StreamRig {
  geo: THREE.BufferGeometry
  ringIndices: number
  totalIndices: number
  tubularSegments: number
  radialSegments: number
  centers: Float32Array
  normals: Float32Array
  binormals: Float32Array
}

function createTaperedStreamGeometry(curve: THREE.Curve<THREE.Vector3>, tubularSegments = 72, radialSegments = 14): StreamRig {
  const frames = curve.computeFrenetFrames(tubularSegments, false)
  const vertexCount = (tubularSegments + 1) * (radialSegments + 1)
  const positions = new Float32Array(vertexCount * 3)
  const normAttr = new Float32Array(vertexCount * 3)
  const uvs = new Float32Array(vertexCount * 2)
  const centers = new Float32Array((tubularSegments + 1) * 3)
  const normals = new Float32Array((tubularSegments + 1) * 3)
  const binormals = new Float32Array((tubularSegments + 1) * 3)
  const indices: number[] = []

  const P = new THREE.Vector3()
  const N = new THREE.Vector3()

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments
    curve.getPointAt(u, P)
    centers[i * 3] = P.x
    centers[i * 3 + 1] = P.y
    centers[i * 3 + 2] = P.z

    const normal = frames.normals[i]
    const binormal = frames.binormals[i]
    normals[i * 3] = normal.x
    normals[i * 3 + 1] = normal.y
    normals[i * 3 + 2] = normal.z
    binormals[i * 3] = binormal.x
    binormals[i * 3 + 1] = binormal.y
    binormals[i * 3 + 2] = binormal.z

    const baseR = THREE.MathUtils.lerp(0.0043, 0.0021, Math.pow(u, 0.64))
    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2
      const ripple = 1 + 0.09 * Math.sin(v * 2 + u * 20)
      const r = baseR * ripple
      const sin = Math.sin(v)
      const cos = -Math.cos(v)

      N.set(cos * normal.x + sin * binormal.x, cos * normal.y + sin * binormal.y, cos * normal.z + sin * binormal.z).normalize()
      const idx = i * (radialSegments + 1) + j
      positions[idx * 3] = P.x + r * N.x
      positions[idx * 3 + 1] = P.y + r * N.y
      positions[idx * 3 + 2] = P.z + r * N.z
      normAttr[idx * 3] = N.x
      normAttr[idx * 3 + 1] = N.y
      normAttr[idx * 3 + 2] = N.z
      uvs[idx * 2] = u
      uvs[idx * 2 + 1] = j / radialSegments
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j
      const b = (i + 1) * (radialSegments + 1) + j
      const c = (i + 1) * (radialSegments + 1) + (j + 1)
      const d = i * (radialSegments + 1) + (j + 1)
      indices.push(a, b, d, b, c, d)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('normal', new THREE.BufferAttribute(normAttr, 3))
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  return {
    geo,
    ringIndices: radialSegments * 6,
    totalIndices: indices.length,
    tubularSegments,
    radialSegments,
    centers,
    normals,
    binormals,
  }
}

// ============================================================================
// CUSTOM GLSL SHADERS (60fps GPU Refractive Caustics, Fluid Waves, Candle Flame, Curl Particles)
// ============================================================================

const BACKDROP_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const BACKDROP_FRAG = /* glsl */ `
  uniform vec3 uBaseColor;
  uniform vec3 uAuraColor;
  uniform float uGlow;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv - vec2(0.49, 0.52);
    float d = length(p * vec2(1.2, 1.4));
    // Subtle deep dark cellar-espresso aura matching dialedcoffee's high-contrast dark studio
    float spot = exp(-d * d * 26.0) * (0.45 + uGlow * 0.24);
    vec3 col = mix(uBaseColor, uAuraColor, clamp(spot, 0.0, 0.72));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

const CAUSTIC_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const CAUSTIC_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uFill;
  uniform float uSwirl;
  uniform vec3 uColor;
  uniform vec3 uDeepColor;
  varying vec2 vUv;

  float causticWeb(vec2 p, float t) {
    vec2 i = p;
    float c = 0.0;
    for (int n = 0; n < 3; n++) {
      float fn = float(n + 1);
      i = p + vec2(
        cos(t * 0.9 - i.x * 2.6) + sin(t * 1.1 + i.y * 2.8),
        sin(t * 0.85 - i.y * 2.5) + cos(t * 1.05 + i.x * 2.4)
      ) / fn;
      c += 1.0 / max(0.065, length(vec2(p.x / (sin(i.x + t) * 0.55 + 0.85), p.y / (cos(i.y + t) * 0.55 + 0.85))));
    }
    c /= 3.0;
    return pow(clamp(c * 0.24, 0.0, 1.4), 2.4);
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float rot = uTime * (0.28 + uSwirl * 1.65);
    mat2 m = mat2(cos(rot), -sin(rot), sin(rot), cos(rot));
    vec2 q = m * p * 3.1;

    float web = causticWeb(q, uTime * (1.1 + uSwirl * 2.2));
    // Crescent lens hotspot typical of curved Bordeaux stemware refraction
    float crescent = exp(-pow(length(p - vec2(-0.14, 0.12)) * 2.45, 2.0)) * 0.85;
    float outerFade = smoothstep(1.0, 0.16, r);
    float ringFocus = smoothstep(0.92, 0.48, r) * smoothstep(0.05, 0.42, r);

    float intensity = (web * (0.55 + uSwirl * 0.65) * ringFocus + crescent * 0.72) * outerFade * (0.14 + uFill * 0.92);
    vec3 col = mix(uDeepColor, uColor, clamp(web * 0.85 + crescent, 0.0, 1.0));
    col += vec3(1.0, 0.88, 0.72) * pow(clamp(web * ringFocus, 0.0, 1.0), 3.0) * 0.28;

    gl_FragColor = vec4(col * intensity, clamp(intensity, 0.0, 0.95));
  }
`

const STREAM_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vNormalView = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`

const STREAM_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uCoreColor;
  uniform vec3 uBrightColor;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewDir);

    // Braided downward fluid turbulence (modeled directly on dialedcoffee.com's twisted pour!)
    float ang = vUv.y * 6.2831853;
    float braid1 = sin(ang * 2.0 + vUv.x * 13.0 - uTime * 13.5);
    float braid2 = cos(ang * 3.0 - vUv.x * 21.0 + uTime * 18.5);
    float nFlow = vnoise(vec2(vUv.y * 5.0 + braid1 * 0.4, vUv.x * 9.5 - uTime * 8.2));

    // Perturb normal along the twisted liquid folds so studio glints break organically on raised ridges
    N = normalize(N + vec3(braid1 * 0.22 + (nFlow - 0.5) * 0.18, braid2 * 0.14, 0.0));
    float facing = clamp(abs(dot(N, V)), 0.0, 1.0);

    // Intertwining deep Beer-Lambert dark veins + unclipped translucent ruby/amber ribbons (exact dialedcoffee look!)
    float veinMask = clamp(0.5 + 0.35 * braid1 + 0.28 * (nFlow - 0.5), 0.0, 1.0);
    float windowMask = pow(clamp(facing * (0.5 + 0.5 * veinMask), 0.0, 1.0), 1.6);

    vec3 deepVein = uCoreColor * 0.22;
    vec3 midBody = uCoreColor * 0.88;
    vec3 rubyWindow = mix(uCoreColor, uBrightColor, 0.88) * 1.15;

    vec3 col = mix(deepVein, midBody, smoothstep(0.12, 0.65, facing * (0.6 + 0.4 * veinMask)));
    col = mix(col, rubyWindow, smoothstep(0.38, 0.9, windowMask) * 0.92);

    // Razor-thin wet studio ridge specular glints (no flat neon blowouts!)
    vec3 L1 = normalize(vec3(-0.62, 0.38, 0.68));
    vec3 L2 = normalize(vec3(0.72, 0.28, 0.62));
    float spec1 = pow(max(0.0, dot(N, normalize(L1 + V))), 135.0);
    float spec2 = pow(max(0.0, dot(N, normalize(L2 + V))), 96.0) * 0.48;

    col += vec3(1.0, 0.93, 0.84) * (spec1 * 1.15 + spec2);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

const SURFACE_WAVE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPouring;
  uniform float uSwirl;
  varying vec2 vLocal;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  float surfaceHeight(vec2 p) {
    float r = length(p);
    // Lock outer edge (r >= 0.95) strictly to 0.0 so the wave disc NEVER overflows or separates from the glass wall!
    float edgeLock = 1.0 - smoothstep(0.72, 0.95, r);

    // Gentle concentric capillary ripples + subtle entry dimple (scaled in unit-radius space: 0.025 * 45mm = 1.1mm!)
    float dImp = length(p - vec2(-0.04, 0.0));
    float rings = sin(dImp * 36.0 - uTime * 15.0) * exp(-dImp * 2.8) * 0.022 * uPouring;
    float dimple = -exp(-dImp * 12.0) * 0.026 * uPouring;

    // Gentle glossy surface swells
    float swell = (
      sin(p.x * 5.0 + p.y * 3.5 - uTime * 5.2) * 0.5 +
      cos(p.x * 3.8 - p.y * 5.8 + uTime * 4.4) * 0.5
    ) * (uPouring * 0.014 + uSwirl * 0.022);

    return clamp((rings + dimple + swell) * edgeLock, -0.032, 0.032);
  }

  void main() {
    vLocal = position.xy;
    float eps = 0.022;
    float h = surfaceHeight(vLocal);
    float hx = surfaceHeight(vLocal + vec2(eps, 0.0));
    float hy = surfaceHeight(vLocal + vec2(0.0, eps));

    // Uniformly scaled by (r, r, r) in surfaceGroup, so +Z local = +Y world up in exact millimeters!
    vec3 displaced = vec3(position.xy, h);
    vec3 nLocal = normalize(vec3(-(hx - h) / eps * 1.15, -(hy - h) / eps * 1.15, 1.0));

    vNormalView = normalize(normalMatrix * nLocal);
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`

const SURFACE_WAVE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPouring;
  uniform float uSwirl;
  uniform vec3 uDeepWine;
  uniform vec3 uMeniscus;
  uniform vec3 uHighlight;
  varying vec2 vLocal;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    float r = length(vLocal);
    if (r > 1.0) discard;

    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewDir);

    // Deep, dark glossy wine surface matching liquidMesh seamlessly (zero milky/pink Linear wash!)
    float dImpact = length(vLocal - vec2(-0.04, 0.0));
    float entryGlow = exp(-dImpact * 3.6) * 0.38 * uPouring;

    vec3 darkMirror = uDeepWine * 0.62;
    vec3 rubyBody = mix(uDeepWine * 0.95, uMeniscus * 0.55, 0.42);
    vec3 col = mix(darkMirror, rubyBody, clamp(entryGlow + smoothstep(0.76, 0.98, r) * 0.32, 0.0, 1.0));

    // Hair-thin pure ruby/gold capillary meniscus line right where wine meets the inner crystal wall (no white desaturation!)
    float meniscusLine = smoothstep(0.965, 0.999, r);
    col = mix(col, uMeniscus * 0.92, meniscusLine * 0.72);

    // Sharp narrow studio specular glints ONLY on raised wave crests
    vec3 L1 = normalize(vec3(-0.48, 0.65, 0.58));
    vec3 L2 = normalize(vec3(0.54, 0.6, 0.58));
    float spec1 = pow(max(0.0, dot(N, normalize(L1 + V))), 135.0);
    float spec2 = pow(max(0.0, dot(N, normalize(L2 + V))), 96.0) * 0.42;
    float glint = (spec1 + spec2) * (0.26 + 0.74 * max(uPouring, uSwirl * 0.8));

    col += uHighlight * clamp(glint, 0.0, 0.85);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

const FLAME_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  varying float vH;
  varying vec3 vNormalLocal;
  varying vec3 vViewDir;

  void main() {
    // Normalized height 0..1 along the 0.038m sculpted teardrop flame
    vH = clamp(position.y / 0.038, 0.0, 1.0);
    vec3 p = position;

    // Organic warm air draft sway + upward flicker stretch anchored strictly at the wick (vH = 0)
    float sway = pow(vH, 1.65);
    p.x += (sin(uTime * 6.2 + uPhase) * 0.0022 + sin(uTime * 13.4 + uPhase * 2.1) * 0.0009) * sway;
    p.z += (cos(uTime * 5.4 + uPhase * 1.4) * 0.0018) * sway;
    p.y *= 0.94 + 0.11 * sin(uTime * 9.8 + uPhase * 1.7) * vH;

    vNormalLocal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`

const FLAME_FRAG = /* glsl */ `
  varying float vH;
  varying vec3 vNormalLocal;
  varying vec3 vViewDir;

  void main() {
    float facing = abs(dot(normalize(vNormalLocal), normalize(vViewDir)));
    // Physical candle flame zones: cobalt oxygen base -> white-hot core -> luminous amber tip
    vec3 blueBase = vec3(0.16, 0.42, 1.0);
    vec3 hotCore = vec3(1.0, 0.97, 0.86);
    vec3 goldMid = vec3(1.0, 0.64, 0.16);
    vec3 emberTip = vec3(0.95, 0.28, 0.04);

    vec3 col = mix(blueBase, hotCore, smoothstep(0.02, 0.26, vH));
    col = mix(col, goldMid, smoothstep(0.28, 0.72, vH));
    col = mix(col, emberTip, smoothstep(0.74, 1.0, vH));
    // Hotter incandescent center along view axis
    col = mix(col, hotCore, pow(facing, 2.2) * smoothstep(0.08, 0.55, vH) * (1.0 - smoothstep(0.65, 0.98, vH)) * 0.75);

    float tipFade = 1.0 - smoothstep(0.82, 1.0, vH);
    float baseFade = smoothstep(0.0, 0.08, vH);
    float edgeSoft = smoothstep(0.05, 0.52, facing);
    float alpha = baseFade * tipFade * edgeSoft * 0.96;

    gl_FragColor = vec4(col * 1.85, alpha);
  }
`

const PARTICLE_VERT = /* glsl */ `
  attribute float aSeed;
  attribute float aSpeed;
  attribute float aKind; // 0.0 = golden charcoal ember, 1.0 = warm dish steam wisp
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;
  varying float vKind;

  void main() {
    vKind = aKind;
    vec3 p = position;

    if (aKind < 0.5) {
      // Golden charcoal embers drifting slowly in 3D curl-like sine eddies
      float cycle = fract(aSeed + uTime * aSpeed * 0.08);
      p.y = 0.02 + cycle * 0.54;
      p.x += sin(uTime * 0.9 + aSeed * 18.0 + p.y * 7.0) * 0.024;
      p.z += cos(uTime * 0.75 + aSeed * 14.0 + p.y * 6.0) * 0.024;
      float twinkle = 0.68 + 0.32 * sin(uTime * 4.5 + aSeed * 40.0);
      vAlpha = sin(cycle * 3.14159265) * 0.52 * twinkle;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_PointSize = (5.5 + mod(aSeed * 17.0, 4.5)) * uPixelRatio * (1.0 / max(0.35, -mv.z));
      gl_Position = projectionMatrix * mv;
    } else {
      // Soft aromatic steam wisps rising from the warm charcoal-seared pairing dish
      float cycle = fract(aSeed + uTime * aSpeed * 0.22);
      p.y += cycle * 0.135;
      p.x += sin(cycle * 5.2 + aSeed * 12.0 + uTime * 1.1) * (0.006 + cycle * 0.018);
      p.z += cos(cycle * 4.6 + aSeed * 9.0 + uTime * 0.95) * (0.006 + cycle * 0.016);
      vAlpha = sin(pow(cycle, 0.72) * 3.14159265) * 0.15;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_PointSize = (18.0 + cycle * 30.0) * uPixelRatio * (1.0 / max(0.35, -mv.z));
      gl_Position = projectionMatrix * mv;
    }
  }
`

const PARTICLE_FRAG = /* glsl */ `
  varying float vAlpha;
  varying float vKind;

  void main() {
    vec2 d = gl_PointCoord - 0.5;
    float r = length(d) * 2.0;
    if (r > 1.0) discard;

    if (vKind < 0.5) {
      float glow = pow(1.0 - r, 2.4);
      vec3 emberCol = mix(vec3(0.92, 0.52, 0.16), vec3(1.0, 0.92, 0.72), pow(1.0 - r, 3.0));
      gl_FragColor = vec4(emberCol, glow * vAlpha);
    } else {
      float puff = smoothstep(1.0, 0.0, r);
      puff = puff * puff;
      vec3 steamCol = vec3(0.96, 0.88, 0.78);
      gl_FragColor = vec4(steamCol, puff * vAlpha);
    }
  }
`

export class PourScene {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(28, 1, 0.04, 16)
  private stage = new THREE.Group()
  private glassPivot = new THREE.Group()
  private bottlePivot = new THREE.Group()
  private bottleModels: Partial<Record<WineKind, THREE.Group>> = {}
  private bottleGlassMats: THREE.MeshPhysicalMaterial[] = []
  private currentWine: WineKind = 'red'

  private liquidMat: THREE.MeshPhysicalMaterial
  private dropletMat!: THREE.MeshStandardMaterial
  private backdropMat!: THREE.ShaderMaterial
  private waveOverlayMat: THREE.ShaderMaterial
  private streamMat!: THREE.ShaderMaterial
  private causticMat!: THREE.ShaderMaterial
  private corkGroup = new THREE.Group()
  private corkMesh!: THREE.Mesh
  private corkRestQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.48, Math.PI / 2))
  private corkSpinQuat = new THREE.Quaternion()
  private surfaceGroup = new THREE.Group()
  private bubblesGroup = new THREE.Group()
  private clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)
  private bottleClipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.22)

  private streamRig!: StreamRig
  private stream: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  private droplets: THREE.Group = new THREE.Group()

  private bottleShadow!: THREE.Mesh
  private tableMat!: THREE.MeshStandardMaterial

  private jusMat!: THREE.MeshPhysicalMaterial
  private medallionMats: THREE.MeshPhysicalMaterial[] = []
  private medallionTexByWine: Partial<Record<WineKind, THREE.Texture>> = {}

  private keyLight: THREE.SpotLight
  private rimLight: THREE.SpotLight
  private candleLight: THREE.PointLight
  private flameUniforms: { uTime: { value: number }; uPhase: { value: number } }[] = []
  private flameHalos: THREE.Sprite[] = []

  private particles: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>
  private envTex: THREE.Texture | null = null
  private extraTextures: THREE.Texture[] = []
  private labelRedrawers: (() => void)[] = []

  // Camera presets, pointer hover parallax & interactive sommelier swirl
  private camWeights = { glass: 0, bottle: 0 }
  private hoverX = 0
  private hoverY = 0
  private hoverXTo: gsap.QuickToFunc
  private hoverYTo: gsap.QuickToFunc
  private manualSwirl = 0
  private swirlPhase = 0
  private tastingFloor = 0
  private flavorSpin = 0
  private swirlTween: gsap.core.Timeline | null = null

  // Critically-damped 60fps state filter + real-time autonomous "Rót thử" cinema mode
  private smooth: PourState
  private demoActive = false
  private demoState: PourState
  private demoTl: gsap.core.Timeline | null = null
  private lastScrollSnap = { tilt: 0, roll: 0, fill: 0 }

  // Reusable scratch vectors (zero per-frame GC allocations)
  private tmpSurfaceStage = new THREE.Vector3()
  private tmpSurfaceWorld = new THREE.Vector3()
  private tmpNormalUpStage = new THREE.Vector3()
  private tmpNormalDownWorld = new THREE.Vector3()
  private tmpCamPos = new THREE.Vector3()
  private tmpLookPos = new THREE.Vector3()
  private tmpGlassCam = new THREE.Vector3()
  private tmpGlassLook = new THREE.Vector3()
  private tmpBottleCam = new THREE.Vector3()
  private tmpBottleLook = new THREE.Vector3()

  private ro: ResizeObserver
  private running = false
  private dragging = false
  private lastX = 0
  private spin = -0.1
  private spinTarget = -0.1
  private spinTo: gsap.QuickToFunc
  private disposed = false
  private container: HTMLElement
  private state: PourState
  private lastTime = 0
  private elapsed = 0

  constructor(container: HTMLElement, state: PourState) {
    this.container = container
    this.state = state
    this.smooth = { ...state }
    this.demoState = { ...state }
    this.lastScrollSnap = { tilt: state.tilt, roll: state.roll, fill: state.fill }

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(this.pixelRatio)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.06
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.renderer.localClippingEnabled = true
    this.renderer.domElement.className = 'pour-canvas'
    container.appendChild(this.renderer.domElement)

    // Exact match to --smoky-black-1 (hsl(40, 12%, 5%) = #0e0d0b)
    this.scene.background = new THREE.Color('#0e0d0b')

    // Instant commercial softbox reflections (upgraded seamlessly once studio HDRI finishes loading)
    this.envTex = buildWineStudioEnv(this.renderer)
    this.scene.environment = this.envTex
    this.scene.environmentIntensity = 1.22

    // Key spotlight, controlled label fill, warm cellar rim backlight, and flickering 3-wick candle point light
    this.keyLight = new THREE.SpotLight('#ffe7c8', 5.2, 5.2, Math.PI / 4.0, 0.82, 1.8)
    this.keyLight.position.set(0.68, 1.12, 0.94)
    this.keyLight.target.position.set(0.01, 0.14, 0)
    this.keyLight.castShadow = true
    this.keyLight.shadow.mapSize.set(1024, 1024)
    this.keyLight.shadow.bias = -0.0004
    this.scene.add(this.keyLight, this.keyLight.target)

    const labelFill = new THREE.DirectionalLight('#ffe1c2', 0.92)
    labelFill.position.set(-0.52, 0.44, 1.2)
    this.scene.add(labelFill)

    this.rimLight = new THREE.SpotLight('#ff9e48', 5.4, 4.4, Math.PI / 3.6, 0.84, 1.7)
    this.rimLight.position.set(-0.56, 0.62, -0.86)
    this.rimLight.target.position.set(-0.02, 0.15, 0.02)
    this.scene.add(this.rimLight, this.rimLight.target)

    this.candleLight = new THREE.PointLight('#ff9836', 0.95, 1.65, 2)
    this.candleLight.position.set(CANDLE_X, 0.225, CANDLE_Z)
    this.stage.add(this.candleLight)

    this.scene.add(this.stage)
    this.glassPivot.position.set(GLASS_X, 0, GLASS_Z)
    this.stage.add(this.glassPivot)

    this.buildBackdrop()
    this.buildTable()
    this.buildCrystalGlass()

    // Wine body inside `glassPivot` clipped by dynamic world-space `clipPlane`
    // Lower direct `specularIntensity` + higher `envMapIntensity` avoids point-light dots while keeping tall softbox ribbons!
    this.liquidMat = new THREE.MeshPhysicalMaterial({
      color: WINES.red.liquid,
      roughness: 0.045,
      metalness: 0,
      transmission: WINES.red.liquidTransmission,
      thickness: 0.068,
      attenuationColor: new THREE.Color(WINES.red.attenuation),
      attenuationDistance: 0.044,
      ior: 1.34,
      specularIntensity: 0.22,
      envMapIntensity: 1.55,
      clippingPlanes: [this.clipPlane],
      side: THREE.DoubleSide,
    })
    const liquidMesh = new THREE.Mesh(lathe(BOWL_WINE_PROFILE, 72), this.liquidMat)
    liquidMesh.renderOrder = 2
    this.glassPivot.add(liquidMesh)

    // Opaque integrated GLSL liquid surface (`transparent: false` so `transmissionRenderTarget`
    // captures concentric pour ripples, splash crown & meniscus right through the crystal glass wall!)
    this.waveOverlayMat = new THREE.ShaderMaterial({
      vertexShader: SURFACE_WAVE_VERT,
      fragmentShader: SURFACE_WAVE_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uPouring: { value: 0 },
        uSwirl: { value: 0 },
        uDeepWine: { value: new THREE.Color(WINES.red.liquid) },
        uMeniscus: { value: new THREE.Color(WINES.red.meniscus) },
        uHighlight: { value: new THREE.Color('#ffe8cf') },
      },
      transparent: false,
      side: THREE.DoubleSide,
    })
    const waveSurface = new THREE.Mesh(createSubdividedDiscGeometry(72, 28), this.waveOverlayMat)
    waveSurface.rotation.x = -Math.PI / 2
    waveSurface.position.y = 0.0002

    this.surfaceGroup.add(waveSurface)
    this.surfaceGroup.position.set(GLASS_X, FILL_MIN, GLASS_Z)
    this.surfaceGroup.renderOrder = 1
    this.stage.add(this.surfaceGroup)

    this.buildMicroBubbles()
    this.buildLuxuryBottles()
    this.stage.add(this.bottlePivot)

    this.stream = this.buildStream()
    this.stage.add(this.stream)
    this.buildDroplets()
    this.buildCork()
    this.buildCulinaryPairingDish()

    this.particles = this.buildAtmosphereParticles()
    this.stage.add(this.particles)

    this.spinTo = gsap.quickTo(this, 'spin', { duration: 0.55, ease: 'power3.out' })
    this.hoverXTo = gsap.quickTo(this, 'hoverX', { duration: 0.65, ease: 'power3.out' })
    this.hoverYTo = gsap.quickTo(this, 'hoverY', { duration: 0.65, ease: 'power3.out' })

    this.setWine('red', true)
    this.loadStudioHdrAndTableProps()
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (this.disposed) return
        this.labelRedrawers.forEach((fn) => fn())
        if (!this.running) this.tick()
      })
    }
    this.bindPointer()
    this.ro = new ResizeObserver(() => this.resize())
    this.ro.observe(container)
    this.resize()
    container.classList.add('is-loaded')
  }

  // --------------------------------------------------------- scene elements

  /**
   * Opaque full-frustum studio cyclorama (`transparent: false`):
   * Ensures Three.js's `transmissionRenderTarget` refracts warm amber cellar glow through our
   * Liquid Glass crystal stemware & Provence flint bottle while matching `#0e0d0b` at every edge.
   */
  private buildBackdrop() {
    this.backdropMat = new THREE.ShaderMaterial({
      vertexShader: BACKDROP_VERT,
      fragmentShader: BACKDROP_FRAG,
      uniforms: {
        uBaseColor: { value: new THREE.Color('#0e0d0b') },
        uAuraColor: { value: new THREE.Color(WINES.red.auraColor) },
        uGlow: { value: 0.9 },
      },
      transparent: false,
      toneMapped: false,
    })

    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.0), this.backdropMat)
    backdrop.position.set(0.01, 0.17, -0.64)
    this.scene.add(backdrop)
  }

  private buildTable() {
    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy())
    const walnutAlbedo = createWalnutWoodTexture(maxAniso)
    this.extraTextures.push(walnutAlbedo)

    const alphaMask = radialTexture(
      [
        [0, 'rgba(255,255,255,1)'],
        [0.42, 'rgba(255,255,255,0.94)'],
        [0.68, 'rgba(255,255,255,0.28)'],
        [0.88, 'rgba(255,255,255,0)'],
        [1, 'rgba(255,255,255,0)'],
      ],
      256,
    )
    this.extraTextures.push(alphaMask)

    this.tableMat = new THREE.MeshStandardMaterial({
      map: walnutAlbedo,
      color: '#bfa894',
      roughness: 0.5,
      metalness: 0.04,
      alphaMap: alphaMask,
      transparent: true,
      envMapIntensity: 0.62,
    })
    const table = new THREE.Mesh(new THREE.CircleGeometry(0.41, 112), this.tableMat)
    table.rotation.x = -Math.PI / 2
    table.scale.set(1.04, 0.8, 1)
    table.position.set(-0.014, 0, -0.008)
    table.receiveShadow = true
    this.stage.add(table)

    // Brushed brass sommelier coaster beneath the crystal stemware
    const brass = new THREE.MeshStandardMaterial({
      color: '#cfa866',
      metalness: 0.92,
      roughness: 0.25,
      envMapIntensity: 1.25,
    })
    const coaster = new THREE.Mesh(new THREE.RingGeometry(0.0435, 0.0472, 72), brass)
    coaster.rotation.x = -Math.PI / 2
    coaster.position.set(GLASS_X, 0.0006, GLASS_Z)
    this.stage.add(coaster)

    const shadowTex = radialTexture([
      [0, 'rgba(0,0,0,0.86)'],
      [0.55, 'rgba(0,0,0,0.34)'],
      [1, 'rgba(0,0,0,0)'],
    ])
    this.extraTextures.push(shadowTex)
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })

    const glassShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), shadowMat)
    glassShadow.rotation.x = -Math.PI / 2
    glassShadow.position.set(GLASS_X, 0.0008, GLASS_Z)
    this.stage.add(glassShadow)

    // Custom GLSL animated refractive wine caustics projected onto the walnut grain
    this.causticMat = new THREE.ShaderMaterial({
      vertexShader: CAUSTIC_VERT,
      fragmentShader: CAUSTIC_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uFill: { value: 0.04 },
        uSwirl: { value: 0 },
        uColor: { value: new THREE.Color(WINES.red.meniscus) },
        uDeepColor: { value: new THREE.Color(WINES.red.liquid) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const causticMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.155, 0.155), this.causticMat)
    causticMesh.rotation.x = -Math.PI / 2
    causticMesh.position.set(GLASS_X - 0.012, 0.0011, GLASS_Z + 0.01)
    this.stage.add(causticMesh)

    this.bottleShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.15), shadowMat.clone())
    this.bottleShadow.rotation.x = -Math.PI / 2
    this.bottleShadow.position.set(0.126, 0.0009, 0.01)
    this.stage.add(this.bottleShadow)
  }

  /**
   * Liquid Glass 3D Crystal Stemware:
   * Uses Three.js r187 `dispersion` + `iridescence` + `ior: 1.54` for genuine barium-crystal prismatic fire.
   */
  private buildCrystalGlass() {
    // Mip-0 optical clarity (`roughness: 0`, thin `0.0012` wall, minimal dispersion) so the pouring stream
    // and ripples inside the crystal glass stay 100% razor-sharp without chromatic/mipmap blur!
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      metalness: 0,
      roughness: 0.0,
      transmission: 0.99,
      thickness: 0.0012,
      ior: 1.48,
      dispersion: 0.03,
      iridescence: 0.04,
      iridescenceIOR: 1.3,
      iridescenceThicknessRange: [120, 380],
      attenuationColor: new THREE.Color('#fffaf2'),
      attenuationDistance: 0.9,
      specularIntensity: 1.0,
      specularColor: new THREE.Color('#fffcf7'),
      clearcoat: 1.0,
      clearcoatRoughness: 0.008,
      envMapIntensity: 1.52,
    })
    const glass = new THREE.Mesh(lathe(GLASS_PROFILE, 112), crystalMat)
    glass.renderOrder = 4
    this.glassPivot.add(glass)

    // Crisp studio silver-white lip & crystal foot catchlight rings (matching dialedcoffee's punchy glass rim!)
    const lipMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.04,
      metalness: 0.2,
      emissive: new THREE.Color('#fff9f0'),
      emissiveIntensity: 0.22,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      envMapIntensity: 2.2,
    })
    const lipHalo = new THREE.Mesh(new THREE.TorusGeometry(0.0387, 0.00052, 14, 96), lipMat)
    lipHalo.rotation.x = Math.PI / 2
    lipHalo.position.y = 0.2279
    lipHalo.renderOrder = 5
    this.glassPivot.add(lipHalo)

    const footHalo = new THREE.Mesh(new THREE.TorusGeometry(0.0398, 0.0007, 12, 96), lipMat)
    footHalo.rotation.x = Math.PI / 2
    footHalo.position.y = 0.0015
    footHalo.renderOrder = 5
    this.glassPivot.add(footHalo)
  }

  private buildMicroBubbles() {
    // Opaque pearl-specular micro-bubbles (`transparent: false`) so they refract sharply through crystal glass
    const bubbleGeo = new THREE.SphereGeometry(0.0012, 10, 10)
    const bubbleMat = new THREE.MeshStandardMaterial({
      color: '#fff4e6',
      roughness: 0.06,
      metalness: 0.08,
      emissive: new THREE.Color('#ffd8bc'),
      emissiveIntensity: 0.32,
      envMapIntensity: 1.8,
    })
    for (let i = 0; i < 18; i++) {
      const b = new THREE.Mesh(bubbleGeo, bubbleMat)
      b.visible = false
      this.bubblesGroup.add(b)
    }
    this.bubblesGroup.renderOrder = 1
    this.surfaceGroup.add(this.bubblesGroup)
  }

  private buildLuxuryBottles() {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy()

    ;(['red', 'rose', 'white'] as WineKind[]).forEach((kind) => {
      const spec = WINES[kind]
      const prof = BOTTLE_PROFILES[spec.shape]
      const group = new THREE.Group()
      group.position.y = -BOTTLE_PIVOT_Y

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: spec.glassColor,
        roughness: 0.03,
        metalness: 0,
        transmission: spec.glassTransmission,
        ior: 1.52,
        dispersion: kind === 'rose' ? 0.28 : 0.12,
        thickness: 0.016,
        attenuationColor: new THREE.Color(spec.glassAttenuation),
        attenuationDistance: spec.glassAttenuationDist,
        clearcoat: 1,
        clearcoatRoughness: 0.018,
        specularIntensity: 1.0,
        envMapIntensity: 1.58,
      })
      this.bottleGlassMats.push(glassMat)
      const glassBody = new THREE.Mesh(lathe(prof.glass, 96), glassMat)
      glassBody.castShadow = true
      glassBody.renderOrder = 2
      group.add(glassBody)

      const innerWineGeo = buildInnerWineGeometry(prof.glass)
      const innerWineMat = new THREE.MeshPhysicalMaterial({
        color: spec.liquid,
        roughness: 0.05,
        metalness: 0,
        transmission: spec.liquidTransmission * 0.82,
        thickness: 0.05,
        attenuationColor: new THREE.Color(spec.attenuation),
        attenuationDistance: 0.035,
        ior: 1.34,
        clippingPlanes: [this.bottleClipPlane],
        side: THREE.DoubleSide,
      })
      const innerWine = new THREE.Mesh(innerWineGeo, innerWineMat)
      innerWine.renderOrder = 1
      group.add(innerWine)

      const capH = 0.288 - prof.capsuleY
      const capGeo = new THREE.CylinderGeometry(0.0141, 0.0151, capH, 64, 1, false)
      const capMat = new THREE.MeshStandardMaterial({
        color: spec.capsuleColor,
        roughness: 0.32,
        metalness: 0.7,
        envMapIntensity: 1.3,
      })
      const capsule = new THREE.Mesh(capGeo, capMat)
      capsule.position.y = prof.capsuleY + capH / 2
      capsule.castShadow = true
      group.add(capsule)

      const goldMat = new THREE.MeshStandardMaterial({
        color: '#dcb76e',
        metalness: 0.93,
        roughness: 0.22,
        envMapIntensity: 1.5,
      })
      ;[prof.capsuleY + 0.0035, 0.2862].forEach((ry, idx) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(idx === 0 ? 0.0151 : 0.0142, 0.0008, 12, 64), goldMat)
        ring.rotation.x = Math.PI / 2
        ring.position.y = ry
        group.add(ring)
      })

      const darkBore = new THREE.Mesh(
        new THREE.CircleGeometry(0.0096, 32),
        new THREE.MeshBasicMaterial({ color: '#050203' }),
      )
      darkBore.rotation.x = -Math.PI / 2
      darkBore.position.y = 0.2965
      group.add(darkBore)

      const { albedo, foil, redraw: redrawFront } = createLuxuryLabelMaps(spec, maxAniso)
      this.extraTextures.push(albedo, foil)
      this.labelRedrawers.push(redrawFront)

      const [y0, y1] = prof.labelY
      const labelArc = Math.PI * 0.72
      const labelGeo = new THREE.CylinderGeometry(prof.labelR, prof.labelR, y1 - y0, 80, 1, true, -labelArc / 2, labelArc)

      // MeshPhysicalMaterial with near-zero dielectric `specularIntensity` + calibrated cotton reflectance (`#cfc8bc`):
      // Eliminates ACES highlight halation & white GGX glare over #000000 ink while keeping metallic gold foil gleaming!
      const labelMat = new THREE.MeshPhysicalMaterial({
        map: albedo,
        color: new THREE.Color('#cfc8bc'),
        roughnessMap: foil,
        metalnessMap: foil,
        roughness: 1.0,
        metalness: 1.0,
        specularIntensity: 0.04,
        envMapIntensity: 0.2,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
      const labelMesh = new THREE.Mesh(labelGeo, labelMat)
      labelMesh.position.y = (y0 + y1) / 2
      labelMesh.castShadow = true
      labelMesh.renderOrder = 3
      group.add(labelMesh)

      // 5. Rear Sommelier Tasting-Notes Label (revealed as the bottle spins 360° like Dialed Coffee!)
      const { tex: backAlbedo, redraw: redrawBack } = createBackLabelMap(spec, maxAniso)
      this.extraTextures.push(backAlbedo)
      this.labelRedrawers.push(redrawBack)
      const backArc = Math.PI * 0.58
      const backH = (y1 - y0) * 0.9
      const backGeo = new THREE.CylinderGeometry(
        prof.labelR,
        prof.labelR,
        backH,
        64,
        1,
        true,
        Math.PI - backArc / 2,
        backArc,
      )
      const backMat = new THREE.MeshPhysicalMaterial({
        map: backAlbedo,
        color: new THREE.Color('#cfc8bc'),
        roughness: 0.96,
        metalness: 0.0,
        specularIntensity: 0.04,
        envMapIntensity: 0.18,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
      const backMesh = new THREE.Mesh(backGeo, backMat)
      backMesh.position.y = (y0 + y1) / 2
      backMesh.renderOrder = 3
      group.add(backMesh)

      group.visible = kind === this.currentWine
      this.bottleModels[kind] = group
      this.bottlePivot.add(group)
    })
  }

  private buildCork() {
    const corkCanvas = document.createElement('canvas')
    corkCanvas.width = 256
    corkCanvas.height = 256
    const ctx = corkCanvas.getContext('2d')!
    ctx.fillStyle = '#b99366'
    ctx.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(86,56,28,0.36)' : 'rgba(220,186,140,0.26)'
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 5, 1 + Math.random() * 2.5)
    }
    ctx.save()
    ctx.translate(128, 118)
    ctx.fillStyle = 'rgba(48,28,14,0.68)'
    ctx.textAlign = 'center'
    ctx.font = '600 22px "Cormorant Garamond", serif'
    ctx.fillText('GRILLI · 2019', 0, 0)
    ctx.restore()

    const g = ctx.createLinearGradient(0, 188, 0, 256)
    g.addColorStop(0, 'rgba(74, 8, 20, 0)')
    g.addColorStop(1, 'rgba(74, 8, 20, 0.82)')
    ctx.fillStyle = g
    ctx.fillRect(0, 188, 256, 68)

    const corkTex = new THREE.CanvasTexture(corkCanvas)
    corkTex.colorSpace = THREE.SRGBColorSpace
    this.extraTextures.push(corkTex)
    const corkMat = new THREE.MeshStandardMaterial({ map: corkTex, roughness: 0.86, metalness: 0 })
    this.corkMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.0102, 0.0102, 0.044, 32), corkMat)
    this.corkMesh.castShadow = true
    this.corkMesh.receiveShadow = true
    this.corkGroup.add(this.corkMesh)
    this.corkGroup.position.set(0.032, 0.0105, 0.088)
    this.stage.add(this.corkGroup)
  }

  /**
   * Grilli "Charcoal & Wine" Pairing Dish resting on the scanned oak tasting board:
   * Hand-turned matte basalt coupe dish + mirror-gloss reduction jus + 2 charcoal-seared medallions
   * (Wagyu MB6 / Sea Bass / Atlantic Salmon) + fresh rosemary sprig + Maldon sea-salt crystals.
   */
  private buildCulinaryPairingDish() {
    ;(['red', 'rose', 'white'] as WineKind[]).forEach((k) => {
      const t = createSearedMedallionMaps(WINES[k])
      this.medallionTexByWine[k] = t
      this.extraTextures.push(t)
    })

    const dishGroup = new THREE.Group()
    // Sits centered on `wooden_cutting_board` (scale 0.34 -> top Y = 0.34 * 0.0413 = 0.0141m)
    dishGroup.position.set(BOARD_X + 0.004, 0.0142, BOARD_Z)
    dishGroup.rotation.y = 0.26

    // 1. Hand-turned matte-black basalt ceramic coupe plate
    const plateProfile: [number, number][] = [
      [0, 0.0],
      [0.035, 0.0],
      [0.041, 0.0034],
      [0.0428, 0.0072],
      [0.0408, 0.0076],
      [0.035, 0.0026],
      [0, 0.0022],
    ]
    const basaltMat = new THREE.MeshStandardMaterial({
      color: '#181615',
      roughness: 0.64,
      metalness: 0.08,
      envMapIntensity: 0.75,
    })
    const plate = new THREE.Mesh(lathe(plateProfile, 64), basaltMat)
    plate.castShadow = true
    plate.receiveShadow = true
    dishGroup.add(plate)

    // 2. Mirror-gloss reduction jus pool inside the basalt dish
    this.jusMat = new THREE.MeshPhysicalMaterial({
      color: WINES.red.jusColor,
      roughness: 0.035,
      metalness: 0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      ior: 1.38,
      envMapIntensity: 1.4,
    })
    const jusPool = new THREE.Mesh(new THREE.CircleGeometry(0.033, 48), this.jusMat)
    jusPool.rotation.x = -Math.PI / 2
    jusPool.position.y = 0.0026
    dishGroup.add(jusPool)

    // 3. Two organically sculpted charcoal-seared medallions with wet butter-glaze clearcoat
    const makeMedallionGeo = (rx: number, rz: number, depth: number) => {
      const shape = new THREE.Shape()
      const steps = 32
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2
        const org = 1 + 0.07 * Math.sin(a * 3 + 0.6) + 0.04 * Math.cos(a * 2)
        const x = Math.cos(a) * rx * org
        const y = Math.sin(a) * rz * org
        if (i === 0) shape.moveTo(x, y)
        else shape.lineTo(x, y)
      }
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelSegments: 5,
        steps: 1,
        bevelSize: 0.0026,
        bevelThickness: 0.0024,
      })
      geo.rotateX(-Math.PI / 2)
      // Normalize UVs across top/sides for clean procedural marbling & sear marks
      const pos = geo.attributes.position
      const uvs = geo.attributes.uv
      for (let i = 0; i < pos.count; i++) {
        uvs.setXY(i, pos.getX(i) / (rx * 2.3) + 0.5, pos.getZ(i) / (rz * 2.3) + 0.5)
      }
      return geo
    }

    const slices: { rx: number; rz: number; h: number; x: number; y: number; z: number; ry: number; rzRot: number }[] = [
      { rx: 0.0182, rz: 0.0124, h: 0.0062, x: -0.0065, y: 0.0028, z: 0.002, ry: 0.22, rzRot: 0.03 },
      { rx: 0.0168, rz: 0.0115, h: 0.0058, x: 0.0085, y: 0.0058, z: -0.003, ry: -0.34, rzRot: -0.15 },
    ]
    slices.forEach((cfg) => {
      const mat = new THREE.MeshPhysicalMaterial({
        map: this.medallionTexByWine.red!,
        bumpMap: this.medallionTexByWine.red!,
        bumpScale: 0.0009,
        roughness: 0.34,
        metalness: 0,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
        envMapIntensity: 1.15,
      })
      this.medallionMats.push(mat)
      const mesh = new THREE.Mesh(makeMedallionGeo(cfg.rx, cfg.rz, cfg.h), mat)
      mesh.position.set(cfg.x, cfg.y, cfg.z)
      mesh.rotation.set(0, cfg.ry, cfg.rzRot)
      mesh.castShadow = true
      mesh.receiveShadow = true
      dishGroup.add(mesh)
    })

    // 4. Fresh rosemary sprig + flaky sea-salt crystals atop the medallions
    const herbMat = new THREE.MeshStandardMaterial({ color: '#3b5728', roughness: 0.55 })
    const sprig = new THREE.Group()
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.00045, 0.0006, 0.032, 6), herbMat)
    stem.rotation.z = Math.PI / 2
    sprig.add(stem)
    const needleGeo = new THREE.ConeGeometry(0.0008, 0.0068, 5)
    for (let i = -4; i <= 4; i++) {
      const n1 = new THREE.Mesh(needleGeo, herbMat)
      n1.position.set(i * 0.0028, 0.0012, 0.0016)
      n1.rotation.set(0.65, 0, -0.45)
      const n2 = n1.clone()
      n2.position.z = -0.0016
      n2.rotation.x = -0.65
      sprig.add(n1, n2)
    }
    sprig.position.set(0.001, 0.0135, -0.001)
    sprig.rotation.set(0.08, 0.42, 0.12)
    dishGroup.add(sprig)

    const saltMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.08,
      transmission: 0.75,
      ior: 1.54,
    })
    const saltGeo = new THREE.OctahedronGeometry(0.00085, 0)
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Mesh(saltGeo, saltMat)
      s.position.set(-0.008 + i * 0.0038, 0.012 + (i % 2) * 0.0018, (i % 3 - 1) * 0.0025)
      s.rotation.set(i * 0.7, i * 1.1, 0)
      dishGroup.add(s)
    }

    this.stage.add(dishGroup)
  }

  private buildStream() {
    const start = new THREE.Vector3(GLASS_X + 0.006, 0.268, GLASS_Z)
    const mid = new THREE.Vector3(GLASS_X + 0.004, 0.21, GLASS_Z)
    const end = new THREE.Vector3(GLASS_X + 0.004, FILL_MIN, GLASS_Z)
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end)

    this.streamRig = createTaperedStreamGeometry(curve, 84, 20)
    this.streamRig.geo.setDrawRange(0, 0)

    // Opaque custom liquid shader (`transparent: false`, `transmission === 0`) guarantees `this.stream`
    // renders into `transmissionRenderTarget` and refracts vividly inside the transparent crystal bowl!
    this.streamMat = new THREE.ShaderMaterial({
      vertexShader: STREAM_VERT,
      fragmentShader: STREAM_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uCoreColor: { value: new THREE.Color(WINES.red.liquid) },
        uBrightColor: { value: new THREE.Color(WINES.red.streamBright) },
      },
      transparent: false,
    })
    const mesh = new THREE.Mesh(this.streamRig.geo, this.streamMat)
    mesh.castShadow = true
    mesh.renderOrder = 1
    return mesh
  }

  /**
   * Recomputes the live 3D gravity parabola from the bottle's exact lower pouring lip (`sx, sy, sz`)
   * down to the rising wine pool (`ex, ey, ez`) AND animates downward helical fluid waves at 60fps.
   */
  private updateDynamicStream(
    t: number,
    pouring: number,
    px: number,
    py: number,
    bz: number,
    tilt: number,
    level: number,
  ) {
    const { geo, tubularSegments, radialSegments } = this.streamRig
    const pos = geo.attributes.position as THREE.BufferAttribute
    const norm = geo.attributes.normal as THREE.BufferAttribute
    const pArr = pos.array as Float32Array
    const nArr = norm.array as Float32Array

    const sinT = Math.sin(tilt)
    const cosT = Math.cos(tilt)
    // Bottle neck direction & orthogonal lower-lip offset in stage space
    const ax = -sinT
    const ay = cosT
    const lx = -cosT
    const ly = -sinT

    // Start 5mm inside the dark bottle bore & curve smoothly along natural diagonal trajectory (zero kink at lip!)
    const lipDist = TARGET_MOUTH_Y - BOTTLE_PIVOT_Y - 0.005
    const sx = px + ax * lipDist + lx * 0.0092
    const sy = py + ay * lipDist + ly * 0.0092
    const sz = bz

    const ex = GLASS_X - 0.002
    const ey = Math.max(FILL_MIN - 0.002, level - 0.0015)
    const ez = GLASS_Z

    // Smooth diagonal-parabolic arc matching dialedcoffee.com's graceful pour curve
    const mx = THREE.MathUtils.lerp(sx, ex, 0.46) + ax * 0.008
    const my = THREE.MathUtils.lerp(sy, ey, 0.36)
    const mz = THREE.MathUtils.lerp(sz, ez, 0.5)

    for (let i = 0; i <= tubularSegments; i++) {
      const u = i / tubularSegments
      const omt = 1 - u
      const b0 = omt * omt
      const b1 = 2 * omt * u
      const b2 = u * u

      const cx = b0 * sx + b1 * mx + b2 * ex
      const cy = b0 * sy + b1 * my + b2 * ey
      const cz = b0 * sz + b1 * mz + b2 * ez

      let tx = 2 * omt * (mx - sx) + 2 * u * (ex - mx)
      let ty = 2 * omt * (my - sy) + 2 * u * (ey - my)
      let tz = 2 * omt * (mz - sz) + 2 * u * (ez - mz)
      const tLen = 1 / Math.max(1e-6, Math.hypot(tx, ty, tz))
      tx *= tLen
      ty *= tLen
      tz *= tLen

      let nx = ty
      let ny = -tx
      const nz = 0
      const nLen = 1 / Math.max(1e-6, Math.hypot(nx, ny, nz))
      nx *= nLen
      ny *= nLen

      const bx = ty * nz - tz * ny
      const by = tz * nx - tx * nz
      const bzFrame = tx * ny - ty * nx

      // Whisper-subtle natural liquid sway (0mm at lip & entry)
      const flutterEnv = Math.sin(u * Math.PI) * 0.00045 * pouring
      const ox = Math.sin(u * 10 - t * 12) * flutterEnv
      const oz = Math.cos(u * 8 - t * 10) * flutterEnv

      // Slender monotonic gravity taper (4.4mm at lip -> 2.7mm mid-air -> 1.9mm at entry; NO fat bulges!)
      const mouthFlare = Math.exp(-u * 22.0) * 0.0014
      const subtleRipple = 1 + 0.055 * Math.sin(u * 16.0 - t * 14.0) + 0.03 * Math.cos(u * 27.0 - t * 20.0)
      const baseR = (THREE.MathUtils.lerp(0.0038, 0.00195, Math.pow(u, 0.58)) + mouthFlare) * subtleRipple

      // Gentle Savart elliptical ribbon twist (1.18 : 0.84 ratio)
      const twist = u * 8.5 - t * 10.0
      const cosTw = Math.cos(twist)
      const sinTw = Math.sin(twist)
      const major = 1.18
      const minor = 0.84

      for (let j = 0; j <= radialSegments; j++) {
        const v = (j / radialSegments) * Math.PI * 2
        const cv = Math.cos(v)
        const sv = Math.sin(v)

        const exLocal = cv * major
        const eyLocal = sv * minor
        const nxLocal = cv / major
        const nyLocal = sv / minor

        const rx2 = exLocal * cosTw - eyLocal * sinTw
        const ry2 = exLocal * sinTw + eyLocal * cosTw
        const rnxLocal = nxLocal * cosTw - nyLocal * sinTw
        const rnyLocal = nxLocal * sinTw + nyLocal * cosTw

        let rnx = rnxLocal * nx + rnyLocal * bx
        let rny = rnxLocal * ny + rnyLocal * by
        let rnz = rnxLocal * nz + rnyLocal * bzFrame
        const inv = 1 / Math.max(1e-6, Math.hypot(rnx, rny, rnz))
        rnx *= inv
        rny *= inv
        rnz *= inv

        const pxOff = baseR * (rx2 * nx + ry2 * bx)
        const pyOff = baseR * (rx2 * ny + ry2 * by)
        const pzOff = baseR * (rx2 * nz + ry2 * bzFrame)

        const idx = (i * (radialSegments + 1) + j) * 3
        pArr[idx] = cx + ox + pxOff
        pArr[idx + 1] = cy + pyOff
        pArr[idx + 2] = cz + oz + pzOff
        nArr[idx] = rnx
        nArr[idx + 1] = rny
        nArr[idx + 2] = rnz
      }
    }
    pos.needsUpdate = true
    norm.needsUpdate = true
    geo.boundingSphere = null
  }

  private buildDroplets() {
    const geo = new THREE.SphereGeometry(0.0011, 10, 10)
    this.dropletMat = new THREE.MeshStandardMaterial({
      color: WINES.red.streamBright,
      roughness: 0.05,
      metalness: 0.05,
      emissive: new THREE.Color(WINES.red.liquid),
      emissiveIntensity: 0.3,
      envMapIntensity: 1.6,
    })
    for (let i = 0; i < 6; i++) {
      const d = new THREE.Mesh(geo, this.dropletMat)
      d.visible = false
      this.droplets.add(d)
    }
    this.droplets.position.set(GLASS_X, FILL_MIN, GLASS_Z)
    this.droplets.renderOrder = 1
    this.stage.add(this.droplets)
  }

  /**
   * Unified GPU `ShaderMaterial` Particle System:
   *  - 56 warm charcoal embers drifting through the scene
   *  - 28 delicate translucent steam/aroma wisps rising lazily from the seared pairing dish
   */
  private buildAtmosphereParticles() {
    const emberCount = 56
    const steamCount = 28
    const total = emberCount + steamCount

    const pos = new Float32Array(total * 3)
    const seed = new Float32Array(total)
    const speed = new Float32Array(total)
    const kind = new Float32Array(total)

    for (let i = 0; i < emberCount; i++) {
      const a = Math.random() * Math.PI * 2
      const r = 0.14 + Math.random() * 0.42
      pos[i * 3] = Math.cos(a) * r
      pos[i * 3 + 1] = Math.random() * 0.52
      pos[i * 3 + 2] = Math.sin(a) * r - 0.05
      seed[i] = Math.random()
      speed[i] = 0.55 + Math.random() * 0.85
      kind[i] = 0
    }

    for (let j = 0; j < steamCount; j++) {
      const idx = emberCount + j
      pos[idx * 3] = BOARD_X + (Math.random() - 0.5) * 0.032
      pos[idx * 3 + 1] = 0.028 + Math.random() * 0.008
      pos[idx * 3 + 2] = BOARD_Z + (Math.random() - 0.5) * 0.024
      seed[idx] = j / steamCount + Math.random() * 0.04
      speed[idx] = 0.65 + Math.random() * 0.45
      kind[idx] = 1
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speed, 1))
    geo.setAttribute('aKind', new THREE.BufferAttribute(kind, 1))

    const mat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: this.pixelRatio },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    return new THREE.Points(geo, mat)
  }

  // --------------------------------------------------------- async HDRI & PBR table props

  private loadStudioHdrAndTableProps() {
    const gltfLoader = new GLTFLoader()
    const texLoader = new THREE.TextureLoader()
    const hdrLoader = new HDRLoader()

    // 1. Upgrade studio PMREM with real photographic `brown_photostudio_02_1k.hdr` + softbox strips
    hdrLoader.load(
      'env/brown_photostudio_02_1k.hdr',
      (hdr) => {
        if (this.disposed) {
          hdr.dispose()
          return
        }
        hdr.mapping = THREE.EquirectangularReflectionMapping
        const richEnv = buildWineStudioEnv(this.renderer, hdr)
        hdr.dispose()
        const prev = this.envTex
        this.envTex = richEnv
        this.scene.environment = richEnv
        prev?.dispose()
        if (!this.running) this.tick()
      },
      undefined,
      () => {},
    )

    // 2. Scanned blown-glass micro-normal map onto our bottle glass materials
    texLoader.load(
      'models/wine_bottles_01/textures/wine_bottles_01_nor_gl_1k.jpg',
      (nor) => {
        if (this.disposed) {
          nor.dispose()
          return
        }
        nor.wrapS = nor.wrapT = THREE.RepeatWrapping
        nor.repeat.set(2, 2)
        this.extraTextures.push(nor)
        this.bottleGlassMats.forEach((m) => {
          m.normalMap = nor
          m.normalScale.set(0.04, 0.04)
          m.needsUpdate = true
        })
        if (!this.running) this.tick()
      },
      undefined,
      () => {},
    )

    // 3. Scanned artisan oak tasting board positioned in front-left foreground beneath the pairing dish
    gltfLoader.load(
      'models/wooden_cutting_board/wooden_cutting_board.gltf',
      (gltf) => {
        if (this.disposed) return
        const board = gltf.scene
        board.traverse((o) => {
          const m = o as THREE.Mesh
          if (!m.isMesh) return
          m.castShadow = true
          m.receiveShadow = true
          const mat = m.material as THREE.MeshStandardMaterial
          if (mat.normalMap && !this.tableMat.normalMap) {
            const nor = mat.normalMap.clone()
            const rough = mat.roughnessMap?.clone()
            nor.wrapS = nor.wrapT = THREE.RepeatWrapping
            nor.repeat.set(2.0, 2.0)
            nor.needsUpdate = true
            this.tableMat.normalMap = nor
            this.tableMat.normalScale.set(0.28, 0.28)
            if (rough) {
              rough.wrapS = rough.wrapT = THREE.RepeatWrapping
              rough.repeat.set(2.0, 2.0)
              rough.needsUpdate = true
              this.tableMat.roughnessMap = rough
            }
            this.tableMat.needsUpdate = true
          }
          mat.color.set('#6b4b32')
          mat.envMapIntensity = 0.72
        })
        board.scale.setScalar(0.34)
        board.position.set(BOARD_X, 0.0005, BOARD_Z)
        board.rotation.y = 0.26
        this.stage.add(board)
        if (!this.running) this.tick()
      },
      undefined,
      () => {},
    )

    // 4. Scanned 3-arm ornate brass candelabra crowned with 3 custom GLSL living flames + optical halos
    gltfLoader.load(
      'models/brass_candleholders/brass_candleholders.gltf',
      (gltf) => {
        if (this.disposed) return
        const holder = gltf.scene.getObjectByName('brass_candleholder_02') ?? gltf.scene.children[0]
        if (!holder) return
        holder.position.set(0, 0, 0)
        holder.scale.setScalar(0.55)

        holder.traverse((o) => {
          const m = o as THREE.Mesh
          if (!m.isMesh) return
          const mat = m.material as THREE.MeshStandardMaterial
          if (mat.name.includes('flame')) {
            // Hide tiny static GLTF cutout primitive; replaced below with living 3D GLSL flames
            m.visible = false
          } else if (mat.name.includes('candles')) {
            m.castShadow = true
            m.receiveShadow = true
            mat.color.set('#f5ecdc')
            mat.roughness = 0.42
            mat.emissive = new THREE.Color('#ff8c26')
            mat.emissiveIntensity = 0.16
          } else {
            m.castShadow = true
            m.receiveShadow = true
            mat.envMapIntensity = 1.3
          }
        })

        // Build sculpted 3D teardrop flame geometry + soft Mie-scattering glow sprite for all 3 wicks
        const flameProfile: [number, number][] = [
          [0, 0.0],
          [0.0046, 0.004],
          [0.0082, 0.011],
          [0.0074, 0.019],
          [0.0048, 0.027],
          [0.0021, 0.034],
          [0, 0.038],
        ]
        const flameGeo = lathe(flameProfile, 24)
        const wickGeo = new THREE.CylinderGeometry(0.001, 0.0012, 0.006, 6)
        const wickMat = new THREE.MeshStandardMaterial({
          color: '#1b130e',
          emissive: new THREE.Color('#ff5510'),
          emissiveIntensity: 0.9,
        })
        const haloTex = radialTexture([
          [0, 'rgba(255, 214, 145, 0.72)'],
          [0.32, 'rgba(255, 146, 48, 0.28)'],
          [0.7, 'rgba(255, 96, 20, 0.06)'],
          [1, 'rgba(0, 0, 0, 0)'],
        ])
        this.extraTextures.push(haloTex)

        CANDLE_WICKS.forEach(([wx, wy, wz], idx) => {
          const wick = new THREE.Mesh(wickGeo, wickMat)
          wick.position.set(wx, wy + 0.0015, wz)
          holder.add(wick)

          const uniforms = {
            uTime: { value: 0 },
            uPhase: { value: idx * 2.15 + 0.4 },
          }
          this.flameUniforms.push(uniforms)

          const fMat = new THREE.ShaderMaterial({
            vertexShader: FLAME_VERT,
            fragmentShader: FLAME_FRAG,
            uniforms,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
          })
          const flameMesh = new THREE.Mesh(flameGeo, fMat)
          flameMesh.position.set(wx, wy + 0.0025, wz)
          flameMesh.renderOrder = 6
          holder.add(flameMesh)

          const haloMat = new THREE.SpriteMaterial({
            map: haloTex,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            opacity: 0.78,
          })
          const halo = new THREE.Sprite(haloMat)
          halo.position.set(wx, wy + 0.02, wz)
          halo.scale.setScalar(0.095)
          halo.renderOrder = 5
          this.flameHalos.push(halo)
          holder.add(halo)
        })

        const wrap = new THREE.Group()
        wrap.position.set(CANDLE_X, 0, CANDLE_Z)
        wrap.rotation.y = 0.36
        wrap.add(holder)
        this.stage.add(wrap)
        if (!this.running) this.tick()
      },
      undefined,
      () => {},
    )
  }

  // ------------------------------------------------------------- public API

  setWine(kind: WineKind, immediate = false) {
    const changed = this.currentWine !== kind
    this.currentWine = kind
    const w = WINES[kind]
    const liquid = new THREE.Color(w.liquid)
    const bright = new THREE.Color(w.streamBright)
    const meniscus = new THREE.Color(w.meniscus)
    const atten = new THREE.Color(w.attenuation)
    const aura = new THREE.Color(w.auraColor)
    const jus = new THREE.Color(w.jusColor)
    const d = immediate ? 0 : 0.75

    const swapModels = () => {
      ;(['red', 'rose', 'white'] as WineKind[]).forEach((k) => {
        const model = this.bottleModels[k]
        if (model) model.visible = k === kind
      })
    }

    if (!immediate && changed && this.bottlePivot) {
      // Dialed Coffee signature 360° kinetic spin transition when switching flavors!
      gsap.to(this, {
        flavorSpin: this.flavorSpin + Math.PI * 2,
        duration: 0.92,
        ease: 'expo.out',
        overwrite: 'auto',
      })
      gsap.delayedCall(0.16, swapModels)
    } else {
      swapModels()
    }

    if (this.backdropMat) {
      gsap.to(this.backdropMat.uniforms.uAuraColor.value, { r: aura.r, g: aura.g, b: aura.b, duration: d, ease: 'power2.out' })
    }

    gsap.to(this.liquidMat.color, { r: liquid.r, g: liquid.g, b: liquid.b, duration: d, ease: 'power2.inOut' })
    gsap.to(this.liquidMat, { transmission: w.liquidTransmission, duration: d })
    gsap.to(this.liquidMat.attenuationColor, { r: atten.r, g: atten.g, b: atten.b, duration: d })

    gsap.to(this.waveOverlayMat.uniforms.uDeepWine.value, { r: liquid.r, g: liquid.g, b: liquid.b, duration: d })
    gsap.to(this.waveOverlayMat.uniforms.uMeniscus.value, { r: meniscus.r, g: meniscus.g, b: meniscus.b, duration: d })

    if (this.streamMat) {
      gsap.to(this.streamMat.uniforms.uCoreColor.value, { r: liquid.r, g: liquid.g, b: liquid.b, duration: d })
      gsap.to(this.streamMat.uniforms.uBrightColor.value, { r: bright.r, g: bright.g, b: bright.b, duration: d })
    }
    if (this.dropletMat) {
      gsap.to(this.dropletMat.color, { r: bright.r, g: bright.g, b: bright.b, duration: d })
      gsap.to(this.dropletMat.emissive, { r: liquid.r, g: liquid.g, b: liquid.b, duration: d })
    }
    if (this.causticMat) {
      gsap.to(this.causticMat.uniforms.uColor.value, { r: meniscus.r, g: meniscus.g, b: meniscus.b, duration: d })
      gsap.to(this.causticMat.uniforms.uDeepColor.value, { r: liquid.r, g: liquid.g, b: liquid.b, duration: d })
    }

    // Update culinary pairing dish jus reduction & seared medallion texture to match varietal
    if (this.jusMat) {
      gsap.to(this.jusMat.color, { r: jus.r, g: jus.g, b: jus.b, duration: d })
    }
    const medTex = this.medallionTexByWine[kind]
    if (medTex) {
      this.medallionMats.forEach((m) => {
        m.map = medTex
        m.bumpMap = medTex
        m.needsUpdate = true
      })
    }
  }

  /**
   * Smoothly transitions between full sommelier table framing (`table`), macro Liquid Glass stemware (`glass`),
   * and bespoke 2048px cotton-paper & gold-foil bottle inspection (`bottle`).
   */
  setCameraPreset(preset: CameraPreset) {
    gsap.to(this.camWeights, {
      glass: preset === 'glass' ? 1 : 0,
      bottle: preset === 'bottle' ? 1 : 0,
      duration: 0.95,
      ease: 'expo.out',
      overwrite: true,
    })
    if (preset === 'bottle') {
      this.spinTarget = -0.08
      this.spinTo(this.spinTarget)
    } else if (preset === 'glass') {
      this.spinTarget = -0.14
      this.spinTo(this.spinTarget)
    }
  }

  /**
   * Interactive sommelier glass swirl ("Lắc nhẹ bầu ly"):
   * Physically orbits the crystal stemware while driving centrifugal wine slosh, meniscus waves & ruby caustics.
   */
  /**
   * Real-time 60fps Dialed-style 360° Hero Spin -> Uncork -> Parabolic Pour -> Settle ("Rót thử"):
   */
  triggerDemoPour() {
    this.demoTl?.kill()
    this.tastingFloor = 0
    this.demoActive = true
    this.lastScrollSnap = { tilt: this.state.tilt, roll: this.state.roll, fill: this.state.fill }

    const d = this.demoState
    Object.assign(d, {
      tilt: -0.22,
      bankX: 0.06,
      roll: 0.08,
      px: 0.024,
      py: 0.204,
      bzOffset: 0.11,
      bScale: 1.05,
      corkOut: 0,
      tableReveal: 0.35,
      streamHead: 0,
      streamTail: 0,
      fill: 0.03,
      swirl: 0,
      camX: 0.012,
      camY: 0.218,
      camZ: 0.82,
      lookX: 0.01,
      lookY: 0.186,
      glow: 0.92,
    })

    this.demoTl = gsap
      .timeline()
      // Act I: Dialed-style 360° floating bottle spin + kinetic uncorking onto walnut table
      .to(d, { roll: Math.PI * 2 + 0.08, duration: 1.55, ease: 'power2.inOut' }, 0)
      .to(d, { corkOut: 1, duration: 1.25, ease: 'power2.inOut' }, 0.15)
      .to(d, { tilt: 0.22, bankX: -0.06, px: 0.094, py: 0.304, bzOffset: 0, bScale: 1, tableReveal: 1, duration: 1.15, ease: 'sine.inOut' }, 0.2)
      // Intimate dialedcoffee-style close-up zoom onto crystal glass + pouring bottle lip + braided liquid ribbon!
      .to(d, { camX: -0.006, camY: 0.206, camZ: 0.65, lookX: -0.02, lookY: 0.168, duration: 1.35, ease: 'sine.inOut' }, 0.45)
      .to(d, { tilt: 1.6, bankX: 0, duration: 0.72, ease: 'power2.inOut' }, 1.15)
      // Act II: Slender braided gravity stream curves smoothly into crystal glass
      .to(d, { streamHead: 1, duration: 0.2, ease: 'power1.in' }, 1.84)
      .to(d, { tilt: 1.7, px: 0.085, py: 0.298, duration: 1.75, ease: 'sine.inOut' }, 1.86)
      .to(d, { fill: 1, swirl: 0.55, glow: 1.24, duration: 1.75, ease: 'sine.inOut' }, 1.92)
      // Act III: Sommelier wrist-twist drip cut & pull back to reveal noble tabletop
      .to(d, { tilt: 1.32, roll: Math.PI * 2 + 0.26, duration: 0.26, ease: 'power2.in' }, 3.62)
      .to(d, { streamTail: 1, duration: 0.2, ease: 'power1.in' }, 3.66)
      .to(d, { tilt: 0, bankX: 0, px: 0.128, py: 0.18, roll: Math.PI * 2 + 0.08, swirl: 0.38, duration: 1.08, ease: 'sine.inOut' }, 3.84)
      .to(d, { camX: 0.01, camY: 0.226, camZ: 0.82, lookX: 0.002, lookY: 0.142, glow: 1.05, duration: 1.15, ease: 'sine.inOut' }, 3.86)
      .to(d, { swirl: 0, duration: 0.75, ease: 'sine.out' }, 4.7)
  }

  triggerSwirl() {
    this.swirlTween?.kill()
    this.swirlPhase = 0
    const curFill = this.demoActive ? this.demoState.fill : this.state.fill
    if (curFill < 0.45) {
      gsap.to(this, { tastingFloor: 0.72, duration: 0.5, ease: 'power2.out', overwrite: 'auto' })
    }
    this.swirlTween = gsap
      .timeline()
      .to(this, { manualSwirl: 1, duration: 0.36, ease: 'power2.out' }, 0)
      .to(this, { swirlPhase: Math.PI * 6, duration: 2.35, ease: 'sine.inOut' }, 0)
      .to(this, { manualSwirl: 0, duration: 1.15, ease: 'power3.out' }, 1.2)
  }

  start() {
    if (this.running || this.disposed) return
    this.running = true
    this.lastTime = performance.now()
    gsap.ticker.add(this.tick)
  }

  stop() {
    if (!this.running) return
    this.running = false
    gsap.ticker.remove(this.tick)
  }

  dispose() {
    this.stop()
    this.swirlTween?.kill()
    this.demoTl?.kill()
    this.disposed = true
    this.ro.disconnect()
    this.unbindPointer()
    this.envTex?.dispose()
    this.extraTextures.forEach((t) => t.dispose())
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh
      m.geometry?.dispose()
      const mat = m.material as THREE.Material | THREE.Material[] | undefined
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose())
      else mat?.dispose()
    })
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }

  // ---------------------------------------------------------------- per frame

  private tick = () => {
    const now = performance.now()
    const rawMs = now - this.lastTime
    const dt = Math.min(rawMs / 1000, 0.05)
    this.lastTime = now
    this.elapsed += dt
    this.adaptQuality(rawMs)

    // Hand back seamlessly from `Rót thử` cinema mode to scroll as soon as the user scrolls
    if (
      this.demoActive &&
      (Math.abs(this.state.tilt - this.lastScrollSnap.tilt) > 0.004 ||
        Math.abs(this.state.roll - this.lastScrollSnap.roll) > 0.008 ||
        Math.abs(this.state.fill - this.lastScrollSnap.fill) > 0.004)
    ) {
      this.demoTl?.kill()
      this.demoActive = false
      // Normalize 2π roll wrap so bottle glides to scroll angle without unwinding 360°
      const wraps = Math.round((this.state.roll - this.smooth.roll) / (Math.PI * 2))
      this.smooth.roll += wraps * Math.PI * 2
    }

    // Critically-damped 60fps exponential smoother eliminates discrete mouse-wheel stepping
    const raw = this.demoActive ? this.demoState : this.state
    const k = 1 - Math.exp(-15 * dt)
    const s = this.smooth
    s.tilt += (raw.tilt - s.tilt) * k
    s.bankX += (raw.bankX - s.bankX) * k
    s.roll += (raw.roll - s.roll) * k
    s.px += (raw.px - s.px) * k
    s.py += (raw.py - s.py) * k
    s.bzOffset += (raw.bzOffset - s.bzOffset) * k
    s.bScale += (raw.bScale - s.bScale) * k
    s.corkOut += (raw.corkOut - s.corkOut) * k
    s.tableReveal += (raw.tableReveal - s.tableReveal) * k
    s.streamHead += (raw.streamHead - s.streamHead) * Math.min(1, k * 1.45)
    s.streamTail += (raw.streamTail - s.streamTail) * Math.min(1, k * 1.45)
    s.fill += (raw.fill - s.fill) * k
    s.swirl += (raw.swirl - s.swirl) * k
    s.camX += (raw.camX - s.camX) * k
    s.camY += (raw.camY - s.camY) * k
    s.camZ += (raw.camZ - s.camZ) * k
    s.lookX += (raw.lookX - s.lookX) * k
    s.lookY += (raw.lookY - s.lookY) * k
    s.glow += (raw.glow - s.glow) * k
    const t = this.elapsed

    this.stage.rotation.y = this.spin + Math.sin(t * 0.42) * 0.014

    if (this.backdropMat) {
      this.backdropMat.uniforms.uGlow.value = s.glow
    }

    // Dialed-style Hero Float + 360° Axial Spin + Magnetic Cursor Tilt -> Sommelier Pour -> Upright Landing
    const pourBlend = THREE.MathUtils.smoothstep(s.tilt, 0.75, 1.62)
    const heroFloat = THREE.MathUtils.clamp(s.bzOffset / 0.11, 0, 1)
    const floatBob = Math.sin(t * 1.8) * 0.0045 * heroFloat
    const magRoll = this.hoverX * 0.14 * heroFloat
    const magBank = this.hoverY * 0.06 * heroFloat

    const bz = THREE.MathUtils.lerp(0.01, GLASS_Z, pourBlend) + s.bzOffset
    this.bottlePivot.position.set(s.px, s.py + floatBob, bz)
    this.bottlePivot.scale.setScalar(s.bScale)
    this.bottlePivot.rotation.order = 'ZYX'
    this.bottlePivot.rotation.set(s.bankX + magBank, s.roll + this.flavorSpin + magRoll, s.tilt)

    // World-horizontal gravity wine plane inside the bottle (stays 100% level with horizon even while tilted & spinning 360°!)
    const uprightBottleLevel = THREE.MathUtils.lerp(0.215, 0.165, s.fill)
    const tiltedMidLevel =
      this.bottlePivot.position.y +
      (uprightBottleLevel - BOTTLE_PIVOT_Y) * Math.cos(Math.abs(s.tilt)) * Math.cos(Math.abs(s.bankX))
    const mouthWorldY = this.bottlePivot.position.y + (TARGET_MOUTH_Y - BOTTLE_PIVOT_Y) * Math.cos(s.tilt)
    this.bottleClipPlane.constant = THREE.MathUtils.lerp(tiltedMidLevel, mouthWorldY + 0.03, pourBlend)

    // Kinetic 3D Uncorking Trajectory: starts seated in bottle neck (corkOut = 0), pops & arcs onto walnut table (corkOut = 1)
    if (this.corkMesh) {
      const c = THREE.MathUtils.clamp(s.corkOut, 0, 1)
      if (c >= 0.998) {
        this.corkGroup.position.set(0.032, 0.0105, 0.088)
        this.corkGroup.quaternion.copy(this.corkRestQuat)
      } else {
        const popOut = THREE.MathUtils.smoothstep(c, 0, 0.36) * 0.062
        const settle = THREE.MathUtils.smoothstep(c, 0.3, 1.0)
        // Neck-seated (-4mm so 18mm peeks out above glass lip) -> cleanly clears bore (+58mm) -> arcs to walnut table
        this.tmpBottleLook
          .set(0, (TARGET_MOUTH_Y - BOTTLE_PIVOT_Y - 0.004 + popOut) * s.bScale, 0)
          .applyQuaternion(this.bottlePivot.quaternion)
          .add(this.bottlePivot.position)
        const arcLift = Math.sin(settle * Math.PI) * 0.048
        this.corkGroup.position.set(
          THREE.MathUtils.lerp(this.tmpBottleLook.x, 0.032, settle),
          THREE.MathUtils.lerp(this.tmpBottleLook.y, 0.0105, settle) + arcLift,
          THREE.MathUtils.lerp(this.tmpBottleLook.z, 0.088, settle),
        )
        this.corkGroup.quaternion.copy(this.bottlePivot.quaternion).slerp(this.corkRestQuat, settle)
        if (settle > 0.01 && settle < 0.99) {
          this.corkSpinQuat.setFromAxisAngle(Y_AXIS, Math.sin(settle * Math.PI) * 1.8)
          this.corkGroup.quaternion.premultiply(this.corkSpinQuat)
        }
      }
    }

    this.bottleShadow.position.set(s.px, 0.0009, bz)
    ;(this.bottleShadow.material as THREE.MeshBasicMaterial).opacity =
      THREE.MathUtils.clamp(1 - (s.py - 0.18) * 5.2, 0.05, 0.88) * (1 - heroFloat * 0.65)

    // Physical crystal stemware orbital tilt during interactive sommelier swirl
    const pouring = Math.max(0, s.streamHead - s.streamTail)
    const activeSwirl = Math.min(1.35, s.swirl + this.manualSwirl * 1.1)
    const glassTiltX = Math.sin(this.swirlPhase) * 0.058 * this.manualSwirl
    const glassTiltZ = Math.cos(this.swirlPhase) * 0.058 * this.manualSwirl
    this.glassPivot.rotation.set(glassTiltX, 0, glassTiltZ)

    // Synchronized 3D liquid slosh plane (`clipPlane` + `surfaceGroup` move without 0.1mm seam!)
    if (pouring > 0.08 && this.tastingFloor > 0) {
      this.tastingFloor = Math.max(0, this.tastingFloor - dt * 1.8)
    }
    const effectiveFill = Math.max(s.fill, this.tastingFloor)
    const level = THREE.MathUtils.lerp(FILL_MIN, FILL_MAX, effectiveFill)
    const r = wineRadiusAt(level)

    // Surface center in `stage` space tracks tilted glass axis at height `level`
    this.tmpSurfaceStage.set(0, level, 0).applyEuler(this.glassPivot.rotation).add(this.glassPivot.position)

    // Centrifugal slosh normal in `stage` space (kept subtle while pouring so wine never climbs outside glass!)
    const sloshLag = this.swirlPhase - 0.85
    const sloshX =
      Math.cos(sloshLag) * 0.085 * this.manualSwirl +
      Math.cos(t * 7.2) * (pouring * 0.012 + s.swirl * 0.022)
    const sloshZ =
      Math.sin(sloshLag) * 0.085 * this.manualSwirl +
      Math.sin(t * 6.8) * (pouring * 0.012 + s.swirl * 0.022)

    this.tmpNormalUpStage.set(sloshX, 1, sloshZ).normalize()
    this.surfaceGroup.position.copy(this.tmpSurfaceStage)
    this.surfaceGroup.quaternion.setFromUnitVectors(UP_VEC, this.tmpNormalUpStage)
    // CRITICAL: uniform (r, r, r) scale so vertical wave height `h` scales in millimeters with bowl radius `r`!
    this.surfaceGroup.scale.set(r, r, r)
    this.surfaceGroup.visible = effectiveFill > 0.015

    // Transform slosh plane into world space (accounting for `stage.rotation.y`)
    this.tmpNormalDownWorld.copy(this.tmpNormalUpStage).negate().applyAxisAngle(Y_AXIS, this.stage.rotation.y)
    this.tmpSurfaceWorld.copy(this.tmpSurfaceStage).applyAxisAngle(Y_AXIS, this.stage.rotation.y)
    this.clipPlane.normal.copy(this.tmpNormalDownWorld)
    this.clipPlane.constant = -this.tmpNormalDownWorld.dot(this.tmpSurfaceWorld)

    // Update fluid surface wave & table caustic shaders
    this.waveOverlayMat.uniforms.uTime.value = t
    this.waveOverlayMat.uniforms.uPouring.value = pouring
    this.waveOverlayMat.uniforms.uSwirl.value = activeSwirl

    this.causticMat.uniforms.uTime.value = t
    this.causticMat.uniforms.uFill.value = effectiveFill
    this.causticMat.uniforms.uSwirl.value = activeSwirl

    // Micro-aeration bubbles along meniscus & impact plume
    const bubbleIntensity = Math.max(pouring, activeSwirl * 0.85)
    this.bubblesGroup.children.forEach((b, i) => {
      if (bubbleIntensity <= 0.08 || effectiveFill < 0.04) {
        b.visible = false
        return
      }
      b.visible = true
      const orbit = i < 10
      const ang = orbit
        ? (i / 10) * Math.PI * 2 + t * (1.2 + activeSwirl * 2.4)
        : i * 1.9 + t * 3.1
      const rad = orbit ? 0.88 + 0.06 * Math.sin(t * 3 + i) : 0.06 + ((t * 0.9 + i * 0.17) % 0.35)
      b.position.set(Math.cos(ang) * rad, 0.0009, Math.sin(ang) * rad)
      const sFactor = (0.65 + 0.35 * Math.sin(t * 5 + i)) * Math.min(1, bubbleIntensity * 1.1) / Math.max(0.025, r) * 0.028
      b.scale.setScalar(sFactor)
    })

    // Live dynamic parabolic stream locked 0.0mm to moving bottle lip & rising wine surface
    this.streamMat.uniforms.uTime.value = t
    const ring = this.streamRig.ringIndices
    const head = Math.floor((THREE.MathUtils.clamp(s.streamHead, 0, 1) * this.streamRig.totalIndices) / ring) * ring
    const tail = Math.floor((THREE.MathUtils.clamp(s.streamTail, 0, 1) * this.streamRig.totalIndices) / ring) * ring
    this.stream.geometry.setDrawRange(tail, Math.max(0, head - tail))
    this.stream.visible = head - tail > 0
    if (this.stream.visible) {
      this.updateDynamicStream(t, Math.max(0.35, pouring), s.px, s.py, bz, s.tilt, level)
    }

    // Tiny micro-beads strictly contained near the central stream entry inside the bowl
    this.droplets.position.set(GLASS_X - 0.002, level, GLASS_Z)
    this.droplets.children.forEach((child, i) => {
      if (pouring <= 0.12 || effectiveFill < 0.04) {
        child.visible = false
        return
      }
      child.visible = true
      const phase = (t * 4.0 + i * 0.34) % 1
      const ang = i * 2.1 + t * 1.6
      const rad = Math.min(r * 0.42, 0.002 + phase * 0.008)
      child.position.set(Math.cos(ang) * rad, Math.sin(phase * Math.PI) * 0.006 * pouring, Math.sin(ang) * rad)
      child.scale.setScalar((1 - phase * 0.55) * Math.min(1.0, pouring * 1.1))
    })

    // Living 3-wick candle flames + Mie-scattering halos + point light flicker
    const flicker = 0.88 + 0.12 * (Math.sin(t * 6.8) * 0.6 + Math.sin(t * 14.7 + 1.2) * 0.4)
    this.candleLight.intensity = (0.78 + s.glow * 0.36) * flicker
    for (let i = 0; i < this.flameUniforms.length; i++) {
      this.flameUniforms[i].uTime.value = t
    }
    for (let i = 0; i < this.flameHalos.length; i++) {
      const h = this.flameHalos[i]
      const pulse = 0.92 + 0.1 * Math.sin(t * 8.4 + i * 2.1)
      h.scale.setScalar(0.092 * pulse)
      ;(h.material as THREE.SpriteMaterial).opacity = 0.68 * pulse
    }

    // GPU curl-turbulence embers & culinary aroma steam
    this.particles.material.uniforms.uTime.value = t

    this.rimLight.intensity = 4.2 + s.glow * 2.4
    this.keyLight.intensity = 4.6 + s.glow * 1.4

    // Camera composition: blend ScrollTrigger choreography (`table`) with `glass` / `bottle` presets + hover parallax
    const aspect = this.camera.aspect
    const portraitBack = aspect < 1.05 ? 1 + (1.05 - aspect) * 0.72 : 1

    this.tmpCamPos.set(s.camX * portraitBack, s.camY, s.camZ * portraitBack)
    this.tmpLookPos.set(s.lookX, s.lookY, 0)

    if (this.camWeights.glass > 0.001) {
      this.tmpGlassCam.set(
        (GLASS_X + 0.022) * portraitBack,
        level + 0.052,
        GLASS_Z + 0.38 * portraitBack,
      )
      this.tmpGlassLook.set(GLASS_X - 0.004, level - 0.008, GLASS_Z)
      this.tmpCamPos.lerp(this.tmpGlassCam, this.camWeights.glass)
      this.tmpLookPos.lerp(this.tmpGlassLook, this.camWeights.glass)
    }

    if (this.camWeights.bottle > 0.001) {
      // Close-up sommelier label inspection centered directly on the portrait Grand Cru label
      this.tmpBottleLook.set(0, -0.068, 0).applyEuler(this.bottlePivot.rotation).add(this.bottlePivot.position)
      this.tmpBottleCam.set(
        this.tmpBottleLook.x * portraitBack,
        this.tmpBottleLook.y + 0.012,
        (this.tmpBottleLook.z + 0.35) * portraitBack,
      )
      this.tmpCamPos.lerp(this.tmpBottleCam, this.camWeights.bottle)
      this.tmpLookPos.lerp(this.tmpBottleLook, this.camWeights.bottle)
    }

    this.camera.position.set(
      this.tmpCamPos.x + this.hoverX * 0.018,
      this.tmpCamPos.y + this.hoverY * 0.012,
      this.tmpCamPos.z,
    )
    this.camera.lookAt(this.tmpLookPos)

    this.renderer.render(this.scene, this.camera)
  }

  // ---------------------------------------------------------------- helpers

  private frames = 0
  private activeFrameMs = 0
  private minPixelRatio = Math.max(1.35, Math.min(window.devicePixelRatio || 1, 1.5))
  private pixelRatio = Math.min(Math.max(window.devicePixelRatio || 1, 1.65), 2)
  private adaptQuality(rawMs: number) {
    // Ignore paused/backgrounded tab intervals (> 110ms) so switching tabs NEVER degrades canvas DPI!
    if (rawMs <= 0 || rawMs > 110) return
    this.frames++
    this.activeFrameMs += rawMs
    if (this.frames < 60) return
    const avg = this.activeFrameMs / this.frames
    this.frames = 0
    this.activeFrameMs = 0
    if (avg > 38 && this.pixelRatio > this.minPixelRatio) {
      this.pixelRatio = Math.max(this.minPixelRatio, this.pixelRatio - 0.25)
      this.renderer.setPixelRatio(this.pixelRatio)
      this.particles.material.uniforms.uPixelRatio.value = this.pixelRatio
      this.resize()
    }
  }

  private resize() {
    const w = this.container.clientWidth
    const h = this.container.clientHeight
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    if (!this.running) this.tick()
  }

  private onDown = (e: PointerEvent) => {
    this.dragging = true
    this.lastX = e.clientX
    this.renderer.domElement.setPointerCapture(e.pointerId)
    this.container.classList.add('is-dragging')
  }

  private onMove = (e: PointerEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      const nx = (e.clientX - rect.left) / rect.width - 0.5
      const ny = (e.clientY - rect.top) / rect.height - 0.5
      this.hoverXTo(nx * 2)
      this.hoverYTo(-ny * 2)
    }
    if (!this.dragging) return
    this.spinTarget = THREE.MathUtils.clamp(this.spinTarget + (e.clientX - this.lastX) * 0.009, -1.65, 1.35)
    this.spinTo(this.spinTarget)
    this.lastX = e.clientX
  }

  private onLeave = () => {
    if (!this.dragging) {
      this.hoverXTo(0)
      this.hoverYTo(0)
    }
  }

  private onUp = (e: PointerEvent) => {
    this.dragging = false
    this.container.classList.remove('is-dragging')
    if (this.renderer.domElement.hasPointerCapture(e.pointerId)) {
      this.renderer.domElement.releasePointerCapture(e.pointerId)
    }
  }

  private bindPointer() {
    const el = this.renderer.domElement
    el.addEventListener('pointerdown', this.onDown)
    el.addEventListener('pointermove', this.onMove)
    el.addEventListener('pointerleave', this.onLeave)
    el.addEventListener('pointerup', this.onUp)
    el.addEventListener('pointercancel', this.onUp)
  }

  private unbindPointer() {
    const el = this.renderer.domElement
    el.removeEventListener('pointerdown', this.onDown)
    el.removeEventListener('pointermove', this.onMove)
    el.removeEventListener('pointerleave', this.onLeave)
    el.removeEventListener('pointerup', this.onUp)
    el.removeEventListener('pointercancel', this.onUp)
  }

  rotateBy(rad: number) {
    this.spinTarget = THREE.MathUtils.clamp(this.spinTarget + rad, -1.65, 1.35)
    this.spinTo(this.spinTarget)
  }
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}
