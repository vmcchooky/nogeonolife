# Chấm lại — sau bản vá

Đối tượng chấm: `a5cd57b` (đã merge vào `main`), tức PR #11 `fix(a11y): dark-mode contrast P0s, toast
timer, dead drawer`, **cộng** PR #10 `feat/moonstorm-mono-theme` nằm trước nó.

Lưu ý quan trọng: bản vá **không nằm trên nhánh phiên này** (`arena/a3416060-nogeonolife` vẫn ở
`80484ea`). Tôi đọc `a5cd57b` bằng `git show`/`git archive` ra `/tmp`, **không đổi nhánh**, để chấm
đúng thứ bạn vừa ship.

Cách chấm lại: **không tin PR description** — tính lại từng cặp màu trên token *đã resolve* ở cả hai
theme. Không chụp được ảnh (sandbox không có Chromium, whitelist mạng chỉ 4 host), nên vẫn là số đo
từ mã nguồn.

---

## 1. Năm việc đã xin — kiểm chứng từng việc

| # | Việc | Kết quả | Số đo thật vs. PR ghi |
|---|---|---|---|
| #2 | `pill--done` "Đã ghi dấu" ở dark | ✅ **Đúng** | light `#14532D`/`#E4E9F2` = **7,48** (ghi 7,5); dark `#7EE2A8`/`#1E2432` = **9,85** (ghi 9,9) — trước là 1,25 |
| #3 | Pill Nhận biết → cùng màu `#14532D` | ✅ **Đúng** | dùng chung selector `[data-theme="dark"] .tag--nhan-biet`, có comment giải thích |
| #4 | `.button--outline:hover` ở dark | ✅ **Đúng** | wash `.08` → nền `#252831`, chữ `#B9C2D2` = **8,21** (ghi 8,2) — trước là 1,64 |
| #5 | Focus ring ở dark | ✅ **Đúng** | `outline-color: var(--lime)` = `#E8EBF4` trên `#0B0D14` = **16,29** (ghi 16,3) — trước 1,71 |
| #6 | Drawer mobile chết | ⚠️ **Chọn "xoá", và xoá sạch** | State, `scrim`, CSS off-canvas, `setMobileNavOpen` — hết. Mobile còn thanh dưới 5 mục. Đây **không** phải sửa a11y (tôi không gắn nhãn a11y cho nó), nhưng quyết định đúng |
| #9 | Toast timer | ✅ **Đúng phần chính, thiếu 1 dòng** | `useRef<number \| undefined>` + `clearTimeout` trước mỗi toast: hết cảnh toast mới bị timer cũ xoá. Nhưng **chưa clear khi unmount** → rò một timer sau khi `StudyApp` gỡ |

**Điểm công bằng: các con số trong PR description đúng đến 1 chữ số thập phân.** Không có chỗ nào
"ước lượng cho đẹp". Đó là điều hiếm và đáng ghi nhận — nhất là khi 4/5 lỗi tôi bắt đều thuộc loại
dễ vá sai (sửa màu ở light mà quên dark, hoặc ngược lại).

Xác nhận thêm: `npx tsc --noEmit` và `npx eslint src` trên `a5cd57b` — **sạch**.

---

## 2. Nhưng: PR #10 đổi cả hệ màu, và mang về 2 lỗi mới

Bản vá P0 đúng, nhưng nó nằm trên một palette mới **MoonStorm monochrome**: ground `#EDF1FB` (xanh
slate nhạt), card `#FFFFFF`, `--forest` thành `#16161C` (gần đen), `--lime` thành `#C9CED6` (bạc).
Đổi palette thì tôi chấm lại — và ở đây có hai chỗ hỏng **thật**, không phải khẩu vị.

### P0 mới — `--faint` giờ không đạt 4,5:1 ở đúng chỗ nó được dùng nhiều nhất

`--faint` được dùng **66 lần**, toàn cho chữ phụ 6,5–11,5px (nhãn, meta, ngày tháng). Giá trị mới
`#707B8C` trên nền mới:

| Nền | Tương phản | Ngưỡng |
|---|---|---|
| `--paper` `#EDF1FB` | **3,79** | ✗ |
| `--paper-2` `#E2E8F5` (đáy `.meter`, chip) | **3,49** | ✗ |
| `--surface` `#FFFFFF` | **4,28** | ✗ |

