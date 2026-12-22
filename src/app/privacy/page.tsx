import type { Metadata } from "next";
import Link from "next/link";
import LogoMark from "@/components/LogoMark";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = {
  title: "Chính sách riêng tư — NOGEONOLIFE",
  description:
    "Nogeonolife thu thập những dữ liệu nào, dùng để làm gì và quyền của người dùng đối với dữ liệu của mình.",
};

const SECTIONS = [
  { id: "thu-thap", no: "01", title: "Dữ liệu thu thập" },
  { id: "muc-dich", no: "02", title: "Mục đích sử dụng" },
  { id: "luu-tru", no: "03", title: "Lưu trữ và bảo mật" },
  { id: "quyen", no: "04", title: "Quyền của bạn" },
  { id: "thay-doi", no: "05", title: "Thay đổi chính sách" },
  { id: "lien-he", no: "06", title: "Liên hệ" },
] as const;

/* Standalone legal page, linked from the Google OAuth consent screen.
   Plain server component: no app shell, no client state. */
export default function PrivacyPage() {
  return (
    <main className="privacy-page">
      <header className="privacy-topbar">
        <div className="privacy-topbar__inner">
          <span className="privacy-brand">
            <LogoMark variant="light" size={30} />
            <strong>NOGEONOLIFE</strong>
          </span>
          <Link className="privacy-back" href="/">
            Về trang chủ
          </Link>
        </div>
      </header>

      <section className="privacy-hero">
        <div className="privacy-hero__inner">
          <p className="privacy-eyebrow">Pháp lý</p>
          <h1>Chính sách riêng tư</h1>
          <p className="privacy-lede">
            Cách Nogeonolife thu thập, sử dụng và bảo vệ dữ liệu của bạn.
          </p>
          <div className="privacy-chips">
            <span>Cập nhật lần cuối: 06/12/2026</span>
            <span>Áp dụng cho nogeonolife.quorix.io.vn</span>
          </div>
        </div>
      </section>

      <div className="privacy-wrap">
        <nav className="privacy-toc" aria-label="Mục lục">
          <p className="privacy-toc__title">Mục lục</p>
          <ul>
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>
                  <span className="privacy-toc__no">{s.no}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="privacy-content">
          <aside className="privacy-summary">
            <p className="privacy-summary__title">Tóm tắt nhanh</p>
            <ul>
              <li>
                <Icon name="shield-check" size={19} />
                <span>Không bán dữ liệu cá nhân, không chia sẻ cho bên thứ ba vì mục đích thương mại.</span>
              </li>
              <li>
                <Icon name="eye-off" size={19} />
                <span>Không quảng cáo, không theo dõi hành vi ngoài ứng dụng.</span>
              </li>
              <li>
                <Icon name="badge-check" size={19} />
                <span>Bạn yêu cầu là xóa: tài khoản và toàn bộ dữ liệu đi kèm.</span>
              </li>
            </ul>
          </aside>

          <section id="thu-thap" className="privacy-section">
            <h2><span>01</span>Dữ liệu thu thập</h2>
            <ul>
              <li>
                <strong>Khi dùng thử không cần tài khoản:</strong> tiến độ học
                chỉ lưu trong trình duyệt trên thiết bị của bạn. Chúng tôi
                không nhận được dữ liệu này.
              </li>
              <li>
                <strong>Khi đăng ký bằng tên tài khoản:</strong> tên tài
                khoản, tên hiển thị và mật khẩu (được mã hóa một chiều, không
                ai đọc lại được mật khẩu gốc).
              </li>
              <li>
                <strong>Khi đăng nhập bằng Google:</strong> họ tên, địa chỉ
                email và ảnh đại diện mà tài khoản Google của bạn cung cấp.
                Ứng dụng không bao giờ nhận được mật khẩu Google của bạn.
              </li>
              <li>
                <strong>Tiến độ học tập khi đã đăng nhập:</strong> bài đã học
                và hoàn thành, kết quả luyện tập, ghi chú, điểm nhấn trong bài
                và ngày học — để đồng bộ giữa các thiết bị của bạn.
              </li>
            </ul>
          </section>

          <section id="muc-dich" className="privacy-section">
            <h2><span>02</span>Mục đích sử dụng</h2>
            <p>
              Dữ liệu chỉ dùng để vận hành tài khoản và đồng bộ tiến độ học
              của chính bạn. Chúng tôi không bán dữ liệu, không dùng dữ liệu
              cho quảng cáo và không chia sẻ cho bên thứ ba vì mục đích thương
              mại.
            </p>
          </section>

          <section id="luu-tru" className="privacy-section">
            <h2><span>03</span>Lưu trữ và bảo mật</h2>
            <p>
              Dữ liệu tài khoản và tiến độ được lưu trên hệ thống Supabase, máy
              chủ đặt tại Singapore. Mỗi người dùng chỉ truy cập được dữ liệu
              của chính mình; kết nối giữa thiết bị của bạn và hệ thống luôn
              được mã hóa.
            </p>
          </section>

          <section id="quyen" className="privacy-section">
            <h2><span>04</span>Quyền của bạn</h2>
            <ul>
              <li>Đổi tên hiển thị bất cứ lúc nào trong trang Hồ sơ.</li>
              <li>
                Bảng xếp hạng XP hiện tên thật của người tự bật công khai
                trong trang Hồ sơ; chưa bật thì hiện tên ẩn danh. Tắt bất
                cứ lúc nào để quay lại tên ẩn danh.
              </li>
              <li>
                Yêu cầu xóa tài khoản cùng toàn bộ dữ liệu đi kèm bằng cách
                gửi email tới địa chỉ ở mục Liên hệ.
              </li>
              <li>
                Ngừng sử dụng bất cứ lúc nào. Dữ liệu lưu trên thiết bị sẽ mất
                khi bạn xóa dữ liệu trình duyệt.
              </li>
            </ul>
          </section>

          <section id="thay-doi" className="privacy-section">
            <h2><span>05</span>Thay đổi chính sách</h2>
            <p>
              Khi có thay đổi quan trọng, chúng tôi sẽ cập nhật tại trang này
              và ghi rõ ngày cập nhật mới ở đầu trang.
            </p>
          </section>

          <section id="lien-he" className="privacy-section">
            <h2><span>06</span>Liên hệ</h2>
            <div className="privacy-contact">
              <p>
                Mọi câu hỏi về chính sách này và dữ liệu cá nhân, vui lòng gửi
                về hộp thư của đội ngũ phát triển.
              </p>
              <a className="privacy-contact__btn" href="mailto:vmcchooky@gmail.com">
                vmcchooky@gmail.com
              </a>
            </div>
          </section>

          <footer className="privacy-foot">
            © 2026 Nogeonolife — Đội ngũ phát triển.
          </footer>
        </div>
      </div>
    </main>
  );
}
