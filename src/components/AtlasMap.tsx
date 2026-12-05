"use client";

import { useId, useState } from "react";
import geometry from "@/lib/atlas-geometry.json";
import { ATLAS_HEIGHT, ATLAS_WIDTH, kmToUnits, project, projectPercent } from "@/lib/atlas-projection";
import type { RegionMeta } from "@/lib/regions";
import { Icon } from "@/components/Icon";

/**
 * Tập bản đồ — đường bờ biển Natural Earth 1:50m (đã chiếu sẵn trong
 * `atlas-geometry.json`), vùng học tập neo bằng kinh–vĩ độ.
 *
 * Cơ chế "sáng lên" có ba lớp, theo thứ tự vật lí của một tấm bản đồ giấy:
 *  1. ĐẤT (mặt nạ). Cùng một `landPath` vẽ hai lần: một lớp mờ làm nền, một
 *     lớp sáng cắt bằng `mask` là các quầng tròn tại vùng đã mở khoá. Vì cắt
 *     trên chính đường bờ biển, chỉ *đất* trong quầng mới sáng — biển không
 *     bị tô sáng, nên vùng mở ra đọc như "lãnh thổ được khám phá", không phải
 *     một vòng tròn dán lên bản đồ.
 *  2. CUNG CHẶNG TIẾP. Từ vùng đang chọn tới vùng kế tiếp chưa mở — một cung
 *     duy nhất, có nhãn. (Trước đây nối cả tám vùng thành một đường, nhìn như
 *     mạng nhện và không mang thông tin gì.)
 *  3. PIN. Con dấu đánh số; mở khoá thì pin đặc lại, nhãn địa danh hiện ra.
 */
type Props = {
  regions: RegionMeta[];
  /** id vùng đã hoàn thành */
  completedRegions: string[];
  /** id vùng đang chọn (để vẽ khung ngắm) */
  selectedId?: string;
  onSelect?: (region: RegionMeta) => void;
  compact?: boolean;
  /** Hiện khung ngắm + nút thu phóng (dùng ở màn Hành trình) */
  interactive?: boolean;
  /** Hiện cung "chặng tiếp theo" từ vùng đang chọn */
  showRoute?: boolean;
};



/**
 * Cung nối hai vùng đã chiếu, uốn cong để đọc như đường bay trên bản đồ giấy.
 * Chỉ vẽ MỘT cung (tới chặng kế tiếp): nối cả tám vùng thành một sợi chỉ thì
 * nhìn như mạng nhện và không trả lời được câu hỏi nào của người học.
 */
function arcPath(from: [number, number], to: [number, number], bend = 0.22): string {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy) || 1;
  // Đường vuông góc với dây cung; chọn chiều để cung luôn vồng lên trên.
  const offset = length * bend * (dx * dy < 0 ? 1 : -1);
  const cx = (x1 + x2) / 2 - (dy / length) * offset;
  const cy = (y1 + y2) / 2 + (dx / length) * offset;
  const round = (value: number) => Math.round(value * 10) / 10;
  return `M${round(x1)} ${round(y1)}Q${round(cx)} ${round(cy)} ${round(x2)} ${round(y2)}`;
}

/** Điểm giữa cung, dùng để đặt nhãn "chặng tiếp". */
function arcMidpoint(from: [number, number], to: [number, number], bend = 0.22): [number, number] {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy) || 1;
  const offset = length * bend * (dx * dy < 0 ? 1 : -1);
  const cx = (x1 + x2) / 2 - (dy / length) * offset;
  const cy = (y1 + y2) / 2 + (dx / length) * offset;
  return [(x1 + 2 * cx + x2) / 4, (y1 + 2 * cy + y2) / 4];
}

