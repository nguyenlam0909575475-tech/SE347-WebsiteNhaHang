import { menu } from './menu'

export const story = {
  subtitle: 'Câu chuyện của Grilli',
  title: 'Hành trình giữ lửa',
  paragraphs: [
    'Niềm đam mê ẩm thực của bếp trưởng Trần Minh Khôi bắt đầu từ những ngày thơ ấu bên bếp than của cha tại Thủ Đức. Sau nhiều năm làm việc tại các nhà hàng ở Sài Gòn và Melbourne, anh trở về quê nhà và thành lập Grilli vào năm 2012, với sáu chiếc bàn nhỏ và một bếp than hoa.',
    'Từ những món nướng mang hương vị thân quen, Grilli dần kết hợp kỹ thuật chế biến phương Tây với nguồn nguyên liệu địa phương, đưa những chai vang từ các vùng đất nổi tiếng trên thế giới đến gần hơn với ẩm thực Việt.',
    'Hơn một thập kỷ trôi qua, Grilli vẫn giữ thói quen lựa chọn nguyên liệu mỗi sớm, nhóm bếp trước giờ đón khách và dành đủ thời gian để từng món ăn đạt đến hương vị trọn vẹn nhất.',
  ],
  quote: 'Điều tôi yêu nhất ở bếp than là sự kiên nhẫn. Mỗi nguyên liệu có một thời điểm chín ngon nhất, và người đầu bếp phải biết chờ đợi khoảnh khắc ấy.',
  quoteBy: 'Trần Minh Khôi, Bếp trưởng & Nhà sáng lập Grilli',
  stats: [
    { value: 14, suffix: '', label: 'Năm hành trình' },
    { value: 46, suffix: '', label: 'Món ăn đặc sắc' },
    { value: 140, suffix: '', label: 'Nhãn rượu vang' },
    { value: 38000, suffix: '+', label: 'Thực khách mỗi năm' },
  ],
}

// The showcase and the dish dialog share the same menu entry.
export const signatureDishes = [
  {
    id: 'wagyu',
    origin: 'Wagyu Úc MB6 · Ủ khô 14 ngày',
    description:
      'Trên bếp than nhãn, những vân mỡ tan dần, để lại lớp vỏ xém thơm. Thử miếng đầu tiên khi còn nóng, rồi chấm thêm chút sốt tiêu xanh Phú Quốc.',
    notes: ['Thăn ngoại', 'Độ chín tùy chọn'],
  },
  {
    id: 'ribs',
    origin: 'Sườn non · Mật ong U Minh',
    description:
      'Sau bốn giờ rim với nước dừa, thịt sườn mềm, dễ tách khỏi xương. Lớp sốt BBQ mật ong sánh lại trên than hồng, thơm khói và ngọt dịu.',
    notes: ['Nướng than hoa', 'Dưa leo muối'],
  },
  {
    id: 'salmon',
    origin: 'Cá hồi Na Uy · Chanh dây Lâm Đồng',
    description:
      'Cá hồi áp chảo vàng mặt, bên trong vẫn mềm mọng. Vị chua thanh của chanh dây quyện cùng bơ lạt, làm dịu vị béo của cá.',
    notes: ['Phi lê', 'Rau củ xào bơ'],
  },
  {
    id: 'mousse',
    origin: 'Phúc bồn tử Đà Lạt · Mascarpone',
    description:
      'Mứt phúc bồn tử chua dịu xen giữa lớp bánh hạnh nhân và kem vani mềm mịn. Hạt dẻ cười rang giòn điểm thêm vị bùi trong từng miếng bánh.',
    notes: ['Cốt hạnh nhân', 'Làm mỗi sáng'],
  },
].map(({ id, origin, description, notes }, i) => {
  const item = menu.find((dish) => dish.id === id)
  if (!item?.pairing || !item.portion) throw new Error(`Missing signature dish details: ${id}`)
  return {
    id,
    index: String(i + 1).padStart(2, '0'),
    name: item.name,
    price: item.price,
    image: item.image,
    wine: item.pairing.name,
    origin,
    description,
    notes: [item.portion, ...notes],
  }
})

