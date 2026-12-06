/**
 * Vòng tiến độ hoàn thành: cung vàng gold quét theo % quanh số ở giữa.
 * Cặp với AccuracyGauge (chất lỏng xanh biển) ở dải thống kê trang
 * Luyện tập — hai cơ chế khác nhau (vòng quét / mực nước) và hai màu
 * khác nhau để học sinh phân biệt ngay: vàng = hành trình đã đi,
 * xanh = độ chính xác.
 */
export function RingGauge({ value }: { value: number }) {
  const clamped = Math.min(100, Math.max(0, value));
  const r = 42;
  const circumference = 2 * Math.PI * r;
  const filled = (clamped / 100) * circumference;
  return (
    <span className="ring-gauge" role="img" aria-label={`Hoàn thành ${clamped} phần trăm`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="ring-gauge__track" cx="50" cy="50" r={r} />
        <circle
          className="ring-gauge__arc"
          cx="50"
          cy="50"
          r={r}
          strokeDasharray={`${filled.toFixed(1)} ${circumference.toFixed(1)}`}
        />
        <text className="ring-gauge__num" x="50" y="57" textAnchor="middle">{clamped}%</text>
      </svg>
    </span>
  );
}
