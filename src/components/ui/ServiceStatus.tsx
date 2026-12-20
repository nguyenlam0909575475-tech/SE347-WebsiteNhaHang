import { useEffect, useState } from 'react'
import { site } from '../../data/site'

const restaurantTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
})

export default function ServiceStatus() {
  const [time, setTime] = useState(() => restaurantTime.format(new Date()))

  useEffect(() => {
    const updateTime = () => setTime(restaurantTime.format(new Date()))
    const timer = window.setInterval(updateTime, 10000)
    document.addEventListener('visibilitychange', updateTime)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', updateTime)
    }
  }, [])

  const current = site.hours.find(({ opens, closes }) => time >= opens && time < closes)
  const next = site.hours.find(({ opens }) => opens > time)
  const nextOpening = next ? next.opens : `${site.hours[0].opens} ngày mai`

  return (
    <span role="status" className={`service-pill ${current ? 'is-open' : 'is-rest'}`}>
      <span className="service-dot" aria-hidden="true" />
      {current ? `Đang mở cửa · Đến ${current.closes}` : `Đóng cửa · Mở lúc ${nextOpening}`}
    </span>
  )
}