export const chef = {
  name: 'Trần Minh Khôi',
  role: 'Bếp trưởng & Nhà sáng lập Grilli',
  image: 'images/chef.webp',
  quote:
    'Với tôi, một món nướng ngon là khi thực khách vẫn nhận ra vị ngọt tự nhiên của nguyên liệu giữa hương thơm của lửa than.',
  bio: 'Với hơn 18 năm kinh nghiệm trong lĩnh vực ẩm thực, bếp trưởng Trần Minh Khôi kết hợp kỹ thuật nướng phương Tây cùng những nguyên liệu đặc trưng của Việt Nam, tạo nên dấu ấn riêng trong từng món ăn tại Grilli.',
  principles: [
    { title: 'Tôn trọng nguyên liệu', text: 'Ưu tiên nguyên liệu tươi theo mùa, sử dụng gia vị vừa đủ để giữ trọn hương vị tự nhiên.' },
    { title: 'Làm chủ ngọn lửa', text: 'Mỗi loại thịt, cá và rau củ đều được nướng ở nhiệt độ và thời gian phù hợp riêng.' },
    { title: 'Chăm chút từng đĩa ăn', text: 'Từ độ chín, nước sốt đến cách trình bày, từng chi tiết đều được kiểm tra trước khi món ăn đến bàn thực khách.' },
  ],
}

export type GalleryCategory = 'space' | 'food' | 'bar' | 'kitchen'

export const galleryFilters: { id: 'all' | GalleryCategory; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'space', label: 'Phòng ăn & Phòng riêng' },
  { id: 'food', label: 'Món nướng' },
  { id: 'bar', label: 'Hầm vang & Quầy bar' },
  { id: 'kitchen', label: 'Bếp than mở' },
]

export interface GalleryItem {
  id: string
  src: string
  caption: string
  category: GalleryCategory
  shape: 'wide' | 'tall' | 'square'
}

export const gallery: GalleryItem[] = [
  { id: 'g1', src: 'images/gal-room-dark.webp?v=4', caption: 'Sảnh chính tầng trệt trước giờ đón khách tối', category: 'space', shape: 'wide' },
  { id: 'g2', src: 'images/gal-grill.webp?v=4', caption: 'Thăn bò nướng trực tiếp trên vỉ gang lửa than nhãn', category: 'kitchen', shape: 'tall' },
  { id: 'g3', src: 'images/gal-steak-spread.webp?v=4', caption: 'Thăn ngoại bò thái lát dùng kèm tỏi nướng và nấm đùi gà', category: 'food', shape: 'square' },
  { id: 'g4', src: 'images/gal-bar.webp?v=4', caption: 'Quầy bar đá trầm và tủ rượu vang nhìn từ sảnh chính', category: 'bar', shape: 'wide' },
  { id: 'g5', src: 'images/gal-room-window.webp?v=4', caption: 'Bàn đôi bên ánh nến dành cho những buổi hẹn riêng tư', category: 'space', shape: 'tall' },
  { id: 'g6', src: 'images/story-main.webp?v=4', caption: 'Sườn non sém cạnh trên bếp than hoa đỏ lửa', category: 'kitchen', shape: 'square' },
  { id: 'g7', src: 'images/gal-shrimp.webp?v=4', caption: 'Tôm sú biển nướng nguyên vỏ giữ vị ngọt tự nhiên', category: 'food', shape: 'wide' },
  { id: 'g8', src: 'images/gal-whisky.webp?v=4', caption: 'Ly cocktail Old Fashioned pha cùng đá nguyên khối vạt tay', category: 'bar', shape: 'tall' },
  { id: 'g9', src: 'images/exp-private.webp?v=4', caption: 'Phòng riêng tầng lửng dành cho nhóm từ 6 đến 12 khách', category: 'space', shape: 'wide' },
  { id: 'g10', src: 'images/gal-flames.webp?v=4', caption: 'Gian bếp mở luôn đỏ lửa suốt ca phục vụ buổi tối', category: 'kitchen', shape: 'tall' },
  { id: 'g11', src: 'images/gal-spritz.webp?v=4', caption: 'Hầm vang gỗ sồi bảo quản 140 nhãn vang ở nhiệt độ tiêu chuẩn', category: 'bar', shape: 'wide' },
  { id: 'g12', src: 'images/exp-acoustic.webp?v=4', caption: 'Góc ban công thoáng gió có nhạc guitar mộc tối cuối tuần', category: 'space', shape: 'square' },
]

