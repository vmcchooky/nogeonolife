# Chấm điểm UI — NOGEONOLIFE

Phạm vi: toàn bộ 5 màn hình (Tổng quan, Hành trình, Bài học, Luyện tập, Hồ sơ) + shell, dialog đăng nhập,
2 theme, 6 breakpoint. Cách soi: đọc hết ~4.000 dòng CSS + 1.900 dòng TSX, tính tương phản WCAG cho
mọi cặp token, đo mật độ chữ, rà touch target, rà asset và dead code. **Không render được ảnh chụp**
trong sandbox (thiếu Chromium, chỉ có whitelist mạng), nên mọi kết luận dưới đây là kết luận *đo được
từ mã nguồn*, không phải cảm nhận từ ảnh.

---

## Bảng điểm

| Hạng mục | Điểm | Một câu |
|---|---|---|
| Bản sắc thị giác & ý tưởng thiết kế | **8,5** | Atlas giấy + con dấu + bản đồ tự vẽ: đẹp, riêng, không giống template nào. |
| Typography | **6,5** | Bộ đôi Fraunces/SN Pro rất hợp, nhưng nhỏ đến mức khó đọc và có 3 chỗ hỏng tiếng Việt. |
| Màu & dark mode | **7,0** | Palette tốt, dark mode tính toán kỹ — nhưng ~12 chỗ hard-code trắng không đổi theo theme. |
| Bố cục & responsive | **7,5** | Grid/CSS thuần, 4 breakpoint thật sự được dùng; thiếu tablet, thiếu thứ tự DOM đúng. |
| Trạng thái, phản hồi, chuyển động | **7,0** | Hover/press/loading rất có chủ ý; nhưng "đang tải" chỉ là khối xanh trống, và vài luồng UX gãy. |
| Accessibility | **5,5** | Có focus ring, aria, sr-only, reduced-motion — rồi tự phá bằng #7, #8, #9, #10 dưới đây. |
| Nhất quán hệ thống | **6,0** | Token có, nhưng không được tuân: 16 giá trị radius, 27 cỡ chữ, 0 token cỡ chữ. |
| Chất lượng code UI | **7,5** | TypeScript + ESLint sạch, CSS chia lớp rõ ràng; kèm dead CSS và state chết. |
| **Tổng** | **6,9 / 10** | **"Rất đẹp trong ảnh chụp màn hình, hụt khi soi kỹ."** |

Xếp hạng thẳng thắn: đây là UI **trên trung bình rõ rệt** so với đồ án học sinh/sinh viên Việt Nam
(cùng loại thường 3–5 điểm), nhưng **chưa đạt mức sản phẩm**: vì a11y và vì hệ thống chữ.

---

## Điều đáng khen thật (không khen cho có)

1. **Ý tưởng thiết kế có thật, không phải "dark green + vàng".** Paper `#F4F1E8`, forest `#0F3A2E`,
   đúng **một** accent lime `#D8F26B`, thêm gold/coral chỉ để phân loại. Disabled button dùng
   `var(--paper-2)` chứ không `opacity: .5` (shell.css:463) — chuyện nhỏ nhưng người làm UI chuyên
   nghiệp mới nghĩ tới.
2. **Bản đồ không phải ảnh stock.** `WorldMap` vẽ tay path lục địa, graticule, đường route nét đứt,
   hoa hồng hướng Bắc, toạ độ `21°01′B · 105°51′Đ`, chú giải 3 trạng thái, pin có vòng tiến độ
   `conic-gradient` bằng biến CSS thuần (atlas-home.css:64). Đây là chỗ đắt giá nhất của cả app.
3. **Con dấu (Stamp) và con dấu kết quả** xoay nhẹ, có viền đôi — chi tiết "vật lý" khiến người ta nhớ app.
4. **`status-glyph` trạng thái đọc được bằng hình, không cần màu** (StatusGlyph.tsx) — dot / vòng nét
   đứt / cung hở / tam giác. Chuẩn tiếp cận màu, hiếm dự án nào làm.
5. **Golden path khiếm khuyết**: hover, `:active` lún 1px, motion 1 nhịp mỗi lần pointer vào icon,
   `prefers-reduced-motion` tắt sạch, `text-wrap: balance` cho heading và `pretty` cho body, tabular-nums
   cho mọi con số biết thay đổi (tokens.css:236). Đây là chuyện của người *có gu*, không phải người copy.
6. Dark mode **không** chỉ đảo `#fff/#000`: nó có bảng override riêng cho 26 selector "xanh forest sẽ
   chìm vào nền tối nên đổi thành `#93C7A4`" (tokens.css:84–120), và `themeInit` chặn nháy sáng trước
   khi paint. Kỹ.

---

## Chấm thẳng — 14 lỗi, xếp theo mức nhục

### P0 — Nên sửa trước khi cho học sinh dùng

