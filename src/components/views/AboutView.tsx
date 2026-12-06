"use client";

import { Icon } from "@/components/Icon";

const STUDENTS = [
  { name: "Nguyễn Minh Anh", initial: "A" },
  { name: "Trần Quốc Bảo", initial: "B" },
  { name: "Lê Thanh Thảo", initial: "T" },
  { name: "Phạm Gia Huy", initial: "H" },
  { name: "Võ Ngọc Trâm", initial: "T" },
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
  onBack,
  onStart,
}: {
  onBack: () => void;
  onStart: () => void;
}) {
  return (
    <>
      <button type="button" className="about-back" onClick={onBack}>
        <Icon name="arrow-left" size={15} /> Hồ sơ
      </button>

      <header className="alp-hero">
        <div className="alp-lockup">
          <CompassMark />
          <p className="alp-wordmark">Nogeonolife</p>
        </div>
        <h1>Ôn Địa lí 11 bằng một chuyến đi qua thế giới.</h1>
        <p className="alp-lede">
          Nogeonolife là ứng dụng ôn tập Địa lí lớp 11 do chúng tôi, học sinh
          lớp 11AX Trường THPT Cái Bè, lên ý tưởng. 21 bài học được xếp thành
          8 chặng trên bản đồ thế giới.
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
            Chúng tôi lên ý tưởng và đặt yêu cầu cho ứng dụng. Trong suốt quá
            trình dùng thử, đội ngũ của chúng tôi đã góp ý để ứng dụng phù
            hợp hơn với học sinh, dễ tiếp cận hơn và hỗ trợ các bạn ôn tập
            môn Địa lí tốt hơn.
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
        <h2>Chủ dự án</h2>
        <p className="alp-sub">Chúng tôi là học sinh lớp 11AX, Trường THPT Cái Bè.</p>
        <div className="alp-people">
          {STUDENTS.map((student) => (
            <article className="alp-person" key={student.name}>
              <div className="alp-avatar" aria-hidden="true">
                {student.initial}
              </div>
              <div>
                <h3>{student.name}</h3>
                <p>Lớp 11AX · Trường THPT Cái Bè</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="alp-block">
        <h2>Đơn vị phát triển</h2>
        <div className="alp-people">
          <article className="alp-person">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="alp-avatar alp-avatar--img"
              src="https://quorix.io.vn/images/brand/mascot/gopher.webp"
              alt="Avatar Võ Mạnh Cường"
              width={112}
              height={112}
            />
            <div>
              <h3>Võ Mạnh Cường</h3>
              <p>Thiết kế &amp; phát triển</p>
            </div>
          </article>

          <article className="alp-person">
            <div className="alp-logo" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="https://quorix.io.vn/images/brand/quorixAVT.jpg" alt="" width={112} height={112} />
            </div>
            <div>
              <h3>Quorix Việt Nam</h3>
              <p>quorix.io.vn</p>
            </div>
          </article>
        </div>
      </section>

      <footer className="alp-foot">
        <p>Tiến độ học được lưu ngay trên thiết bị của bạn.</p>
        <p>© 2026 Nhóm học sinh lớp 11AX · Trường THPT Cái Bè · <span className="alp-foot__pub">Phát hành bởi Quorix Việt Nam</span></p>
      </footer>
    </>
  );
}
