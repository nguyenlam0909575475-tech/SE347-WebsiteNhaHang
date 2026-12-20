import { IconStar } from './Icons'

const score = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export default function DishRating({ rating }: { rating: number }) {
  const value = score.format(rating)
  return (
    <span className="dish-rating" role="img" aria-label={`${value} trên 5 sao`}>
      <IconStar size={15} />
      {value}
    </span>
  )
}
