/**
 * Tám vùng của hành trình, neo bằng **toạ độ địa lí thật**.
 *
 * Trước đây mỗi vùng có `x`/`y` phần trăm đoán tay, nên pin không rơi đúng chỗ
 * trên hình chiếu. Giờ vùng khai báo kinh–vĩ độ, `atlas-projection.ts` chiếu ra
 * cùng hệ với đường bờ biển trong `atlas-geometry.json`.
 *
 * Bốn trường thêm vào để bản đồ có "cơ chế" chứ không chỉ là chấm tròn:
 *  - `anchor`    : điểm đặt pin (giữa vùng, hoặc thủ đô tiêu biểu)
 *  - `halo`      : tâm + bán kính (km) của quầng sáng khi vùng đã mở khoá
 *  - `labels`    : nhãn địa danh hiện khi vùng đã mở (kinh–vĩ độ + cỡ chữ)
 *  - `viewport`  : khung bao (kinh–vĩ độ) dùng cho nút "soi vùng" trên bản đồ
 */
import source from "@/content/source.json";
import type { Lesson, Region } from "./types";

/* Đọc thẳng nguồn thay vì import từ `content.ts`: `content.ts` re-export vùng
   từ file này, nên mượn ngược lại sẽ thành vòng import và `lessons` chưa kịp
   khởi tạo lúc dựng module. */
const sourceLessons = (source as { lessons: Lesson[] }).lessons.filter((lesson) => lesson.id > 0);

const byId = new Map(sourceLessons.map((lesson) => [lesson.id, lesson]));

export type RegionLabel = {
  text: string;
  lon: number;
  lat: number;
  /** Thứ tự ưu tiên khi chật chỗ: 1 = luôn hiện, 3 = ẩn trước. */
  tier?: 1 | 2 | 3;
  size?: "sm" | "md";
  ocean?: boolean;
};

export type RegionMeta = Region & {
  /**
   * "global": vùng không nằm ở một toạ độ nào cả (bài mở đầu về toàn cầu hoá).
   * Pin của nó là huy hiệu la bàn ở góc bản đồ, và khi mở khoá thì TOÀN BỘ đất
   * sáng lên — đúng nghĩa "bức tranh toàn cầu", thay vì một chấm giữa đại dương.
   */
  kind?: "global" | "area";
  /** Điểm đặt pin — cùng kinh–vĩ độ với vùng, tách ra để pin có thể đứng ở
   *  thủ đô/thành phố tiêu biểu thay vì tâm hình học. */
  anchor: { lon: number; lat: number };
  halo: { lon: number; lat: number; radiusKm: number };
  labels: RegionLabel[];
  viewport: { lon: [number, number]; lat: [number, number] };
  /** Câu mô tả ngắn dùng trong bảng "chú giải vùng" dưới bản đồ. */
  note: string;
};

