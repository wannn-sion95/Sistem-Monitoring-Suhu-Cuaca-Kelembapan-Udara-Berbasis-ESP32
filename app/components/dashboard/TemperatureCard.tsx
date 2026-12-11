"use client";

import { motion, animate } from "framer-motion";
import { useEffect, useRef } from "react";
import { Thermometer, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { TEMP_RANGE } from "@/types/weather";

interface TemperatureCardProps {
  suhu: number | null;
  previousSuhu: number | null;
  isLoading: boolean;
}

const CX = 100, CY = 100, R = 78;
const CIRC = 2 * Math.PI * R;
const ARC_RATIO = 0.75;
const TRACK = CIRC * ARC_RATIO;
const GAP = CIRC - TRACK;

function Arc({ value }: { value: number }) {
  const pct = Math.min(Math.max(value / TEMP_RANGE.max, 0), 1);
  const len = TRACK * pct;
  const stroke = value < 26 ? "#0F5C69" : value < 35 ? "#C2731A" : "#B23A2A";

  return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      <circle
        cx={CX} cy={CY} r={R} fill="none" stroke="#E5DCC8" strokeWidth="8"
        strokeDasharray={`${TRACK} ${GAP}`} strokeLinecap="round"
        transform={`rotate(-135 ${CX} ${CY})`}
      />
      <motion.circle
        cx={CX} cy={CY} r={R} fill="none" strokeWidth="8"
        strokeLinecap="round" stroke={stroke}
        transform={`rotate(-135 ${CX} ${CY})`}
        initial={{ strokeDasharray: `0 ${CIRC}` }}
        animate={{ strokeDasharray: `${len} ${CIRC - len}` }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      />
      {[0, 0.25, 0.5, 0.75, 1].map((f, i) => {
        const a = (-135 + f * 270) * Math.PI / 180;
        return (
          <line
            key={i}
            x1={CX + (R + 12) * Math.cos(a)} y1={CY + (R + 12) * Math.sin(a)}
            x2={CX + (R + 16) * Math.cos(a)} y2={CY + (R + 16) * Math.sin(a)}
            stroke="#D4C7A8" strokeWidth="1.5" strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

function AnimatedNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const from = parseFloat(node.textContent || "0");
    const ctrl = animate(from, value, {
      duration: 0.7, ease: "easeOut",
      onUpdate: (v) => { node.textContent = v.toFixed(1); },
    });
    return () => ctrl.stop();
  }, [value]);
  return <span ref={ref}>{value.toFixed(1)}</span>;
}

function Trend({ current, previous }: { current: number; previous: number | null }) {
  if (previous === null) return null;
  const d = current - previous;
  if (Math.abs(d) < 0.1)
    return (
      <span className="flex items-center gap-1 text-[11px] font-medium text-ink-3">
        <Minus className="h-3 w-3" /> Stabil
      </span>
    );
  return d > 0 ? (
    <span className="flex items-center gap-1 text-[11px] font-medium text-coral">
      <TrendingUp className="h-3 w-3" /> +{d.toFixed(1)}°
    </span>
  ) : (
    <span className="flex items-center gap-1 text-[11px] font-medium text-sea">
      <TrendingDown className="h-3 w-3" /> {d.toFixed(1)}°
    </span>
  );
}

export default function TemperatureCard({
  suhu, previousSuhu, isLoading,
}: TemperatureCardProps) {
  if (isLoading)
    return <div className="surface h-64 animate-pulse bg-paper-2/60" />;

  const v = suhu ?? 0;
  const color = v < 26 ? "text-sea" : v < 35 ? "text-sun" : "text-coral";
  const label = v >= 35 ? "Panas" : v >= 28 ? "Hangat" : "Sejuk";

  return (
    <div className="surface flex h-full flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Thermometer className={`h-4 w-4 ${color}`} strokeWidth={1.75} />
          <div>
            <p className="eyebrow">Suhu Udara</p>
            <p className={`text-xs font-semibold ${color}`}>{label}</p>
          </div>
        </div>
        <Trend current={v} previous={previousSuhu} />
      </div>

      <div className="relative mx-auto aspect-square w-40">
        <Arc value={v} />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`numeric text-4xl font-medium leading-none ${color}`}>
            {suhu !== null ? <AnimatedNumber value={v} /> : "--"}
          </span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-ink-3">
            °C
          </span>
        </div>
      </div>

      <div className="mt-auto space-y-1.5">
        <div className="flex justify-between text-[10px] font-medium text-ink-4">
          <span>{TEMP_RANGE.min}°</span>
          <span>{TEMP_RANGE.max}°</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-paper-2">
          <motion.div
            className={`h-full rounded-full ${
              v < 26 ? "bg-sea" : v < 35 ? "bg-sun" : "bg-coral"
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min((v / TEMP_RANGE.max) * 100, 100)}%` }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
    </div>
  );
}
