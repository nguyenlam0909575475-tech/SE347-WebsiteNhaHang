import { useRef, useState } from 'react'
import { signatureDishes } from '../../data/content'
import { formatPriceFull } from '../../data/menu'
import { gsap, SplitText, useGSAP, MQ, prefersReducedMotion } from '../../lib/gsap'
import { getLenis } from '../../lib/scroll'
import { openMenuItem } from '../../lib/events'
import { IconArrowRight, IconWine } from '../ui/Icons'
import SaveDishButton from '../ui/SaveDishButton'

const ARC_R = 118
const ARC_CIRC = 2 * Math.PI * ARC_R

// The margins use normal page scroll. Only the center can advance the dish timeline.
function bindDishWheel(section: HTMLElement, advance: (delta: number) => boolean, settle: () => void) {
  const text = section.querySelector<HTMLElement>('.sig-copy-stack')!
  const plate = section.querySelector<HTMLElement>('.sig-plate-box')!

  function onWheel(event: WheelEvent) {
    const lenis = getLenis()
    if (!lenis || lenis.isStopped || lenis.isLocked || event.defaultPrevented || event.ctrlKey || event.metaKey ||
        event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return

    if (event.clientX < text.getBoundingClientRect().left || event.clientX > plate.getBoundingClientRect().right) {
      settle()
      return
    }

    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
    const delta = event.deltaY * unit * lenis.options.wheelMultiplier
    const top = Math.round(section.getBoundingClientRect().top + window.scrollY)
    const distance = top - lenis.targetScroll
    // SplitText releases its lines above us after a navigation jump. Allow for
    // that small layout shift, then realign the scene on the first wheel event.
    const aligned = Math.abs(distance) <= 12
    if (!aligned && (distance * delta < 0 || Math.abs(distance) > Math.abs(delta))) return
    if (!advance(aligned ? delta : delta - distance)) return

    event.preventDefault()
    event.stopPropagation()
    if (distance) lenis.scrollTo(top, { programmatic: false, lerp: lenis.options.lerp })
  }

  section.addEventListener('wheel', onWheel, { passive: false })
  return () => section.removeEventListener('wheel', onWheel)
}

/**
 * Signature dishes showcase:
 * - Perfectly concentric double-ring plate stage (SVG progress arc + diamond compass ring + circular dish stack)
 * - Clean 3-row layout (Header / Active Dish Copy + Plate / 4-column Bottom Dish Selector) so price & CTA
 *   never collide with navigation at any viewport height.
 */
export default function Signature() {
  const root = useRef<HTMLElement>(null)
  const selectDesktop = useRef<((index: number) => void) | null>(null)
  const [active, setActive] = useState(0)
  const n = signatureDishes.length

  const { contextSafe } = useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      mm.add(MQ.motion, () => {
        const headSplit = SplitText.create(q('#signature-title')[0], { type: 'lines', mask: 'lines' })
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: 'top 78%', once: true } })
          .from(q('.sig-head .section-subtitle, .sig-scroll-hint'), { y: 14, autoAlpha: 0, duration: 0.6, ease: 'power3.out' })
          .from(headSplit.lines, { yPercent: 110, autoAlpha: 0, stagger: 0.1, duration: 0.85, ease: 'expo.out' }, 0.1)

        // Reveal the wrappers once, independently of the timeline that switches dishes.
        const copy = q('.sig-copy-stack')[0]
        gsap.from(copy, {
          y: 22,
          autoAlpha: 0,
          duration: 1.05,
          ease: 'sine.out',
          scrollTrigger: { trigger: copy, start: 'top 87%', once: true },
        })
        gsap.from(q('.sig-plate-box'), {
          scale: 0.92,
          autoAlpha: 0,
          duration: 1.15,
          ease: 'sine.out',
          scrollTrigger: { trigger: q('.sig-plate-col')[0], start: 'top 87%', once: true },
        })
        gsap.from(q('.sig-nav'), {
          y: 12,
          autoAlpha: 0,
          duration: 0.75,
          ease: 'sine.out',
          scrollTrigger: { trigger: q('.sig-nav')[0], start: 'top bottom', once: true },
        })
        return () => headSplit.revert()
      })

      mm.add(MQ.desktop, () => {
        const media = q('.sig-media-item')
        const copies = q('.sig-copy')
        const arc = q('.sig-arc')[0]

        gsap.set(media[0], { clipPath: 'circle(72% at 50% 50%)', zIndex: 1 })
        gsap.set(media.slice(1), { clipPath: 'circle(0% at 50% 50%)' })
        media.slice(1).forEach((el, idx) => gsap.set(el, { zIndex: idx + 2 }))

        gsap.set(
          copies.slice(1).flatMap((c) => Array.from(c.querySelectorAll('.sig-anim'))),
          { autoAlpha: 0, y: 32 },
        )
        gsap.set(arc, { strokeDashoffset: ARC_CIRC * (1 - 1 / n) })

        const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } })
        const labels: number[] = []
        for (let i = 0; i < n; i++) {
          tl.addLabel(`s${i}`)
          labels.push(tl.duration())
          tl.to({}, { duration: 0.45 })
          if (i === n - 1) break
          tl.to(copies[i].querySelectorAll('.sig-anim'), {
            y: -28,
            autoAlpha: 0,
            stagger: { amount: 0.1 },
            duration: 0.34,
            ease: 'power2.in',
          })
            .to(media[i].querySelector('img'), { scale: 1.14, rotate: -16, duration: 0.9 }, '<')
            .to(media[i + 1], { clipPath: 'circle(72% at 50% 50%)', duration: 0.9 }, '<0.08')
            .fromTo(media[i + 1].querySelector('img'), { rotate: 22, scale: 1.18 }, { rotate: 0, scale: 1, duration: 0.9 }, '<')
            .to(q('.sig-ring'), { rotate: `+=${360 / n}`, duration: 0.9 }, '<')
            .to(arc, { strokeDashoffset: ARC_CIRC * (1 - (i + 2) / n), duration: 0.9 }, '<')
            .to(
              copies[i + 1].querySelectorAll('.sig-anim'),
              { y: 0, autoAlpha: 1, stagger: { amount: 0.18 }, duration: 0.44, ease: 'power3.out' },
              '<0.38',
            )
        }

        // Keep the playhead independent of page position so returning preserves the dish.
        const duration = tl.duration()
        const playhead = { time: 0 }
        let target = 0
        let current = 0
        const scrub = gsap.quickTo(playhead, 'time', {
          duration: 0.8,
          ease: 'power2.out',
          onUpdate: () => {
            tl.time(playhead.time)
            let index = 0
            labels.forEach((time, i) => {
              if (playhead.time >= time - 0.55) index = i
            })
            if (index !== current) {
              current = index
              setActive(index)
            }
          },
        })
        const select = (index: number) => {
          target = index === n - 1 ? duration : labels[index]
          scrub(target)
        }
        selectDesktop.current = select
        const advance = (delta: number) => {
          const range = window.innerHeight * (n - 1) * 0.95
          const next = gsap.utils.clamp(0, duration, target + delta * duration / range)
          if (next === target) return false
          target = next
          scrub(target)
          return true
        }
        const settle = () => {
          // Finish a partial transition on the visible dish when leaving via a margin.
          if (target !== duration && !labels.includes(target)) select(current)
        }
        const unbind = bindDishWheel(root.current!, advance, settle)

        return () => {
          unbind()
          selectDesktop.current = null
          setActive(0)
        }
      })

      mm.add(`${MQ.mobile}, ${MQ.reduced}`, () => {
        const media = q('.sig-media-item')
        const copies = q('.sig-copy')
        gsap.set(media[0], { autoAlpha: 1, clipPath: 'circle(72% at 50% 50%)' })
        gsap.set(media.slice(1), { autoAlpha: 0, clipPath: 'circle(72% at 50% 50%)' })
        gsap.set(copies[0], { autoAlpha: 1 })
        gsap.set(copies.slice(1), { autoAlpha: 0 })
      })
    },
    { scope: root },
  )

  const switchMobile = contextSafe((next: number) => {
    if (next === active || !root.current) return
    const q = gsap.utils.selector(root)
    const media = q('.sig-media-item')
    const copies = q('.sig-copy')
    const arc = q('.sig-arc')[0]
    const dur = prefersReducedMotion() ? 0 : 0.55

    gsap.to(media[active], { autoAlpha: 0, duration: dur * 0.7 })
    gsap.fromTo(
      media[next],
      { autoAlpha: 0, scale: 1.08, rotate: 10 },
      { autoAlpha: 1, scale: 1, rotate: 0, duration: dur, ease: 'power3.out' },
    )
    gsap.to(copies[active], { autoAlpha: 0, y: -12, duration: dur * 0.5 })
    gsap.fromTo(copies[next], { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: dur, ease: 'power3.out', delay: dur * 0.2 })
    gsap.to(q('.sig-ring'), { rotate: (360 / n) * next, duration: dur, ease: 'power2.inOut' })
    if (arc) gsap.to(arc, { strokeDashoffset: ARC_CIRC * (1 - (next + 1) / n), duration: dur })
    setActive(next)
  })

  const goTo = (i: number) => {
    if (selectDesktop.current) selectDesktop.current(i)
    else switchMobile(i)
  }

  return (
    <section ref={root} id="signature" className="signature" aria-labelledby="signature-title">
      <div className="container sig-container">
        <div className="sig-head">
          <p className="section-subtitle left">Món đặc trưng</p>
          <h2 id="signature-title" className="title-2 sig-head-title">
            Dấu ấn ẩm thực Grilli
          </h2>
        </div>

        <p className="sig-scroll-hint">
          <svg width="16" height="21" viewBox="0 0 16 21" fill="none" stroke="currentColor" aria-hidden="true">
            <rect x="1.5" y="1" width="13" height="19" rx="6.5" />
            <path d="M8 5v4" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Cuộn để đổi món · Cuộn ở hai lề để bỏ qua
        </p>

        <div className="sig-copy-stack">
          {signatureDishes.map((d, i) => {
            const isActive = active === i
            return (
              <article
                className={`sig-copy ${isActive ? 'is-active' : ''}`}
                key={d.id}
                aria-hidden={!isActive}
              >
                <div className="sig-eyebrow sig-anim">
                  <span className="sig-index" aria-hidden="true">
                    {d.index}
                  </span>
                  <span className="sig-eyebrow-line" aria-hidden="true" />
                  <p className="sig-origin">{d.origin}</p>
                </div>

                <h3 className="headline-2 sig-name sig-anim">{d.name}</h3>
                <p className="section-text sig-desc sig-anim">{d.description}</p>

                <ul className="sig-notes sig-anim">
                  {d.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>

                <p className="sig-pairing sig-anim">
                  <IconWine size={20} />
                  <span>Vang gợi ý</span>
                  <strong>{d.wine}</strong>
                </p>

                <div className="sig-bottom sig-anim">
                  <div className="sig-price-block">
                    <span className="sig-price-label">Giá món</span>
                    <span className="sig-price">{formatPriceFull(d.price)}</span>
                  </div>
                  <SaveDishButton dish={d} tabIndex={isActive ? 0 : -1} />
                  <button
                    type="button"
                    className="sig-detail-btn"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => openMenuItem(d.id)}
                  >
                    <span>Xem chi tiết</span>
                    <IconArrowRight className="sig-detail-arrow" />
                  </button>
                </div>
              </article>
            )
          })}
        </div>

        <div className="sig-plate-col">
          <div className="sig-plate-box">
            <svg className="sig-progress-svg" viewBox="0 0 240 240" aria-hidden="true">
              <circle cx="120" cy="120" r={ARC_R} fill="none" stroke="hsla(38, 61%, 73%, 0.2)" strokeWidth="0.75" />
              <circle
                className="sig-arc"
                cx="120"
                cy="120"
                r={ARC_R}
                fill="none"
                stroke="var(--gold-crayola)"
                strokeWidth="1.35"
                strokeLinecap="round"
                strokeDasharray={ARC_CIRC}
                strokeDashoffset={ARC_CIRC * 0.75}
              />
              <circle
                cx="120"
                cy="120"
                r="109"
                fill="none"
                stroke="hsla(38, 61%, 73%, 0.22)"
                strokeWidth="0.75"
                strokeDasharray="2.4 4.4"
              />
            </svg>

            <div className="sig-ring" aria-hidden="true">
              {Array.from({ length: n }).map((_, i) => (
                <span key={i} className="sig-ring-dot" style={{ transform: `rotate(${(360 / n) * i}deg)` }}>
                  <span />
                </span>
              ))}
            </div>

            <div className="sig-media-stack">
              {signatureDishes.map((d) => (
                <div className="sig-media-item" key={d.id}>
                  <img src={d.image} width="1400" height="934" loading="lazy" alt={d.name} className="img-cover" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <ol className="sig-nav" aria-label="Chọn món đặc trưng">
          {signatureDishes.map((d, i) => (
            <li key={d.id}>
              <button
                type="button"
                className={`sig-nav-btn ${active === i ? 'is-active' : ''}`}
                onClick={() => goTo(i)}
                aria-current={active === i ? 'true' : undefined}
              >
                <span className="sig-nav-bar" aria-hidden="true" />
                <span className="num">{d.index}</span>
                <span className="name">{d.name}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="shape-wrap shape-sig-1" aria-hidden="true">
        <img src="images/grilli/shape-4.png" width="179" height="359" loading="lazy" alt="" className="shape-ink move-anim" />
      </div>
    </section>
  )
}
