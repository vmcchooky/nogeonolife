/**
 * Bộ icon SVG đơn sắc cho 8 chặng, theo mẫu Chooky gửi: nét mảnh 1.55,
 * vài mảng tô xám nhẹ (duotone) để tạo khối. Màu lấy từ CSS
 * (.region-icon trong study.css) để tự theo sáng/tối.
 */
const PATHS: Record<string, React.ReactNode> = {
  // Bức tranh toàn cầu — quả địa cầu và các đường kinh vĩ
  world: (
    <>
      <circle cx="12" cy="12" r="8.5" className="duo" />
      <ellipse cx="12" cy="12" rx="3.8" ry="8.5" />
      <path d="M4 9.2h16M4 14.8h16" />
    </>
  ),
  // Mỹ La-tinh — lá rừng Amazon
  latin: (
    <>
      <path d="M19.5 4.5C12.5 4.5 6.5 8 5.5 14.5c-.3 2 .8 3.8 2.8 4 6.5-.8 11.2-6.8 11.2-14Z" className="duo" />
      <path d="M4.5 19.5c2.5-3.2 6-6.5 10-9.5" />
      <path d="M9.5 14.2c1.5.2 3 0 4.2-.5M11.8 12.2c-.2-1.4 0-2.8.5-4" />
    </>
  ),
  // Châu Âu — tháp Eiffel
  europe: (
    <>
      <path d="M12 3v2.5" />
      <path d="M12 5.5c-.6 5.2-2.2 10.5-5.2 15h2.4c.5-2.1 1.4-3.2 2.8-3.2s2.3 1.1 2.8 3.2h2.4c-3-4.5-4.6-9.8-5.2-15Z" className="duo" />
      <path d="M9.3 13.5h5.4M10.4 9.5h3.2M5.5 20.5h13" />
    </>
  ),
  // Đông Nam Á — bông lúa
  asean: (
    <>
      <path d="M12 20.5V8" />
      <path d="M12 3.5c1.2 1.2 1.2 3.3 0 4.5-1.2-1.2-1.2-3.3 0-4.5Z" className="duo" />
      <path d="M12 11.5c-2.8 0-4.5-1.6-4.5-4 2.8 0 4.5 1.6 4.5 4Z" className="duo" />
      <path d="M12 11.5c2.8 0 4.5-1.6 4.5-4-2.8 0-4.5 1.6-4.5 4Z" className="duo" />
      <path d="M12 16.5c-2.8 0-4.5-1.6-4.5-4 2.8 0 4.5 1.6 4.5 4Z" className="duo" />
      <path d="M12 16.5c2.8 0 4.5-1.6 4.5-4-2.8 0-4.5 1.6-4.5 4Z" className="duo" />
    </>
  ),
  // Tây Nam Á — giọt dầu
  "west-asia": (
    <>
      <path d="M12 3.5C12 3.5 6.2 10.1 6.2 14.3a5.8 5.8 0 0 0 11.6 0C17.8 10.1 12 3.5 12 3.5Z" className="duo" />
      <path d="M9.4 14.5a2.6 2.6 0 0 0 2.6 2.6" />
    </>
  ),
  // Hoa Kỳ — lá cờ và ngôi sao
  usa: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" className="duo" />
      <path d="M8.5 8.5l.65 1.35 1.5.22-1.08 1.05.26 1.48-1.33-.7-1.33.7.26-1.48-1.08-1.05 1.5-.22.65-1.35Z" className="star" />
      <path d="M13.5 9.5h4M13.5 12.2h4M6.8 15.2h10.7" />
    </>
  ),
  // Bắc Á & Đông Á — núi Phú Sĩ
  eurasia: (
    <>
      <path d="M3.5 18.5c2.8-2.8 4.8-6.8 6.5-11.2.3-.7.8-.8 2-.8s1.7.1 2 .8c1.7 4.4 3.7 8.4 6.5 11.2H3.5Z" className="duo" />
      <path d="M8.6 10.8l1.6 1.1 1.8-1.1 1.8 1.1 1.6-1.1" />
    </>
  ),
  // Nam Phi — viên kim cương
  africa: (
    <>
      <path d="M7.2 5.2h9.6l3.4 4.4-8.2 9.8-8.2-9.8 3.4-4.4Z" className="duo" />
      <path d="M3.8 9.6h16.4M7.2 5.2l2.4 4.4 2.4 9.8 2.4-9.8 2.4-4.4" />
    </>
  ),
};

export function RegionIcon({ id }: { id: string }) {
  return (
    <svg className="region-icon" viewBox="0 0 24 24" aria-hidden="true">
      {PATHS[id] ?? PATHS.world}
    </svg>
  );
}
