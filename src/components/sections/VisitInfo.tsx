import { site } from '../../data/site'
import { scrollToTarget } from '../../lib/scroll'
import { IconArrowRight, IconClock, IconLocation, IconPhone } from '../ui/Icons'
import ServiceStatus from '../ui/ServiceStatus'

export default function VisitInfo() {
  return (
    <section id="visit-info" className="visit-info" aria-label="Thông tin ghé thăm Grilli">
      <div className="container visit-grid">
        <div className="visit-item">
          <h2><IconLocation /> Địa điểm</h2>
          <address>{site.address}</address>
          <a className="visit-link hover-underline" href={site.mapLink} target="_blank" rel="noopener noreferrer">
            Xem chỉ đường <IconArrowRight />
          </a>
        </div>
        <div className="visit-item">
          <h2><IconClock /> Giờ mở cửa mỗi ngày</h2>
          <p>{site.hours.map((shift) => shift.value).join(' & ')}</p>
          <ServiceStatus />
        </div>
        <div className="visit-item">
          <h2><IconPhone /> Đặt bàn</h2>
          <a className="visit-phone" href={site.phoneHref}>{site.phone}</a>
          <a
            className="visit-link hover-underline"
            href="#reservation"
            onClick={(event) => {
              event.preventDefault()
              scrollToTarget('reservation')
            }}
          >
            Đặt bàn ngay <IconArrowRight />
          </a>
        </div>
      </div>
    </section>
  )
}
