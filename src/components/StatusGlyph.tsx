"use client";

import type { ReactNode } from "react";

/**
 * Shape-first status glyphs on a 16×16 grid.
 * State reads without colour: solid dot = online, dashed ring = local only,
 * open arc = syncing, rounded triangle = warning.
 */
export type StatusState = "online" | "local" | "syncing" | "warning";

const shapes: Record<StatusState, ReactNode> = {
  online: (
    <>
      <circle cx="8" cy="8" r="5.5" opacity=".45" />
      <circle cx="8" cy="8" r="2.4" fill="currentColor" stroke="none" />
    </>
  ),
  local: <circle cx="8" cy="8" r="5.5" strokeDasharray="2.4 2.4" />,
  syncing: (
    <>
      <circle cx="8" cy="8" r="5.5" opacity=".35" />
      <path d="M8 2.5A5.5 5.5 0 0 1 13.5 8" />
    </>
  ),
  warning: (
    <>
      <path d="M8 2.8 13.6 13H2.4L8 2.8Z" />
      <path d="M8 6.6v3M8 11.5h.01" />
    </>
  ),
};

export function StatusGlyph({
  state,
  size = 12,
  label,
}: {
  state: StatusState;
  size?: number;
  label?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`status-glyph status-glyph--${state}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {shapes[state]}
    </svg>
  );
}
