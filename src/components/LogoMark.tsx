// Bộ logo la bàn do Chooky soạn (12/2026): vòng tròn mảnh, kim la bàn
// hai nửa — mũi Đông-Bắc xanh biển #355982 là điểm nhấn màu duy nhất,
// nửa còn lại và vòng theo nền (trắng trên nền tối, đen trên nền sáng).
export default function LogoMark({ variant = "dark", size = 36 }: { variant?: "dark" | "light"; size?: number }) {
  const ring = variant === "dark" ? "#FFFFFF" : "#09090B";
  const tail = variant === "dark" ? "#FFFFFF" : "#09090B";
  const hub = variant === "dark" ? "#09090B" : "#FFFFFF";
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="24" stroke={ring} strokeWidth="4.5" />
      <g className="logomark-needle">
        <polygon points="45,19 36,36 28,28" fill="#355982" />
        <polygon points="19,45 28,28 36,36" fill={tail} />
      </g>
      <circle cx="32" cy="32" r="2.8" fill={hub} />
    </svg>
  );
}
