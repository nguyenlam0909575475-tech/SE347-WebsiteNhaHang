// Single source of truth for contact details. The Grilli template showed three
// different phone numbers / opening hours in the topbar, drawer and reservation
// card — every component here reads from this file instead.

// Demo pin on the open plot beside Hẻm 47, without a fictional street number.
const address = 'Hẻm 47 Đường số 17, Thủ Đức'
const mapLink = 'https://www.google.com/maps/dir/?api=1&destination=10.86411%2C106.78599'
const hours = [
  { label: 'Bữa trưa', opens: '10:00', closes: '14:00' },
  { label: 'Bữa tối & hầm vang', opens: '17:30', closes: '22:00' },
].map((shift) => ({ ...shift, value: `${shift.opens} – ${shift.closes}` }))

export const site = {
  name: 'Grilli',
  tagline: 'Nhà hàng Bếp Than Hoa & Rượu Vang',
  address,
  addressFull: `${address}, TP. Hồ Chí Minh`,
  hours,
  hoursShort: `Mở cửa mỗi ngày · ${hours.map((shift) => shift.value).join(' & ')}`,
  phone: '028 3812 4567',
  phoneHref: 'tel:+842838124567',
  hotline: '0909 486 120',
  hotlineHref: 'tel:+84909486120',
  email: 'datban@grilli.vn',
  emailHref: 'mailto:datban@grilli.vn',
  mapLink,
  socials: [
    { label: 'Facebook', href: 'https://facebook.com' },
    { label: 'Instagram', href: 'https://instagram.com' },
    { label: 'TikTok', href: 'https://tiktok.com' },
    { label: 'Google Maps', href: mapLink },
  ],
}

// The first destination is also the start of the group for scroll tracking.
export const navLinks = [
  {
    label: 'Trang chủ',
    links: [
      { id: 'home', label: 'Giới thiệu Grilli' },
      { id: 'visit-info', label: 'Thông tin ghé thăm' },
      { id: 'pillars', label: 'Hương vị làm nên Grilli' },
    ],
  },
  {
    label: 'Câu chuyện',
    links: [
      { id: 'story', label: 'Hành trình giữ lửa' },
      { id: 'chef', label: 'Bếp trưởng' },
      { id: 'principles', label: 'Triết lý ẩm thực' },
    ],
  },
  {
    label: 'Thực đơn',
    links: [
      { id: 'signature', label: 'Món đặc trưng' },
      { id: 'menu', label: 'Thực đơn chính' },
      { id: 'saved-dishes', label: 'Món yêu thích' },
    ],
  },
  {
    label: 'Trải nghiệm',
    links: [
      { id: 'experience', label: 'Thưởng vang tại bàn' },
      { id: 'seating', label: 'Chỗ ngồi theo dịp hẹn' },
    ],
  },
  {
    label: 'Không gian',
    links: [
      { id: 'gallery', label: 'Thư viện ảnh' },
      { id: 'strengths', label: 'Vì sao chọn Grilli' },
      { id: 'testimonials', label: 'Cảm nhận thực khách' },
    ],
  },
  {
    label: 'Liên hệ',
    links: [
      { id: 'reservation', label: 'Đặt bàn trực tuyến' },
      { id: 'contact', label: 'Thông tin liên hệ' },
      { id: 'map', label: 'Bản đồ và chỉ đường' },
      { id: 'newsletter-title', label: 'Đăng ký nhận tin' },
    ],
  },
].map((group) => ({ ...group, id: group.links[0].id }))

export const heroSlides = [
  {
    // Original AI-generated still lifes for the landscape and portrait hero.
    image: 'images/hero-steak-wine.webp',
    portrait: 'images/hero-steak-wine-portrait.webp',
    subtitle: 'Grilli · Thủ Đức · Từ 2012',
    title: ['Món nướng than hoa', '& Rượu vang'],
    text: 'Tại Grilli, chúng tôi kết hợp nghệ thuật nướng trên than hoa với những dòng vang tuyển chọn, mang đến trải nghiệm ẩm thực Âu – Việt ngay giữa lòng Thủ Đức.',
    cta: 'Khám phá thực đơn',
    target: 'menu',
  },
  {
    // Gonzalo Guzman, Pexels · https://www.pexels.com/photo/3997609/
    image: 'images/hero-charcoal.webp',
    subtitle: 'Tinh hoa ẩm thực',
    title: ['Trọn vị ngon', 'từ lửa than'],
    text: 'Từ thăn bò Wagyu mềm mọng đến hải sản tươi trong ngày, mỗi món ăn đều được nướng khi bạn gọi, giữ trọn hương vị tự nhiên cùng chút khói than đặc trưng.',
    cta: 'Xem món đặc trưng',
    target: 'signature',
  },
  {
    image: 'images/hero-candlelight.webp?v=3',
    candlelight: true,
    subtitle: 'Không gian Grilli',
    title: ['Mỗi cuộc hẹn,', 'một dấu ấn riêng'],
    text: 'Một bữa tối lãng mạn, buổi sum họp gia đình hay cuộc gặp gỡ đối tác. Grilli luôn có một góc ngồi dành riêng cho những khoảnh khắc của bạn.',
    cta: 'Đặt bàn ngay',
    target: 'reservation',
  },
]
