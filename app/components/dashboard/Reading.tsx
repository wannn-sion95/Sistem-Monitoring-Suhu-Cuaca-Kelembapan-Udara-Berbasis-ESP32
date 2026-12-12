"use client";

import { ReactNode, useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

/* ── Zona nilai: satu sumber kebenaran untuk label, skala, dan chip ───── */

export type ZoneTone = "cool" | "good" | "warm" | "hot" | "gray";

export interface Zone {
  /** batas atas zona (eksklusif); zona terakhir = nilai maksimum skala */
  to: number;
  label: string;
  tone: ZoneTone;
}

export const ZONE_COLOR: Record<ZoneTone, string> = {
  cool: "#c4dcee",
  good: "#b9e0cd",
  warm: "#f4d9a0",
  hot: "#f0b3a5",
  gray: "#dbe3e5",
};

export function findZone(zones: Zone[], value: number): Zone {
  return zones.find((z) => value < z.to) ?? zones[zones.length - 1];
}

const clamp01 = (n: number) => Math.min(Math.max(n, 0), 1);

/* ── Skala berzona dengan penanda posisi ──────────────────────────────── */

function ZoneScale({
  min,
  max,
  zones,
  value,
  unit,
}: {
  min: number;
  max: number;
  zones: Zone[];
  value: number | null;
  unit: string;
}) {
  const span = max - min;
  let from = min;
  const segments = zones.map((z) => {
    const to = Math.min(z.to, max);
    const seg = { ...z, width: ((to - from) / span) * 100 };
    from = to;
    return seg;
  });
  const pct = value === null ? null : clamp01((value - min) / span) * 100;
  const current = value === null ? null : findZone(zones, value);

  return (
    <div
      role="img"
      aria-label={
        current
          ? `Skala ${min} sampai ${max} ${unit}. Nilai berada di zona ${current.label}.`
          : "Skala belum menampilkan nilai"
      }
    >
      <div className="relative h-6">
        <div className="absolute inset-x-0 top-1.5 flex h-3 gap-[3px]">
          {segments.map((s) => (
            <div
              key={s.label}
              className="first:rounded-l-full last:rounded-r-full"
              style={{
                width: `${s.width}%`,
                background: ZONE_COLOR[s.tone],
                opacity: current && s.label !== current.label ? 0.6 : 1,
              }}
            />
          ))}
        </div>
        {pct !== null && (
          <div
            className="absolute top-0 -translate-x-1/2 transition-[left] duration-700 ease-out"
            style={{ left: `${pct}%` }}
          >
            <div className="h-6 w-1.5 rounded-full bg-ink ring-2 ring-surface" />
          </div>
        )}
      </div>

      <div className="relative mt-1 h-4 text-xs tabular-nums text-ink-2">
        <span className="absolute left-0">{min}</span>
        {zones.slice(0, -1).map((z) => (
          <span
            key={z.to}
            className="absolute -translate-x-1/2"
            style={{ left: `${((z.to - min) / span) * 100}%` }}
          >
            {z.to}
          </span>
        ))}
        <span className="absolute right-0">{max}</span>
      </div>
    </div>
  );
}

/* ── Sparkline ────────────────────────────────────────────────────────── */

function Sparkline({
  values,
  color,
  label,
}: {
  values: number[];
  color: string;
  label: string;
}) {
  if (values.length < 2) {
    return (
      <p className="flex h-10 items-center text-sm text-ink-2">
        Mengumpulkan data tren…
      </p>
    );
  }
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const range = hi - lo || 1;
  const H = 40;
  const W = 120;
  const pad = 4;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * W;
    const y = pad + (1 - (v - lo) / range) * (H - pad * 2);
    return [x, y] as const;
  });
  const last = pts[pts.length - 1];

  return (
    <div className="relative h-10" role="img" aria-label={label}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        <polyline
          points={pts.map(([x, y]) => `${x},${y}`).join(" ")}
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          style={{ stroke: color }}
        />
      </svg>
      <span
        className="absolute h-2.5 w-2.5 -translate-y-1/2 translate-x-1/2 rounded-full ring-2 ring-surface"
        style={{ right: 0, top: `${(last[1] / H) * 100}%`, background: color }}
      />
    </div>
  );
}

/* ── Angka yang berhitung ─────────────────────────────────────────────── */

function AnimatedNumber({
  value,
  decimals,
}: {
  value: number;
  decimals: number;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => v.toFixed(decimals));

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, { duration: 0.7, ease: "easeOut" });
    return () => controls.stop();
  }, [value, reduce, mv]);

  return <motion.span>{text}</motion.span>;
}

/* ── Catatan perubahan ────────────────────────────────────────────────── */

function TrendNote({
  delta,
  unit,
  eps,
}: {
  delta: number | null;
  unit: string;
  eps: number;
}) {
  if (delta === null) return null;
  const flat = Math.abs(delta) < eps;
  const Icon = flat ? Minus : delta > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className="inline-flex items-center gap-1 text-sm font-medium text-ink-2"
      title="Dibanding pembacaan sebelumnya"
    >
      <Icon className="h-4 w-4" aria-hidden />
      {flat ? "Stabil" : `${delta > 0 ? "Naik" : "Turun"} ${Math.abs(delta).toFixed(1)}${unit}`}
    </span>
  );
}

/* ── Sel pembacaan ────────────────────────────────────────────────────── */

export interface ReadingCellProps {
  title: string;
  icon: ReactNode;
  color: string;
  value: number | null;
  decimals?: number;
  unit: string;
  zones: Zone[];
  min: number;
  max: number;
  delta: number | null;
  deltaEps: number;
  series: number[];
  isLoading: boolean;
}

function ReadingSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-5 p-6 sm:p-7" aria-busy="true">
      <div className="h-9 w-40 rounded-full bg-line" />
      <div className="h-14 w-32 rounded-xl bg-line" />
      <div className="h-6 rounded-full bg-line" />
      <div className="h-10 rounded-xl bg-line" />
    </div>
  );
}

export default function ReadingCell({
  title,
  icon,
  color,
  value,
  decimals = 1,
  unit,
  zones,
  min,
  max,
  delta,
  deltaEps,
  series,
  isLoading,
}: ReadingCellProps) {
  if (isLoading) return <ReadingSkeleton />;

  const zone = value === null ? null : findZone(zones, value);

  return (
    <article className="flex flex-col gap-5 p-6 sm:p-7" aria-label={title}>
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full"
            style={{
              color,
              background: `color-mix(in srgb, ${color} 12%, white)`,
            }}
          >
            {icon}
          </span>
          <h3 className="text-base font-semibold">{title}</h3>
        </div>
        <TrendNote delta={delta} unit={unit === "%" ? "%" : "°"} eps={deltaEps} />
      </header>

      <div className="flex items-end justify-between gap-3">
        <p className="font-display text-6xl font-semibold leading-none tracking-tight tabular-nums">
          {value !== null ? (
            <AnimatedNumber value={value} decimals={decimals} />
          ) : (
            "--"
          )}
          <span className="ml-1 text-2xl font-medium text-ink-2">{unit}</span>
        </p>
        {zone && (
          <span
            className="rounded-full px-3 py-1 text-sm font-semibold"
            style={{ background: ZONE_COLOR[zone.tone] }}
          >
            {zone.label}
          </span>
        )}
      </div>

      <ZoneScale min={min} max={max} zones={zones} value={value} unit={unit} />

      <Sparkline
        values={series}
        color={color}
        label={`Tren ${title.toLowerCase()} dalam ${series.length} pembacaan terakhir`}
      />
    </article>
  );
}
