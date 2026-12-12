"use client";

import { useEffect, useId } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { WeatherData } from "@/types/weather";
import { METRICS, Metric, ZONE_COLOR, slopePerMinute, zoneOf } from "./metrics";

const clamp01 = (n: number) => Math.min(Math.max(n, 0), 1);

function AnimatedNumber({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => v.toFixed(1));
  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: 0.7, ease: "easeOut" });
    return () => c.stop();
  }, [value, reduce, mv]);
  return <motion.span>{text}</motion.span>;
}

/* ── Visual 1: termometer dengan zona ─────────────────────────────────── */

function Thermometer({ m, value }: { m: Metric; value: number }) {
  const uid = useId().replace(/:/g, "");
  const [min, max] = m.gauge;
  const top = 6;
  const bottom = 122;
  const yAt = (v: number) => bottom - clamp01((v - min) / (max - min)) * (bottom - top);
  const pct = clamp01((value - min) / (max - min));
  const zone = zoneOf(m, value);

  let from = min;
  const segs = m.zones.map((z) => {
    const to = Math.min(z.to, max);
    const s = { z, y: yAt(to), h: yAt(from) - yAt(to) };
    from = to;
    return s;
  });

  return (
    <svg viewBox="0 0 110 160" className="h-40 w-auto shrink-0" aria-hidden>
      <defs>
        <clipPath id={`tube-${uid}`}>
          <rect x="26" y={top} width="24" height={bottom - top + 8} rx="12" />
        </clipPath>
      </defs>
      <g clipPath={`url(#tube-${uid})`}>
        {segs.map((s) => (
          <rect key={s.z.label} x="26" width="24" y={s.y} height={s.h} fill={ZONE_COLOR[s.z.tone]} opacity="0.3" />
        ))}
        <rect
          x="26"
          y={top}
          width="24"
          height={bottom - top + 12}
          fill={ZONE_COLOR[zone.tone]}
          style={{
            transform: `scaleY(${(pct * (bottom - top) + 12) / (bottom - top + 12)})`,
            transformOrigin: "50% 100%",
            transformBox: "fill-box",
            transition: "transform 0.9s cubic-bezier(0.2,0.7,0.2,1)",
          }}
        />
      </g>
      <rect x="26" y={top} width="24" height={bottom - top + 8} rx="12" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
      <circle cx="38" cy="136" r="17" fill={ZONE_COLOR[zone.tone]} />
      <circle cx="38" cy="136" r="17" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
      {m.zones.slice(0, -1).map((z) => (
        <g key={z.to}>
          <line x1="52" x2="60" y1={yAt(z.to)} y2={yAt(z.to)} stroke="currentColor" strokeOpacity="0.5" />
          <text x="64" y={yAt(z.to) + 4} fontSize="12" fill="currentColor" opacity="0.7">
            {z.to}°
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ── Visual 2: tangki udara, tinggi air = kelembapan ──────────────────── */

function Tank({ m, value }: { m: Metric; value: number }) {
  const uid = useId().replace(/:/g, "");
  const pct = clamp01(value / 100);
  const top = 8;
  const h = 136;
  const yAt = (v: number) => top + (1 - v / 100) * h;

  return (
    <svg viewBox="0 0 120 156" className="h-40 w-auto shrink-0" aria-hidden>
      <defs>
        <clipPath id={`tank-${uid}`}>
          <rect x="8" y={top} width="76" height={h} rx="18" />
        </clipPath>
      </defs>
      <rect x="8" y={top} width="76" height={h} rx="18" fill="currentColor" fillOpacity="0.04" />
      <g clipPath={`url(#tank-${uid})`}>
        <g
          style={{
            transform: `translateY(${(1 - pct) * h}px)`,
            transition: "transform 1s cubic-bezier(0.2,0.7,0.2,1)",
          }}
        >
          <g transform={`translate(0 ${top})`}>
            <path
              className="wave"
              d="M0 6 Q15 0 30 6 T60 6 T90 6 T120 6 T150 6 T180 6 T210 6 T240 6 V170 H0 Z"
              fill={m.color}
              opacity="0.85"
            />
          </g>
        </g>
      </g>
      <rect x="8" y={top} width="76" height={h} rx="18" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
      {m.zones.slice(0, -1).map((z) => (
        <g key={z.to}>
          <line x1="86" x2="94" y1={yAt(z.to)} y2={yAt(z.to)} stroke="currentColor" strokeOpacity="0.5" />
          <text x="98" y={yAt(z.to) + 4} fontSize="12" fill="currentColor" opacity="0.7">
            {z.to}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ── Visual 3: busur matahari, posisi = intensitas cahaya ─────────────── */

function SunArc({ m, value }: { m: Metric; value: number }) {
  const cx = 80;
  const cy = 86;
  const r = 66;
  const at = (p: number) => {
    const a = Math.PI * (1 - p);
    return [cx + r * Math.cos(a), cy - r * Math.sin(a)] as const;
  };
  const pct = clamp01(value / 100);
  const [sx, sy] = at(pct);

  let from = 0;
  const segs = m.zones.map((z) => {
    const to = Math.min(z.to, 100) / 100;
    const a = at(from + 0.006);
    const b = at(to - 0.006);
    const s = { z, d: `M${a[0]} ${a[1]} A${r} ${r} 0 0 1 ${b[0]} ${b[1]}`, active: z === zoneOf(m, value) };
    from = to;
    return s;
  });

  return (
    <svg viewBox="0 0 160 112" className="h-24 w-auto shrink-0" aria-hidden>
      {segs.map((s) => (
        <path
          key={s.z.label}
          d={s.d}
          fill="none"
          strokeWidth="13"
          stroke={ZONE_COLOR[s.z.tone]}
          opacity={s.active ? 1 : 0.28}
        />
      ))}
      <g style={{ transform: `translate(${sx}px, ${sy}px)`, transition: "transform 1s cubic-bezier(0.2,0.7,0.2,1)" }}>
        <circle r="17" fill="#f6b800" opacity="0.25" />
        <circle r="10" fill="#f6b800" stroke="#fff" strokeWidth="3" />
      </g>
      <text x={cx - r} y="108" fontSize="12" textAnchor="middle" fill="currentColor" opacity="0.7">
        0
      </text>
      <text x={cx + r} y="108" fontSize="12" textAnchor="middle" fill="currentColor" opacity="0.7">
        100
      </text>
    </svg>
  );
}

/* ── Catatan tren ─────────────────────────────────────────────────────── */

function Trend({ m, history }: { m: Metric; history: WeatherData[] }) {
  const slope = slopePerMinute(history, m.key, 24);
  if (slope === null) return <span className="text-sm text-ink-2">Mengumpulkan data tren</span>;
  const eps = m.key === "suhu" ? 0.3 : 1.5;
  const flat = Math.abs(slope) < eps;
  const Icon = flat ? Minus : slope > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="inline-flex items-center gap-1 text-sm font-medium text-ink-2">
      <Icon className="h-4 w-4" aria-hidden />
      {flat ? "Stabil" : `${slope > 0 ? "Naik" : "Turun"} ${Math.abs(slope).toFixed(1)}${m.unit} per menit`}
    </span>
  );
}

const TINT: Record<string, string> = {
  suhu: "color-mix(in srgb, var(--color-temp) 5%, var(--color-surface))",
  kelembapan: "color-mix(in srgb, var(--color-humid) 5%, var(--color-surface))",
  cahaya: "color-mix(in srgb, var(--color-light) 6%, var(--color-surface))",
};

export default function Readouts({
  data,
  history,
  isLoading,
}: {
  data: WeatherData | null;
  history: WeatherData[];
  isLoading: boolean;
}) {
  return (
    <section aria-label="Pembacaan sensor sekarang" className="grid gap-4 md:grid-cols-3">
      {METRICS.map((m) => {
        if (isLoading) {
          return <div key={m.key} className="h-72 animate-pulse rounded-3xl bg-line/60" aria-busy="true" />;
        }
        const value = data ? data[m.key] : null;
        const zone = value === null ? null : zoneOf(m, value);

        return (
          <article
            key={m.key}
            aria-label={m.label}
            className="flex flex-col gap-4 rounded-3xl border border-line p-6"
            style={{ background: TINT[m.key] }}
          >
            <header className="flex items-start justify-between gap-3">
              <p className="flex items-center gap-2 text-base font-semibold">
                <span aria-hidden className="h-[3px] w-5 rounded-full" style={{ background: m.color }} />
                {m.label}
              </p>
            </header>

            <div className="flex items-end justify-between gap-3 text-ink">
              <div className="min-w-0">
                <p className="font-display text-5xl font-semibold leading-none tracking-tight tabular-nums">
                  {value !== null ? <AnimatedNumber value={value} /> : "--"}
                  <span className="ml-1 text-2xl font-medium text-ink-2">{m.unit}</span>
                </p>
                <p className="mt-3 flex items-center gap-2 text-lg font-semibold">
                  {zone ? (
                    <>
                      <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: ZONE_COLOR[zone.tone] }} />
                      {zone.label}
                    </>
                  ) : (
                    <span className="text-ink-2">Menunggu data</span>
                  )}
                </p>
              </div>
              {value !== null &&
                (m.key === "suhu" ? (
                  <Thermometer m={m} value={value} />
                ) : m.key === "kelembapan" ? (
                  <Tank m={m} value={value} />
                ) : (
                  <SunArc m={m} value={value} />
                ))}
            </div>

            <div className="mt-auto space-y-1 border-t border-line pt-4">
              <p className="text-base leading-snug">{zone ? zone.note : "Belum ada pembacaan."}</p>
              <Trend m={m} history={history} />
            </div>
          </article>
        );
      })}
    </section>
  );
}
