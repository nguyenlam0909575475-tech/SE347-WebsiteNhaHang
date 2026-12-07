import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { gallery, galleryFilters, type GalleryCategory } from '../../data/content'
import { gsap, useGSAP, MQ, prefersReducedMotion } from '../../lib/gsap'
import SectionHead from '../ui/SectionHead'
import Lightbox from '../ui/Lightbox'
import { IconChevron } from '../ui/Icons'

type Filter = 'all' | GalleryCategory

const CATEGORY_LABEL: Record<GalleryCategory, string> = {
  space: 'Không gian',
  kitchen: 'Bếp than mở',
  food: 'Món nướng',
  bar: 'Hầm vang & Bar',
}

/**
 * Pointer-aware Editorial Filmstrip Gallery:
 *  - Hovering inside `.gallery-viewport` converts mouse-wheel smoothly into horizontal glide (`lướt ngang`),
 *    while moving the cursor outside `.gallery-viewport` lets the page scroll vertically (`lướt xuống`) with zero scroll-trap.
 *  - Also supports drag-with-momentum, `‹ / ›` steppers, category filtering, and fullscreen Lightbox.
 */
export default function Gallery() {
  const root = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLUListElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)

  const [filter, setFilter] = useState<Filter>('all')
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [activeIdx, setActiveIdx] = useState(1)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  const [dragging, setDragging] = useState(false)

  const items = gallery.filter((g) => filter === 'all' || g.category === filter)

  // Smooth damped horizontal position state (desktop custom glide; touch devices use native scroll-snap)
  const pos = useRef({ current: 0, target: 0, max: 0 })
  const dragState = useRef({ down: false, startX: 0, startTarget: 0, moved: 0, lastX: 0, lastT: 0, vx: 0 })

  // Entrance & filter transition animation
  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          q('.gallery-item'),
          { y: 24, autoAlpha: 0, scale: 0.97 },
          {
            y: 0,
            autoAlpha: 1,
            scale: 1,
            stagger: 0.045,
            duration: 0.55,
            ease: 'power3.out',
            clearProps: 'transform',
          },
        )
      })
    },
    { scope: root, dependencies: [filter] },
  )

  // Reset horizontal offset cleanly when switching filter tabs
  useEffect(() => {
    pos.current.target = 0
    pos.current.current = 0
    setActiveIdx(1)
    setAtStart(true)
    if (trackRef.current) {
      gsap.set(trackRef.current, { x: 0 })
    }
    if (viewportRef.current) {
      viewportRef.current.scrollLeft = 0
    }
    if (progressRef.current) {
      gsap.set(progressRef.current, { scaleX: 0 })
    }
  }, [filter])

  // Desktop pointer-scoped wheel-to-horizontal glide + 60fps GSAP ticker damper
  useEffect(() => {
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!viewport || !track) return

    const mql = window.matchMedia('(min-width: 992px) and (hover: hover) and (pointer: fine)')

    const measure = () => {
      if (!mql.matches) {
        pos.current.max = 0
        setAtEnd(false)
        return
      }
      const max = Math.max(0, track.scrollWidth - viewport.clientWidth)
      pos.current.max = max
      pos.current.target = Math.min(pos.current.target, max)
      pos.current.current = Math.min(pos.current.current, max)
      setAtStart(pos.current.target <= 2)
      setAtEnd(max <= 2 || pos.current.target >= max - 2)
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(viewport)
    ro.observe(track)

    let lastTime = performance.now()
    const tick = () => {
      const now = performance.now()
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      if (!mql.matches) return

      const p = pos.current
      const k = prefersReducedMotion() ? 1 : 1 - Math.exp(-14 * dt)
      if (Math.abs(p.target - p.current) > 0.15) {
        p.current += (p.target - p.current) * k
        track.style.transform = `translate3d(${-p.current}px, 0, 0)`

        const ratio = p.max > 0 ? p.current / p.max : 0
        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${ratio})`
        }
        const nextIdx = Math.min(items.length, Math.max(1, Math.round(ratio * (items.length - 1)) + 1))
        setActiveIdx((prev) => (prev === nextIdx ? prev : nextIdx))
      }
    }

    gsap.ticker.add(tick)

    const onWheel = (e: WheelEvent) => {
      if (!mql.matches) return
      const p = pos.current
      if (p.max <= 2) return

      const rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      if (rawDelta === 0) return

      // Normalize wheel mode (lines vs pixels) for consistent feel across mouse wheels & trackpads
      const pxDelta = e.deltaMode === 1 ? rawDelta * 36 : e.deltaMode === 2 ? rawDelta * 320 : rawDelta

      const settledAtStart = p.target <= 1 && p.current <= 6 && pxDelta < 0
      const settledAtEnd = p.target >= p.max - 1 && p.current >= p.max - 6 && pxDelta > 0

      // At start/end boundaries, release the wheel so vertical page scroll continues naturally
      if (settledAtStart || settledAtEnd) return

      e.preventDefault()
      e.stopPropagation()
      ;(e as WheelEvent & { lenisStopPropagation?: boolean }).lenisStopPropagation = true

      p.target = Math.max(0, Math.min(p.max, p.target + pxDelta * 1.12))
      setAtStart(p.target <= 2)
      setAtEnd(p.target >= p.max - 2)
    }

    viewport.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      viewport.removeEventListener('wheel', onWheel)
      gsap.ticker.remove(tick)
      ro.disconnect()
    }
  }, [items.length, filter])

  const stepBy = (dir: -1 | 1) => {
    const viewport = viewportRef.current
    if (!viewport) return
    const mql = window.matchMedia('(min-width: 992px) and (hover: hover) and (pointer: fine)')
    const step = Math.max(340, viewport.clientWidth * 0.62) * dir
    if (mql.matches) {
      const p = pos.current
      p.target = Math.max(0, Math.min(p.max, p.target + step))
      setAtStart(p.target <= 2)
      setAtEnd(p.target >= p.max - 2)
    } else {
      viewport.scrollBy({ left: step, behavior: 'smooth' })
    }
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || e.button !== 0) return
    const d = dragState.current
    d.down = true
    d.startX = e.clientX
    d.lastX = e.clientX
    d.lastT = performance.now()
    d.vx = 0
    d.startTarget = pos.current.target
    d.moved = 0
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragState.current
    if (!d.down) return
    const dx = e.clientX - d.startX
    d.moved = Math.max(d.moved, Math.abs(dx))
    if (d.moved > 6 && !dragging) {
      setDragging(true)
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (d.moved > 6) {
      const now = performance.now()
      const dt = Math.max(1, now - d.lastT)
      d.vx = (e.clientX - d.lastX) / dt
      d.lastX = e.clientX
      d.lastT = now

      const p = pos.current
      p.target = Math.max(0, Math.min(p.max, d.startTarget - dx * 1.15))
      setAtStart(p.target <= 2)
      setAtEnd(p.target >= p.max - 2)
    }
  }

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragState.current
    if (!d.down) return
    d.down = false
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    if (d.moved > 6) {
      const p = pos.current
      // Gentle momentum throw on release
      p.target = Math.max(0, Math.min(p.max, p.target - d.vx * 180))
      setAtStart(p.target <= 2)
      setAtEnd(p.target >= p.max - 2)
      window.setTimeout(() => setDragging(false), 0)
    } else {
      setDragging(false)
    }
  }

  const openPhoto = (idx: number) => {
    if (dragState.current.moved > 6) return
    setLightbox(idx)
  }

  return (
    <section ref={root} id="gallery" className="gallery section bg-smoky" aria-labelledby="gallery-title">
      <div className="container gallery-top">
        <div className="gallery-head-row">
          <SectionHead
            subtitle="Không gian nhà hàng"
            title={<span id="gallery-title">Một vòng quanh Grilli khi lên đèn</span>}
            align="left"
          />

          <div className="gallery-nav-cluster">
            <span className="gallery-hover-cue">Lăn chuột trên ảnh để xem ngang</span>
            <div className="gallery-counter" aria-hidden="true">
              <span className="gold">{String(activeIdx).padStart(2, '0')}</span>
              <span className="gallery-progress">
                <span ref={progressRef} className="gallery-progress-bar" />
              </span>
              <span>{String(items.length).padStart(2, '0')}</span>
            </div>
            <div className="gallery-arrows">
              <button
                type="button"
                className="gallery-arrow"
                onClick={() => stepBy(-1)}
                disabled={atStart}
                aria-label="Xem ảnh trước"
              >
                <IconChevron dir="left" size={16} />
              </button>
              <button
                type="button"
                className="gallery-arrow"
                onClick={() => stepBy(1)}
                disabled={atEnd}
                aria-label="Xem ảnh tiếp theo"
              >
                <IconChevron dir="right" size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="gallery-tools">
          <div className="gallery-filters" role="group" aria-label="Lọc theo góc nhìn">
            {galleryFilters.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`gallery-filter-pill ${filter === f.id ? 'is-active' : ''}`}
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        ref={viewportRef}
        className={`gallery-viewport ${dragging ? 'is-dragging' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <ul ref={trackRef} className="gallery-track">
          {items.map((g, i) => (
            <li key={g.id} className={`gallery-item shape-${g.shape}`}>
              <button
                type="button"
                className="gallery-btn"
                onClick={() => openPhoto(i)}
                aria-label={`Phóng to khung hình: ${g.caption}`}
              >
                <span className="gallery-frame">
                  <img src={g.src} alt={g.caption} loading="lazy" width="1200" height="800" draggable={false} />
                  <span className="gallery-cat-badge">{CATEGORY_LABEL[g.category]}</span>
                </span>
                <span className="gallery-caption">
                  <span className="num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="gallery-caption-text">{g.caption}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Lightbox items={items} index={lightbox} onChange={setLightbox} />
    </section>
  )
}
