"use client";

import { motion } from "framer-motion";
import type { RiskLevel } from "@/lib/types";

interface RiskBadgeProps {
  level: RiskLevel;
  size?: "sm" | "md" | "lg";
}

const STYLES: Record<RiskLevel, { bg: string; border: string; text: string; dot: string }> = {
  Low: {
    bg: "bg-emerald-500/12",
    border: "border-emerald-400/35",
    text: "text-emerald-300",
    dot: "bg-emerald-400",
  },
  Medium: {
    bg: "bg-amber-500/12",
    border: "border-amber-400/35",
    text: "text-amber-300",
    dot: "bg-amber-400",
  },
  High: {
    bg: "bg-red-500/12",
    border: "border-red-400/35",
    text: "text-red-300",
    dot: "bg-red-400",
  },
};

export function RiskBadge({ level, size = "md" }: RiskBadgeProps) {
  const s = STYLES[level];
  const sizeClass =
    size === "sm"
      ? "px-2.5 py-0.5 text-xs gap-1.5"
      : size === "lg"
        ? "px-4 py-1.5 text-sm gap-2"
        : "px-3 py-1 text-xs gap-1.5";

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold ${s.bg} ${s.border} ${s.text} ${sizeClass}`}
    >
      <span className={`h-2 w-2 rounded-full ${s.dot}`} />
      {level} Risk
    </span>
  );
}

interface RiskGaugeProps {
  score: number;
  level: RiskLevel;
}

/**
 * Animated circular SVG gauge showing overall risk score (0-100).
 */
export function RiskGauge({ score, level }: RiskGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const size = 210;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const palette =
    level === "Low"
      ? { stroke: "#10b981", glow: "rgba(16,185,129,0.45)", text: "text-emerald-300" }
      : level === "Medium"
        ? { stroke: "#f59e0b", glow: "rgba(245,158,11,0.45)", text: "text-amber-300" }
        : { stroke: "#ef4444", glow: "rgba(239,68,68,0.45)", text: "text-red-300" };

  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Background glow */}
        <div
          className="absolute inset-6 rounded-full blur-2xl opacity-35"
          style={{ backgroundColor: palette.stroke }}
        />

        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90 relative z-10"
          role="img"
          aria-label={`Risk score ${clamped} out of 100, ${level} Risk`}
        >
          {/* Track ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.14)"
            strokeWidth={strokeWidth}
          />
          {/* Animated value ring */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={palette.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            style={{ filter: `drop-shadow(0 0 10px ${palette.glow})` }}
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className={`text-5xl font-extrabold tracking-tight tabular-nums ${palette.text}`}
          >
            {clamped}
          </motion.span>
          <span className="mt-0.5 text-xs font-medium uppercase tracking-widest text-slate-400">
            Risk Score / 100
          </span>
        </div>
      </div>

      <div className="mt-4">
        <RiskBadge level={level} size="lg" />
      </div>
    </div>
  );
}
