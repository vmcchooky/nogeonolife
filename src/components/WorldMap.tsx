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

/* Landmasses, smoothed from the original polygons (Catmull-Rom splines
   through the same vertices, so the silhouettes are unchanged, only the
   corners are gone). `owner` is the region whose progress lights the
   landmass up; land with no owner (Oceania, mid-ocean islands) always
   renders at the base tone. */
const LAND: { d: string; owner?: string }[] = [
  { owner: "usa", d: "M96 128 C109 115 130 94 150 86 C170 78 195 76 214 78 C233 80 245 92 262 96 C279 100 305 98 316 104 C327 110 332 123 330 132 C328 141 314 153 306 156 C298 159 290 149 284 152 C278 155 276 173 268 176 C260 179 245 165 236 168 C227 171 223 193 214 196 C205 199 192 184 184 186 C176 188 173 205 166 206 C159 207 148 192 140 190 C132 188 125 199 118 196 C111 193 103 177 96 172 C89 167 74 173 74 166 C74 159 83 141 96 128z" },
  { owner: "world", d: "M356 62 C363 55 386 47 398 48 C410 49 425 57 428 66 C431 75 425 92 418 100 C411 108 398 113 388 112 C378 111 361 100 356 92 C351 84 349 69 356 62z" },
  { owner: "latin", d: "M286 250 C295 243 312 236 322 238 C332 240 343 252 346 262 C349 272 346 286 342 296 C338 306 325 310 320 322 C315 334 317 352 312 366 C307 380 299 402 292 404 C285 406 275 391 272 380 C269 369 278 351 276 340 C274 329 263 322 262 312 C261 302 266 292 270 282 C274 272 277 257 286 250z" },
  { owner: "europe", d: "M462 118 C468 111 487 101 500 100 C513 99 533 105 542 110 C551 115 557 126 556 132 C555 138 543 146 536 148 C529 150 519 140 512 142 C505 144 500 159 494 162 C488 165 479 162 474 158 C469 154 464 147 462 140 C460 133 456 125 462 118z" },
  { owner: "africa", d: "M476 188 C485 181 510 176 524 178 C538 180 553 188 560 198 C567 208 568 225 566 238 C564 251 554 262 548 274 C542 286 537 299 530 312 C523 325 511 349 504 352 C497 355 490 340 486 330 C482 320 484 304 480 292 C476 280 464 270 462 258 C460 246 466 234 468 222 C470 210 467 195 476 188z" },
  { owner: "eurasia", d: "M560 96 C572 87 598 76 620 74 C642 72 669 83 690 82 C711 81 724 68 744 70 C764 72 792 84 812 92 C832 100 856 110 862 120 C868 130 857 144 848 150 C839 156 817 152 806 158 C795 164 790 182 780 184 C770 186 755 170 744 172 C733 174 726 194 716 196 C706 198 694 183 684 184 C674 185 666 203 656 204 C646 205 636 191 626 190 C616 189 605 202 596 200 C587 198 580 184 574 176 C568 168 564 158 560 150 C556 142 548 135 548 126 C548 117 548 105 560 96z" },
  { owner: "asean", d: "M720 228 C725 223 744 218 752 220 C760 222 771 234 770 240 C769 246 756 256 748 258 C740 260 727 255 722 250 C717 245 715 233 720 228z" },
  { owner: "asean", d: "M790 250 C796 246 818 240 826 242 C834 244 842 256 840 262 C838 268 824 275 816 276 C808 277 794 272 790 268 C786 264 784 254 790 250z" },
  { owner: "eurasia", d: "M846 168 C848 163 855 156 858 156 C861 156 866 162 866 166 C866 170 861 179 858 182 C855 185 850 186 848 184 C846 182 844 173 846 168z" },
  { d: "M792 318 C799 310 825 305 840 306 C855 307 873 318 880 326 C887 334 888 347 884 356 C880 365 867 379 856 382 C845 385 830 381 820 376 C810 371 801 362 796 352 C791 342 785 326 792 318z" },
  { d: "M886 372 C889 369 896 365 900 366 C904 367 909 376 908 380 C907 384 900 391 896 392 C892 393 886 387 884 384 C882 381 883 375 886 372z" },
  { d: "M412 300 C414 298 419 295 422 296 C425 297 428 303 428 306 C428 309 423 314 420 314 C417 314 411 310 410 308 C409 306 410 302 412 300z" },
  { d: "M676 210 C678 207 683 205 686 206 C689 207 694 213 694 216 C694 219 689 225 686 226 C683 227 676 225 674 222 C672 219 674 213 676 210z" },
];

type RegionState = "locked" | "partial" | "complete";