**1. Chữ 6,5px–9,5px: đây là chữ để… không ai đọc.**
Đếm được **124/210 khai báo `font-size` dưới 12px** (59%), nhỏ nhất **6,5px**:
- `atlas-home.css:515` → `7px`; `:197` → `7,5px`; `shell.css:793` → `6,5px` (chữ trong con dấu).
- `responsive.css:230` → pin số hiệu `6,5px` trên điện thoại; `:232` → nhãn đại dương `7px`.
- `shell.css:99` `8,5px`, `:727` `8px`, `:742` `8,5px`; `study.css:290` `7,5px`…
WCAG không đặt sàn cỡ chữ, nhưng dưới 11px với font condensed/letter-spacing .2em là **không đọc nổi
trên màn hình 6,1 inch**. Ẩn bớt nhãn đi còn hơn render chữ không đọc được: `class="sr-only"` rồi vẽ
lại bằng hình.

**2. "Đã ghi dấu" tàng hình ở dark mode — tương phản 1,25:1.**
`shell.css:572` khai báo `.pill--done { background: var(--forest-soft); color: #24503E; }`. Ở dark,
`--forest-soft` thành `#1D4030` → **1,25:1**, tức là gần như một khối xanh đặc, chữ biến mất.
Đây là badge trạng thái *quan trọng nhất* trong màn Bài học. Sai nghiêm trọng, không thể biện hộ.

**3. Pill phân loại (Nhận biết / Thông hiểu / Vận dụng) mất chữ ở dark mode.**
`shell.css:558–560`: `#2C4E3D` trên `#1D4030` = **1,24:1**; `var(--coral)` `#B4552F` trên
`--coral-soft` `#3E261B` = **2,86:1**; `var(--gold)` `#B8862F` trên `#FFFDF7` (light) = **3,18:1**
— dưới 4,5:1 ngay cả ban ngày. Ba nhãn này nằm trên mỗi câu hỏi luyện tập.

**4. Nút `.button--outline:hover` có nền trắng đục — sai theme.**
`shell.css:425` → `background: rgba(255,255,255,.5)`. Ở dark nền tổng hợp ra `#889490`, chữ
`#93C7A4` trên nền đó = **1,64:1**. Hover là trạng thái *luôn* xảy ra; ở chế độ tối, mỗi lần rê chuột
vào "Đăng xuất"/"Lượt mới"/"Về tổng quan" là chữ bốc hơi.

**5. Focus ring vô hình ở dark mode.**
`tokens.css:250` → `outline: 2px solid var(--forest-mid)`; ở dark, `#1C4A3B` trên paper `#0A1F17` =
**1,71:1**. Có ngoại lệ cho hero/sidebar (đổi sang lime) nhưng **toàn bộ phần nội dung** — 90% chỗ
cần tab bàn phím — dùng ring gần như không thấy. Áp lực WCAG 2.4.11 (≥3:1). Với một app học tập
dùng trên laptop nhà trường, đây là lỗi thật.

**6. Nút thật nhưng không làm gì: hamburger không tồn tại.**
`StudyApp.tsx:63` có `mobileNavOpen`, `:390` render `.scrim`, sidebar có `.is-open` — **không một
nút nào gọi `setMobileNavOpen(true)`**. Trên điện thoại, sidebar bị đẩy khỏi màn hình, không có
đường vào: nav 5 mục dưới đáy đủ dùng, nhưng `.scrim` + CSS drawer (~25 dòng) là code chết trình diễn.
Chọn một: xoá drawer, hoặc thêm nút mở ở topbar (và đóng sidebar khi Esc).

### P1 — Đáng sửa trong sprint này

**7. Hệ chữ không có hệ.** 27 cỡ chữ px khác nhau (14,5 / 13,5 / 12,5 / 11,5 / 10,5 / 9,5 / 8,5 / 7,5 /
6,5…), **16** giá trị `border-radius` px (2, 6, 7, 9, 10, 11, 12, 13, 14, 16, 18, 20, 22, 24, 26, 999),
và `--radius-sm` được dùng **0 lần**. Token màu thì tốt, token *hình* thì bỏ hoang. Cần scale 5 bậc
(11/12,5/14/16/20 cho chữ; 10/14/22/999 cho radius) và thay hết literal. Đây là nguyên nhân gốc của lỗi #1.

**8. "Nhịp học hôm nay" đếm câu, không đếm nhịp.** `HomeView.tsx:44` truyền `stats.todayDone` là số
câu đã làm vào vòng tròn "nhịp", nhưng `logActivity(progress, 1)` được gọi trên **mỗi câu** (PracticeView
chỉ gọi `onFinish` một lần cho cả lượt) — nên một lượt 10 câu = +10 nhịp, một nhiệm vụ = +1. Học sinh
thấy "10/5 nhịp" và vòng tròn tràn. Hoặc đổi nhãn thành "câu", hoặc `Math.min`.

**9. Toast có thể đè toast (trạng thái kẹt).** `notify()` (StudyApp.tsx:87) đặt `setToast` rồi
`setTimeout(3200)` **không lưu id, không huỷ**. Bắn 2 toast liên tiếp → timer của toast cũ xoá toast
mới trước 3,2s. Cần `useRef` id và `clearTimeout` trước khi hẹn.

