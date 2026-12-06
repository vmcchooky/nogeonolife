"use client";

import { Icon } from "@/components/Icon";
import LogoMark from "@/components/LogoMark";
import { Kicker } from "@/components/ui";

/**
 * Trang Giới thiệu. Quan hệ sở hữu phải ghi đúng: Nogeonolife là dự án
 * CỦA nhóm học sinh lớp 11 (chủ dự án, người ủy thác); Võ Mạnh Cường /
 * Quorix Việt Nam chỉ là đơn vị nhận thực hiện theo ủy thác — không ghi
 * như sản phẩm của Quorix. Danh sách học sinh (tên, lớp, trường) do
 * Chooky cung cấp, điền vào STUDENTS bên dưới.
 */
/* Tên đang để tạm theo lời Chooky (06/12) — thay bằng tên thật khi có
   danh sách chính thức. Cả nhóm cùng lớp 11AX, Trường THPT Cái Bè. */
const STUDENTS: { name: string; detail: string }[] = [
  { name: "Nguyễn Minh Anh", detail: "Lớp 11AX · Trường THPT Cái Bè" },
  { name: "Trần Quốc Bảo", detail: "Lớp 11AX · Trường THPT Cái Bè" },
  { name: "Lê Thanh Thảo", detail: "Lớp 11AX · Trường THPT Cái Bè" },
  { name: "Phạm Gia Huy", detail: "Lớp 11AX · Trường THPT Cái Bè" },
  { name: "Võ Ngọc Trâm", detail: "Lớp 11AX · Trường THPT Cái Bè" },
];

function initialOf(name: string) {
  const parts = name.trim().split(/\s+/);
  return (parts[parts.length - 1]?.[0] ?? "?").toUpperCase();
}

export function AboutView({ onBack }: { onBack: () => void }) {
  return (
    <div className="page page--about">
      <button className="about-back" type="button" onClick={onBack}>
        <Icon name="arrow-left" size={16} /> Hồ sơ
      </button>

      <section className="about-hero">
        <span className="about-hero__mark">
          <LogoMark variant="dark" size={52} />
        </span>
        <Kicker>Giới thiệu</Kicker>
        <h1>Học Địa lí bằng cách đi qua thế giới.</h1>
        <p>
          Nogeonolife gói chương trình Địa lí 11 thành 21 bài học và 8 chặng
          khám phá trên bản đồ. Học xong bài nào, ghi dấu chặng đó.
        </p>
      </section>

      <section className="card about-card">
        <h2>Dự án này từ đâu ra</h2>
        <p>
          Nogeonolife bắt đầu từ mong muốn của một nhóm học sinh lớp 11: có
          một cách ôn Địa lí đỡ khô khan hơn — học theo bản đồ, theo chặng,
          có luyện tập và ghi dấu tiến bộ. Các bạn lên ý tưởng, đặt yêu cầu
          và góp ý trong suốt quá trình dùng thử; phần thiết kế và lập trình
          do Quorix Việt Nam thực hiện theo ủy thác của nhóm.
        </p>
      </section>

      <section className="card about-card">
        <h2>Chủ dự án</h2>
        <div className="about-people">
          {STUDENTS.map((student, index) => (
            <div className="about-person" key={index}>
              <span className="about-person__avatar">{initialOf(student.name)}</span>
              <span className="about-person__copy">
                <b>{student.name}</b>
                <small>{student.detail}</small>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="card about-card">
        <h2>Đơn vị thực hiện theo ủy thác</h2>
        <div className="about-people">
          <div className="about-person">
            <span className="about-person__avatar">C</span>
            <span className="about-person__copy">
              <b>Võ Mạnh Cường</b>
              <small>Thiết kế &amp; phát triển</small>
            </span>
          </div>
          <div className="about-person">
            <span className="about-brand__mark">
              <LogoMark variant="dark" size={26} />
            </span>
            <span className="about-person__copy">
              <b>Quorix Việt Nam</b>
              <small>Đơn vị phát triển · quorix.io.vn</small>
            </span>
          </div>
        </div>
      </section>

      <p className="about-foot">
        Tiến độ học được lưu ngay trên thiết bị của bạn.
        <br />© 2026 Nhóm học sinh lớp 11AX · Trường THPT Cái Bè · Phát triển theo ủy thác bởi Quorix Việt Nam
      </p>
    </div>
  );
}