export interface Experience {
  id: string
  title: string
  meta: string
  capacity: string
  cta: string
  text: string
  image: string
}

export const experiences: Experience[] = [
  {
    id: 'chef-table',
    title: 'Quầy bếp than mở',
    meta: 'Tầng trệt · Đối diện bếp lửa',
    capacity: 'Dãy 6 ghế lẻ',
    cta: 'Đặt bàn khu vực này',
    text: 'Ngồi ngay trước gian bếp mở để ngắm lửa than nhãn đỏ hồng, nghe tiếng thịt xèo trên vỉ gang và thưởng thức món nướng vừa lên đĩa.',
    image: 'images/exp-chef-table.webp?v=4',
  },
  {
    id: 'private',
    title: 'Phòng riêng tầng lửng',
    meta: 'Tầng lửng · Không gian khép kín',
    capacity: 'Nhóm 6 – 12 khách',
    cta: 'Đặt phòng riêng',
    text: 'Phòng riêng bàn gỗ dài có cửa cách âm và hệ thống nhạc độc lập, phù hợp cho tiệc sinh nhật ấm cúng hoặc buổi gặp gỡ đối tác cần sự kín đáo.',
    image: 'images/exp-private.webp?v=4',
  },
  {
    id: 'acoustic',
    title: 'Ban công thoáng gió',
    meta: 'Thứ Bảy & Chủ Nhật · 19:30 – 21:30',
    capacity: 'Bàn 2 – 6 khách',
    cta: 'Đặt bàn ban công',
    text: 'Khoảng ban công nhiều cây xanh đón gió mát buổi tối. Riêng hai tối cuối tuần từ 19:30 có thêm tiếng đàn guitar mộc nhẹ nhàng.',
    image: 'images/exp-acoustic.webp?v=4',
  },
]

export interface Testimonial {
  id: string
  name: string
  avatar: string
  quote: string
  rating: number
}

export const testimonials: Testimonial[] = [
  {
    id: 't1',
    name: 'Nguyễn Thảo Vy',
    avatar: 'images/avatar-1.webp',
    quote:
      'Phòng riêng ấm cúng và kín đáo, nhân viên tinh ý nhớ trước mẹ mình ăn nhạt nên bếp làm riêng phần sườn ít muối rất vừa miệng. Bánh phúc bồn tử cuối tuần hay hết sớm nên dặn giữ trước là chuẩn nhất.',
    rating: 5,
  },
  {
    id: 't2',
    name: 'Lê Hoàng Phúc',
    avatar: 'images/avatar-2.webp',
    quote:
      'Thăn bò nướng đúng độ chín vừa mình dặn, lát cắt hồng mọng và dậy mùi khói than nhãn rất rõ. Không gian tối dịu, nhạc nhẹ vừa đủ để ngồi trò chuyện lâu mà không bị ồn.',
    rating: 5,
  },
  {
    id: 't3',
    name: 'Phạm Quốc Bảo',
    avatar: 'images/avatar-3.webp',
    quote:
      'Lần đầu thử ghép vang tại bàn mà cảm giác rất gần gũi, không hề bị ngợp. Bạn phục vụ gợi ý cặp cá hồi áp chảo dùng cùng vang trắng Alsace thanh mát, hợp vị đến miếng cuối cùng.',
    rating: 5,
  },
  {
    id: 't4',
    name: 'Trịnh Mai Anh',
    avatar: 'images/avatar-4.webp',
    quote:
      'Vừa gửi yêu cầu đặt bàn khoảng mười phút đã có lễ tân gọi xác nhận chu đáo và hỏi kỹ xem đoàn có ai dị ứng hải sản không. Khay nướng lên bàn nóng hổi, ai trong nhóm cũng ưng ý.',
    rating: 5,
  },
]
