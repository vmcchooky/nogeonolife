"use client";

import { Icon } from "@/components/Icon";
import { regions as allRegions } from "@/lib/regions";
import type { RegionMeta } from "@/lib/regions";

/**
 * Thẻ "vì sao vùng này nằm ở đây": toạ độ thật, hình dạng lãnh thổ, và vị trí
 * của nó trong hành trình. Bổ sung cho bản đồ — bản đồ cho thấy *chỗ*, thẻ này
 * nói *đặc điểm địa lí*, đúng thứ học sinh phải nhớ cho bài vị trí.
 */
export function RegionAtlasInfo({ region, open }: { region: RegionMeta; open: boolean }) {
  const index = allRegions.findIndex((entry) => entry.id === region.id) + 1;
  const [west, east] = region.viewport.lon;
  const [south, north] = region.viewport.lat;

  return (
    <div className="region-atlas">
      <div className="region-atlas__coord">
        <span className="region-atlas__pin">
          <Icon name="pin" size={13} /> Chặng {String(index).padStart(2, "0")}
        </span>
        <dl>
          <div>
            <dt>Kinh độ</dt>
            <dd>
              {formatLon(west)} – {formatLon(east)}
            </dd>
          </div>
          <div>
            <dt>Vĩ độ</dt>
            <dd>
              {formatLat(south)} – {formatLat(north)}
            </dd>
          </div>
          <div>
            <dt>Bài học</dt>
            <dd>{region.lessonIds.length} bài</dd>
          </div>
        </dl>
      </div>
      <p className="region-atlas__note">
        <Icon name={open ? "check-circle" : "compass"} size={14} />
        {region.note}
      </p>
    </div>
  );
}

function formatLon(value: number) {
  return `${Math.abs(value)}°${value < 0 ? "T" : "Đ"}`;
}

function formatLat(value: number) {
  return `${Math.abs(value)}°${value < 0 ? "N" : "B"}`;
}
