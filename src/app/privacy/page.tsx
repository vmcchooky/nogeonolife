import type { Metadata } from "next";
import Link from "next/link";
import LogoMark from "@/components/LogoMark";

export const metadata: Metadata = {
  title: "Chính sách riêng tư — NOGEONOLIFE",
  description:
    "Nogeonolife thu thập những dữ liệu nào, dùng để làm gì và quyền của người dùng đối với dữ liệu của mình.",
};

/* Standalone legal page, linked from the Google OAuth consent screen.
   Plain server component: no app shell, no client state. */
export default function PrivacyPage() {
  return (
    <main className="privacy-page">
      <div className="privacy-inner">
        <header className="privacy-head">
          <span className="privacy-brand">
            <LogoMark size={34} />
            <strong>NOGEONOLIFE</strong>
          </span>
          <Link className="privacy-back" href="/">
            Về trang chủ
          </Link>
        </header>

        <h1>Chính sách riêng tư</h1>
        <p className="privacy-meta">
          Cập nhật lần cuối: 06/12/2026 · Áp dụng cho trang
          nogeonolife.quorix.io.vn
        </p>
        <p className="privacy-lead">
          Nogeonolife là ứng dụng ôn tập Địa lí 11 do nhóm học sinh lớp 11AX,
          Trường THPT Cái Bè làm chủ dự án; Quorix Việt Nam phát triển theo ủy
          thác. Trang này nói rõ ứng dụng thu thập dữ liệu gì, dùng để làm gì
          và bạn có quyền gì với dữ liệu của mình.
        </p>

        <h2>1. Dữ liệu chúng tôi thu thập</h2>
        <ul>
          <li>
            <strong>Khi dùng thử không cần tài khoản:</strong> tiến độ học chỉ
            lưu trong trình duyệt trên thiết bị của bạn. Chúng tôi không nhận
            được dữ liệu này.
          </li>
          <li>
            <strong>Khi đăng ký bằng tên tài khoản:</strong> tên tài khoản,
            tên hiển thị và mật khẩu (được mã hóa một chiều, không ai đọc lại
            được mật khẩu gốc).
          </li>
          <li>
            <strong>Khi đăng nhập bằng Google:</strong> họ tên, địa chỉ email
            và ảnh đại diện mà tài khoản Google của bạn cung cấp. Ứng dụng
            không bao giờ nhận được mật khẩu Google của bạn.
          </li>
          <li>
            <strong>Tiến độ học tập khi đã đăng nhập:</strong> bài đã học và
            hoàn thành, kết quả luyện tập, ghi chú, điểm nhấn trong bài và
            ngày học — để đồng bộ giữa các thiết bị của bạn.
          </li>
        </ul>

        <h2>2. Mục đích sử dụng</h2>
        <p>
          Dữ liệu chỉ dùng để vận hành tài khoản và đồng bộ tiến độ học của
          chính bạn. Chúng tôi không bán dữ liệu, không dùng dữ liệu cho quảng
          cáo và không chia sẻ cho bên thứ ba vì mục đích thương mại.
        </p>

        <h2>3. Lưu trữ và bảo mật</h2>
        <p>
          Dữ liệu tài khoản và tiến độ được lưu trên hệ thống Supabase, máy chủ
          đặt tại Singapore. Mỗi người dùng chỉ truy cập được dữ liệu của
          chính mình; kết nối giữa thiết bị của bạn và hệ thống luôn được mã
          hóa.
        </p>

        <h2>4. Quyền của bạn</h2>
        <ul>
          <li>Đổi tên hiển thị bất cứ lúc nào trong trang Hồ sơ.</li>
          <li>
            Yêu cầu xóa tài khoản cùng toàn bộ dữ liệu đi kèm bằng cách gửi
            email tới địa chỉ liên hệ ở mục 6.
          </li>
          <li>
            Ngừng sử dụng bất cứ lúc nào. Dữ liệu lưu trên thiết bị sẽ mất khi
            bạn xóa dữ liệu trình duyệt.
          </li>
        </ul>

        <h2>5. Thay đổi chính sách</h2>
        <p>
          Khi có thay đổi quan trọng, chúng tôi sẽ cập nhật tại trang này và
          ghi rõ ngày cập nhật mới ở đầu trang.
        </p>

        <h2>6. Liên hệ</h2>
        <p>
          Mọi câu hỏi về chính sách này và dữ liệu cá nhân, vui lòng gửi về:{" "}
          <a href="mailto:vmcchooky@gmail.com">vmcchooky@gmail.com</a>
        </p>

        <footer className="privacy-foot">
          Nogeonolife — dự án học tập của học sinh lớp 11AX, Trường THPT Cái
          Bè. Phát hành bởi Quorix Việt Nam.
        </footer>
      </div>
    </main>
  );
}
