import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, MQ } from '../lib/gsap'

const moments = [
  { text: 'Nhóm than', image: 'gal-flames' },
  { text: 'Canh lửa', image: 'hero-charcoal' },
  { text: 'Bày món', image: 'gal-chopping' },
  { text: 'Chọn vang', image: 'exp-wine' },
  { text: 'Nâng ly', image: 'gal-toast' },
  { text: 'Thưởng thức', image: 'gal-steak-spread' },
]

export default function Marquee() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const ribbon = root.current!
        const track = ribbon.querySelector<HTMLElement>('.marquee-track')!
        const loop = gsap.to(track, {
          xPercent: -50,
          duration: 44,
          ease: 'none',
          repeat: -1,
          paused: true,
          // Continue across the seam when scrolling backwards past the first cycle.
          onReverseComplete(this: gsap.core.Tween) {
            this.totalTime(this.duration() * 100)
          },
        })

        let dir = 1
        let hovering = false
        const scaleTo = gsap.quickTo(loop, 'timeScale', { duration: 0.55, ease: 'power2.out' })
        const settle = () => scaleTo(dir * (hovering ? 0.35 : 1))
        const settleTimer = gsap.delayedCall(0.2, settle).pause()
        const onHover = (event: PointerEvent) => {
          if (event.pointerType !== 'mouse') return
          hovering = event.type === 'pointerenter'
          settle()
        }
        ribbon.addEventListener('pointerenter', onHover)
        ribbon.addEventListener('pointerleave', onHover)

        gsap.to('.marquee-spark', {
          transformOrigin: '50% 50%',
          rotation: 180,
          ease: 'none',
          scrollTrigger: { trigger: ribbon, start: 'top bottom', end: 'bottom top', scrub: 0.55 },
        })

        ScrollTrigger.create({
          trigger: ribbon,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => loop.paused(!self.isActive),
          onUpdate: (self) => {
            const velocity = self.getVelocity()
            if (!self.isActive || Math.abs(velocity) < 25) return
            dir = Math.sign(velocity)
            const boost = Math.min(Math.abs(velocity) / 1500, 1.6)
            scaleTo(dir * (hovering ? 0.35 : 1 + boost))
            settleTimer.restart(true)
          },
        })

        return () => {
          ribbon.removeEventListener('pointerenter', onHover)
          ribbon.removeEventListener('pointerleave', onHover)
        }
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <div className="marquee-group" key={copy}>
            {moments.map(({ text, image }) => (
              <span className="marquee-item" key={image}>
                <span className="marquee-text">{text}</span>
                <span className="marquee-photo">
                  <img src={`images/${image}.webp`} alt="" loading="lazy" className="img-cover" />
                </span>
                <svg className="marquee-spark" viewBox="0 0 32 32" fill="currentColor">
                  <path d="M16 0C17.8 12 20 14.2 32 16 20 17.8 17.8 20 16 32 14.2 20 12 17.8 0 16 12 14.2 14.2 12 16 0Z" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
      <span className="marquee-still">Từ bếp than đến bàn ăn</span>
    </div>
  )
}
