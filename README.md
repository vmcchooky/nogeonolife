<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/logo-dark.svg">
  <img alt="NOGEONOLIFE" src="public/logo-light.svg" width="240">
</picture>

# NOGEONOLIFE — Hành trình Địa lí 11

Ứng dụng Next.js chuyển nội dung ôn tập từ file HTML sang hành trình khám phá theo chủ đề. Bài học, công thức, câu lý thuyết và câu tính toán mẫu được lưu trong `src/content/source.json`; 101 câu đã duyệt nằm trong `src/content/questions-reviewed.json` và `src/content/questions-practice.json`; 21 nhiệm vụ bản đồ/biểu đồ được khai báo ở `src/lib/missions.ts`.

## Chạy bản xem thử

```bash
npm install
npm run dev
```

Không cần cấu hình Supabase để xem và dùng thử giao diện. Trong chế độ này, ghi chú, highlight, thành tựu và tiến độ được lưu trong trình duyệt hiện tại.

Kiểm tra nội dung và bộ chấm điểm trước khi phát hành:

```bash
npm run check:content   # mã câu hỏi, đáp án, độ phủ bài học
npm run test:engine     # chấm trắc nghiệm, đúng/sai, tính toán, trả lời ngắn
npm run check           # cả hai phần trên + build production
```

`test:engine` chạy trực tiếp `src/lib/evaluate.ts` bằng cơ chế type stripping của Node, nên cần Node 22.6 trở lên; không cần cài thêm thư viện test.

## Bật tài khoản và đồng bộ cloud

1. Tạo dự án Supabase và áp dụng `supabase/migrations/202612010001_initial.sql`.
2. Sao chép `.env.example` thành `.env.local`, rồi điền URL, publishable key và service role key.
3. Chạy lại ứng dụng. Đăng ký/đăng nhập tên tài khoản sẽ bật và tiến độ được đồng bộ qua bảng `student_progress`.
4. Chỉ đặt `SUPABASE_SERVICE_ROLE_KEY` trong môi trường máy chủ/Vercel; không thêm tiền tố `NEXT_PUBLIC_`.

Tài khoản không dùng email thật. Máy chủ ánh xạ tên tài khoản sang danh tính Supabase nội bộ; mật khẩu do Supabase Auth xử lý. Luồng khôi phục mật khẩu chưa có trong bản đầu.

## Triển khai

Kết nối repository với Vercel, khai báo các biến môi trường ở cả Preview và Production, sau đó kiểm tra đăng ký, đăng nhập, đồng bộ và RLS trên dự án Supabase trước khi chia sẻ cho học sinh.


<!-- Bản dựng lại để kích hoạt deploy production sau PR #33. -->

<!-- Bản dựng lại để kích hoạt deploy production sau PR #35. -->

<!-- Bản dựng lại để kích hoạt deploy production sau PR #39. -->