const base: RegionMeta[] = [
  {
    id: "world",
    title: "Bức tranh toàn cầu",
    sub: "Kết nối và phát triển",
    kind: "global",
    lon: -32,
    lat: 56,
    note: "Ba bài mở đầu không thuộc một châu lục nào: chúng nói về cách thế giới vận hành.",
    lessonIds: [1, 2, 4],
    anchor: { lon: -34, lat: 60 },
    halo: { lon: -32, lat: 56, radiusKm: 2400 },
    viewport: { lon: [-70, 110], lat: [-20, 82] },
    labels: [
      { text: "TOÀN CẦU", lon: -32, lat: 62, tier: 1, size: "md" },
      { text: "BẮC ÂU", lon: 18, lat: 64, tier: 2, size: "sm" },
      { text: "TRUNG ÂU", lon: 12, lat: 49, tier: 3, size: "sm" },
    ],
  },
  {
    id: "latin",
    title: "Mỹ La-tinh",
    sub: "Từ Andes đến Amazon",
    lon: -60,
    lat: -12,
    note: "Mỹ La-tinh nằm trọn ở bán cầu Tây, kẹp giữa Thái Bình Dương và Đại Tây Dương.",
    lessonIds: [6, 7],
    anchor: { lon: -60, lat: -12 },
    halo: { lon: -60, lat: -12, radiusKm: 3200 },
    viewport: { lon: [-92, -34], lat: [-56, 22] },
    labels: [
      { text: "MỸ LA-TINH", lon: -62, lat: -22, tier: 1, size: "md" },
      { text: "ANDES", lon: -71, lat: -18, tier: 2, size: "sm" },
      { text: "AMAZON", lon: -58, lat: -4, tier: 2, size: "sm" },
      { text: "Thái Bình Dương", lon: -100, lat: -18, tier: 3, ocean: true },
      { text: "Đại Tây Dương", lon: -22, lat: -20, tier: 3, ocean: true },
    ],
  },
  {
    id: "europe",
    title: "Châu Âu",
    sub: "Một liên minh nhiều sắc màu",
    lon: 10,
    lat: 50,
    note: "Liên minh châu Âu là khối liên kết kinh tế sâu nhất thế giới — nhưng lãnh thổ rất nhỏ.",
    lessonIds: [9],
    anchor: { lon: 10, lat: 50 },
    halo: { lon: 10, lat: 50, radiusKm: 1600 },
    viewport: { lon: [-12, 32], lat: [34, 62] },
    labels: [
      { text: "CHÂU ÂU", lon: 14, lat: 56, tier: 1, size: "md" },
      { text: "Biển Địa Trung Hải", lon: 16, lat: 36, tier: 3, size: "sm", ocean: true },
    ],
  },
  {
    id: "asean",
    title: "Đông Nam Á",
    sub: "Những nhịp cầu biển đảo",
    lon: 105,
    lat: 8,
    note: "Nằm giữa Ấn Độ Dương và Thái Bình Dương, Đông Nam Á gồm phần lục địa và hàng nghìn đảo.",
    lessonIds: [11, 12, 13],
    anchor: { lon: 105, lat: 8 },
    halo: { lon: 108, lat: 8, radiusKm: 2100 },
    viewport: { lon: [92, 141], lat: [-11, 29] },
    labels: [
      { text: "ĐÔNG NAM Á", lon: 108, lat: 2, tier: 1, size: "md" },
      { text: "Biển Đông", lon: 114, lat: 14, tier: 2, size: "sm", ocean: true },
      { text: "Biển Đông", lon: 112, lat: 6, tier: 2, size: "sm", ocean: true },
    ],
  },
  {
    id: "west-asia",
    title: "Tây Nam Á",
    sub: "Ngã ba ba châu lục",
    lon: 45,
    lat: 27,
    note: "Tây Nam Á là cầu nối Á – Âu – Phi, và là nơi giữ phần lớn trữ lượng dầu mỏ thế giới.",
    lessonIds: [15, 16],
    anchor: { lon: 45, lat: 27 },
    halo: { lon: 45, lat: 27, radiusKm: 1500 },
    viewport: { lon: [26, 66], lat: [10, 44] },
    labels: [
      { text: "TÂY NAM Á", lon: 46, lat: 32, tier: 1, size: "md" },
      { text: "Vịnh Ba Tư", lon: 51, lat: 26, tier: 2, size: "sm", ocean: true },
    ],
  },
  {
    id: "usa",
    title: "Hoa Kỳ",
    sub: "Một không gian rộng lớn",
    lon: -100,
    lat: 40,
    note: "Hoa Kỳ gồm ba phần: lãnh thổ trung tâm Bắc Mỹ, bán đảo A-la-xca và quần đảo Ha-oai.",
    lessonIds: [18, 19],
    anchor: { lon: -100, lat: 40 },
    halo: { lon: -100, lat: 40, radiusKm: 2200 },
    viewport: { lon: [-126, -66], lat: [24, 50] },
    labels: [
      { text: "HOA KỲ", lon: -101, lat: 41, tier: 1, size: "md" },
      { text: "A-la-xca", lon: -152, lat: 64, tier: 2, size: "sm" },
      { text: "Ha-oai", lon: -157, lat: 19, tier: 3, size: "sm" },
    ],
  },
  {
    id: "eurasia",
    title: "Bắc Á & Đông Á",
    sub: "Nga · Nhật Bản · Trung Quốc",
    lon: 100,
    lat: 55,
    note: "Vùng rộng nhất hành trình: từ đồng bằng Đông Âu qua Xibia đến các đảo Nhật Bản.",
    lessonIds: [20, 21, 23, 24, 26, 27],
    anchor: { lon: 100, lat: 55 },
    halo: { lon: 105, lat: 55, radiusKm: 3600 },
    viewport: { lon: [28, 150], lat: [18, 76] },
    labels: [
      { text: "LIÊN BANG NGA", lon: 92, lat: 60, tier: 1, size: "md" },
      { text: "TRUNG QUỐC", lon: 104, lat: 34, tier: 1, size: "md" },
      { text: "NHẬT BẢN", lon: 139, lat: 36, tier: 2, size: "sm" },
      { text: "Xibia", lon: 105, lat: 64, tier: 3, size: "sm" },
    ],
  },
  {
    id: "africa",
    title: "Nam Phi",
    sub: "Mũi cực nam châu Phi",
    lon: 25,
    lat: -29,
    note: "Nam Phi nằm trọn ở bán cầu Nam, giáp cả Đại Tây Dương và Ấn Độ Dương.",
    lessonIds: [30, 31],
    anchor: { lon: 25, lat: -29 },
    halo: { lon: 25, lat: -29, radiusKm: 1500 },
    viewport: { lon: [14, 36], lat: [-36, -20] },
    labels: [
      { text: "NAM PHI", lon: 24, lat: -30, tier: 1, size: "md" },
      { text: "Mũi Hảo Vọng", lon: 18.5, lat: -34.4, tier: 2, size: "sm" },
    ],
  },
];

/** Thứ tự này là thứ tự kể chuyện của bản đồ: từ cái nhìn toàn cầu vào từng vùng. */
export const regionMeta = base;
export const regions: Region[] = base;
export const regionById = new Map(base.map((region) => [region.id, region]));
export const regionByLesson = new Map<number, RegionMeta>();
for (const region of base) for (const id of region.lessonIds) regionByLesson.set(id, region);

/** Bài học thuộc vùng, đã tra sẵn tên — dùng cho nhãn pin và bảng chú giải. */
export function regionLessons(region: Region): Lesson[] {
  return region.lessonIds.map((id) => byId.get(id)).filter((lesson): lesson is Lesson => Boolean(lesson));
}

export const totalRegions = base.length;
