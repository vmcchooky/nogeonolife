/**
 * Phép chiếu dùng chung cho tập bản đồ.
 *
 * Đường bờ biển đã được chiếu sẵn trong `atlas-geometry.json`. File này chiếu
 * toạ độ kinh–vĩ độ của từng vùng (pin, lộ trình, nhãn) bằng **đúng** công thức
 * đó, nên pin luôn nằm trên đúng chỗ dù màn hình rộng bao nhiêu.
 *
 * Công thức là bản rút gọn của Natural Earth I (d3-geo). `scripts/build-atlas.mjs`
 * kiểm tra hai bên khớp nhau (sai số hiện tại: 0.0000px) trước khi ghi file, nên
 * đổi chiếu ở một phía mà quên phía kia sẽ làm pipeline dừng.
 */
import geometry from "./atlas-geometry.json";

export const ATLAS_WIDTH = geometry.width;
export const ATLAS_HEIGHT = geometry.height;

const { scale, tx, ty } = geometry.projection;

const DEG = Math.PI / 180;

/** Kinh–vĩ độ → toạ độ người dùng trong viewBox 1000×500. */
export function project(lon: number, lat: number): [number, number] {
  const lambda = lon * DEG;
  const phi = lat * DEG;
  const phi2 = phi * phi;
  const phi4 = phi2 * phi2;
  return [
    lambda *
      (0.8707 - 0.131979 * phi2 + phi4 * (-0.013791 + phi4 * (0.003971 * phi2 - 0.001529 * phi4))) *
      scale +
      tx,
    // Trục y của SVG hướng xuống, nên vĩ độ bắc cho y âm trong công thức.
    -phi *
      (1.007226 + phi2 * (0.015085 + phi4 * (-0.044475 + 0.028874 * phi2 - 0.005916 * phi4))) *
      scale +
      ty,
  ];
}

/** Vị trí phần trăm (dùng cho pin đặt bằng `left/top` trong khung HTML). */
export function projectPercent(lon: number, lat: number): { x: number; y: number } {
  const [x, y] = project(lon, lat);
  return { x: (x / ATLAS_WIDTH) * 100, y: (y / ATLAS_HEIGHT) * 100 };
}

/**
 * Quy đổi km trên mặt đất ra đơn vị viewBox, dùng cho bán kính quầng sáng.
 *
 * 1° kinh tuyến ≈ 111.32 km. Ở xích đạo, công thức chiếu cho
 * x = λ(rad) · 0.8707 · scale, nên số đơn vị cho MỘT ĐỘ là
 * (π/180) · 0.8707 · scale — thiếu hệ số π/180 là quầng sáng phình gấp ~57 lần
 * và phủ kín bản đồ (đúng lỗi đã gặp khi dựng bản đầu).
 */
const UNITS_PER_DEGREE = (Math.PI / 180) * 0.8707 * scale;

export function kmToUnits(km: number): number {
  return (km / 111.32) * UNITS_PER_DEGREE;
}

/**
 * Độ dài cung trên hình chiếu, dùng để chạy animation vẽ nét và để tính
 * "khoảng cách còn lại" cho lộ trình.
 */
export function polylineLength(points: Array<[number, number]>): number {
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    total += Math.hypot(points[index][0] - points[index - 1][0], points[index][1] - points[index - 1][1]);
  }
  return total;
}
