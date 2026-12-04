"use client";

import { Icon, type IconName } from "@/components/Icon";

export const achievementIcons: Record<string, IconName> = {
  "first-stamp": "badge-check",
  "map-reader": "map",
  "streak-7": "sun",
  "accuracy-80": "target",
  "perfect-round": "trophy",
  "all-lessons": "graduation",
};

export function ProgressRing({
  value,
  size = 120,
  stroke = 6,
  tone = "forest",
  children,
  label,
}: {
  value: number;
  size?: number;
  stroke?: number;
  tone?: "forest" | "lime" | "gold";
  children?: React.ReactNode;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  return (
    <div className={`ring ring--${tone}`} style={{ width: size, height: size }} role="img" aria-label={label ?? `${clamped}% hoàn thành`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="ring__track" cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} fill="none" />
        <circle
          className="ring__value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring__center">{children}</div>
    </div>
  );
}

export function LevelRing({ level, xp, progress, size = 148, inverted = false }: { level: number; xp: number; progress: number; size?: number; inverted?: boolean }) {
  return (
    <ProgressRing value={progress} size={size} stroke={7} tone="lime" label={`Cấp ${level}, ${progress}% tới cấp tiếp theo`}>
      <span className={`level-ring ${inverted ? "level-ring--light" : ""}`}>
        <small>CẤP</small>
        <strong>{level}</strong>
        <em>{xp} XP</em>
      </span>
    </ProgressRing>
  );
}

export function Stamp({
  id,
  label = "GHI DẤU",
  done,
  size = "md",
}: {
  id: number | string;
  label?: string;
  done: boolean;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span className={`stamp stamp--${size} ${done ? "is-stamped" : ""}`} aria-hidden="true">
      <span className="stamp__inner">
        <b>{typeof id === "number" ? String(id).padStart(2, "0") : id}</b>
        <small>{label}</small>
      </span>
    </span>
  );
}

export function AchievementSeal({ icon, unlocked, size = "md" }: { icon: IconName; unlocked: boolean; size?: "sm" | "md" | "lg" }) {
  return (
    <span className={`seal seal--${size} ${unlocked ? "is-open" : ""}`} aria-hidden="true">
      <span className="seal__ring" />
      <Icon name={icon} size={22} strokeWidth={1.6} />
      <i className="seal__spark"><Icon name="sparkles" size={11} strokeWidth={2} /></i>
    </span>
  );
}

export function Kicker({ children, tone = "muted" }: { children: React.ReactNode; tone?: "muted" | "light" | "lime" }) {
  return <p className={`kicker kicker--${tone}`}>{children}</p>;
}