export function AtlasMap({ regions, completedRegions, selectedId, onSelect, compact = false, interactive = false, showRoute = false }: Props) {
  const uid = useId().replace(/:/g, "");
  const [zoom, setZoom] = useState(1);
  const [focus, setFocus] = useState<{ x: number; y: number } | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const openCount = completedRegions.length;

  /* Điểm neo của từng vùng, đã chiếu. Tính một lần. */
  const pins = regions.map((region, index) => ({
        region,
        index,
        point: project(region.anchor.lon, region.anchor.lat),
        percent: projectPercent(region.anchor.lon, region.anchor.lat),
        haloCenter: project(region.halo.lon, region.halo.lat),
        isOpen: completedRegions.includes(region.id),
        isActive: selectedId === region.id,
        isGlobal: region.kind === "global",
    }));

  /* Cung "chặng tiếp theo": từ vùng đang chọn tới vùng kế tiếp chưa mở. Đây là
     toàn bộ cơ chế dẫn đường của bản đồ — không có mũi tên nào vô nghĩa. */
  const nextHop = (() => {
    if (!showRoute || !selectedId) return null;
    const fromIndex = regions.findIndex((region) => region.id === selectedId);
    if (fromIndex < 0) return null;
    const from = pins[fromIndex];
    for (let step = 1; step <= regions.length; step += 1) {
      const candidate = pins[(fromIndex + step) % regions.length];
      if (candidate.isOpen) continue;
      return { from: from.point, to: candidate.point, label: candidate.region.title };
    }
    return null;
  })();

  /**
   * Khung nhìn hiện tại. Pin là HTML đặt bằng phần trăm, nên khi zoom phải quy
   * đổi lại theo khung này — nếu không pin sẽ đứng yên trong khi lục địa phóng
   * to và trôi khỏi nhau (lỗi đã gặp ở bản nháp đầu).
   */
  const view = (() => {
    if (!focus || zoom === 1) return { x: 0, y: 0, w: ATLAS_WIDTH, h: ATLAS_HEIGHT };
    const w = ATLAS_WIDTH / zoom;
    const h = ATLAS_HEIGHT / zoom;
    return {
      x: Math.min(Math.max(focus.x - w / 2, 0), ATLAS_WIDTH - w),
      y: Math.min(Math.max(focus.y - h / 2, 0), ATLAS_HEIGHT - h),
      w,
      h,
    };
  })();

  const viewBox = `${view.x.toFixed(1)} ${view.y.toFixed(1)} ${view.w.toFixed(1)} ${view.h.toFixed(1)}`;

  /** Vị trí pin theo phần trăm của khung nhìn + có lật nhãn sang trái không. */
  const layout = (point: [number, number]) => {
    const x = ((point[0] - view.x) / view.w) * 100;
    const y = ((point[1] - view.y) / view.h) * 100;
    return { x, y, flip: x > 58, offscreen: x < -4 || x > 104 || y < -6 || y > 106 };
  };

  const regionPin = (id?: string) => pins.find((pin) => pin.region.id === id);

  /** Nút "soi vùng": đưa khung nhìn vào vùng đang chọn. */
  function focusRegion(region: RegionMeta) {
    const pin = regionPin(region.id);
    if (!pin) return;
    setFocus({ x: pin.point[0], y: pin.point[1] });
    setZoom((current) => (current > 1 ? current : 2.1));
  }

  function reset() {
    setZoom(1);
    setFocus(null);
  }

  return (
    <div className={`atlas2 ${compact ? "atlas2--compact" : ""} ${interactive ? "atlas2--interactive" : ""}`}>
      <div className="atlas2__frame">
        <div className="atlas2__head">
          <span className="atlas2__title">
            <Icon name="compass" size={13} strokeWidth={2} /> Tập bản đồ
          </span>
          <span className="atlas2__count">
            <b>{openCount}</b>/{regions.length} vùng đã mở
          </span>
        </div>

        <div className="atlas2__canvas">
          <svg
            className="atlas2__svg"
            viewBox={viewBox}
            role="img"
            aria-label={`Bản đồ thế giới, ${openCount} trên ${regions.length} vùng đã khám phá`}
          >
            <defs>
              {/* Quầng sáng theo bán kính thật (km) của từng vùng, quy đổi ra
                  đơn vị viewBox để vùng lớn như Bắc Á sáng rộng hơn Nam Phi. */}
              <mask id={`${uid}-reveal`} maskUnits="userSpaceOnUse" x="0" y="0" width={ATLAS_WIDTH} height={ATLAS_HEIGHT}>
                <rect width={ATLAS_WIDTH} height={ATLAS_HEIGHT} fill="#000" />
                {/* Mở "Bức tranh toàn cầu" = cả thế giới đã vào tầm nhìn. */}
                {pins.some((pin) => pin.isOpen && pin.isGlobal) && (
                  <rect width={ATLAS_WIDTH} height={ATLAS_HEIGHT} fill="#fff" />
                )}
                {pins
                  .filter((pin) => pin.isOpen && !pin.isGlobal)
                  .map((pin) => (
                    <circle
                      key={`m-${pin.region.id}`}
                      cx={pin.haloCenter[0]}
                      cy={pin.haloCenter[1]}
                      r={kmToUnits(pin.region.halo.radiusKm)}
                      fill={`url(#${uid}-soft-${pin.region.id})`}
                      className="atlas2__reveal"
                    />
                  ))}
              </mask>
              {pins
                .filter((pin) => pin.isOpen && !pin.isGlobal)
                .map((pin) => (
                  <radialGradient key={`g-${pin.region.id}`} id={`${uid}-soft-${pin.region.id}`}>
                    <stop offset="0%" stopColor="#fff" stopOpacity="1" />
                    <stop offset="62%" stopColor="#fff" stopOpacity=".85" />
                    <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                  </radialGradient>
                ))}
            </defs>

            {/* 1. Đất: lớp nền mờ + lớp sáng đã cắt theo vùng mở */}
            <g className="atlas2__land atlas2__land--locked">
              <path d={geometry.land} fillRule="evenodd" />
            </g>
            <g className="atlas2__land atlas2__land--open" mask={`url(#${uid}-reveal)`}>
              <path d={geometry.land} fillRule="evenodd" />
            </g>

            {/* 2. Lưới + xích đạo vẽ trên đất để bản đồ đọc như bản in */}
            <g className="atlas2__grid" aria-hidden="true">
              {geometry.graticule.meridians.map((d, index) => (
                <path key={`me-${index}`} d={d} />
              ))}
              {geometry.graticule.parallels.map((d, index) => (
                <path key={`pa-${index}`} d={d} />
              ))}
            </g>
            <g className="atlas2__special" aria-hidden="true">
              {geometry.special.map((line) => (
                <path key={line.kind} d={line.d} className={`is-${line.kind}`} />
              ))}
            </g>

            {/* 3. Cung chặng tiếp theo (một cung, có nhãn — không phải mạng nhện) */}
            {nextHop && (
              <g className="atlas2__hop">
                <path className="atlas2__route" d={arcPath(nextHop.from, nextHop.to)} />
                <text
                  className="atlas2__route-note"
                  x={arcMidpoint(nextHop.from, nextHop.to)[0]}
                  y={arcMidpoint(nextHop.from, nextHop.to)[1] - 4}
                  textAnchor="middle"
                >
                  chặng tiếp · {nextHop.label}
                </text>
              </g>
            )}

            {/* 4. Vùng: quầng sáng đã nằm trong mask; ở đây vẽ nhãn địa danh */}
            <g className="atlas2__labels">
              {pins
                .filter((pin) => (pin.isOpen || pin.isActive) && !pin.isGlobal)
                .flatMap((pin) =>
                  pin.region.labels
                    .filter((label) => pin.isOpen || label.tier === 1)
                    .map((label) => {
                      const [x, y] = project(label.lon, label.lat);
                      return (
                        <text
                          key={`${pin.region.id}-${label.text}`}
                          x={x}
                          y={y}
                          className={`atlas2__label tier-${label.tier ?? 2} ${label.size === "md" ? "is-md" : ""} ${
                            label.ocean ? "is-ocean" : ""
                          }`}
                          textAnchor="middle"
                        >
                          {label.text}
                        </text>
                      );
                    }),
                )}
            </g>
          </svg>

          {/* Pin là nút HTML thật: focus bàn phím, tooltip, không phụ thuộc SVG */}
          <div className="atlas2__pins">
            {pins.map((pin) => {
                const spot = layout(pin.point);
                return (
                <button
                key={pin.region.id}
                type="button"
                className={`pin2 ${pin.isOpen ? "is-open" : "is-locked"} ${pin.isActive ? "is-active" : ""} ${
                  pin.isGlobal ? "is-global" : ""
                } ${spot.flip ? "is-flip" : ""} ${spot.offscreen ? "is-offscreen" : ""}`}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                tabIndex={spot.offscreen ? -1 : undefined}
                onClick={() => {
                  onSelect?.(pin.region);
                  if (interactive) focusRegion(pin.region);
                }}
                onMouseEnter={() => setHovered(pin.region.id)}
                onMouseLeave={() => setHovered((current) => (current === pin.region.id ? null : current))}
                onFocus={() => setHovered(pin.region.id)}
                onBlur={() => setHovered(null)}
                aria-pressed={pin.isActive}
                aria-label={`${pin.region.title} — ${pin.isOpen ? "đã mở" : "chưa mở"}`}
                >
                <span className="pin2__ring" aria-hidden="true" />
                <span className="pin2__dot" aria-hidden="true">
                  {pin.isGlobal ? (
                    <Icon name="compass" size={11} strokeWidth={2.2} />
                  ) : pin.isOpen ? (
                    <Icon name="check" size={11} strokeWidth={3.4} />
                  ) : (
                    String(pin.index + 1).padStart(2, "0")
                  )}
                </span>
                <span className="pin2__label">
                  <b>{pin.region.title}</b>
                  <small>{pin.isOpen ? pin.region.sub : "Chưa khám phá"}</small>
                </span>
                </button>
                );
            })}
          </div>

          {interactive && (
            <div className="atlas2__tools">
              <button type="button" onClick={() => setZoom((value) => Math.min(3, value + 0.6))} aria-label="Phóng to bản đồ">
                +
              </button>
              <button type="button" onClick={() => setZoom((value) => Math.max(1, value - 0.6))} aria-label="Thu nhỏ bản đồ">
                −
              </button>
              <button type="button" onClick={reset} aria-label="Xem toàn bộ bản đồ" className="atlas2__reset">
                <Icon name="rotate" size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="atlas2__foot">
          <span className="atlas2__legend">
            <i className="dot2 is-locked" /> Chưa mở
            <i className="dot2 is-open" /> Đã khám phá
          </span>
          <span className="atlas2__coord">21°01′B · 105°51′Đ</span>
          <span className="atlas2__credit">Natural Earth · 1:50m</span>
        </div>

        {/* Thẻ gợi ý chỉ để nhìn: nút pin đã có aria-label đọc đủ tên + trạng
            thái, nên vùng này không đặt role="status" (mount/unmount liên tục
            làm trình đọc màn hình đọc nhiễu mỗi lần rê chuột). */}
        {hovered && !compact && (
          <div className="atlas2__hint" aria-hidden="true">
            {(() => {
              const pin = pins.find((entry) => entry.region.id === hovered);
              return pin ? `${pin.region.title} · ${pin.isOpen ? pin.region.note : "Chưa khám phá — mở bài để sáng vùng này."}` : "";
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
