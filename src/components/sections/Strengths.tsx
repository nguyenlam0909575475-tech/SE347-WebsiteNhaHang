import { useRef } from 'react'
import { gsap, useGSAP, MQ } from '../../lib/gsap'
import SectionHead from '../ui/SectionHead'

const strengths = [
  {
    icon: 'images/grilli/features-icon-1.png',
    title: 'Nguyên liệu tươi mỗi sáng',
    text: 'Hải sản Vũng Tàu, phần cắt thượng hạng và rau mầm Củ Chi về bếp trước 7 giờ sáng, tuyệt đối không trữ đông qua ngày.',
  },
  {
    icon: 'images/grilli/features-icon-2.png',
    title: 'Không gian trầm ấm',
    text: 'Ánh đèn hổ phách dịu mắt, bàn gỗ nguyên tấm cùng hệ thống hút khói âm giữ trọn sự thư thái suốt bữa tối.',
  },
  {
    icon: 'images/grilli/features-icon-3.png',
    title: 'Đầu bếp 18 năm giữ lửa',
    text: 'Trực tiếp canh lửa than nhãn và than đước ở 380°C để từng thớ thịt sém thơm bên ngoài, mọng ngọt bên trong.',
  },
  {
    icon: 'images/grilli/features-icon-4.png',
    title: 'Phòng tiệc riêng kín đáo',
    text: 'Không gian khép kín trên tầng lửng với âm thanh riêng và thực đơn thiết kế theo yêu cầu cho tiệc gia đình hay đối tác.',
  },
]

/**
 * Grilli's signature "Why Choose Us / Our Strength" 4-card section:
 * - Alternating dark-slate card tones with gold line-art icons (`features-icon-1..4.png`)
 * - Grilli's playful 180deg icon flip on hover + GSAP staggered entrance & floating botanical cutouts
 */
export default function Strengths() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from(q('.feature-item'), {
          y: 42,
          autoAlpha: 0,
          scale: 0.96,
          stagger: 0.1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: { trigger: q('.features-grid')[0], start: 'top 82%', once: true },
        })
        gsap.to(q('.shape-strength-1'), {
          y: -65,
          rotation: 8,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
        })
        gsap.to(q('.shape-strength-2'), {
          y: 55,
          rotation: -8,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="strengths" className="section features text-center" aria-labelledby="strengths-title">
      <div className="container">
        <SectionHead
          subtitle="Vì sao chọn Grilli"
          title={<span id="strengths-title">Bốn giá trị giữ chân thực khách</span>}
        />

        <ul className="features-grid">
          {strengths.map((s) => (
            <li className="feature-item" key={s.title}>
              <div className="feature-card">
                <div className="card-icon">
                  <img src={s.icon} width="100" height="80" loading="lazy" alt="" aria-hidden="true" />
                </div>
                <h3 className="title-2 card-title">{s.title}</h3>
                <p className="label-1 card-text">{s.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="shape-wrap shape-strength-1" aria-hidden="true">
        <img src="images/grilli/shape-7.png" width="208" height="178" loading="lazy" alt="" className="shape-photo move-anim" />
      </div>
      <div className="shape-wrap shape-strength-2" aria-hidden="true">
        <img src="images/grilli/shape-8.png" width="120" height="115" loading="lazy" alt="" className="shape-photo move-anim-alt" />
      </div>
    </section>
  )
}
