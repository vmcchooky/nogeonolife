/* Icon vai trò cho thẻ thành viên ở trang About — bộ SVG do Chooky chọn:
   quỹ đạo = điều phối, khối layout = thiết kế, lông vũ = biên soạn,
   sao = ý tưởng, chòm Bắc Đẩu = cố vấn. Nét duotone 1.5, màu theo currentColor. */

export type RoleIconName = "coordinate" | "design" | "content" | "idea" | "advisor";

const GLYPHS: Record<RoleIconName, React.ReactNode> = {
  coordinate: (
    <>
      <ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(-30 12 12)" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.35" />
      <ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(30 12 12)" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="2.75" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="18.8" cy="8.2" r="1.5" fill="currentColor" />
      <circle cx="5.2" cy="15.8" r="1.5" fill="currentColor" />
    </>
  ),
  design: (
    <>
      <rect x="4" y="4" width="7" height="16" rx="2.5" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="2.2" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.45" />
      <rect x="13.5" y="13" width="6.5" height="7" rx="2.2" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="7.5" cy="8" r="1.15" fill="currentColor" />
    </>
  ),
  content: (
    <>
      <path d="M18.5 3.5C14.5 3.5 10.2 6.2 8.2 10.5L6.5 14.5L10.5 12.8C14.8 10.8 18.5 7.5 18.5 3.5Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M6.5 14.5L12.5 8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5 19.5H13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M16.5 19.5H19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.45" />
    </>
  ),
  idea: (
    <>
      <path d="M11 3C11.4 7.6 13.4 9.6 18 10C13.4 10.4 11.4 12.4 11 17C10.6 12.4 8.6 10.4 4 10C8.6 9.6 10.6 7.6 11 3Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M17.5 14.5C17.7 16.5 18.5 17.3 20.5 17.5C18.5 17.7 17.7 18.5 17.5 20.5C17.3 18.5 16.5 17.7 14.5 17.5C16.5 17.3 17.3 16.5 17.5 14.5Z" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </>
  ),
  advisor: (
    <>
      <path d="M12.5 12.5L13.5 17.5L19 16.5L19.5 11.5L12.5 12.5Z" fill="currentColor" fillOpacity="0.14" />
      <path d="M4 9.5L7.5 8.5L10.2 10.2L12.5 12.5L13.5 17.5L19 16.5L19.5 11.5L12.5 12.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.45" />
      <circle cx="4" cy="9.5" r="1.25" fill="currentColor" />
      <circle cx="7.5" cy="8.5" r="1.15" fill="currentColor" />
      <circle cx="10.2" cy="10.2" r="1.15" fill="currentColor" />
      <circle cx="12.5" cy="12.5" r="1.25" fill="currentColor" />
      <circle cx="13.5" cy="17.5" r="1.15" fill="currentColor" />
      <circle cx="19" cy="16.5" r="1.25" fill="currentColor" />
      <circle cx="19.5" cy="11.5" r="1.35" fill="currentColor" />
    </>
  ),
};

export function RoleIcon({ name, size = 40 }: { name: RoleIconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {GLYPHS[name]}
    </svg>
  );
}
