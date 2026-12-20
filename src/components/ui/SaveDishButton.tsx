import type { MenuItem } from '../../data/menu'
import { gsap, prefersReducedMotion } from '../../lib/gsap'
import { useSavedDishes } from '../SavedDishes'
import { IconHeart } from './Icons'

type Props = { dish: Pick<MenuItem, 'id' | 'name'>; tabIndex?: number }

export default function SaveDishButton({ dish, tabIndex }: Props) {
  const { ids, toggle } = useSavedDishes()
  const saved = ids.includes(dish.id)

  return (
    <button
      type="button"
      className="save-dish"
      tabIndex={tabIndex}
      aria-label={`${saved ? 'Bỏ lưu' : 'Lưu'} món ${dish.name}`}
      aria-pressed={saved}
      title={saved ? 'Bỏ lưu món' : 'Lưu món để chọn khi đặt bàn'}
      onClick={(event) => {
        toggle(dish.id)
        if (prefersReducedMotion()) return
        const ring = event.currentTarget.querySelector('.save-dish-ring')
        if (saved) {
          gsap.set(ring, { opacity: 0, overwrite: true })
        } else {
          gsap.fromTo(
            ring,
            { scale: 0.85, opacity: 0.95 },
            { scale: 1.55, opacity: 0, duration: 0.58, ease: 'power1.out', overwrite: true },
          )
        }
        gsap.fromTo(
          event.currentTarget.querySelector('svg'),
          { scale: saved ? 0.82 : 0.55, transformOrigin: 'center' },
          {
            scale: 1,
            duration: saved ? 0.24 : 0.65,
            ease: saved ? 'power2.out' : 'elastic.out(1.35, 0.45)',
            overwrite: true,
            clearProps: 'transform',
          },
        )
      }}
    >
      <span className="save-dish-ring" aria-hidden="true" />
      <IconHeart size={19} />
    </button>
  )
}
