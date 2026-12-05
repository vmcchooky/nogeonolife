/**
 * Sinh dữ liệu hình học cho tập bản đồ — chạy lại khi muốn đổi độ chi tiết.
 *
 *   node scripts/build-atlas.mjs
 *
 * Nguồn: `world-atlas` (Natural Earth 1:50m, phạm vi công cộng), chỉ lấy lớp
 * ĐẤT (đường bờ biển + hồ nội địa), không lấy biên giới quốc gia — bản đồ này
 * đánh dấu vùng học tập, không phải bản đồ chính trị.
 *
 * Kết quả `src/lib/atlas-geometry.json` được commit cùng repo: ứng dụng tự vẽ
 * bản đồ, không gọi dịch vụ bản đồ ngoài khi chạy (hợp môi trường lớp học).
 *
 * Chiếu Natural Earth I. Tham số fit (scale, tx, ty) được ghi vào JSON và dùng
 * lại ở `src/lib/atlas-projection.ts` — công thức ở đó là bản 12 dòng của cùng
 * phép chiếu, nên pin/lộ trình đặt bằng kinh–vĩ độ vẫn khớp đường bờ biển.
 * Script này tự kiểm tra hai bên khớp nhau trước khi ghi file.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { feature } = require("topojson-client");
const { presimplify, simplify } = require("topojson-simplify");
const d3 = require("d3-geo");

const WIDTH = 1000;
const HEIGHT = 500;
/** Phân vị trọng số Douglas–Peucker: 0 = giữ hết, 1 = xoá hết. 0.68 giữ được
 *  hình dạng bờ biển ở cỡ hiển thị thật (≤900px) mà không phình file. */
const SIMPLIFY_QUANTILE = 0.68;
/** Bỏ đảo/vụn có diện tích hình chiếu dưới ngưỡng này (px²). */
const MIN_RING_AREA = 6;
const MARGIN = 6;
const MAX_LABEL_RADIUS = 0.2; // độ — dùng cho geoPath.pointRadius khi fit

/* ---------------------------------------------------------------- dựng đất -- */

const world = JSON.parse(readFileSync(require.resolve("world-atlas/land-50m.json"), "utf8"));
const weighted = presimplify(world);
const weights = [];
weighted.arcs.forEach((arc) => arc.forEach((point) => weights.push(point[2])));
weights.sort((a, b) => a - b);
const threshold = weights[Math.floor(weights.length * SIMPLIFY_QUANTILE)];
const topo = simplify(weighted, threshold);
const land = feature(topo, topo.objects.land);

/* ------------------------------------------------------------------- chiếu -- */

const probe = d3.geoNaturalEarth1().scale(1).translate([0, 0]).precision(0.25);
const [[x0, y0], [x1, y1]] = d3.geoPath(probe).bounds(land);
const scale = Math.min((WIDTH - MARGIN * 2) / (x1 - x0), (HEIGHT - MARGIN * 2) / (y1 - y0));
const tx = MARGIN - x0 * scale + (WIDTH - MARGIN * 2 - (x1 - x0) * scale) / 2;
const ty = MARGIN - y0 * scale + (HEIGHT - MARGIN * 2 - (y1 - y0) * scale) / 2;

const projection = d3
  .geoNaturalEarth1()
  .scale(scale)
  .translate([tx, ty])
  .precision(0.25);

/* ------------------------------------------------------------- mã hoá path -- */

/* MỘT lần gọi geoPath cho toàn bộ feature. d3 xác định chiều quay ring ở cấp
   cả hình (hole nằm trong ring ngoài), nên chiếu từng ring riêng sẽ bị hiểu
   ngược thành "cả mặt cầu trừ ring" và bản đồ bị tô kín. Sau khi có path hợp
   lệ, chỉ cần làm tròn toạ độ về số nguyên (≈1px ở chiều rộng 1000) để giảm
   kích thước; subpath và lỗ đã đúng nên trình duyệt tô bằng evenodd. */
const rawPath = d3.geoPath(projection).digits(3)(land);
if (!rawPath) throw new Error("geoPath trả về rỗng — kiểm tra lại dữ liệu land-50m.");

/* Làm tròn số trong path, giữ nguyên chữ lệnh (M, L, Z) và dấu âm. */
const landPath = rawPath.replace(/-?\d+\.\d+|-?\d+/g, (match) => String(Math.round(Number(match))));