export function WorldMap({ completedLessons, selectedId, onSelect, compact = false }: Props) {
  const stamped = regions.filter((region) => region.lessonIds.every((id) => completedLessons.includes(id))).length;
  /* A region's land lights up with its progress: untouched land sits
     under fog, a started region brightens, a finished one shines. */
  const stateOf = (region: Region): RegionState => {
    const done = region.lessonIds.filter((id) => completedLessons.includes(id)).length;
    if (done === 0) return "locked";
    if (done === region.lessonIds.length) return "complete";
    return "partial";
  };
  const stateById = new Map(regions.map((region) => [region.id, stateOf(region)]));
  const landFill = (state: RegionState | "base") =>
    state === "locked" ? "url(#atlas-land-locked)" : state === "complete" ? "url(#atlas-land-lit)" : "url(#atlas-land-base)";

  return (
    <div className={`atlas ${compact ? "atlas--compact" : ""}`}>
      <div className="atlas__frame">
        <svg className="atlas__art" viewBox="0 0 1000 500" role="img" aria-label="Bản đồ thế giới với tám vùng khám phá của chương trình Địa lí 11">
          <defs>
            <pattern id="atlas-grid" width="62.5" height="62.5" patternUnits="userSpaceOnUse">
              <path d="M62.5 0H0V62.5" fill="none" stroke="currentColor" strokeWidth="0.8" opacity=".22" />
            </pattern>
            <linearGradient id="atlas-land-locked" x1="0" y1="0" x2="0.6" y2="1">
              <stop offset="0" style={{ stopColor: "var(--land-locked-a)" }} />
              <stop offset="1" style={{ stopColor: "var(--land-locked-b)" }} />
            </linearGradient>
            <linearGradient id="atlas-land-base" x1="0" y1="0" x2="0.6" y2="1">
              <stop offset="0" style={{ stopColor: "var(--land-base-a)" }} />
              <stop offset="1" style={{ stopColor: "var(--land-base-b)" }} />
            </linearGradient>
            <linearGradient id="atlas-land-lit" x1="0" y1="0" x2="0.6" y2="1">
              <stop offset="0" style={{ stopColor: "var(--land-lit-a)" }} />
              <stop offset="1" style={{ stopColor: "var(--land-lit-b)" }} />
            </linearGradient>
            <radialGradient id="atlas-glow-silver">
              <stop offset="0" stopColor="#FFFFFF" stopOpacity=".55" />
              <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="atlas-glow-gold">
              <stop offset="0" stopColor="#FFD484" stopOpacity=".6" />
              <stop offset="1" stopColor="#FFD484" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="atlas-vignette" cx=".5" cy=".46" r=".75">
              <stop offset=".62" stopColor="#000000" stopOpacity="0" />
              <stop offset="1" style={{ stopColor: "var(--atlas-vignette)" }} stopOpacity=".5" />
            </radialGradient>
          </defs>

          <rect width="1000" height="500" fill="url(#atlas-grid)" />
          <g className="atlas__graticule" fill="none" stroke="currentColor" strokeWidth="1" opacity=".2">
            <path d="M0 125h1000M0 250h1000M0 375h1000" />
            <path d="M125 0v500M250 0v500M375 0v500M500 0v500M625 0v500M750 0v500M875 0v500" />
            <ellipse cx="500" cy="250" rx="470" ry="240" />
          </g>

          <g className="atlas__land" strokeWidth="1.6" strokeLinejoin="round">
            {LAND.map((mass, i) => {
              const state: RegionState | "base" = mass.owner ? stateById.get(mass.owner) ?? "locked" : "base";
              return <path key={i} d={mass.d} data-state={state} fill={landFill(state)} />;
            })}
          </g>

          {/* Light pools under started regions: silver while travelling,
              gold once the region is fully stamped. */}
          <g className="atlas__glows" aria-hidden="true">
            {regions.map((region) => {
              const state = stateById.get(region.id);
              if (state === "locked") return null;
              return (
                <ellipse
                  key={region.id}
                  cx={region.x * 10}
                  cy={region.y * 5}
                  rx="175"
                  ry="105"
                  fill={state === "complete" ? "url(#atlas-glow-gold)" : "url(#atlas-glow-silver)"}
                  opacity={state === "complete" ? 0.85 : 0.5}
                />
              );
            })}
          </g>

          <g className="atlas__contours" fill="none" stroke="#7C8593" strokeWidth="1.3" opacity=".38">
            <path d="M110 150c52-34 112-32 166-2s86 18 118 0" />
            <path d="M118 172c50-30 104-26 152 0s78 14 106-2" />
            <path d="M300 268c34-12 56-4 66 16s10 34 2 50" />
            <path d="M588 122c42-18 82-12 112 6s56 18 84 8" />
            <path d="M580 146c44-18 86-10 118 8s54 16 82 8" />
            <path d="M604 170c40-14 76-8 102 8" />
          </g>

          <path className="atlas__route" d={ROUTE} fill="none" stroke="#2B2F36" strokeWidth="1.8" strokeDasharray="4 9" strokeLinecap="round" opacity=".6" />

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

          <rect width="1000" height="500" fill="url(#atlas-vignette)" pointerEvents="none" />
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
