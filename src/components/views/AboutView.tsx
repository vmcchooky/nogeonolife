"use client";

import { Icon } from "@/components/Icon";
import { RoleIcon, type RoleIconName } from "@/components/RoleIcon";

const TEAM: { name: string; role: string; icon: RoleIconName }[] = [
  { name: "Đoàn Như Huỳnh", role: "Điều phối dự án", icon: "coordinate" },
  { name: "Trần Ngọc Khánh Linh", role: "Thiết kế giao diện", icon: "design" },
  { name: "Trần Nguyễn Hồng Kim", role: "Thiết kế giao diện", icon: "design" },
  { name: "Cao Nguyễn Khả Nhi", role: "Biên soạn nội dung", icon: "content" },
  { name: "Nguyễn Ngọc Bảo Trân", role: "Biên soạn nội dung", icon: "content" },
  { name: "Phạm Kim Son", role: "Biên soạn nội dung", icon: "content" },
  { name: "Đặng Thị Huỳnh Như", role: "Đề xuất ý tưởng", icon: "idea" },
  { name: "Nguyễn Ngọc Trúc Vy", role: "Đề xuất ý tưởng", icon: "idea" },
];

const FEATURES = [
  {
    title: "Tám chặng trên bản đồ thế giới",
    text: "21 bài học được chia vào 8 chặng. Học xong bài nào, chặng đó sáng lên trên bản đồ.",
  },
  {
    title: "Nhiệm vụ gắn với bản đồ và biểu đồ",
    text: "Mỗi bài có câu hỏi tình huống. Bạn phải đọc bản đồ và biểu đồ để trả lời, không chỉ thuộc số liệu.",
  },
  {
    title: "Công thức và trắc nghiệm",
    text: "Mục công thức tóm lại những điều cần nhớ. Phần trắc nghiệm giúp bạn kiểm tra mình đã nắm bài chưa.",
  },
];

function CompassMark() {
  // Code SVG logo la bàn chính xác của app (LogoMark): vòng mảnh, kim
  // Đông-Bắc #355982, nửa còn lại và vòng đen trên nền sáng. Nhóm kim
  // (hai polygon) xoay tròn quanh tâm nhờ class alp-needle-spin.
  return (
    <div className="alp-badge">
      <svg viewBox="0 0 64 64" width="84" height="84" fill="none" role="img" aria-label="Logo la bàn Nogeonolife">
        <circle cx="32" cy="32" r="24" stroke="#09090B" strokeWidth="4.5" />
        <g className="alp-needle-spin">
          <polygon points="45,19 36,36 28,28" fill="#355982" />
          <polygon points="19,45 28,28 36,36" fill="#09090B" />
        </g>
        <circle cx="32" cy="32" r="2.8" fill="#FFFFFF" />
      </svg>
    </div>
  );
}

export function AboutView({
  onStart,
}: {
  onStart: () => void;
}) {
  return (
    <>
      <header className="alp-hero">
        <div className="alp-lockup">
          <CompassMark />
          <p className="alp-wordmark">Nogeonolife</p>
        </div>
        <h1>Ôn Địa lí 11 bằng một chuyến đi qua thế giới.</h1>
        <p className="alp-lede">
          Nogeonolife là ứng dụng ôn tập Địa lí lớp 11. 21 bài học được xếp
          thành 8 chặng trên bản đồ thế giới.
        </p>
        <button type="button" className="alp-btn" onClick={onStart}>
          Bắt đầu chặng đầu tiên
        </button>
      </header>

      <section className="alp-block alp-block--center">
        <h2>Vì sao chúng tôi làm app này</h2>
        <div className="alp-prose">
          <p>
            Ôn Địa lí thường là đọc lại, ghi nhớ rồi quên. Chúng tôi muốn một
            cách ôn bớt khô khan hơn, trong đó mỗi bài là một chặng đi qua
            trên bản đồ.
          </p>
          <p>
            Ứng dụng được xây dựng và cải tiến qua nhiều vòng dùng thử cùng
            học sinh, để nội dung sát chương trình, dễ tiếp cận và hỗ trợ ôn
            tập môn Địa lí tốt hơn.
          </p>
        </div>
      </section>

      <section className="alp-block">
        <h2>Trong ứng dụng có gì</h2>
        <p className="alp-sub">Ba phần chính, dùng cùng nhau trong mỗi bài.</p>
        <div className="alp-features">
          {FEATURES.map((feature) => (
            <div className="alp-feature" key={feature.title}>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="alp-block">
        <h2>Đội ngũ phát triển</h2>
        <p className="alp-sub">Những người trực tiếp xây dựng Nogeonolife.</p>
        <div className="alp-people">
          {TEAM.map((member) => (
            <article className="alp-person" key={member.name}>
              <div className="alp-avatar" aria-hidden="true">
                <RoleIcon name={member.icon} />
              </div>
              <div>
                <h3>{member.name}</h3>
                <p>{member.role}</p>
              </div>
            </article>
          ))}

          <article className="alp-person">
            <a
              className="alp-avatar-link"
              href="https://www.facebook.com/chooky.vmc/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook của Võ Mạnh Cường"
            >
              <span className="alp-avatar" aria-hidden="true">
                <RoleIcon name="advisor" />
              </span>
            </a>
            <div>
              <h3>Võ Mạnh Cường</h3>
              <p>Cố vấn chuyên môn</p>
            </div>
          </article>
        </div>
      </section>

      <section className="alp-block">
        <h2>Đơn vị phát hành</h2>
        <div className="alp-people">
          <article className="alp-person">
            <div className="alp-logo" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="https://quorix.io.vn/images/brand/quorixAVT.jpg" alt="" width={112} height={112} />
            </div>
            <div>
              <h3>Quorix Việt Nam</h3>
              <div className="alp-pub-links">
                <a href="https://quorix.io.vn" target="_blank" rel="noreferrer">
                  Website <Icon name="arrow-up-right" size={12} />
                </a>
                <a href="https://www.facebook.com/quorixvietnam" target="_blank" rel="noreferrer">
                  Fanpage <Icon name="arrow-up-right" size={12} />
                </a>
              </div>
            </div>
          </article>
        </div>
      </section>

      <footer className="alp-foot">
        <p>Tiến độ học được lưu ngay trên thiết bị của bạn.</p>
        <p>© 2026 Nogeonolife · <span className="alp-foot__pub">Phát hành bởi Quorix Việt Nam</span></p>
      </footer>
    </>
  );
}
