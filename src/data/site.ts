// Single source of truth for contact details. The Grilli template showed three
// different phone numbers / opening hours in the topbar, drawer and reservation
// card — every component here reads from this file instead.

export const site = {
  name: 'Grilli',
  tagline: 'Nhà hàng Bếp Than Hoa & Rượu Vang',
  address: '102 Đường số 9, P. Linh Trung, TP. Thủ Đức',
  addressFull: '102 Đường số 9, phường Linh Trung, TP. Thủ Đức, TP. Hồ Chí Minh',
  hoursShort: 'Mở cửa mỗi ngày · 11:00 – 14:00 & 17:30 – 22:00',
  phone: '028 3812 4567',
  phoneHref: 'tel:+842838124567',
  hotline: '0909 486 120',
  hotlineHref: 'tel:+84909486120',
  email: 'datban@grilli.vn',
  emailHref: 'mailto:datban@grilli.vn',
  mapEmbed:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d7836.6875!2d106.7695!3d10.8672!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3175276398969f7b%3A0x9672b7efd0893fc4!2zTGluaCBUcnVuZywgVGjhu6cgxJDhu6ljLCBI4buTIENow60gTWluaA!5e0!3m2!1svi!2svn!4v1700000000000!5m2!1svi!2svn',
  mapLink: 'https://www.google.com/maps/search/?api=1&query=Linh+Trung+Thu+Duc+Ho+Chi+Minh',
  hours: [
    { label: 'Bữa trưa', value: '11:00 – 14:00' },
    { label: 'Bữa tối & hầm vang', value: '17:30 – 22:00' },
  ],
  socials: [
    { label: 'Facebook', href: 'https://facebook.com' },
    { label: 'Instagram', href: 'https://instagram.com' },
    { label: 'TikTok', href: 'https://tiktok.com' },
    { label: 'Google Maps', href: 'https://www.google.com/maps/search/?api=1&query=Linh+Trung+Thu+Duc' },
  ],
}

export const navLinks = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'story', label: 'Câu chuyện' },
  { id: 'menu', label: 'Thực đơn' },
  { id: 'experience', label: 'Trải nghiệm' },
  { id: 'gallery', label: 'Không gian' },
  { id: 'contact', label: 'Liên hệ' },
] as const

export const heroSlides = [
  {
    image: 'images/hero-1.webp',
    subtitle: 'Bếp than hoa · Từ 2012',
    title: ['Giữ lửa than hồng,', 'giữ trọn vị ngon'],
    text: 'Than nhãn nhóm mới mỗi sáng, nguyên liệu về bếp từ chợ sớm Thủ Đức.',
  },
  {
    image: 'images/hero-2.webp',
    subtitle: 'Hải sản theo chuyến',
    title: ['Tôm sú, cá chẽm', 'về bếp lúc sáu giờ'],
    text: 'Thực đơn hải sản đổi theo mùa biển và các chuyến xe sớm từ Phan Thiết, Vũng Tàu.',
  },
  {
    image: 'images/hero-3.webp',
    subtitle: 'Bữa tối sum vầy',
    title: ['Ngồi lại thật lâu,', 'chuyện thêm thân tình'],
    text: 'Phòng riêng ấm cúng cho gia đình, góc ban công thoáng gió và tủ vang 140 nhãn.',
  },
]
