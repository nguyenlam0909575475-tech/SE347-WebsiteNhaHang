export const story = {
  subtitle: 'Câu chuyện của Grilli',
  title: ['Bắt đầu từ một', 'chiếc lò than ở Linh Trung'],
  paragraphs: [
    'Năm 2012, anh Khôi mở quán nướng nhỏ chỉ vỏn vẹn sáu chiếc bàn ngay đầu hẻm, phục vụ sinh viên và anh chị em khu chế xuất. Thực đơn ngày ấy chỉ có sườn non, gà ta và vài xiên thịt ướp sả.',
    'Mười bốn năm sau, quán nhỏ đã thành nhà hàng hai tầng ấm cúng, nhưng căn bếp vẫn giữ bếp than nhãn và thói quen đi chợ lúc 5 giờ sáng. Từng phần ăn đều được nướng mới ngay khi khách gọi, tuyệt đối không nướng sẵn.',
  ],
  quote: 'Than đã đượm, nguyên liệu đã tươi thì gia vị chỉ cần vừa đủ để giữ lấy mùi thơm tự nhiên.',
  quoteBy: 'Bếp trưởng Trần Minh Khôi',
  stats: [
    { value: 14, suffix: '', label: 'Năm giữ lửa than' },
    { value: 46, suffix: '', label: 'Món trong thực đơn' },
    { value: 140, suffix: '', label: 'Nhãn vang trong tủ' },
    { value: 38000, suffix: '+', label: 'Lượt khách mỗi năm' },
  ],
}

export interface SignatureDish {
  id: string
  index: string
  name: string
  origin: string
  description: string
  notes: string[]
  price: number
  image: string
}

export const signatureDishes: SignatureDish[] = [
  {
    id: 'wagyu',
    index: '01',
    name: 'Thăn bò Wagyu nướng than',
    origin: 'Wagyu Úc MB6 · ủ khô 14 ngày',
    description:
      'Thăn ngoại Wagyu Úc MB6 ủ khô 14 ngày, nướng trên than nhãn ở 380°C rồi nghỉ 6 phút trước khi thái. Sốt tiêu xanh Phú Quốc dọn riêng để bạn cảm nhận trọn vị ngọt của miếng đầu tiên.',
    notes: ['200g', 'Chín vừa', 'Than nhãn'],
    price: 890000,
    image: 'images/sig-wagyu.webp',
  },
  {
    id: 'salmon',
    index: '02',
    name: 'Cá hồi áp chảo, sốt chanh dây',
    origin: 'Cá hồi Na Uy · chanh dây Lâm Đồng',
    description:
      'Phi lê cá hồi Na Uy áp chảo săn mặt đến khi dậy vân nướng thơm, phần thịt giữa giữ sắc cam hồng ẩm mượt. Đặt trên bí ngòi, cà rốt thái sợi xào bơ lạt và cải bó xôi non, kèm chanh xanh tươi và sốt chanh dây dọn riêng.',
    notes: ['180g', 'Vân nướng thơm', 'Không gluten'],
    price: 420000,
    image: 'images/sig-salmon.webp',
  },
  {
    id: 'seabass',
    index: '03',
    name: 'Cá chẽm nướng vỉ gang, sốt cà chua bi',
    origin: 'Cá chẽm Vũng Tàu · tiêu đen Phú Quốc',
    description:
      'Phi lê cá chẽm Vũng Tàu khứa caro mặt trên, ướp muối biển cùng tiêu đen giã dập rồi nướng trực tiếp trên vỉ gang than hồng cho dậy làn khói mỏng. Lên bàn dùng kèm sốt cà chua bi nấu thì là dọn nóng.',
    notes: ['200g', 'Khói than hồng', 'Hải sản trong ngày'],
    price: 345000,
    image: 'images/sig-seabass.webp',
  },
  {
    id: 'mousse',
    index: '04',
    name: 'Bánh kem phúc bồn tử & hạt dẻ cười',
    origin: 'Phúc bồn tử Đà Lạt · kem mascarpone vani',
    description:
      'Cốt bánh hạnh nhân mềm xen hai lớp kem mascarpone vani và mứt phúc bồn tử chua thanh, phủ sô-cô-la trắng rắc hạt dẻ cười cùng trái phúc bồn tử tươi nguyên cuống. Bếp làm mẻ nhỏ mỗi sáng, cuối tuần thường hết trước 21 giờ.',
    notes: ['1 phần', 'Mẻ nhỏ trong ngày', 'Hết sớm cuối tuần'],
    price: 135000,
    image: 'images/sig-mousse.webp',
  },
]

export const chef = {
  name: 'Trần Minh Khôi',
  role: 'Bếp trưởng & người sáng lập',
  image: 'images/chef.webp',
  quote:
    'Tôi học nướng từ ba tôi, một người bán thịt nướng ở chợ Thủ Đức. Sau này đi làm bếp ở Sài Gòn và Melbourne, thứ tôi mang về không phải công thức mà là sự kiên nhẫn với lửa.',
  bio: 'Hơn 18 năm đứng bếp, từng làm bếp phó tại hai nhà hàng steakhouse ở Melbourne trước khi về mở Grilli. Mỗi sáng anh vẫn tự đi chợ và chọn than.',
  principles: [
    { title: 'Nguyên liệu trong ngày', text: 'Hải sản và rau nhận trước 7 giờ sáng. Hết thì gạch món, không dùng hàng đông lạnh thay.' },
    { title: 'Lửa than thật', text: 'Than nhãn và than đước, không dùng than tổ ong hay bếp ga cho món nướng.' },
    { title: 'Nướng khi khách gọi', text: 'Không nướng sẵn, không hâm lại. Món lên bàn chậm hơn vài phút nhưng nóng và đúng độ chín.' },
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
