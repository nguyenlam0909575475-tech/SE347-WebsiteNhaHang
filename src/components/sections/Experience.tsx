import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { experiences } from '../../data/content'
import { gsap, ScrollTrigger, SplitText, useGSAP, MQ, prefersReducedMotion } from '../../lib/gsap'
import { scrollToTarget } from '../../lib/scroll'
import { prefillReservation } from '../../lib/events'
import type { PourScene } from '../three/PourScene'
import { createPourState, type WineKind } from '../three/pourState'
import SectionHead from '../ui/SectionHead'
import { IconDrag } from '../ui/Icons'

const wineOptions: {
  id: WineKind
  label: string
  vintage: string
  tempTitle: string
  tempText: string
  pair: string
}[] = [
  {
    id: 'red',
    label: 'Vang đỏ',
    vintage: 'Château L’Orme · Bordeaux 2019',
    tempTitle: 'Rót chậm ở 16 – 18°C',
    tempText:
      'Rót vừa một phần ba bầu ly pha lê để rượu tiếp xúc với không khí, mở dần hương mận chín và gỗ sồi Pháp.',
    pair: 'Thăn bò Wagyu nướng than nhãn, sốt tiêu xanh Phú Quốc',
  },
  {
    id: 'rose',
    label: 'Vang hồng',
    vintage: 'Domaine d’Étoile · Provence 2022',
    tempTitle: 'Giữ mát ở 10 – 12°C',
    tempText:
      'Giữ lạnh vừa tới để sắc hồng trong trẻo, vị thanh của bưởi đào làm dịu đi vị đậm đà của các món nướng than.',
    pair: 'Cá chẽm nướng vỉ gang, sốt cà chua bi nấu thì là',
  },
  {
    id: 'white',
    label: 'Vang trắng',
    vintage: 'Clos Sainte-Odile · Alsace 2021',
    tempTitle: 'Ướp lạnh ở 8 – 10°C',
    tempText:
      'Giữ trong xô đá suốt bữa ăn để trọn vị chua thanh của táo xanh và hậu vị khoáng mát lành.',
    pair: 'Cá hồi Na Uy áp chảo, sốt bơ chanh dây Lâm Đồng',
  },
]

/**
 * Pinned Three.js + ScrollTrigger showcase:
 * Scrolling lifts the bespoke Bordeaux/Burgundy/Alsace bottle, tilts it over the
 * Liquid Glass crystal stemware, pours a flowing helical gravity stream with GLSL caustics,
 * and returns smoothly beside a 3-wick flickering brass candelabra & charcoal-seared pairing dish.
 */
