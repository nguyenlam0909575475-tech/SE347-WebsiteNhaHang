import { useRef, useState } from 'react'
import type { MenuItem } from '../../data/menu'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap'
import DishRating from './DishRating'
import { IconChevron, IconStar } from './Icons'

const starLevels = [1, 2, 3, 4, 5]

export default function DishReviews({ item }: { item: MenuItem }) {
  const [filter, setFilter] = useState<number | null>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const visible = filter === null ? item.reviews : item.reviews.filter((review) => review.stars === filter)

  function selectFilter(next: number | null) {
    if (next === filter) return
    // Hold the current height so the dialog doesn't jump when only one review remains.
    if (viewport.current && !prefersReducedMotion()) {
      gsap.set(viewport.current, { height: viewport.current.offsetHeight, overwrite: true })
    }
    setFilter(next)
  }

  useGSAP(() => {
    const el = viewport.current
    if (!el?.style.height || !el.firstElementChild) return
    gsap.fromTo(el, { opacity: 0.6 }, {
      height: el.firstElementChild.clientHeight,
      opacity: 1,
      duration: 0.42,
      ease: 'power2.inOut',
      clearProps: 'height,opacity',
    })
  }, { dependencies: [filter] })

  return (
    <section className="modal-reviews" aria-label="Đánh giá món">
      <div className="review-summary">
        <DishRating rating={item.rating} />
        <span>{item.reviewCount} lượt chấm sao</span>
        <span>{item.orderCount} lượt đặt</span>
        <small>Dữ liệu mô phỏng</small>
      </div>
      <div className="review-toolbar">
        <h4 aria-live="polite">
          Nhận xét ({visible.length}{filter !== null && `/${item.reviews.length}`})
        </h4>
        <label className="review-filter">
          <span>Lọc theo số sao</span>
          <select
            aria-label="Lọc theo số sao"
            value={filter ?? ''}
            onChange={(event) => selectFilter(event.target.value ? Number(event.target.value) : null)}
          >
            <option value="">Tất cả ({item.reviews.length})</option>
            {starLevels.map((level) => (
              <option key={level} value={level}>
                {level} sao ({item.reviews.filter((review) => review.stars === level).length})
              </option>
            ))}
          </select>
          <IconChevron dir="down" size={16} />
        </label>
      </div>
      <div ref={viewport} className="review-viewport">
        <ul className="review-list">
          {visible.length === 0 && (
            <li className="review-empty">
              <p role="status">
                {filter === null ? 'Chưa có nhận xét cho món này.' : `Không có nhận xét ${filter} sao cho món này.`}
              </p>
            </li>
          )}
          {visible.map(({ name, stars, text }) => (
            <li className="review-card" key={name}>
              <div className="review-author">
                <span className="review-avatar" aria-hidden="true">
                  {name.split(' ').map((word) => word[0]).join('')}
                </span>
                <strong>{name}</strong>
                <span className="review-stars" role="img" aria-label={`${stars} trên 5 sao`}>
                  {starLevels.map((level) => (
                    <IconStar key={level} size={15} filled={level <= stars} />
                  ))}
                </span>
              </div>
              <blockquote>{text}</blockquote>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
