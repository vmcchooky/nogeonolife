# Kiểm kê nội dung

Nguồn bài học: mảng bài giảng đã chuyển từ tệp HTML ban đầu sang `src/content/source.json`. Bản Next.js giữ nguyên 21 bài học và phần phụ lục thuật ngữ; câu hỏi luyện tập nằm trong `src/content/questions-reviewed.json` (61 câu) và `src/content/questions-practice.json` (40 câu).

Kiểm kê này xác nhận nội dung đã được chuyển và mỗi bài có ít nhất một câu hỏi đã duyệt. Việc đối chiếu từng trang SGK vẫn là bước biên tập độc lập trước khi công bố rộng rãi.

## Độ phủ câu hỏi

| Bài | Tên bài | Câu đã duyệt |
|---:|---|---:|
| 1 | Sự khác biệt về trình độ phát triển kinh tế – xã hội của các nhóm nước | 3 |
| 2 | Toàn cầu hoá và khu vực hoá kinh tế | 4 |
| 4 | Một số tổ chức quốc tế và khu vực, an ninh toàn cầu | 3 |
| 6 | Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội khu vực Mỹ La-tinh | 4 |
| 7 | Kinh tế khu vực Mỹ La-tinh | 3 |
| 9 | Liên minh châu Âu – một liên kết kinh tế khu vực lớn | 4 |
| 11 | Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội khu vực Đông Nam Á | 5 |
| 12 | Kinh tế khu vực Đông Nam Á | 3 |
| 13 | Hiệp hội các quốc gia Đông Nam Á (ASEAN) | 3 |
| 15 | Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội khu vực Tây Nam Á | 3 |
| 16 | Kinh tế khu vực Tây Nam Á | 3 |
| 18 | Vị trí địa lí, điều kiện tự nhiên và dân cư Hoa Kỳ | 3 |
| 19 | Kinh tế Hoa Kỳ | 3 |
| 20 | Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội Liên bang Nga | 3 |
| 21 | Kinh tế Liên bang Nga | 3 |
| 23 | Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội Nhật Bản | 4 |
| 24 | Kinh tế Nhật Bản | 3 |
| 26 | Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội Trung Quốc | 5 |
| 27 | Kinh tế Trung Quốc | 3 |
| 30 | Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội Cộng hoà Nam Phi | 3 |
| 31 | Kinh tế Cộng hoà Nam Phi | 5 |
| — | Kĩ năng tính toán và câu hỏi khái quát (không gắn bài) | 28 |

Ngoài ra có 21 nhiệm vụ thực địa (một nhiệm vụ mỗi bài), 5 câu lý thuyết kỹ năng và 4 câu tính toán mẫu trong `src/content/source.json`.

## Phân bố theo dạng và độ khó

| Dạng | Số câu | | Độ khó | Số câu |
|---|---:|---|---|---:|
| Trắc nghiệm một đáp án | 38 | | Nhận biết | 8 |
| Tính toán | 23 | | Thông hiểu | 49 |
| Nhiều đáp án | 8 | | Vận dụng | 44 |
| Đúng/Sai bốn mệnh đề | 22 | | | |
| Tình huống | 6 | | | |
| Đọc bảng số liệu | 2 | | | |
| Đọc lược đồ | 2 | | | |

## Rà soát biên tập ngày 04/12/2026

Đợt rà soát này kiểm tra chéo 86 câu với nội dung 21 bài trong `src/content/source.json`. Các lỗi đã sửa:

- **Câu lạc bài**: `concept-geography-04` (nông nghiệp Hoa Kỳ) chuyển từ bài 23 sang bài 19; `concept-geography-15` (Andes) từ bài 19 sang bài 6; `concept-geography-09` (địa hình Nhật Bản) từ bài 15 sang bài 23; `concept-geography-08` (thị trường chung EU) từ bài 11 sang bài 9.
- **Bài không có trong chương trình**: `concept-geography-02` (nội địa Ô-xtrây-li-a) và `concept-geography-07` (sông Nin, Ai Cập) để `lessonId: null` vì 21 bài không có bài Ô-xtrây-li-a và Ai Cập; `concept-geography-14` (gió mùa Nam Á) cũng để `null`.
- **Chủ đề chung chung**: 20 câu `concept-geography-*` đổi từ “Địa lí kinh tế và khu vực” sang chủ đề nêu rõ trọng tâm (ví dụ “Kinh tế Nhật Bản · ngoại thương”).
- **Bài mỏng câu hỏi**: bổ sung 4 câu đã duyệt cho bài 4 (an ninh phi truyền thống), bài 7 (cơ cấu GDP 2020), bài 15 (kênh Xuy-ê) và bài 16 (dầu khí là ngành then chốt). Mỗi bài hiện có ít nhất 2 câu.
- **Kiểm tra đáp số**: 23 câu tính toán được tính lại độc lập, tất cả khớp; không có đáp số nào cần làm tròn mà để dung sai bằng 0.

Các giới hạn còn lại:

- Bài 4, 7, 15, 16 mới có 2 câu; nên bổ sung thêm câu vận dụng khi có thời gian.
- Mỗi bài đã có ít nhất một câu Đúng/Sai bốn mệnh đề (thêm 15 câu ngày 04/12/2026 cho các bài trước đó chưa có dạng này).
- Số liệu SGK ghi “đến 2021” (số thành viên WTO, IMF, EU) chưa được cập nhật trong câu hỏi; chỉ câu ASEAN dùng số liệu hiện hành 11 thành viên.
- Câu hỏi dùng số minh hoạ vẫn ghi rõ là minh hoạ; chưa thay bằng số liệu có nguồn.

## Việc cần làm khi duyệt nội dung

- Đối chiếu từng bài, mục kiến thức, thuật ngữ và thứ tự với bản SGK đang dùng.
- Bổ sung vào bảng này các bài hoặc mục còn thiếu; đánh dấu rõ bài thực hành/dự án nếu chúng nằm trong SGK.
- Với mỗi câu hỏi, kiểm tra đáp án, giải thích, độ khó, mục tiêu, nguồn tham chiếu và các cách diễn đạt được chấp nhận.
- Thay dữ liệu minh hoạ bằng dữ liệu có nguồn khi câu hỏi yêu cầu suy luận từ số liệu thực tế; ghi rõ năm và đơn vị.
- Chạy `npm run check:content` sau mỗi lần sửa ngân hàng câu hỏi.