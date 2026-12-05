/**
 * Sơ đồ SVG tối giản cho các mục công thức dễ nhầm. Chuẩn chung: viewBox
 * 280x88, nét mảnh 1.5, một màu mực (currentColor) + một màu nhấn duy nhất
 * là xanh biển #0284C7 (class fd-a / fd-af, khai báo trong study.css) —
 * ăn theo cả light và dark mode.
 */
export type DiagramId =
  | "timezone"
  | "mountain-temp"
  | "trade-balance"
  | "map-scale"
  | "pie-chart"
  | "pop-density"
  | "keyword-ops";

export function FormulaDiagram({ id }: { id: DiagramId }) {
  switch (id) {
    case "timezone":
      return (
        <svg viewBox="0 0 280 88" className="fdiagram" fill="none" aria-hidden="true">
          <line x1="20" y1="48" x2="260" y2="48" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="140" y1="34" x2="140" y2="62" className="fd-a" strokeWidth="2" />
          <circle cx="140" cy="48" r="3.5" className="fd-af" />
          <text x="140" y="24" textAnchor="middle" fontSize="10" fontWeight="600" className="fd-af">GMT (0)</text>
          {[60, 100, 180, 220].map((x) => (
            <line key={x} x1={x} y1="43" x2={x} y2="53" stroke="currentColor" strokeWidth="1.2" opacity="0.4" />
          ))}
          <text x="58" y="34" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.7">← Tây (−)</text>
          <text x="222" y="34" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.7">Đông (+) →</text>
          <path d="M140 68 H180" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" opacity="0.5" />
          <text x="160" y="80" textAnchor="middle" fontSize="9.5" fill="currentColor" opacity="0.65">15° = 1 giờ</text>
        </svg>
      );

    case "mountain-temp":
      return (
        <svg viewBox="0 0 280 88" className="fdiagram" fill="none" aria-hidden="true">
          <path d="M40 74 L140 18 L240 74" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="140" y1="18" x2="140" y2="74" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
          <text x="148" y="54" fontSize="10" fill="currentColor" opacity="0.6">h (m)</text>
          <path d="M55 56 L112 24" className="fd-a" strokeWidth="1.5" strokeLinecap="round" />
          <text x="28" y="22" fontSize="9.5" fontWeight="600" className="fd-af">−0,6°C / 100m</text>
          <path d="M168 24 L225 56" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
          <text x="192" y="32" fontSize="9.5" fontWeight="600" fill="currentColor" opacity="0.75">+1°C / 100m</text>
        </svg>
      );

    case "trade-balance":
      return (
        <svg viewBox="0 0 280 88" className="fdiagram" fill="none" aria-hidden="true">
          <rect x="28" y="24" width="84" height="36" rx="8" stroke="currentColor" strokeWidth="1.5" />
          <text x="70" y="46" textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor">Xuất khẩu</text>
          <circle cx="140" cy="42" r="11" stroke="currentColor" strokeWidth="1.2" opacity="0.3" />
          <line x1="135" y1="42" x2="145" y2="42" stroke="currentColor" strokeWidth="1.8" />
          <rect x="168" y="24" width="84" height="36" rx="8" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.65" />
          <text x="210" y="46" textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor" opacity="0.8">Nhập khẩu</text>
          <text x="140" y="78" textAnchor="middle" fontSize="9.5" fill="currentColor" opacity="0.6">
            Dương (+): Xuất siêu · Âm (−): Nhập siêu
          </text>
        </svg>
      );

    case "map-scale":
      return (
        <svg viewBox="0 0 280 88" className="fdiagram" fill="none" aria-hidden="true">
          <line x1="36" y1="36" x2="76" y2="36" className="fd-a" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="36" y1="31" x2="36" y2="41" className="fd-a" strokeWidth="1.5" />
          <line x1="76" y1="31" x2="76" y2="41" className="fd-a" strokeWidth="1.5" />
          <text x="56" y="24" textAnchor="middle" fontSize="10" fontWeight="600" className="fd-af">1 cm (bản đồ)</text>
          <path d="M90 36 H134" stroke="currentColor" strokeWidth="1.3" strokeDasharray="3 3" opacity="0.5" />
          <path d="M130 32 L135 36 L130 40" stroke="currentColor" strokeWidth="1.3" opacity="0.5" />
          <text x="112" y="28" textAnchor="middle" fontSize="9.5" fill="currentColor" opacity="0.7">× n</text>
          <line x1="148" y1="36" x2="248" y2="36" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="148" y1="31" x2="148" y2="41" stroke="currentColor" strokeWidth="1.5" />
          <line x1="248" y1="31" x2="248" y2="41" stroke="currentColor" strokeWidth="1.5" />
          <text x="198" y="24" textAnchor="middle" fontSize="10" fontWeight="600" fill="currentColor">n cm (thực địa)</text>
          <text x="140" y="70" textAnchor="middle" fontSize="9.5" fill="currentColor" opacity="0.65">
            Đổi sang km: bỏ 5 số 0 (÷ 100 000)
          </text>
        </svg>
      );

    case "pie-chart":
      return (
        <svg viewBox="0 0 280 88" className="fdiagram" fill="none" aria-hidden="true">
          <circle cx="84" cy="44" r="18" stroke="currentColor" strokeWidth="1.5" opacity="0.7" />
          <line x1="84" y1="44" x2="102" y2="44" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="84" cy="44" r="2" fill="currentColor" />
          <text x="84" y="76" textAnchor="middle" fontSize="9.5" fill="currentColor" opacity="0.7">Năm đầu (r₁)</text>
          <path d="M116 44 H144" stroke="currentColor" strokeWidth="1.3" opacity="0.4" />
          <path d="M140 40 L145 44 L140 48" stroke="currentColor" strokeWidth="1.3" opacity="0.4" />
          <circle cx="192" cy="44" r="28" className="fd-a" strokeWidth="1.6" />
          <line x1="192" y1="44" x2="220" y2="44" className="fd-a" strokeWidth="1.6" />
          <circle cx="192" cy="44" r="2.2" className="fd-af" />
          <text x="192" y="82" textAnchor="middle" fontSize="9.5" fontWeight="600" className="fd-af">Năm n (rₙ)</text>
        </svg>
      );

    case "pop-density":
      return (
        <svg viewBox="0 0 280 88" className="fdiagram" fill="none" aria-hidden="true">
          <rect x="44" y="18" width="52" height="52" rx="8" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6" />
          <circle cx="60" cy="34" r="3" className="fd-af" />
          <circle cx="76" cy="38" r="3" className="fd-af" />
          <circle cx="66" cy="52" r="3" className="fd-af" />
          <circle cx="82" cy="54" r="3" className="fd-af" />
          <text x="70" y="82" textAnchor="middle" fontSize="9.5" fill="currentColor" opacity="0.65">1 km²</text>
          <text x="122" y="48" textAnchor="middle" fontSize="14" fontWeight="600" fill="currentColor" opacity="0.5">=</text>
          <text x="148" y="38" fontSize="10.5" fontWeight="600" className="fd-af">Số dân (người)</text>
          <line x1="148" y1="45" x2="236" y2="45" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
          <text x="148" y="59" fontSize="10.5" fill="currentColor" opacity="0.8">Diện tích (km²)</text>
        </svg>
      );

    case "keyword-ops":
      return (
        <svg viewBox="0 0 280 88" className="fdiagram" fill="none" aria-hidden="true">
          <rect x="20" y="12" width="152" height="26" rx="13" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
          <text x="96" y="29" textAnchor="middle" fontSize="9.5" fill="currentColor">“ít hơn · nhiều hơn · tăng/giảm”</text>
          <path d="M180 25 H204" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
          <circle cx="226" cy="25" r="12" stroke="currentColor" strokeWidth="1.5" />
          <line x1="221" y1="25" x2="231" y2="25" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="20" y="50" width="152" height="26" rx="13" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
          <text x="96" y="67" textAnchor="middle" fontSize="9.5" fill="currentColor">“nhanh hơn · gấp bao nhiêu lần”</text>
          <path d="M180 63 H204" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
          <circle cx="226" cy="63" r="12" className="fd-a" strokeWidth="1.5" />
          <line x1="221" y1="63" x2="231" y2="63" className="fd-a" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="226" cy="58.5" r="1.2" className="fd-af" />
          <circle cx="226" cy="67.5" r="1.2" className="fd-af" />
        </svg>
      );
  }
}
