# Bản đồ — thiết kế lại

Vấn đề bạn nêu đúng cả ba điểm: bản đồ không giống bản đồ thế giới, cơ chế "sáng lên" không đã, và
tổng thể tệ. Nguyên nhân gốc không phải thiếu mỹ thuật — mà là **bản đồ được vẽ tay bằng 13 đường
bờ biển đoán**, nên không có cách nào để nó giống thật. Sửa mỹ thuật trên nền sai thì vẫn sai.

Bản mới thay ba thứ: **hình học thật**, **cơ chế có nghĩa**, và **thông tin địa lí đúng**.

---

## 1. Hình học: Natural Earth, không vẽ tay

| | Cũ | Mới |
|---|---|---|
| Nguồn hình | 13 path bờ biển tự vẽ trong `WorldMap.tsx` | Natural Earth 1:50m (`world-atlas`), phạm vi công cộng |
| Chiếu | Không có — đặt lục địa bằng mắt | Natural Earth I, fit chính xác vào 1000×500 |
| Vị trí vùng | `x`/`y` phần trăm đoán tay | Kinh–vĩ độ thật, chiếu bằng cùng công thức |
| Kích thước | Không kiểm soát | 160 KB JSON, 1.424 subpath, hồ nội địa giữ nguyên |
| Kiểm chứng | Không có | Script tự so công thức chiếu runtime với d3 (sai số **0.0000px**), tự chặn nếu lệch |

Pipeline: `npm run atlas` → `scripts/build-atlas.mjs` → `src/lib/atlas-geometry.json` (commit cùng
repo, nên app **không gọi dịch vụ bản đồ nào khi chạy** — hợp môi trường lớp học). Đổi độ chi tiết
chỉ cần sửa `SIMPLIFY_QUANTILE` trong script và chạy lại.

Ba lỗi kỹ thuật đáng ghi lại vì chúng là lý do bản đồ cũ không thể đẹp:

1. **Chiều quay ring.** `d3.geoPath` xác định hole ở cấp cả hình. Chiếu từng ring riêng làm ring hồ
   bị hiểu thành "cả mặt cầu trừ lỗ" → bản đồ tô kín. Sửa: chiếu cả feature một lần, vẽ `fill-rule="evenodd"`.
2. **Hệ số km → px.** Thiếu `π/180`, nên bán kính quầng sáng phình ~57 lần và phủ kín bản đồ — đúng
   lúc "cơ chế sáng lên" trông như không có gì xảy ra.
3. **Nhãn biển bị ép chữ hoa.** "THÁI BÌNH DƯƠNG" thành một dải chữ to đè lên lục địa; giờ nhãn biển
   in nghiêng, chữ thường, mờ hơn — như nhãn trong atlas thật.

---

## 2. Cơ chế "sáng lên": ba lớp, theo vật lí của bản đồ giấy

Bản cũ: pin đổi màu viền. Không có cảm giác "vùng đất được mở ra".

Bản mới, mỗi lớp trả lời một câu hỏi khác nhau:

**Lớp 1 — ĐẤT (mặt nạ).** Cùng một `landPath` vẽ hai lần: lớp xám làm nền, lớp sáng cắt bằng `mask`
là các quầng tròn tại vùng đã mở khoá. Vì cắt *trên chính đường bờ biển*, chỉ đất trong quầng sáng —
**biển không bị tô sáng**. Vùng mở ra đọc như "lãnh thổ được khám phá", không phải một vòng tròn dán
lên bản đồ. Bán kính quầng tính bằng **km thật**: Bắc Á sáng rộng hơn Nam Phi, đúng tỉ lệ địa lí.

**Lớp 2 — NHỊP.** Quầng sáng nở ra **một nhịp** khi vùng mở khoá (`atlas-reveal`: scale .25 → 1 trong
0.95s), rồi đứng yên. Bản đồ giấy không tự phát sáng mãi; nhấp nháy liên tục là thứ khiến bản cũ trông
"đồ chơi".

**Lớp 3 — CHẶNG TIẾP.** Không nối tám vùng thành một sợi chỉ (nhìn như mạng nhện, không mang thông
tin). Chỉ **một cung** từ vùng đang chọn tới vùng kế tiếp chưa mở, có nhãn "chặng tiếp · Đông Nam Á".
Cung tính từ toạ độ đã chiếu nên đổi điểm neo là đường tự cập nhật.

**Trường hợp đặc biệt — "Bức tranh toàn cầu".** Vùng này không nằm ở một chỗ nào trên bản đồ (ba bài
mở đầu về toàn cầu hoá). Pin của nó là **huy hiệu la bàn** ở Bắc Đại Tây Dương, và khi mở khoá thì
**toàn bộ đất sáng lên** — đúng nghĩa "bức tranh toàn cầu", thay vì một chấm vô nghĩa giữa biển.

---

## 3. Thông tin địa lí, không chỉ chấm tròn

Mỗi vùng giờ mang dữ liệu thật trong `src/lib/regions.ts`:

- `anchor` — toạ độ đặt pin
- `halo` — tâm + bán kính (km) của vùng sáng
- `labels` — nhãn địa danh (Andes, Amazon, Biển Đông, Mũi Hảo Vọng…) chỉ hiện khi vùng đã mở
- `viewport` — khung bao, dùng cho nút soi vùng và cho thẻ toạ độ
- `note` — một câu địa lí dùng lại được trong UI

Thẻ mới `RegionAtlasInfo` dưới bản đồ hiện **kinh độ – vĩ độ thật** của vùng đang chọn. Đây là thứ
học sinh phải nhớ cho dạng bài "vị trí địa lí", mà bản cũ không có chỗ nào nói ra.

---

## 4. Đã kiểm bằng mắt, không chỉ bằng code

Sandbox không có trình duyệt, nên tôi viết `scripts/preview-atlas.py` (PIL) vẽ đúng dữ liệu của app:
even-odd cho đất, quầng gradient, cung chặng tiếp, nhãn. Chạy `npm run atlas:preview -- --theme dark
--open world,asean,usa` — ảnh ra `docs/atlas-light.png` / `docs/atlas-dark.png`.

Nhờ vậy bắt được đúng ba lỗi ở mục 1 mà đọc code không thấy. Ảnh cuối: đất chưa mở xám, vùng đã mở
sáng trắng viền đậm, cung chặng tiếp một nét, nhãn địa danh chỉ ở vùng đã mở.

---

## 5. Còn lại gì (nói thẳng)

- **Bản đồ chưa "in" được.** Ý tưởng tiếp theo nếu bạn muốn đẩy xa hơn: thêm lớp `pattern` chấm halftone
  và một khung viền đôi kiểu mục lục atlas giấy. Hiện tại nó sạch và đúng, chưa "thủ công".
- **Nhãn địa danh ở light hơi nhạt** (`--faint` #707B8C trên nền trắng = 4,28:1). Sửa `--faint` thành
  `#64707F` là cả bản đồ lẫn 66 chỗ chữ phụ khác cùng đạt.
- **Ẩn bớt nhãn tier 3 ở khung hẹp** đã làm bằng container query; nhưng nếu thêm vùng mới, phải soát
  lại chỗ chồng nhãn bằng `atlas:preview`.
- **`regions.ts` là nguồn toạ độ duy nhất** — nhớ đừng thêm `x`/`y` song song, hai nguồn sẽ lệch nhau.

---

## 6. Ảnh xem trước

- `docs/atlas-light.png` — nền sáng, mở Bức tranh toàn cầu + Đông Nam Á + Hoa Kỳ
- `docs/atlas-dark.png` — bản đêm, cùng trạng thái