**10. `role="status"` bị đặt lên vùng rỗng thường trực → SR đọc câm hoặc nhiễu.** `StudyApp.tsx:512`
và `LessonBody.tsx:82`. `role="status"`/`aria-live` phải là vùng **có mặt từ đầu và chỉ đổi text**
(theo đúng ARIA), không phải node mount/unmount theo điều kiện. Toast đã có `aria-live="polite"` +
`is-visible` rồi thì đừng đặt `role="status"` nữa; `selection-bar` thì nên `role="region"`
`aria-label="Đoạn đang chọn"`.

**11. Font nạp từ Google Fonts lúc build = một chỗ chết cả site.** `layout.tsx:14–31` dùng
`next/font/google`; `npm run build` trong môi trường không ra được `fonts.googleapis.com` **fail cứng
cả build** (`Failed to fetch SN Pro`). Với app offline-first/trường học, hãy `next/font/local` + file
`.woff2` trong repo (SN Pro và Fraunces đều OFL — được phép). Đồng thời hết chuyện `display: swap`
nháy font.

**12. Thiếu trạng thái tải thật.** `StudyApp.tsx:356` trả về một khối `.boot` xanh trống (chỉ spinner
chữ) trong khi đang `fetch /api/auth/me` + `/api/progress` — nghĩa là **cả app đứng hình ở splash**
trước khi vẽ layout. Không skeleton, không giữ shell. Mạng 3G ở trường = 2–3s màn hình xanh trơn.
Vẽ shell + skeleton 1 hàng thẻ là đủ.

### P2 — Vệ sinh, nhưng đáng ghi vào sổ

**13. Dead code có hệ thống.** 37 class CSS không xuất hiện trong TSX; trong đó `button--quiet`,
`callout` (+`__icon`, `p`), `practice-note` (+3 selector), `quiz-footnote`, `region-reward`,
`options__hint`, `map-stage__hint`, `route-stop__actions` là **~60 dòng CSS cho component chưa bao giờ
được viết**. Cộng thêm 6 file SVG mồi của template Next trong `public/` (`next.svg`, `vercel.svg`,
`file.svg`, `window.svg`, `globe.svg`, `favicon.svg` — không file nào được import). Xoá đi, đừng để
người sau tưởng đó là design system.

**14. Nhất quán nội dung & token chết.** Con số cứng rải rác: `/21`, `/8`, `/6`, `/10` ở
`JourneyView.tsx:34`, `WorldMap.tsx:126`, `ProfileView.tsx:53,61,110,111` — thêm 1 bài là sai hết
(đã có sẵn `lessons.length`, `regions.length`, `achievementDefinitions.length`). Token chết:
`--lime-soft`, `--lime-ink`, `--sage`, `--shadow`, `--radius-sm` = **0 lần dùng**; `--paper` chỉ 2 lần.

---

## Ba thứ *không* phải lỗi nhưng nên biết

- **Không có `loading.tsx` / `error.tsx` / `not-found.tsx`**. Chấp nhận được vì app là một SPA một
  trang, nhưng nếu bật `cacheComponents` thì nên có ít nhất `error.tsx`.
- **`@tailwindcss/turbopack` được nạp cho mọi file `.css` nhưng repo không dùng một class Tailwind
  nào** (không `@import "tailwindcss"`). Đang trả giá build time cho một dependency không dùng.
- **Nav dưới đáy dùng `font-size: 8,5px`** (responsive.css:108) — đúng lỗi #1, nhưng ở đây đau hơn vì
  đó là nhãn điều hướng chính trên điện thoại.

---

## Nếu chỉ được sửa 5 thứ (thứ tự ROI)

1. Sửa 4 cặp màu ở #2/#3/#4/#5 (khoảng 15 dòng CSS) → dark mode từ "hỏng" thành "dùng được".
2. Thiết lập **type scale 5 bậc** và thay hết literal; sàn 11px (riêng mobile-nav 10px, đậm hơn).
3. Xoá drawer chết **hoặc** thêm nút mở (10 phút).
4. `clearTimeout` cho toast + bỏ `role="status"` sai chỗ (10 phút).
5. `next/font/local` cho SN Pro + Fraunces (nửa ngày, nhưng cứu cả pipeline deploy).

Làm xong 5 việc này: 6,9 → **khoảng 8,2/10**, và ở đó mới xứng với phần "đẹp" mà bản thiết kế đã có.

---

## Ghi chú về cách đánh giá

- Tương phản tính bằng công thức WCAG 2.x trên token *sau khi biến CSS được resolve*, có tính các lớp
  `rgba` chồng lên nền (ví dụ hover `rgba(255,255,255,.5)` trên `--surface` tối).
- Mật độ chữ đếm bằng `grep` trên 4 file CSS (2.256 + 956 + 812 + 407 dòng).
- Dead CSS đối chiếu tên class trong CSS với toàn bộ `src/**/*.tsx`; đã kiểm tra thủ công 13 class
  "nghi ngờ" để loại trừ class được ghép chuỗi động.
- `npx tsc --noEmit` và `npm run lint`: **sạch**. Điểm trừ ở đây không phải chất lượng code, mà là
  *quyết định thiết kế*.
