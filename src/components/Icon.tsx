"use client";

import type { ReactNode, SVGProps } from "react";

/**
 * Hand-drawn 24×24 icon set for NOGEONOLIFE.
 * Soft-polished precision: 2.5px safe padding, rounded caps and joins,
 * no embedded fills, stroke weight scaled to the rendered size.
 */
export type IconName =
  | "arrow-right"
  | "arrow-left"
  | "arrow-up-right"
  | "chevron-right"
  | "chevron-down"
  | "check"
  | "close"
  | "compass"
  | "flame"
  | "map"
  | "pin"
  | "book-open"
  | "bookmark"
  | "check-circle"
  | "help"
  | "filter"
  | "notebook"
  | "search"
  | "rotate"
  | "face-x"
  | "face-wink"
  | "sparkles"
  | "award"
  | "calendar"
  | "logout"
  | "shield-check"
  | "eye"
  | "eye-off"
  | "lock"
  | "highlighter"
  | "home"
  | "star"
  | "user"
  | "badge-check"
  | "graduation"
  | "sun"
  | "moon"
  | "target"
  | "trophy";

const shapes: Record<IconName, ReactNode> = {
  "arrow-right": (
    <>
      <path d="M4 12h15" />
      <path d="M13.5 6.5 19 12l-5.5 5.5" />
    </>
  ),
  "arrow-left": (
    <>
      <path d="M20 12H5" />
      <path d="M10.5 6.5 5 12l5.5 5.5" />
    </>
  ),
  "arrow-up-right": (
    <>
      <path d="M6 18 17.5 6.5" />
      <path d="M10.5 6.5h7v7" />
    </>
  ),
  "chevron-right": <path d="M9.5 6 15.5 12l-6 6" />,
  "chevron-down": <path d="M6 9.5 12 15.5 18 9.5" />,
  check: <path d="M4.5 12.5 9.5 17.5 19.5 6.5" />,
  close: <path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" />,
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M15.2 8.8 13.3 13.3 8.8 15.2 10.7 10.7Z" />
    </>
  ),
  flame: (
    <>
      <path d="M13.6 2.9c.2 2.4 1.4 3.7 2.6 5.2A6.4 6.4 0 0 1 18 12.2a6 6 0 0 1-12 0c0-2 .8-3.4 2-4.7.3 1.4 1 2.3 2 2.7-.8-2.4-.7-5.1 1.6-7.3Z" />
      <path d="M11.4 11.8c1.5 1.6 2.2 2.6 2.2 3.5a2.2 2.2 0 0 1-4.4 0c0-1 .8-2 2.2-3.5Z" />
    </>
  ),
  map: (
    <>
      <path d="M9 4.5 3.5 6.8v12.7L9 17.2l6 2.3 5.5-2.3V4.5L15 6.8 9 4.5Z" />
      <path d="M9 4.5v12.7M15 6.8v12.7" />
    </>
  ),
  pin: (
    <>
      <path d="M12 20.5s6.2-5.5 6.2-10.4a6.2 6.2 0 1 0-12.4 0c0 4.9 6.2 10.4 6.2 10.4Z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
  "book-open": (
    <>
      <path d="M12 6.6C10.4 5.1 8.4 4.5 4 4.5v13.2c4.4 0 6.4.6 8 2.1 1.6-1.5 3.6-2.1 8-2.1V4.5c-4.4 0-6.4.6-8 2.1Z" />
      <path d="M12 6.6v13.2" />
    </>
  ),
  bookmark: <path d="M6.5 4.5h11v16L12 16.6 6.5 20.5v-16Z" />,
  "check-circle": (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.2 12.3 10.7 14.8 15.9 9.3" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.6-3 4.1" />
      <path d="M12 17.3h.01" />
    </>
  ),
  filter: <path d="M3.5 5.5h17l-6.5 7.4v5.4l-4 2.2v-7.6L3.5 5.5Z" />,
  notebook: (
    <>
      <path d="M7 3.5h10.5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7A2.5 2.5 0 0 1 4.5 18V6A2.5 2.5 0 0 1 7 3.5Z" />
      <path d="M8.5 3.5v17M12 8h4M12 11.5h4" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.4 15.4 20 20" />
    </>
  ),
  rotate: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </>
  ),
  "face-x": (
    <>
      <path d="M6.1 7.3l3.5 3.5M9.6 7.3l-3.5 3.5M14.4 7.3l3.5 3.5M17.9 7.3l-3.5 3.5" />
      <path d="M7.6 14.4Q12 18.9 16.5 14.4" />
    </>
  ),
  "face-wink": (
    <>
      <path d="M7.8 7.9v2.3" />
      <path d="M17.6 7.3l-2.9 1.8 2.9 1.7" />
      <path d="M7.6 14.4Q12 18.9 16.5 14.4" />
    </>
  ),
  sparkles: (
    <path d="M12 3.2l1.9 6.9 6.9 1.9-6.9 1.9L12 20.8l-1.9-6.9L3.2 12l6.9-1.9L12 3.2Z" />
  ),
  award: (
    <>
      <circle cx="12" cy="9" r="5.5" />
      <path d="M8.4 13.4 7 20.5l5-2.6 5 2.6-1.4-7.1" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="15" rx="2.5" />
      <path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4" />
    </>
  ),
  logout: (
    <>
      <path d="M9.5 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3" />
      <path d="M15 8.5 18.5 12 15 15.5M18.5 12H9" />
    </>
  ),
  "shield-check": (
    <>
      <path d="M12 3.2c2 1.3 4.3 2.1 7 2.5v6.2c0 4.5-3.1 7.6-7 8.9-3.9-1.3-7-4.4-7-8.9V5.7c2.7-.4 5-1.2 7-2.5Z" />
      <path d="M8.7 11.9l2.3 2.3 4.3-4.6" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  "eye-off": (
    <>
      <path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M4 4 20 20" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
      <path d="M12 14.5v2.2" />
    </>
  ),
  highlighter: (
    <>
      <path d="M14.5 4.2 19.8 9.5 10.3 19H5v-5.3L14.5 4.2Z" />
      <path d="M12.5 6.2 17.8 11.5" />
    </>
  ),
  home: (
    <path d="M3.5 10.5 12 3.5l8.5 7v9a1.5 1.5 0 0 1-1.5 1.5h-4.5v-6h-5v6H5a1.5 1.5 0 0 1-1.5-1.5v-9Z" />
  ),
  star: (
    <path d="M12 3.5 14.6 8.8 20.5 9.7 16.2 13.8 17.2 19.7 12 16.9 6.8 19.7 7.8 13.8 3.5 9.7 9.4 8.8 12 3.5Z" />
  ),
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.6" />
      <path d="M4.5 20.5c0-3.6 3.4-5.5 7.5-5.5s7.5 1.9 7.5 5.5" />
    </>
  ),
  "badge-check": (
    <>
      <path d="M12 3.3 13.97 4.66 16.35 4.47 17.37 6.63 19.53 7.65 19.34 10.03 20.7 12 19.34 13.97 19.53 16.35 17.37 17.37 16.35 19.53 13.97 19.34 12 20.7 10.03 19.34 7.65 19.53 6.63 17.37 4.47 16.35 4.66 13.97 3.3 12 4.66 10.03 4.47 7.65 6.63 6.63 7.65 4.47 10.03 4.66Z" />
      <path d="M8.7 12l2.3 2.3 4.3-4.6" />
    </>
  ),
  graduation: (
    <>
      <path d="M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5Z" />
      <path d="M6.5 11.6v4.1c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-4.1" />
      <path d="M21.5 9.5v5" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
    </>
  ),
  moon: (
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1.2" />
    </>
  ),
  trophy: (
    <>
      <path d="M7 4.5h10v4.2a5 5 0 0 1-10 0V4.5Z" />
      <path d="M7 6.2H4.5v1.4A3.6 3.6 0 0 0 8 11.2M17 6.2h2.5v1.4a3.6 3.6 0 0 1-3.5 3.6" />
      <path d="M12 13.7v3.1M9.2 20.5h5.6M9.8 17h4.4" />
    </>
  ),
};

/** Which icons answer a pointer with a one-shot nudge. */
const motion: Partial<Record<IconName, "x" | "xy" | "spin" | "pop">> = {
  "arrow-right": "x",
  "arrow-left": "x",
  "arrow-up-right": "xy",
  compass: "spin",
  sparkles: "pop",
  check: "pop",
  star: "pop",
  pin: "pop",
};

type Props = Omit<SVGProps<SVGSVGElement>, "name"> & {
  name: IconName;
  size?: number;
  /** Override the optical stroke weight (default scales with size). */
  strokeWidth?: number;
  /** Fill the glyph with currentColor (used for the XP star). */
  filled?: boolean;
  /** Accessible name. Omit for decorative icons. */
  label?: string;
};

export function Icon({
  name,
  size = 16,
  strokeWidth,
  filled = false,
  label,
  className = "",
  ...rest
}: Props) {
  const weight = strokeWidth ?? (size <= 14 ? 2 : size <= 20 ? 1.75 : size <= 28 ? 1.65 : 1.5);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`icon ${className}`.trim()}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-icon-motion={motion[name]}
      focusable="false"
      {...rest}
    >
      {label ? <title>{label}</title> : null}
      {shapes[name]}
    </svg>
  );
}