So với palette cũ: `#5F6F65` trên `#EDE9DC` = 4,38, trên `#FFFDF7` = 5,23. Tức **bản "mono theme"
làm chữ phụ tệ hơn bản cũ ở mọi nền**, trong khi 124/210 khai báo `font-size` vẫn dưới 12px. Sửa
đúng một token: `--faint: #64707F` → 4,58 trên `#E2E8F5`, 5,4 trên trắng.

### P0 mới — accent "bạc" biến mất trên nền sáng

`--lime: #C9CED6` chỉ đạt **1,29–1,58** trên paper/white. Ở dark thì ổn (nó thành `#E8EBF4` trên nền
đen). Ở **light**, mọi chỗ dùng `var(--lime)` như *dấu hiệu trên nền sáng* giờ là màu tàng hình:

| Chỗ | Cặp màu | Tương phản |
|---|---|---|
| `.quiz-progress span.is-now` (vạch "câu đang làm") | `#C9CED6` trên track `#E2E8F5` | **1,29** (ngưỡng UI 3:1) |
| `.atlas__legend-dot.is-done` (chú giải "Đã ghi dấu") | `#C9CED6` trên frame `#F5F7FA` | **1,47** (cần 3:1) |
| `.atlas__pin.is-complete .atlas__pin-ring` | như trên | **1,47** |
| `.atlas__pin.is-active .atlas__pin-dot` (icon check) | `#C9CED6` trên dot `#16161C`… | 11,4 ✅ (nền đen nên thoát) |

Vạch tiến độ quiz là thứ học sinh **nhìn mỗi câu** để biết còn bao xa; vòng pin hoàn thành là phần
thưởng thị giác của cả bản đồ. Cả hai giờ gần như không thấy ở light. Trước đây lime `#D8F26B` trên
frame `#F5F7FA` cũng chỉ 1,16 — nên **đây là lỗi cũ, không phải mới**, nhưng nó *vẫn còn* và palette
mới không sửa nó. Cách đúng: accent phải **hai giá trị** — `--accent-on-ground` (đậm, dùng trên paper)
và `--accent-mark` (bạc, dùng trên nền đen).

### P1 — Token bị bỏ rơi thêm, không phải bớt

| Chỉ số | Trước | Sau | Nhận xét |
|---|---|---|---|
| Hex cứng ngoài `tokens.css` | 64 | **97** | nhiều hơn 33 |
| `#F4F6F9` (trắng cho chữ trên nền đen) lặp lại | 1 | **15 lần** | đây chính là thứ `--ink-invert` sinh ra để tránh |
| `#F2F4F8` lặp lại | 0 | 6 | |
| `themeColor` trong `layout.tsx` | `#0F3A2E` | `#0F3A2E` (**vẫn cũ**) | thanh trạng thái điện thoại vẫn xanh rừng trên app mono |
| Class CSS chết | 37 | **37** (không đổi) | `callout`, `practice-note`, `formula-tip`, `button--quiet`, `pill--ghost`, `map-stage__head/__hint`, `options__hint`, `quiz-footnote`, `region-reward`, `route-bottom__actions`, `sidebar__label`, `muted-line`, `mission__meta` = **~134 dòng** cho component chưa từng viết |
| Cỡ chữ < 12px | 124/210 | **124/210** (không đổi) | min vẫn 6,5px |
| Số cỡ chữ / số radius | 27 / 16 | **27 / 16** | |

Nói thẳng: bản vá này **giữ nguyên 100% phần typography** và **làm token discipline tệ đi**. Cái bạn
vá là những chỗ tôi *chỉ ra*; cái tôi chấm điểm cao nhất (hệ chữ) thì không đụng.

---

## 3. Về quyết định đổi sang monochrome

Đây là ý đồ thiết kế, không phải lỗi — nhưng tôi phải chấm nó, vì nó đổi thứ tôi cho điểm cao nhất.

**Mất:** "một accent duy nhất" từng là lý do bản cũ được 8,5. Bạc `#C9CED6` **không phải accent** —
nó là màu trung tính thứ ba trong một hệ đã có paper/ink/line. Kết quả: các trạng thái phân biệt bằng
màu (đã xong / đang làm / mới) giờ phân biệt bằng **độ đậm xám**, và ở light chúng chồng nhau
(`#C9CED6` vs `#E2E8F5` = 1,29). Bản đồ mất chất "atlas giấy in", thành dashboard SaaS tối giản.
`--forest` `#16161C` gần `--ink` `#1C1F26` (1,31) nên "khối đen" và "chữ đen" gần như cùng một màu —
màu không còn làm được việc phân tầng, phải dựa vào bóng và viền.