export default function Experience() {
  const root = useRef<HTMLElement>(null)
  const canvasWrap = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<PourScene | null>(null)
  const state = useRef(createPourState())
  const [wine, setWine] = useState<WineKind>('red')
  const [stepIdx, setStepIdx] = useState(0)
  const [noWebGL, setNoWebGL] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const expTilts = useRef<{ rx: gsap.QuickToFunc; ry: gsap.QuickToFunc }[]>([])

  const current = wineOptions.find((w) => w.id === wine)!

  const steps = [
    {
      tag: 'Mở vang',
      title: 'Ướp đúng nhiệt & mở nút tại bàn',
      text: 'Mỗi chai vang được giữ trong tủ ủ hai vùng nhiệt độ và đưa ra bàn đúng độ mát trước khi mở nút bần.',
    },
    {
      tag: 'Rót rượu',
      title: current.tempTitle,
      text: current.tempText,
    },
    {
      tag: 'Thưởng thức',
      title: 'Dùng kèm món nướng vừa rời lửa',
      text: 'Nhấp từng ngụm chậm rãi cùng lát thăn bò hay hải sản nóng hổi để vị vang êm tôn thêm vị ngọt tự nhiên của thịt.',
    },
  ]

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const s = state.current
      const stepsEl = q('.pour-step')
      const mm = gsap.matchMedia()

      const build = (tl: gsap.core.Timeline) => {
        gsap.set(stepsEl[0], { autoAlpha: 1, y: 0 })
        gsap.set(stepsEl.slice(1), { autoAlpha: 0, y: 20 })

        tl
          // Act I (Dialed Coffee / Beverage Showcase style):
          // Floating foreground bottle spins a full 360° showing front & back labels + cellar dewdrops while uncorking!
          .to(s, { roll: Math.PI * 2 + 0.08, duration: 1.55, ease: 'power2.inOut' }, 0)
          .to(s, { corkOut: 1, duration: 1.25, ease: 'power2.inOut' }, 0.12)
          .to(
            s,
            {
              tilt: 0.28,
              bankX: -0.06,
              px: 0.094,
              py: 0.304,
              bzOffset: 0,
              bScale: 1,
              tableReveal: 1,
              duration: 1.2,
              ease: 'sine.inOut',
            },
            0.18,
          )
          // Intimate dialedcoffee-style close-up framing on crystal glass + pouring bottle neck + braided liquid ribbon!
          .to(s, { camX: -0.006, camY: 0.206, camZ: 0.65, lookX: -0.02, lookY: 0.168, duration: 1.35, ease: 'sine.inOut' }, 0.45)
          .to(s, { tilt: 1.6, bankX: 0, duration: 0.68, ease: 'power2.inOut' }, 1.16)

          // Act II: Slender braided gravity stream curves smoothly into crystal glass
          .addLabel('pour', 1.84)
          .to(stepsEl[0], { autoAlpha: 0, y: -18, duration: 0.24, ease: 'power2.in' }, 'pour-=0.14')
          .to(stepsEl[1], { autoAlpha: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 'pour+=0.06')
          .to(s, { streamHead: 1, duration: 0.2, ease: 'power1.in' }, 'pour')
          .to(s, { tilt: 1.7, px: 0.085, py: 0.298, duration: 1.75, ease: 'sine.inOut' }, 'pour+=0.02')
          .to(s, { fill: 1, glow: 1.24, swirl: 0.55, duration: 1.75, ease: 'sine.inOut' }, 'pour+=0.08')

          // Act III: Classic sommelier wrist-twist drip cut & pull back to reveal noble tabletop
          .addLabel('poured', 3.62)
          .to(s, { tilt: 1.32, roll: Math.PI * 2 + 0.26, duration: 0.26, ease: 'power2.in' }, 'poured')
          .to(s, { streamTail: 1, duration: 0.2, ease: 'power1.in' }, 'poured+=0.04')
          .to(
            s,
            {
              tilt: 0,
              bankX: 0,
              py: 0.18,
              px: 0.128,
              roll: Math.PI * 2 + 0.08,
              swirl: 0.38,
              duration: 1.08,
              ease: 'sine.inOut',
            },
            'poured+=0.26',
          )
          .to(s, { camX: 0.01, camY: 0.226, camZ: 0.82, lookX: 0.002, lookY: 0.142, glow: 1.05, duration: 1.15, ease: 'sine.inOut' }, 'poured+=0.28')
          .to(stepsEl[1], { autoAlpha: 0, y: -18, duration: 0.24, ease: 'power2.in' }, 'poured+=0.28')
          .to(stepsEl[2], { autoAlpha: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 'poured+=0.48')
          .to(s, { swirl: 0, duration: 0.65, ease: 'sine.out' }, 'poured+=0.98')

        return tl
      }

      mm.add(MQ.desktop, () => {
        const tl = build(
          gsap.timeline({
            scrollTrigger: {
              trigger: q('.pour-pin')[0],
              start: 'top top',
              end: () => `+=${window.innerHeight * 3.1}`,
              pin: true,
              scrub: 0.28,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                gsap.set(q('.pour-rail-fill'), { scaleY: self.progress })
                const nextIdx = self.progress < 0.34 ? 0 : self.progress < 0.74 ? 1 : 2
                setStepIdx((prev) => (prev === nextIdx ? prev : nextIdx))
              },
            },
          }),
        )
        return () => tl.kill()
      })

      mm.add(MQ.mobile, () => {
        const tl = build(gsap.timeline({ paused: true }))
        ScrollTrigger.create({
          trigger: q('.pour-pin')[0],
          start: 'top 58%',
          once: true,
          onEnter: () => {
            tl.play()
            gsap.to(q('.pour-rail-fill'), { scaleY: 1, duration: tl.duration(), ease: 'none' })
          },
        })
      })

      mm.add(MQ.reduced, () => {
        Object.assign(s, {
          fill: 1,
          tilt: 0,
          bankX: 0,
          roll: 0.08,
          px: 0.128,
          py: 0.18,
          bzOffset: 0,
          bScale: 1,
          corkOut: 1,
          tableReveal: 1,
          camX: 0.01,
          camY: 0.228,
          camZ: 0.84,
          lookX: 0.002,
          lookY: 0.142,
          glow: 1,
        })
        gsap.set(stepsEl[0], { autoAlpha: 0 })
        gsap.set(stepsEl[1], { autoAlpha: 0 })
        gsap.set(stepsEl[2], { autoAlpha: 1, y: 0 })
      })

      mm.add(MQ.motion, () => {
        const expHeadSplit = SplitText.create(q('#exp-list-title')[0], {
          type: 'lines',
          mask: 'lines',
          linesClass: 'split-line',
        })

        gsap
          .timeline({ scrollTrigger: { trigger: q('.exp-list .section-head')[0], start: 'top 82%', once: true } })
          .from(q('.exp-list .section-subtitle'), { y: 14, autoAlpha: 0, duration: 0.55, ease: 'power3.out' })
          .from(expHeadSplit.lines, { yPercent: 112, autoAlpha: 0, duration: 0.85, ease: 'expo.out' }, 0.08)
          .from(q('.exp-list .section-head .section-text'), { y: 16, autoAlpha: 0, duration: 0.65, ease: 'power3.out' }, 0.22)

        const cards = q('.exp-card') as HTMLElement[]
        gsap
          .timeline({ scrollTrigger: { trigger: q('.exp-grid')[0], start: 'top 82%', once: true } })
          .fromTo(
            cards,
            { y: 50, autoAlpha: 0, clipPath: 'inset(14% 0% 0% 0%)' },
            {
              y: 0,
              autoAlpha: 1,
              clipPath: 'inset(0% 0% 0% 0%)',
              stagger: 0.11,
              duration: 0.95,
              ease: 'expo.out',
              clearProps: 'clipPath',
            },
          )
          .from(
            q('.exp-media img'),
            { scale: 1.18, stagger: 0.11, duration: 1.25, ease: 'expo.out', clearProps: 'transform' },
            0.04,
          )
          .from(
            q('.exp-meta'),
            { y: -12, autoAlpha: 0, stagger: 0.11, duration: 0.55, ease: 'power3.out' },
            0.35,
          )

        // Subtle inner-photo depth parallax while scrolling past the 4 experience cards
        gsap.fromTo(
          q('.exp-media-parallax'),
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: { trigger: q('.exp-grid')[0], start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )

        // Smooth 3D tilt per card via gsap.quickTo
        expTilts.current = cards.map((card) => {
          gsap.set(card, { transformPerspective: 950 })
          return {
            rx: gsap.quickTo(card, 'rotationX', { duration: 0.45, ease: 'power3.out' }),
            ry: gsap.quickTo(card, 'rotationY', { duration: 0.45, ease: 'power3.out' }),
          }
        })

        return () => {
          expHeadSplit.revert()
          expTilts.current = []
        }
      })
    },
    { scope: root },
  )

  const wineRef = useRef<WineKind>(wine)
  wineRef.current = wine

  useEffect(() => {
    const wrap = canvasWrap.current
    if (!wrap) return
    let scene: PourScene | null = null
    let cancelled = false
    let visibleObs: IntersectionObserver | null = null

    const mountScene = (SceneCtor: typeof PourScene) => {
      visibleObs?.disconnect()
      scene?.dispose()
      wrap.querySelectorAll('canvas').forEach((c) => c.remove())
      scene = new SceneCtor(wrap, state.current)
      scene.setWine(wineRef.current, true)
      sceneRef.current = scene
      setLoaded(true)
      visibleObs = new IntersectionObserver(
        ([e]) => (e.isIntersecting ? scene?.start() : scene?.stop()),
        { rootMargin: '250px' },
      )
      visibleObs.observe(wrap)
    }

    const init = async () => {
      try {
        const mod = await import('../three/PourScene')
        if (cancelled) return
        if (!mod.webglAvailable()) {
          setNoWebGL(true)
          return
        }
        mountScene(mod.PourScene)
      } catch (err) {
        console.error('[PourScene init error]', err)
        setNoWebGL(true)
      }
    }

    if (import.meta.hot) {
      import.meta.hot.accept('../three/PourScene', (newMod) => {
        if (cancelled || !newMod) return
        mountScene((newMod as unknown as { PourScene: typeof PourScene }).PourScene)
      })
    }

    let started = false
    const startOnce = () => {
      if (started) return
      started = true
      loadObs.disconnect()
      window.clearTimeout(idleTimer)
      void init()
    }

    const loadObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) startOnce()
      },
      { rootMargin: '2200px 0px' },
    )
    loadObs.observe(wrap)

    const idleTimer = window.setTimeout(startOnce, 1600)

    return () => {
      cancelled = true
      window.clearTimeout(idleTimer)
      loadObs.disconnect()
      visibleObs?.disconnect()
      scene?.dispose()
      sceneRef.current = null
    }
  }, [])

  const chooseWine = (w: WineKind) => {
    setWine(w)
    sceneRef.current?.setWine(w, prefersReducedMotion())
  }

  const handleDemoPour = () => {
    sceneRef.current?.setCameraPreset('table')
    sceneRef.current?.triggerDemoPour()
  }

  const onExpCardMove = (idx: number, e: PointerEvent<HTMLLIElement>) => {
    const t = expTilts.current[idx]
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--ex', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--ey', `${e.clientY - r.top}px`)
    if (!t || prefersReducedMotion()) return
    const nx = (e.clientX - r.left) / r.width - 0.5
    const ny = (e.clientY - r.top) / r.height - 0.5
    t.ry(nx * 8)
    t.rx(-ny * 7)
  }

  const onExpCardLeave = (idx: number) => {
    const t = expTilts.current[idx]
    if (!t) return
    t.rx(0)
    t.ry(0)
  }

  const reserveExperience = (id: string, title: string) => {
    prefillReservation({
      experience: title,
      area: id === 'private' ? 'private' : id === 'acoustic' ? 'balcony' : 'indoor',
      guests: id === 'private' ? 8 : 2,
    })
    scrollToTarget('reservation')
  }

  return (
    <section ref={root} id="experience" className="experience" aria-labelledby="experience-title">
      <div className="pour-pin">
        <div className="container pour-grid">
          <div className="pour-copy">
            <SectionHead
              subtitle="Thưởng vang tại bàn"
              title={<span id="experience-title">Một ly vang trọn vị bắt đầu từ nhịp rót</span>}
              align="left"
            />

            <div className="pour-stepper-wrap">
              <div className="pour-rail" aria-hidden="true">
                <span className="pour-rail-fill" />
                {steps.map((_, i) => (
                  <span key={i} className={`pour-rail-dot ${stepIdx >= i ? 'is-on' : ''}`} />
                ))}
              </div>

              <div className="pour-steps" aria-live="polite">
                {steps.map((s, i) => (
                  <div className="pour-step" key={i}>
                    <span className="pour-step-num">
                      0{i + 1} · {s.tag}
                    </span>
                    <h3 className="title-2">{s.title}</h3>
                    <p className="section-text">{s.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pour-wines">
              <div className="pour-wines-head">
                <span className="pour-wines-eyebrow">Chọn dòng vang thử vị</span>
                <div className="pour-wine-btns" role="radiogroup" aria-label="Loại vang">
                  {wineOptions.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      role="radio"
                      aria-checked={wine === w.id}
                      className={`pour-wine-pill wine-${w.id} ${wine === w.id ? 'is-active' : ''}`}
                      onClick={() => chooseWine(w.id)}
                    >
                      <span className="wine-dot" aria-hidden="true" />
                      <span>{w.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pour-pairing-card" key={current.id}>
                <p className="pour-vintage">{current.vintage}</p>
                <p className="pour-pair">
                  <span className="pour-pair-label">Dùng kèm:</span> {current.pair}
                </p>
              </div>
            </div>
          </div>

          <div className="pour-stage">
            <div
              ref={canvasWrap}
              className={`pour-canvas-wrap ${loaded ? 'is-loaded' : ''}`}
              aria-label="Không gian 3D bàn tiệc với chai vang, ly pha lê, chân nến đồng 3 ngọn và đĩa nướng trên thớt gỗ sồi — kéo ngang để xoay góc nhìn"
              role="img"
            >
              {noWebGL && <img src="images/exp-chef-table.webp?v=4" alt="Không gian thưởng vang tại Grilli" className="img-cover pour-fallback" />}
            </div>
            {!noWebGL && (
              <div className="pour-minimal-bar">
                <span className="pour-drag-cue">
                  <IconDrag size={14} /> Kéo ngang để xoay góc nhìn
                </span>
                <span className="pour-cue-dot" aria-hidden="true" />
                <button type="button" className="pour-replay-link" onClick={handleDemoPour}>
                  Xem lại nhịp rót
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div id="seating" className="section exp-list">
        <div className="container">
          <SectionHead
            subtitle="Chỗ ngồi theo dịp hẹn"
            title={<span id="exp-list-title">Ba góc ngồi cho từng buổi tối</span>}
            text="Tùy buổi hẹn hai người, bữa cơm gia đình hay tiệc chiêu đãi đối tác, bạn có thể chọn trước góc ngồi ưng ý khi đặt bàn."
          />
          <ul id="chef-table" className="exp-grid">
            {experiences.map((e, idx) => (
              <li
                key={e.id}
                className="exp-card"
                onPointerMove={(ev) => onExpCardMove(idx, ev)}
                onPointerLeave={() => onExpCardLeave(idx)}
              >
                <span className="exp-card-bar" aria-hidden="true" />
                <figure className="exp-media img-holder has-shine">
                  <div className="exp-media-parallax">
                    <img src={e.image} width="1000" height="750" loading="lazy" alt={e.title} className="img-cover" />
                  </div>
                </figure>
                <span className="exp-meta label-2">{e.meta}</span>
                <div className="exp-body">
                  <h3 className="title-2 exp-card-title">{e.title}</h3>
                  <p className="body-4 exp-text">{e.text}</p>
                  <div className="exp-foot">
                    <span className="exp-capacity">{e.capacity}</span>
                    <button type="button" className="exp-cta-btn" onClick={() => reserveExperience(e.id, e.title)}>
                      <span>{e.cta}</span>
                      <span className="exp-cta-arrow" aria-hidden="true">
                        ›
                      </span>
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
