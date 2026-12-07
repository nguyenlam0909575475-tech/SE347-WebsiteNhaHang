import { useMemo, useRef, useState, type FormEvent } from 'react'
import { site } from '../../data/site'
import { gsap, SplitText, useGSAP, MQ } from '../../lib/gsap'
import Button from '../ui/Button'
import SectionHead from '../ui/SectionHead'
import { IconMail } from '../ui/Icons'

function getServiceStatus() {
  const now = new Date()
  const mins = now.getHours() * 60 + now.getMinutes()
  if (mins >= 8 * 60 && mins <= 10 * 60 + 30) return { open: true, text: 'Đang phục vụ điểm tâm & cà phê' }
  if (mins >= 11 * 60 && mins <= 14 * 60) return { open: true, text: 'Đang mở cửa · Phục vụ bữa trưa' }
  if (mins >= 17 * 60 + 30 && mins <= 22 * 60) return { open: true, text: 'Đang mở cửa · Phục vụ bữa tối' }
  if (mins < 8 * 60) return { open: false, text: 'Mở cửa lúc 08:00 sáng nay' }
  if (mins < 11 * 60) return { open: false, text: 'Ca trưa đón khách lúc 11:00' }
  if (mins < 17 * 60 + 30) return { open: false, text: 'Ca tối đón khách lúc 17:30' }
  return { open: false, text: 'Đã khép ca tối · Hẹn quý khách 08:00 sáng mai' }
}