**Được:** monochrome dễ đạt tương phản hơn (bạn đã chứng minh: 3 lỗi dark bay sạch), và rail đen
`#16161C` trông nghiêm hơn forest `#0F3A2E`.

Nếu mục tiêu là "MoonStorm mono" thì ổn. Nếu mục tiêu là *giữ bản sắc atlas* thì bản vá này đã trả
giá bằng đúng thứ đắt nhất. Nói cách khác: **bạn chữa được bệnh nhưng đổi cả khuôn mặt.**

---

## 4. Bảng điểm sau vá

| Hạng mục | Trước | Sau | Vì sao |
|---|---|---|---|
| Bản sắc thị giác | 8,5 | **6,0** | accent bạc không còn là accent; atlas giấy → dashboard mono |
| Typography | 6,5 | **6,0** | không đổi gì, và `--faint` mới làm chữ phụ mờ hơn |
| Màu & dark mode | 7,0 | **7,5** | 3 lỗi dark P0 vá đúng và đủ; nhưng 2 lỗi light mới/cũ còn |
| Bố cục & responsive | 7,5 | **7,8** | drawer chết đã xoá, mobile gọn hơn |
| Trạng thái & chuyển động | 7,0 | **7,3** | toast timer đúng; splash + `role="status"` vẫn còn |
| Accessibility | 5,5 | **6,5** | +1 cho focus ring & 4 cặp màu; −0,5 vì `--faint` 3,49 |
| Nhất quán hệ thống | 6,0 | **5,5** | 97 hex cứng, `#F4F6F9` ×15, `themeColor` cũ |
| Chất lượng code UI | 7,5 | **7,6** | toast ref gọn; 134 dòng CSS chết vẫn nằm |
| **Tổng** | **6,9** | **6,8** | **vá đúng 4/4 lỗi P0 tôi bắt, nhưng theme mới lấy lại gần hết số điểm vừa kiếm** |

Con số 6,8 không phải để trêu. Nó nghĩa: **nếu chỉ chấm phần bạn vừa sửa, đó là 9/10** (đúng, đủ,
số liệu thật, có comment giải thích tại sao). Nhưng điểm tổng của *sản phẩm* phụ thuộc phần chưa sửa,
và phần chưa sửa thì y nguyên.

---

## 5. Bốn dòng để lên 7,8 (không cần chạm bố cục)

1. `--faint: #64707F` — một token, sửa 66 chỗ chữ phụ cùng lúc.
2. Tách accent: `--accent-ground: #3A4353` (dùng cho `.quiz-progress .is-now`, `.atlas__legend-dot.is-done`,
   `.atlas__pin.is-complete .ring`) và giữ `--lime` bạc cho nền đen. Sửa 3 selector, hết 1,29–1,58.
3. `themeColor: "#EDF1FB"` + `media` cho dark (hoặc `#16161C`) — một dòng, cứu thanh trạng thái.
4. `useEffect(() => () => clearTimeout(toastTimer.current), [])` trong `StudyApp` — rò timer cuối cùng.

Làm 4 việc trên: **~7,8**. Thêm type-scale 5 bậc + xoá 134 dòng CSS chết: **8,3**, và lúc đó điểm
mới khớp với chất lượng công việc bạn vừa thể hiện.

---

# 7. Cập nhật: bản đồ đã được làm lại (thay cho mục P0 mục 4)

Bản đồ cũ là lỗi nặng nhất và tôi đã chấm nó ở nhiều mục. Nay đã dựng lại toàn bộ — chi tiết ở
`docs/atlas-redesign.md`. Tóm tắt để cập nhật bảng điểm:

| Hạng mục | Trước | Sau |
|---|---|---|
| Bản đồ — hình học | 13 path vẽ tay, không chiếu | Natural Earth 1:50m, chiếu thật, sai số 0,0000px |
| Vị trí vùng | `x`/`y` đoán tay | kinh–vĩ độ, neo đúng châu lục |
| Cơ chế mở khoá | pin đổi màu | mặt nạ trên đường bờ biển + nhịp nở + cung chặng tiếp |
| Thông tin địa lí | không có | nhãn địa danh, toạ độ, ghi chú vùng, thẻ `RegionAtlasInfo` |

Điểm riêng cho mục "Bản sắc thị giác" của bản đồ: từ **4/10** (không giống bản đồ thật) lên **8/10**
(hình thật, cơ chế có nghĩa, còn thiếu chất "in giấy").
