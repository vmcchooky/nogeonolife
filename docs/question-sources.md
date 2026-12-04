# Nguồn và quy trình biên tập câu hỏi

## Quy mô hiện tại

- Ngân hàng luyện tập có 101 câu đã duyệt: 61 câu trong `src/content/questions-reviewed.json` và 40 câu trong `src/content/questions-practice.json`.
- Có trắc nghiệm một đáp án, nhiều đáp án, đúng/sai bốn mệnh đề, đọc bảng, đọc lược đồ, tình huống và tính toán.
- 21 nhiệm vụ thực địa, 5 câu lý thuyết kỹ năng và 4 câu tính toán mẫu nằm trong `src/content/source.json`, được ghép vào cùng một ngân hàng khi chạy ứng dụng.
- Câu hỏi tình huống và bảng có số liệu ghi rõ là dữ liệu minh hoạ. Chúng không mô tả dữ liệu quốc gia thực.

## Nguồn đối chiếu

1. **SGK Địa lí 11 Kết nối tri thức với cuộc sống**: các bài đã chuyển trong `src/content/source.json`; mã bài, trang và nguồn được gắn trong từng câu. Câu hỏi mới diễn đạt lại mục tiêu học tập, không sao chép nguyên văn câu hỏi sách bài tập hoặc đề có bản quyền.
2. **Cấu trúc đề tham khảo của Bộ Giáo dục và Đào tạo từ năm 2025**: tham khảo ba dạng trắc nghiệm khách quan (nhiều lựa chọn, đúng/sai theo bốn ý, trả lời ngắn) và cách đặt câu hỏi trong bối cảnh có ý nghĩa. Đề tốt nghiệp 2025 chủ yếu bám kiến thức lớp 12; ở đây chỉ mượn định dạng, không coi câu hỏi lớp 11 là câu trích từ đề thi tốt nghiệp. [Cấu trúc định dạng đề thi từ năm 2025](https://vqa.moet.gov.vn/vi/news/thong-bao/cau-truc-dinh-dang-de-thi-tot-nghiep-thpt-tu-nam-2025-74.html), [đề tham khảo của Bộ](https://vqa.moet.gov.vn/vi/news/tin-tuc-su-kien/de-thi-tham-khao-ky-thi-tot-nghiep-thpt-tu-nam-2025-159.html).
3. **ASEAN**: câu về 11 thành viên đối chiếu danh sách và mốc gia nhập Timor-Leste ngày 26/10/2025 trên cổng chính thức. Câu có ghi rõ mốc thời gian để không nhầm với SGK xuất bản trước sự kiện này. [Danh sách thành viên ASEAN](https://asean.org/member-states), [Thông tin về ASEAN](https://asean.org/about-asean).
4. **Sách bài tập Địa lí 11 của NXB Giáo dục Việt Nam**: dùng làm định hướng về việc cần có bài luyện và thực hành song hành với SGK; không chép câu hỏi từ sách. [Thông tin ấn phẩm](https://shop.sobee.vn/products/sach-bai-tap-dia-li-11-ket-noi-tri-thuc-voi-cuoc-song).

## Nguyên tắc duyệt

- Mỗi câu có mục tiêu, mức độ, chủ đề, lời giải và nguồn tham chiếu.
- Câu tính toán ghi công thức, phép tính và đơn vị; câu Đúng/Sai có đúng bốn mệnh đề, chấm đủ cả bộ.
- Số liệu thật phải có nguồn và năm. Số minh hoạ phải được gọi rõ là minh hoạ.
- Câu lấy trực tiếp từ ngân hàng đề hoặc tài liệu có bản quyền chỉ được thêm khi người biên tập có quyền sử dụng và đã lưu nguồn, trang/năm, đáp án chuẩn. Các câu đang phát hành là câu biên soạn mới theo nội dung SGK và định dạng đánh giá, không phải bản chép đề thi.
- Khi thêm nội dung, chạy `npm run check:content`; chỉ câu có trạng thái `published` mới được đưa vào lượt luyện.