export default function Contact() {
  const root = useRef<HTMLElement>(null)
  const service = useMemo(() => getServiceStatus(), [])
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const headSplit = SplitText.create(q('#contact-title')[0], { type: 'lines', mask: 'lines' })

        gsap
          .timeline({ scrollTrigger: { trigger: q('.section-head')[0], start: 'top 82%', once: true } })
          .from(q('.section-head .section-subtitle'), { y: 14, autoAlpha: 0, duration: 0.55, ease: 'power3.out' })
          .from(headSplit.lines, { yPercent: 112, autoAlpha: 0, duration: 0.85, ease: 'expo.out' }, 0.08)
          .from(q('.section-head .section-text'), { y: 16, autoAlpha: 0, duration: 0.65, ease: 'power3.out' }, 0.22)

        gsap.from(q('.contact-brand-card'), {
          y: 36,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: q('.contact-grid')[0], start: 'top 80%', once: true },
        })

        gsap
          .timeline({ scrollTrigger: { trigger: q('.contact-map-wrap')[0], start: 'top 80%', once: true } })
          .fromTo(
            q('.contact-map-inner'),
            { clipPath: 'inset(0% 100% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: 'expo.inOut' },
          )
          .fromTo(
            q('.contact-map-curtain'),
            { scaleX: 1 },
            { scaleX: 0, transformOrigin: 'right center', duration: 0.9, ease: 'expo.inOut' },
            0.3,
          )
          .from(q('.contact-map-badge'), { y: 20, autoAlpha: 0, duration: 0.7, ease: 'power3.out' }, 0.68)

        gsap.fromTo(
          q('.contact-bg'),
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )

        return () => headSplit.revert()
      })
    },
    { scope: root },
  )

  const subscribe = (e: FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setMsg({ ok: false, text: 'Địa chỉ email chưa đúng định dạng, quý khách vui lòng kiểm tra lại.' })
      return
    }
    const list = JSON.parse(localStorage.getItem('grilli:newsletter') || '[]') as string[]
    if (!list.includes(email.trim())) list.push(email.trim())
    localStorage.setItem('grilli:newsletter', JSON.stringify(list))
    setMsg({ ok: true, text: 'Cảm ơn quý khách. Thực đơn mùa mới và lịch thử vang sẽ được gửi tới hộp thư của bạn.' })
    setEmail('')
  }

  return (
    <section ref={root} id="contact" className="section contact" aria-labelledby="contact-title">
      <div
        className="contact-bg has-bg-image"
        style={{ backgroundImage: "url('images/footer-bg.webp')" }}
        aria-hidden="true"
      />

      <div className="container">
        <SectionHead
          subtitle="Liên hệ & Chỉ đường"
          title={<span id="contact-title">Hẹn gặp quý khách tại Linh Trung</span>}
          text="Nằm yên tĩnh cách Làng Đại học Thủ Đức 5 phút di chuyển, đối diện công viên Linh Trung — có sân đỗ ô tô rộng rãi và giữ xe máy miễn phí ngay trước sảnh."
        />

        <div className="contact-grid">
          <div className="footer-brand contact-brand-card has-before has-after text-center">
            <img src="images/grilli/logo.svg" width="160" height="50" loading="lazy" alt="Grilli" className="logo" />

            <div className="contact-status-wrap">
              <span className={`service-pill ${service.open ? 'is-open' : 'is-rest'}`}>
                <span className="service-dot" aria-hidden="true" />
                {service.text}
              </span>
            </div>

            <address className="body-4 contact-brand-address">{site.addressFull}</address>

            <a href={site.emailHref} className="body-4 contact-link">
              {site.email} <span className="muted">· hỗ trợ thực đơn tiệc & hóa đơn VAT</span>
            </a>

            <div className="contact-phones">
              <a href={site.phoneHref} className="body-4 contact-link">
                Lễ tân đặt bàn: <strong className="gold">{site.phone}</strong>
              </a>
              <a href={site.hotlineHref} className="body-4 contact-link">
                Phòng riêng & tiệc đoàn: <strong className="gold">{site.hotline}</strong>
              </a>
            </div>

            <ul className="contact-hours-inline" aria-label="Khung giờ phục vụ">
              {site.hours.map((h) => (
                <li key={h.label}>
                  <span>{h.label}</span>
                  <strong>{h.value}</strong>
                </li>
              ))}
            </ul>

            <div className="wrapper">
              <div className="separator" />
              <div className="separator" />
              <div className="separator" />
            </div>

            <p className="title-1">Bản tin từ bếp Grilli</p>
            <p className="label-1">Mỗi tháng một lá thư nhỏ gửi thực đơn theo mùa và lịch Đêm thử vang thứ Sáu.</p>

            <form className="input-wrapper" onSubmit={subscribe} noValidate>
              <div className="icon-wrapper">
                <IconMail />
                <label htmlFor="newsletter" className="sr-only">
                  Email của bạn
                </label>
                <input
                  id="newsletter"
                  type="email"
                  name="email_address"
                  placeholder="Email của bạn"
                  autoComplete="email"
                  className="input-field"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button variant="secondary" type="submit" block>
                Đăng ký
              </Button>
            </form>
            <p className={`form-msg ${msg ? (msg.ok ? 'ok' : 'err') : ''}`} role="status">
              {msg?.text}
            </p>
          </div>

          <div className="contact-map-wrap">
            <span className="map-corner tl" aria-hidden="true" />
            <span className="map-corner tr" aria-hidden="true" />
            <span className="map-corner bl" aria-hidden="true" />
            <span className="map-corner br" aria-hidden="true" />

            <div className="contact-map-inner">
              <span className="contact-map-curtain" aria-hidden="true" />
              <a
                href={site.mapLink}
                target="_blank"
                rel="noreferrer"
                className="contact-map-canvas"
                aria-label="Mở bản đồ chỉ đường tới nhà hàng Grilli — 102 Đường số 9, phường Linh Trung, TP. Thủ Đức trên Google Maps"
              >
                <svg
                  className="contact-map-svg"
                  viewBox="0 0 640 580"
                  preserveAspectRatio="xMidYMid slice"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-hidden="true"
                >
                  <defs>
                    <radialGradient id="mapGlow" cx="50%" cy="46%" r="58%">
                      <stop offset="0%" stopColor="#261e15" />
                      <stop offset="65%" stopColor="#13110f" />
                      <stop offset="100%" stopColor="#0b0a09" />
                    </radialGradient>
                    <pattern id="mapGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" stroke="rgba(228,197,144,0.048)" strokeWidth="1" />
                    </pattern>
                  </defs>

                  {/* Base obsidian terrain & subtle coordinate grid */}
                  <rect width="640" height="580" fill="url(#mapGlow)" />
                  <rect width="640" height="580" fill="url(#mapGrid)" />

                  {/* Linh Trung Park green-bronze reserve block */}
                  <path
                    d="M188 228 L296 214 L310 298 L200 310 Z"
                    fill="rgba(122, 148, 108, 0.12)"
                    stroke="rgba(228, 197, 144, 0.24)"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text x="249" y="258" textAnchor="middle" fill="rgba(218, 206, 184, 0.75)" fontSize="10" letterSpacing="1.2">
                    CÔNG VIÊN
                  </text>
                  <text x="249" y="272" textAnchor="middle" fill="rgba(218, 206, 184, 0.75)" fontSize="10" letterSpacing="1.2">
                    LINH TRUNG
                  </text>

                  {/* VNU-HCM University Village zone (kept well within safe horizontal margins) */}
                  <path
                    d="M392 34 L556 34 L556 102 L408 110 L382 72 Z"
                    fill="rgba(228, 197, 144, 0.055)"
                    stroke="rgba(228, 197, 144, 0.18)"
                    strokeWidth="1"
                  />
                  <text x="472" y="64" textAnchor="middle" fill="rgba(228, 197, 144, 0.82)" fontSize="10" letterSpacing="1.2">
                    LÀNG ĐẠI HỌC THỦ ĐỨC
                  </text>
                  <text x="472" y="81" textAnchor="middle" fill="rgba(255, 255, 255, 0.52)" fontSize="9.5">
                    ĐHQG TP.HCM · 5 phút
                  </text>

                  {/* Secondary neighborhood blocks & alleys */}
                  <g stroke="rgba(255, 255, 255, 0.085)" strokeWidth="1.2">
                    <path d="M40 212 L604 180" />
                    <path d="M36 344 L612 314" />
                    <path d="M64 432 L598 406" />
                    <path d="M132 24 L172 530" />
                    <path d="M198 24 L234 530" />
                    <path d="M412 24 L448 530" />
                    <path d="M518 128 L544 530" />
                  </g>

                  {/* Major arterial roads: Quốc lộ 1A, Hoàng Diệu 2, Đường số 9 */}
                  <path d="M-10 158 Q 290 134 650 112" stroke="rgba(228, 197, 144, 0.25)" strokeWidth="10" />
                  <path d="M-10 158 Q 290 134 650 112" stroke="#181410" strokeWidth="6" />

                  <path d="M60 504 Q 230 392 650 362" stroke="rgba(228, 197, 144, 0.2)" strokeWidth="8" />
                  <path d="M60 504 Q 230 392 650 362" stroke="#181410" strokeWidth="4.5" />

                  {/* Đường số 9 (highlighted golden avenue passing Grilli) */}
                  <path d="M304 20 L352 540" stroke="rgba(228, 197, 144, 0.56)" strokeWidth="7" />
                  <path d="M304 20 L352 540" stroke="#241c13" strokeWidth="3.5" />

                  {/* Highlighted approach route from Quốc lộ 1A -> 102 Đường số 9 */}
                  <path
                    d="M426 128 L314 136 L326 268"
                    stroke="#e4c590"
                    strokeWidth="2.4"
                    strokeDasharray="5 4"
                    strokeLinecap="round"
                  />

                  {/* Street labels */}
                  <text
                    x="138"
                    y="138"
                    fill="rgba(228, 197, 144, 0.8)"
                    fontSize="10"
                    letterSpacing="1.5"
                    transform="rotate(-4 138 138)"
                  >
                    QUỐC LỘ 1A · XA LỘ ĐẠI HÀN
                  </text>
                  <text
                    x="332"
                    y="168"
                    fill="#e4c590"
                    fontSize="10"
                    fontWeight="600"
                    letterSpacing="1.5"
                    transform="rotate(84.5 332 168)"
                  >
                    ĐƯỜNG SỐ 9
                  </text>
                  <text
                    x="418"
                    y="366"
                    fill="rgba(228, 197, 144, 0.72)"
                    fontSize="10"
                    letterSpacing="1.4"
                    transform="rotate(-3.5 418 366)"
                  >
                    HOÀNG DIỆU 2 · THỦ ĐỨC
                  </text>

                  {/* Compass Rose (Top-Left) */}
                  <g transform="translate(96, 66)">
                    <circle r="18" fill="rgba(16, 14, 12, 0.88)" stroke="rgba(228, 197, 144, 0.34)" strokeWidth="1" />
                    <path d="M0 -11 L3.5 0 L0 -2.5 L-3.5 0 Z" fill="#e4c590" />
                    <path d="M0 11 L3.5 0 L0 2.5 L-3.5 0 Z" fill="rgba(228, 197, 144, 0.3)" />
                    <text y="-22" textAnchor="middle" fill="#e4c590" fontSize="9" fontWeight="600" letterSpacing="1">
                      B
                    </text>
                  </g>

                  {/* Grilli Location Pin at 102 Đường số 9 */}
                  <g transform="translate(326, 268)">
                    <circle className="map-pin-pulse" r="28" fill="rgba(228, 197, 144, 0.16)" />
                    <circle r="16" fill="rgba(228, 197, 144, 0.24)" stroke="rgba(228, 197, 144, 0.65)" strokeWidth="1" />
                    <circle r="6.5" fill="#e4c590" stroke="#120f0c" strokeWidth="2" />

                    {/* Callout card */}
                    <g transform="translate(20, -26)">
                      <rect
                        width="184"
                        height="50"
                        rx="2"
                        fill="rgba(16, 13, 10, 0.95)"
                        stroke="#e4c590"
                        strokeWidth="1"
                      />
                      <text x="12" y="21" fill="#e4c590" fontSize="12" fontWeight="700" letterSpacing="1.2">
                        GRILLI LINH TRUNG
                      </text>
                      <text x="12" y="38" fill="rgba(255, 255, 255, 0.82)" fontSize="10.5">
                        102 Đường số 9 · Sân đỗ ô tô
                      </text>
                    </g>
                  </g>
                </svg>
              </a>
              <span className="contact-map-vignette" aria-hidden="true" />
            </div>

            <div className="contact-map-badge">
              <div>
                <p className="map-badge-title">Grilli · Bếp Than Hoa & Rượu Vang</p>
                <p className="map-badge-sub">102 Đường số 9, P. Linh Trung · Đỗ ô tô & giữ xe máy miễn phí</p>
              </div>
              <a href={site.mapLink} target="_blank" rel="noreferrer" className="map-badge-btn">
                Chỉ đường ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
