"use client";

import { motion, animate } from "framer-motion";
import { useEffect, useRef } from "react";
import { Thermometer, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { TEMP_RANGE } from "@/types/weather";

// ─── Props ────────────────────────────────────────────────────────────────────

interface TemperatureCardProps {
  suhu: number | null;
  previousSuhu: number | null;
  isLoading: boolean;
}

// ─── Circular SVG Progress (Versi Clean / Flat) ───────────────────────────────

const CX = 100;
const CY = 100;
const R = 78;
const CIRC = 2 * Math.PI * R;
const ARC_RATIO = 0.75;
const TRACK_LENGTH = CIRC * ARC_RATIO;
const GAP_LENGTH = CIRC - TRACK_LENGTH;

function CircularProgress({ value }: { value: number }) {
  const pct = Math.min(Math.max(value / TEMP_RANGE.max, 0), 1);
  const progressLength = TRACK_LENGTH * pct;

  // Warna solid cerah: Biru (Dingin) -> Oranye (Hangat) -> Merah (Panas)
  const strokeColor =
    value < 26 ? "#3b82f6" : value < 35 ? "#f97316" : "#ef4444";

  return (
    <svg
      viewBox="0 0 200 200"
      className="w-full h-full"
      style={{ overflow: "visible" }}
    >
      {/* Background track (Abu-abu terang) */}
      <circle
        cx={CX}
        cy={CY}
        r={R}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="10"
        strokeDasharray={`${TRACK_LENGTH} ${GAP_LENGTH}`}
        strokeLinecap="round"
        transform={`rotate(-135 ${CX} ${CY})`}
      />

      {/* Outer subtle ring */}
      <circle
        cx={CX}
        cy={CY}
        r={R + 12}
        fill="none"
        stroke="#f1f5f9"
        strokeWidth="1"
      />

      {/* Inner subtle ring */}
      <circle
        cx={CX}
        cy={CY}
        r={R - 14}
        fill="none"
        stroke="#f1f5f9"
        strokeWidth="1"
      />

      {/* Progress arc tanpa efek glow */}
      <motion.circle
        cx={CX}
        cy={CY}
        r={R}
        fill="none"
        strokeWidth="10"
        strokeLinecap="round"
        stroke={
          strokeColor
        } /* <--- TARUH WARNANYA DI SINI (BUKAN DI DALAM ANIMATE) */
        transform={`rotate(-135 ${CX} ${CY})`}
        initial={{ strokeDasharray: `0 ${CIRC}` }}
        animate={{
          strokeDasharray: `${progressLength} ${CIRC - progressLength}`,
        }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      />

      {/* Tick marks (Penanda garis abu-abu) */}
      {[0, 0.25, 0.5, 0.75, 1].map((frac, i) => {
        const angleDeg = -135 + frac * 270;
        const rad = (angleDeg * Math.PI) / 180;
        const x1 = CX + (R + 14) * Math.cos(rad);
        const y1 = CY + (R + 14) * Math.sin(rad);
        const x2 = CX + (R + 20) * Math.cos(rad);
        const y2 = CY + (R + 20) * Math.sin(rad);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#cbd5e1"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

// ─── Animated counter ─────────────────────────────────────────────────────────

function AnimatedNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const from = parseFloat(node.textContent || "0");
    const ctrl = animate(from, value, {
      duration: 0.8,
      ease: "easeOut",
      onUpdate(v) {
        node.textContent = v.toFixed(1);
      },
    });
    return () => ctrl.stop();
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {value.toFixed(1)}
    </span>
  );
}

// ─── Trend badge ──────────────────────────────────────────────────────────────

function TrendBadge({
  current,
  previous,
}: {
  current: number;
  previous: number | null;
}) {
  if (previous === null) return null;
  const delta = current - previous;
  if (Math.abs(delta) < 0.1)
    return (
      <span className="flex items-center gap-1 text-slate-500 text-xs font-bold">
        <Minus className="h-3 w-3" /> Stabil
      </span>
    );

  return delta > 0 ? (
    <span className="flex items-center gap-1 text-red-500 text-xs font-bold">
      <TrendingUp className="h-3 w-3" />+{delta.toFixed(1)}°
    </span>
  ) : (
    <span className="flex items-center gap-1 text-blue-500 text-xs font-bold">
      <TrendingDown className="h-3 w-3" />
      {delta.toFixed(1)}°
    </span>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function TemperatureCard({
  suhu,
  previousSuhu,
  isLoading,
}: TemperatureCardProps) {
  if (isLoading)
    return <div className="glass-card h-64 animate-pulse bg-slate-100" />;

  const value = suhu ?? 0;

  // Penyesuaian warna indikator solid
  const displayColor =
    value < 26
      ? "text-blue-600"
      : value < 35
        ? "text-orange-600"
        : "text-red-600";
  const bgIconColor =
    value < 26 ? "bg-blue-50" : value < 35 ? "bg-orange-50" : "bg-red-50";
  const iconColor =
    value < 26
      ? "text-blue-500"
      : value < 35
        ? "text-orange-500"
        : "text-red-500";
  const barColor =
    value < 26 ? "bg-blue-500" : value < 35 ? "bg-orange-500" : "bg-red-500";

  const labelText = value >= 35 ? "Panas" : value >= 28 ? "Hangat" : "Sejuk";

  return (
    <div className="glass-card p-6 flex flex-col h-full justify-between">
      <div className="relative z-10 flex flex-col h-full gap-4">
        {/* Card header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${bgIconColor}`}>
              <Thermometer className={`h-5 w-5 ${iconColor}`} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Suhu Udara
              </p>
              <p className={`text-sm font-bold ${displayColor}`}>{labelText}</p>
            </div>
          </div>
          <TrendBadge current={value} previous={previousSuhu} />
        </div>

        {/* Circular gauge */}
        <div className="relative mx-auto w-40 h-40">
          <CircularProgress value={value} />
          {/* Centred readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p
              className={`text-4xl font-black tracking-tighter leading-none tabular-nums ${displayColor}`}
            >
              {suhu !== null ? <AnimatedNumber value={value} /> : "--"}
            </p>
            <p className="text-sm font-bold text-slate-400 mt-1">°C</p>
          </div>
        </div>

        {/* Range bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-bold text-slate-400">
            <span>{TEMP_RANGE.min}°C</span>
            <span>{TEMP_RANGE.max}°C</span>
          </div>
          <div className="h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
            <motion.div
              className={`h-full ${barColor}`}
              initial={{ width: "0%" }}
              animate={{ width: `${(value / TEMP_RANGE.max) * 100}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
