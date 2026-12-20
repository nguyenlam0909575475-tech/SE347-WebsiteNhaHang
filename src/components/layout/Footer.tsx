import { useRef } from 'react'
import { navLinks, site } from '../../data/site'
import { gsap, useGSAP, MQ } from '../../lib/gsap'
import { scrollToTarget } from '../../lib/scroll'
import { EVT_TOGGLE_SEMINAR } from './GsapInspector'

export default function Footer() {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      gsap.matchMedia().add(MQ.motion, () => {
        gsap.from('.footer-list li', {
          y: 16,
          autoAlpha: 0,
          stagger: 0.05,
          duration: 0.6,
          scrollTrigger: { trigger: ref.current, start: 'top 95%', once: true },
        })
      })
    },
    { scope: ref },
  )

  return (
    <footer ref={ref} className="footer text-center">
      <div className="container">
        <div className="footer-top">
          <ul className="footer-list">
            {navLinks.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  className="label-2 footer-link hover-underline"
                  onClick={(e) => (e.preventDefault(), scrollToTarget(l.id))}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <ul className="footer-list">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="label-2 footer-link hover-underline">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-bottom">
          <p className="copyright">
            © 2026 Grilli · Đồ án môn SE347 – Công nghệ Web và Ứng dụng. Giao diện phát triển từ template{' '}
            <a href="https://github.com/codewithsadee/grilli" target="_blank" rel="noreferrer" className="link">
              Grilli
            </a>{' '}
            (codewithsadee). Ảnh: Unsplash, Pexels &amp; ImageGen · 3D CC0: Poly Haven.{' '}
            <button
              type="button"
              className="seminar-toggle-btn"
              onClick={() => window.dispatchEvent(new Event(EVT_TOGGLE_SEMINAR))}
              title="Bật/tắt bảng thông số GSAP trực tiếp (Alt + G)"
            >
              Seminar GSAP
            </button>
          </p>
        </div>
      </div>
    </footer>
  )
}
