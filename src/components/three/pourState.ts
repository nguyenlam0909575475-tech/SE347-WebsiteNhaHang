// Plain numeric state tweened by GSAP ScrollTrigger in Experience.tsx.
// Kept separate from PourScene.ts so the main bundle never imports Three.js eagerly.

export interface PourState {
  tilt: number // bottle Z rotation (rad): negative = heroic diagonal float, +1.7 = pouring over glass
  bankX: number // bottle X pitch/bank (rad) for Dialed-style 3D floating attitude
  roll: number // bottle axial Y spin (rad): sweeps a full 2π (360°) showing front & back labels!
  px: number // bottle pivot X (meters)
  py: number // bottle pivot Y (meters)
  bzOffset: number // bottle Z foreground boost (meters): brings bottle closer in Hero Spin Act I
  bScale: number // subtle hero scale boost in Act I (1.05 -> 1.0)
  corkOut: number // 0 = seated in bottle neck, 1 = pulled & resting on walnut table
  tableReveal: number // 0..1 smooth reveal/focus from hero floating bottle into full sommelier table
  streamHead: number // 0..1 leading tip of the wine stream
  streamTail: number // 0..1 trailing end leaving the bottle lip
  fill: number // 0..1 wine level inside the crystal bowl
  swirl: number // 0..1 surface swirl / ripple intensity
  camX: number
  camY: number
  camZ: number
  lookX: number
  lookY: number
  glow: number // rim + candle warmth multiplier
}

export type WineKind = 'red' | 'rose' | 'white'

export type CameraPreset = 'table' | 'glass' | 'bottle'

/**
 * Initial Act I Hero Pose (inspired by dialedcoffee.com / 3D beverage can showcases):
 * The wine bottle floats prominently front-and-center at an iconic -14° diagonal tilt,
 * cork poised in the neck, glistening with cellar dewdrops, ready to spin 360° & uncork on scroll!
 */
export const createPourState = (): PourState => ({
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
