# NOGEONOLIFE — hướng dẫn cho agent tiếp theo

Ứng dụng ôn tập Địa lí 11 (SGK Kết nối tri thức), Next.js 16 + React 19, tiếng Việt, mobile-first. Không có backend bắt buộc: tiến độ lưu `localStorage`; Supabase chỉ bật khi có `.env.local`.

Đọc `README.md`, `docs/content-audit.md` và `docs/question-sources.md` trước khi sửa nội dung.

## Cách kiểm tra

```bash
npm install
npm run dev          # http://localhost:3000
npm run check        # check:content + test:engine + build
npx eslint src
```

`test:engine` cần Node 22.6+ (type stripping). Không thêm thư viện test nếu chưa cần.

## Bản đồ mã

- `src/content/source.json` — 21 bài, công thức, câu lý thuyết và tính toán mẫu.
- `src/content/questions-reviewed.json`, `questions-practice.json` — ngân hàng đã duyệt (hiện 86 câu).
- `src/lib/questions.ts` — ghép ngân hàng, dựng lượt luyện.
- `src/lib/evaluate.ts` — chấm điểm. Mọi dạng câu mới phải có nhánh ở đây và case trong `scripts/test-question-engine.mjs`.
- `src/lib/progress.ts` — XP, streak, 6 thành tựu. Đừng thêm thành tựu trang trí; id cũ trong localStorage phải bị bỏ qua, không reset tiến độ.
- `src/components/StudyApp.tsx` — shell, điều hướng hash, toast, lưu tiến độ.
- `src/components/views/` — Tổng quan, Hành trình, Thư viện, Luyện tập, Hồ sơ.
- `src/components/Icon.tsx` — icon tự vẽ. Không dùng bộ icon bên thứ ba.
- `scripts/validate-content.mjs` — cổng kiểm tra ngân hàng. Sửa câu hỏi xong phải chạy `npm run check:content`.

## Quy ước

- Giọng văn: tiếng Việt, ngắn, cho học sinh lớp 11. Không thêm tiếng Anh vào UI.
- Câu hỏi biên soạn lại theo mục tiêu SGK, không chép đề thi hay sách bài tập.
- Số liệu thật phải có năm và nguồn. Số minh hoạ phải gọi là minh hoạ.
- Câu Đúng/Sai có đúng 4 mệnh đề; response là mảng `"<id>:T|F"`, chỉ chấm khi đủ 4 ý.
- Không đưa secret vào repo. `.env*` đã bị ignore; chỉ commit `.env.example`.
- File `NOGEONOLIFE_Hoc_tap_Dia_li.html` là bản một file đã tách hết, giữ local, không commit.

## Việc nên làm tiếp

Ưu tiên theo `docs/content-audit.md`:

1. Thêm câu Đúng/Sai cho các bài chưa có dạng này (hiện chỉ 7/21 bài).
2. Bổ sung câu vận dụng cho bài 4, 7, 15, 16 (mỗi bài mới có 2 câu).
3. Cập nhật số liệu “đến 2021” (WTO, IMF, EU) bằng câu mới ghi mốc thời gian, không sửa im lặng câu cũ.
4. Đối chiếu SGK khi có bản sách; ghi kết quả vào `docs/content-audit.md`.
5. Supabase/deploy chỉ khi có project thật: migration ở `supabase/migrations/`, không commit key.
