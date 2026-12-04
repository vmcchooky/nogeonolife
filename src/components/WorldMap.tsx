"use client";

import type { CSSProperties } from "react";
import { Icon } from "@/components/Icon";
import { regions } from "@/lib/content";
import type { Region } from "@/lib/types";

type Props = {
  completedLessons: number[];
  selectedId?: string;
  onSelect?: (region: Region) => void;
  compact?: boolean;
};

const ROUTE =
  "M240 186 C340 118 430 128 520 170 C620 214 676 186 760 186 C806 232 768 268 700 286 C642 302 598 338 540 366 C406 352 300 320 280 290";

export function WorldMap({ completedLessons, selectedId, onSelect, compact = false }: Props) {
  const stamped = regions.filter((region) => region.lessonIds.every((id) => completedLessons.includes(id))).length;

  return (
    <div className={`atlas ${compact ? "atlas--compact" : ""}`}>
      <div className="atlas__frame">
        <svg className="atlas__art" viewBox="0 0 1000 500" role="img" aria-label="Bản đồ thế giới với tám vùng khám phá của chương trình Địa lí 11">
          <defs>
            <pattern id="atlas-grid" width="62.5" height="62.5" patternUnits="userSpaceOnUse">
              <path d="M62.5 0H0V62.5" fill="none" stroke="currentColor" strokeWidth="0.8" opacity=".22" />
            </pattern>
            <linearGradient id="atlas-land" x1="0" y1="0" x2="0.6" y2="1">
              <stop offset="0" stopColor="#DDE9D2" />
              <stop offset="1" stopColor="#BFD6C4" />
            </linearGradient>
            <linearGradient id="atlas-land-warm" x1="0" y1="0" x2="0.7" y2="1">
              <stop offset="0" stopColor="#E7EFD9" />
              <stop offset="1" stopColor="#CADCC8" />
            </linearGradient>
          </defs>

          <rect width="1000" height="500" fill="url(#atlas-grid)" />
          <g className="atlas__graticule" fill="none" stroke="currentColor" strokeWidth="1" opacity=".2">
            <path d="M0 125h1000M0 250h1000M0 375h1000" />
            <path d="M125 0v500M250 0v500M375 0v500M500 0v500M625 0v500M750 0v500M875 0v500" />
            <ellipse cx="500" cy="250" rx="470" ry="240" />
          </g>

          <g className="atlas__land" fill="url(#atlas-land)" stroke="#96B4A3" strokeWidth="1.6" strokeLinejoin="round">
            <path d="M96 128 150 86l64-8 48 18 54 8 14 28-24 24-22-4-16 24-32-8-22 28-30-10-18 20-26-16-22 6-22-24-22-6z" />
            <path d="M356 62l42-14 30 18-10 34-30 12-32-20z" fill="url(#atlas-land-warm)" />
            <path d="M286 250l36-12 24 24-4 34-22 26-8 44-20 38-20-24 4-40-14-28 8-30z" />
            <path d="M462 118l38-18 42 10 14 22-20 16-24-6-18 20-20-4-12-18z" fill="url(#atlas-land-warm)" />
            <path d="M476 188l48-10 36 20 6 40-18 36-18 38-26 40-18-22-6-38-18-34 6-36z" />
            <path d="M560 96l60-22 70 8 54-12 68 22 50 28-14 30-42 8-26 26-36-12-28 24-32-12-28 20-30-14-30 10-22-24-14-26-12-24z" />
            <path d="M720 228l32-8 18 20-22 18-26-8z" />
            <path d="M790 250l36-8 14 20-24 14-26-8z" />
            <path d="M846 168l12-12 8 10-8 16-10 2z" />
            <path d="M792 318l48-12 40 20 4 30-28 26-36-6-24-24z" />
            <path d="M886 372l14-6 8 14-12 12-12-8z" />
            <path d="M412 300l10-4 6 10-8 8-10-6z" />
            <path d="M676 210l10-4 8 10-8 10-12-4z" />
          </g>

          <g className="atlas__contours" fill="none" stroke="#7FA491" strokeWidth="1.3" opacity=".38">
            <path d="M110 150c52-34 112-32 166-2s86 18 118 0" />
            <path d="M118 172c50-30 104-26 152 0s78 14 106-2" />
            <path d="M300 268c34-12 56-4 66 16s10 34 2 50" />
            <path d="M588 122c42-18 82-12 112 6s56 18 84 8" />
            <path d="M580 146c44-18 86-10 118 8s54 16 82 8" />
            <path d="M604 170c40-14 76-8 102 8" />
          </g>

          <path className="atlas__route" d={ROUTE} fill="none" stroke="#2F6B57" strokeWidth="1.8" strokeDasharray="4 9" strokeLinecap="round" opacity=".6" />

          <g className="atlas__labels" fill="currentColor">
            <text x="120" y="240">THÁI BÌNH DƯƠNG</text>
            <text x="836" y="236">THÁI BÌNH DƯƠNG</text>
            <text x="372" y="330">ĐẠI TÂY DƯƠNG</text>
            <text x="646" y="318">ẤN ĐỘ DƯƠNG</text>
            <text x="486" y="420">NAM ĐẠI DƯƠNG</text>
          </g>

          <g className="atlas__compass" transform="translate(944 60)" stroke="currentColor" fill="none">
            <circle r="19" strokeWidth="1" opacity=".45" />
            <path d="M0-14 4 2 0 0-4 2z" fill="currentColor" stroke="none" opacity=".8" />
            <text y="-25" textAnchor="middle" fontSize="9" stroke="none" fill="currentColor" opacity=".65">B</text>
          </g>
        </svg>

        {regions.map((region, index) => {
          const complete = region.lessonIds.every((id) => completedLessons.includes(id));
          const done = region.lessonIds.filter((id) => completedLessons.includes(id)).length;
          const total = region.lessonIds.length;
          /* One number drives the ring; state classes stay orthogonal so
             new pin states can be added without touching this math. */
          const progress = total > 0 ? done / total : 0;
          const partial = done > 0 && !complete;
          const active = selectedId === region.id;
          return (
            <button
              key={region.id}
              className={`atlas__pin ${complete ? "is-complete" : ""} ${partial ? "is-partial" : ""} ${active ? "is-active" : ""}`}
              style={{ left: `${region.x}%`, top: `${region.y}%` }}
              type="button"
              onClick={() => onSelect?.(region)}
              aria-pressed={active}
            >
              <span className="atlas__pin-ring" style={{ "--pin-progress": progress } as CSSProperties} aria-hidden="true">
                <span className="atlas__pin-dot">{complete ? <Icon name="check" size={13} strokeWidth={3} /> : String(index + 1).padStart(2, "0")}</span>
              </span>
              <span className="atlas__pin-label">
                <b>{region.title}</b>
                <small>{done}/{total}</small>
              </span>
              {complete && <span className="sr-only"> đã hoàn thành</span>}
              {partial && <span className="sr-only"> đã hoàn thành {done}/{total} bài</span>}
            </button>
          );
        })}

        <div className="atlas__legend">
          <span><i className="atlas__legend-dot" /> Chưa mở</span>
          <span><i className="atlas__legend-dot is-partial" /> Đang đi</span>
          <span><i className="atlas__legend-dot is-done" /> Đã ghi dấu</span>
        </div>
        <div className="atlas__foot">
          <Icon name="pin" size={13} />
          <span>{stamped}/8 vùng hoàn thành</span>
          <span className="atlas__coord">21°01′B · 105°51′Đ</span>
        </div>
      </div>
    </div>
  );
}
