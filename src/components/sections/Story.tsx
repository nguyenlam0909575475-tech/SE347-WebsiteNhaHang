import { useRef, type PointerEvent } from 'react'
import { story } from '../../data/content'
import { site } from '../../data/site'
import { gsap, SplitText, useGSAP, MQ, prefersReducedMotion } from '../../lib/gsap'
import SectionHead from '../ui/SectionHead'
import { IconPhone } from '../ui/Icons'

const fmt = (n: number) => Math.round(n).toLocaleString('vi-VN')

const storyPhotos = [
  { src: 'images/story-small.webp', alt: 'Đầu bếp bày món nướng ra đĩa' },
  { src: 'images/exp-chef-table.webp', alt: 'Đầu bếp bên bếp than hoa' },
  { src: 'images/gal-steak-spread.webp', alt: 'Thăn bò nướng thái lát trên thớt gỗ' },
  { src: 'images/gal-toast.webp', alt: 'Ly vang đỏ dưới ánh đèn vàng' },
]

function rotateStoryPhotos(stack: HTMLElement) {
  const cards = Array.from(stack.children)
  const front = { xPercent: 0, yPercent: 0, rotation: 0, scale: 1, filter: 'blur(0px)', opacity: 1 }
  const right = { xPercent: 19, yPercent: -8, rotation: 7, scale: 0.9, filter: 'blur(1.6px)', opacity: 0.75 }
  const left = { ...right, xPercent: -19, rotation: -7 }
  const back = { ...front, yPercent: -12, scale: 0.8, opacity: 0 }
  const cycle = gsap.timeline({
    repeat: -1,
    defaults: { duration: 1, ease: 'power2.inOut' },
    scrollTrigger: { trigger: stack, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' },
  })

  ;[front, right, back, left].forEach((pose, i) => gsap.set(cards[i], { ...pose, zIndex: i === 0 ? 3 : 1 }))
  cards.forEach((_, i) => {
    const [current, incoming, hidden, outgoing] = [...cards.slice(i), ...cards.slice(0, i)]
    const at = i * 4 + 3
    cycle
      .set(incoming, { zIndex: 2 }, at)
      .to(incoming, front, at)
      .to(outgoing, back, at)
      .to(hidden, right, at)
      // Fade the center photo through the handoff so the depth change stays hidden.
      .to(current, { ...left, opacity: 0, duration: 0.62 }, at)
      .set(current, { zIndex: 1 }, at + 0.62)
      .to(current, { opacity: left.opacity, duration: 0.38 }, at + 0.62)
      .set(incoming, { zIndex: 3 }, at + 1)
  })
}

export default function Story() {
  const root = useRef<HTMLElement>(null)
  const bannerRef = useRef<HTMLElement>(null)
  const quickFns = useRef<{
    mainRX: gsap.QuickToFunc
    mainRY: gsap.QuickToFunc
  } | null>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      mm.add(MQ.motion, () => {
        // 1. Editorial SplitText masked line reveal for title & paragraphs + scrubbed quote illumination
        const titleSplit = SplitText.create(q('#story-title')[0], { type: 'lines', mask: 'lines' })
        const quoteSplit = SplitText.create(q('.story-quote p')[0], { type: 'words' })

        const copyTrigger = { trigger: q('.story-copy')[0], start: 'top 78%', once: true }
        // Re-measure while fonts load, then let the browser wrap the text after the reveal.
        const paragraphs = SplitText.create(q('.story-para'), {
          type: 'lines',
          linesClass: 'story-line',
          mask: 'lines',
          autoSplit: true,
          onSplit: (split) => gsap.from(split.lines, {
            scrollTrigger: { ...copyTrigger },
            delay: 0.34,
            yPercent: 105,
            autoAlpha: 0,
            stagger: 0.045,
            duration: 0.78,
            ease: 'power3.out',
            onComplete: () => split.revert(),
          }),
        })

        const copyTl = gsap.timeline({ scrollTrigger: copyTrigger })
        copyTl
          .from(q('.story-copy .section-subtitle'), { y: 16, autoAlpha: 0, duration: 0.65, ease: 'power3.out' })
          .from(
            titleSplit.lines,
            { yPercent: 112, autoAlpha: 0, stagger: 0.11, duration: 0.95, ease: 'expo.out' },
            0.12,
          )
          .fromTo(
            q('.story-quote-bar'),
            { scaleY: 0 },
            { scaleY: 1, duration: 0.75, ease: 'expo.out' },
            0.55,
          )
          .from(q('.story-quote cite, .story-call'), { y: 18, autoAlpha: 0, stagger: 0.12, duration: 0.7, ease: 'power3.out' }, 0.7)

        // Word-by-word ember glow on the chef's story quote as the user reads down
        gsap.fromTo(
          quoteSplit.words,
          { opacity: 0.24, y: 6 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.06,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: q('.story-quote')[0],
              start: 'top 84%',
              end: 'bottom 58%',
              scrub: 0.45,
            },
          },
        )

        // 2. Layered collage reveal: golden curtain sweep + decoupled parallax wrappers (zero tween conflict!)
        const banner = q('.story-banner')[0]
        gsap
          .timeline({ scrollTrigger: { trigger: banner, start: 'top 78%', once: true } })
          .fromTo(
            q('.story-main'),
            { clipPath: 'inset(100% 0% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: 'expo.inOut' },
          )
          .fromTo(
            q('.story-curtain'),
            { scaleY: 1 },
            { scaleY: 0, transformOrigin: 'top center', duration: 0.95, ease: 'expo.inOut' },
            0.32,
          )
          .from(q('.story-main img'), { scale: 1.24, duration: 1.65, ease: 'expo.out' }, 0.05)
          .from(q('.abs-img-1-inner'), { scale: 0.86, autoAlpha: 0, duration: 1.05, ease: 'expo.out' }, 0.52)
          .from(q('.abs-img-1-pattern'), { scaleY: 0, autoAlpha: 0, duration: 0.85, ease: 'power3.out' }, 0.62)
          .from(q('.abs-img-2'), { scale: 0.55, autoAlpha: 0, duration: 0.9, ease: 'back.out(1.6)' }, 0.72)

        // Continuous ambient badge spin + scroll-driven acceleration on separate wrapper
        gsap.to(q('.badge-ring'), { rotation: 360, duration: 24, ease: 'none', repeat: -1 })
        gsap.to(q('.badge-scroll-wrap'), {
          rotation: 160,
          ease: 'none',
          scrollTrigger: { trigger: banner, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        })

        // Smooth depth parallax on decoupled wrappers while scrolling past
        gsap.fromTo(
          q('.story-main-parallax'),
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: { trigger: banner, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
        gsap.fromTo(
          q('.abs-img-1'),
          { y: 10 },
          {
            y: -14,
            ease: 'none',
            scrollTrigger: { trigger: banner, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
        gsap.to(q('.shape-story'), {
          y: -90,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
        })

        rotateStoryPhotos(q('.abs-img-1-inner')[0] as HTMLElement)

        // Only the main photo tilts with the pointer.
        const mainTilt = q('.story-main-tilt')[0] as HTMLElement
        gsap.set(banner, { transformPerspective: 1000 })

        quickFns.current = {
          mainRX: gsap.quickTo(mainTilt, 'rotationX', { duration: 0.55, ease: 'power3.out' }),
          mainRY: gsap.quickTo(mainTilt, 'rotationY', { duration: 0.55, ease: 'power3.out' }),
        }

        return () => {
          titleSplit.revert()
          paragraphs.revert()
          quoteSplit.revert()
          quickFns.current = null
        }
      })

      // Counters
      q('.stat-number').forEach((el) => {
        const target = Number(el.dataset.value)
        const suffix = el.dataset.suffix ?? ''
        if (window.matchMedia(MQ.reduced).matches) {
          el.textContent = fmt(target) + suffix
          return
        }
        const obj = { v: 0 }
        el.textContent = '0' + suffix
        gsap.to(obj, {
          v: target,
          duration: target > 1000 ? 2.4 : 1.8,
          ease: 'power2.out',
          snap: { v: 1 },
          onUpdate: () => (el.textContent = fmt(obj.v) + suffix),
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        })
      })
      gsap.from(q('.stat'), {
        y: 24,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 0.8,
        scrollTrigger: { trigger: q('.stats')[0], start: 'top 88%', once: true },
      })
    },
    { scope: root },
  )

  const onBannerMove = (e: PointerEvent<HTMLElement>) => {
    if (!quickFns.current || prefersReducedMotion()) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    quickFns.current.mainRY(nx * 6)
    quickFns.current.mainRX(-ny * 5)
  }

  const onBannerLeave = () => {
    if (!quickFns.current) return
    quickFns.current.mainRX(0)
    quickFns.current.mainRY(0)
  }

  return (
    <section ref={root} id="story" className="section about" aria-labelledby="story-title">
      <div className="container">
        <div className="about-grid">
          <div className="story-copy">
            <SectionHead
              subtitle={story.subtitle}
              title={<span id="story-title">{story.title}</span>}
              align="left"
            />
            {story.paragraphs.map((p) => (
              <p key={p.slice(0, 16)} className="section-text story-para">
                {p}
              </p>
            ))}

            <blockquote className="story-quote">
              <span className="story-quote-bar" aria-hidden="true" />
              <p>“{story.quote}”</p>
              <cite>— {story.quoteBy}</cite>
            </blockquote>

            <a className="story-call" href={site.phoneHref}>
              <IconPhone size={22} aria-hidden="true" />
              <span className="story-call-details">
                <span className="story-call-label">Đặt bàn qua điện thoại</span>
                <span className="story-call-number">{site.phone}</span>
              </span>
            </a>
          </div>

          <figure
            ref={bannerRef}
            className="story-banner"
            onPointerMove={onBannerMove}
            onPointerLeave={onBannerLeave}
          >
            <div className="story-main-tilt">
              <div className="story-main img-holder has-shine">
                <span className="story-curtain" aria-hidden="true" />
                <div className="story-main-parallax">
                  <img
                    src="images/story-main.webp"
                    width="900"
                    height="1200"
                    loading="lazy"
                    alt="Thịt nướng xèo trên vỉ than hồng rực tại bếp Grilli"
                    className="img-cover"
                  />
                </div>
              </div>
            </div>

            <div className="abs-img abs-img-1">
              <span className="abs-img-1-pattern" aria-hidden="true" />
              <div className="abs-img-1-inner">
                {storyPhotos.map(({ src, alt }) => (
                  <img key={src} src={src} alt={alt} width="285" height="285" loading="lazy" className="img-cover" />
                ))}
              </div>
            </div>

            <div className="abs-img abs-img-2" aria-hidden="true">
              <span className="badge-scroll-wrap">
                <svg viewBox="0 0 140 140" className="badge-ring">
                  <defs>
                    <path id="badge-circle" d="M70,70 m-55,0 a55,55 0 1,1 110,0 a55,55 0 1,1 -110,0" />
                  </defs>
                  <text>
                    <textPath href="#badge-circle" textLength="340" lengthAdjust="spacing">
                      BẾP THAN HOA · NGUYÊN LIỆU TRONG NGÀY ·
                    </textPath>
                  </text>
                </svg>
              </span>
              <span className="badge-text">
                <span className="small">Từ</span>
                <span className="big">2012</span>
              </span>
            </div>
          </figure>
        </div>

        <ul className="stats" aria-label="Một vài con số">
          {story.stats.map((s) => (
            <li className="stat" key={s.label}>
              <span className="stat-number" data-value={s.value} data-suffix={s.suffix}>
                {fmt(s.value)}
                {s.suffix}
              </span>
              <span className="stat-label">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="shape-wrap shape-story" aria-hidden="true">
        <img src="images/grilli/shape-3.png" width="197" height="194" loading="lazy" alt="" className="shape-photo move-anim" />
      </div>
    </section>
  )
}