/* Bộ soát: subpath nào rộng gần bằng cả khung là dấu hiệu winding sai. */
const subpaths = landPath.match(/M[^M]*/g) ?? [];
const widest = subpaths.reduce((max, sub) => {
  const numbers = (sub.match(/-?\d+/g) ?? []).map(Number);
  const xs = numbers.filter((_, index) => index % 2 === 0);
  const ys = numbers.filter((_, index) => index % 2 === 1);
  const width = Math.max(...xs) - Math.min(...xs);
  const height = Math.max(...ys) - Math.min(...ys);
  return Math.max(max, width, height);
}, 0);
if (widest > WIDTH * 0.95) {
  throw new Error(`Có subpath rộng ${widest.toFixed(0)}px — nhiều khả năng sai chiều quay ring.`);
}

/* ------------------------------------------------------------- kinh–vĩ tuyến -- */

function polyline(coords) {
  return coords
    .map(([lon, lat], index) => {
      const [x, y] = projection([lon, lat]);
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join("");
}

const meridians = [];
for (let lon = -180; lon <= 180; lon += 30) {
  const coords = [];
  for (let lat = -80; lat <= 84; lat += 4) coords.push([lon, lat]);
  meridians.push(polyline(coords));
}
const parallels = [];
for (let lat = -60; lat <= 60; lat += 30) {
  const coords = [];
  for (let lon = -180; lon <= 180; lon += 4) coords.push([lon, lat]);
  parallels.push(polyline(coords));
}

/* Đường xích đạo và chí tuyến vẽ đậm hơn — mốc địa lí có nghĩa với học sinh. */
const special = [
  { kind: "equator", d: polyline(Array.from({ length: 91 }, (_, i) => [-180 + i * 4, 0])) },
  { kind: "tropic-north", d: polyline(Array.from({ length: 91 }, (_, i) => [-180 + i * 4, 23.4362])) },
  { kind: "tropic-south", d: polyline(Array.from({ length: 91 }, (_, i) => [-180 + i * 4, -23.4362])) },
];

/* ------------------------------------------------------- kiểm tra projection -- */

/** Bản sao công thức Natural Earth I của d3, sẽ dùng ở runtime. */
function naturalEarth1(lon, lat) {
  const lambda = (lon * Math.PI) / 180;
  const phi = (lat * Math.PI) / 180;
  const phi2 = phi * phi;
  const phi4 = phi2 * phi2;
  return [
    lambda * (0.8707 - 0.131979 * phi2 + phi4 * (-0.013791 + phi4 * (0.003971 * phi2 - 0.001529 * phi4))),
    // Dấu âm: biểu diễn của d3 đặt trục y hướng xuống, nên vĩ độ bắc ra y âm.
    -phi * (1.007226 + phi2 * (0.015085 + phi4 * (-0.044475 + 0.028874 * phi2 - 0.005916 * phi4))),
  ];
}

let worst = 0;
for (let lon = -180; lon <= 180; lon += 17) {
  for (let lat = -70; lat <= 80; lat += 13) {
    const [rx, ry] = naturalEarth1(lon, lat);
    const mine = [rx * scale + tx, ry * scale + ty];
    const theirs = projection([lon, lat]);
    worst = Math.max(worst, Math.hypot(mine[0] - theirs[0], mine[1] - theirs[1]));
  }
}
if (worst > 0.05) {
  throw new Error(`Công thức chiếu lệch ${worst.toFixed(3)}px so với d3 — dừng để không ghi dữ liệu sai.`);
}

/* --------------------------------------------------------------------- ghi -- */

const payload = {
  source: "Natural Earth 1:50m (world-atlas@2.0.2)",
  projection: { name: "geoNaturalEarth1", scale: Number(scale.toFixed(4)), tx: Number(tx.toFixed(4)), ty: Number(ty.toFixed(4)) },
  width: WIDTH,
  height: HEIGHT,
  simplifyQuantile: SIMPLIFY_QUANTILE,
  minRingArea: MIN_RING_AREA,
  /** Một path duy nhất: lục địa + hồ. Vẽ với fill-rule="evenodd". */
  land: landPath,
  /** Kinh tuyến/đường vĩ tuyến mỗi 30°, đã chiếu (đường cong, không phải thẳng). */
  graticule: { meridians, parallels },
  special,
};

const json = `${JSON.stringify(payload)}\n`;
writeFileSync(new URL("../src/lib/atlas-geometry.json", import.meta.url), json);

const points = (payload.land.match(/-?\d+/g) || []).length / 2;
console.log(
  [
    `atlas-geometry.json  ${(json.length / 1024).toFixed(0)} KB`,
    `${subpaths.length} subpaths · ~${Math.round(points)} points`,
    `scale ${scale.toFixed(3)} · fit error ${worst.toFixed(4)}px`,
  ].join(" · "),
);
