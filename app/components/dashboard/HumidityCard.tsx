"use client";

import { motion, animate } from "framer-motion";
import { useEffect, useRef } from "react";
import { Droplets, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface HumidityCardProps {
  kelembapan: number | null;
  previouskelembapan: number | null;
  isLoading: boolean;
}

function AnimatedNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const from = parseFloat(node.textContent || "0");
    if (Number.isNaN(from)) {
      node.textContent = value.toFixed(1);
      return;
    }
    const ctrl = animate(from, value, {
      duration: 0.7,
      ease: "easeOut",
      onUpdate(v) {
        node.textContent = v.toFixed(1);
      },
    });
    return () => ctrl.stop();
  }, [value]);

  return (
    <span ref={ref} className="font-mono-data">
      {value.toFixed(1)}
    </span>
  );
}

function MiniArcGauge({
  percentage,
  strokeColor,
}: {
  percentage: number;
  strokeColor: string;
}) {
  const r = 30;
  const circ = 2 * Math.PI * r;
  const arc = circ * 0.75;
  const clamped = Math.min(Math.max(percentage, 0), 100);
  const progress = (arc * clamped) / 100;

  return (
    <svg viewBox="0 0 80 80" className="h-20 w-20 shrink-0">
      <circle
        cx="40"
        cy="40"
        r={r}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="7"
        strokeDasharray={`${arc} ${circ}`}
        strokeLinecap="round"
        transform="rotate(135 40 40)"
      />
      <motion.circle
        cx="40"
        cy="40"
        r={r}
        fill="none"
        stroke={strokeColor}
        strokeWidth="7"
        strokeLinecap="round"
        transform="rotate(135 40 40)"
        initial={{ strokeDasharray: `0 ${circ}` }}
        animate={{ strokeDasharray: `${progress} ${circ}` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />
      <text
        x="40"
        y="44"
        textAnchor="middle"
        className="fill-slate-500 font-mono-data text-[11px] font-bold"
      >
        RH
      </text>
    </svg>
  );
}

export default function HumidityCard({
  kelembapan,
  previouskelembapan,
  isLoading,
}: HumidityCardProps) {
  if (isLoading) {
    return (
      <div className="telemetry-card h-56 animate-pulse bg-white p-5">
        <div className="h-4 w-28 rounded bg-slate-200" />
        <div className="mt-6 h-12 w-32 rounded bg-slate-200" />
        <div className="mt-8 h-3 w-full rounded bg-slate-100" />
      </div>
    );
  }

  const value = kelembapan ?? 0;
  const clamped = Math.min(Math.max(value, 0), 100);

  const state =
    value >= 75
      ? {
          label: "Sangat Lembap",
          badge: "bg-rose-50 text-rose-700 ring-rose-200",
          accent: "text-rose-600",
          bar: "bg-rose-500",
          stroke: "#f43f5e",
          iconBg: "bg-rose-50 text-rose-600",
          note: "Waspada potensi hujan / embun",
        }
      : value >= 60
        ? {
            label: "Lembap",
            badge: "bg-sky-50 text-sky-700 ring-sky-200",
            accent: "text-sky-600",
            bar: "bg-sky-500",
            stroke: "#0ea5e9",
            iconBg: "bg-sky-50 text-sky-600",
            note: "Penguapan mulai melambat",
          }
        : value >= 40
          ? {
              label: "Normal",
              badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
              accent: "text-emerald-600",
              bar: "bg-emerald-500",
              stroke: "#10b981",
              iconBg: "bg-emerald-50 text-emerald-600",
              note: "Ideal untuk kristalisasi",
            }
          : {
              label: "Kering",
              badge: "bg-amber-50 text-amber-700 ring-amber-200",
              accent: "text-amber-600",
              bar: "bg-amber-500",
              stroke: "#f59e0b",
              iconBg: "bg-amber-50 text-amber-600",
              note: "Udara kering, evaporasi tinggi",
            };

  const delta = previouskelembapan !== null ? value - previouskelembapan : 0;

  return (
    <div className="telemetry-card flex h-full flex-col justify-between p-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${state.iconBg}`}>
            <Droplets className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Kelembapan
            </p>
            <span
              className={`mt-0.5 inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-bold ring-1 ring-inset ${state.badge}`}
            >
              {state.label}
            </span>
          </div>
        </div>

        {/* Delta Badge */}
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 font-mono-data text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/80">
          {Math.abs(delta) < 0.2 ? (
            <>
              <Minus className="h-3 w-3 text-slate-400" />
              <span>0.0%</span>
            </>
          ) : delta > 0 ? (
            <>
              <TrendingUp className="h-3 w-3 text-rose-500" />
              <span className="text-rose-600">+{delta.toFixed(1)}%</span>
            </>
          ) : (
            <>
              <TrendingDown className="h-3 w-3 text-emerald-500" />
              <span className="text-emerald-600">{delta.toFixed(1)}%</span>
            </>
          )}
        </div>
      </div>

      {/* Main Value + Mini Arc Gauge */}
      <div className="my-4 flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-1">
          <span className="text-[44px] font-extrabold leading-none tracking-tight text-slate-900">
            {kelembapan !== null ? <AnimatedNumber value={value} /> : "--"}
          </span>
          <span className={`font-mono-data text-lg font-bold ${state.accent}`}>
            %
          </span>
        </div>
        <MiniArcGauge percentage={clamped} strokeColor={state.stroke} />
      </div>

      {/* Precision Threshold Bar */}
      <div className="space-y-1.5">
        <div className="relative h-2 w-full rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200/70">
          <motion.div
            className={`h-full rounded-full ${state.bar}`}
            initial={{ width: 0 }}
            animate={{ width: `${clamped}%` }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          />
          {/* Critical threshold marker at 75% */}
          <div
            className="absolute -top-1 bottom-[-4px] w-0.5 rounded-full bg-rose-400"
            style={{ left: "75%" }}
            title="Ambang Batas Lembap 75%"
          />
        </div>
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-slate-500">{state.note}</span>
          <span className="font-mono-data text-[10px] font-semibold text-slate-400">
            Batas 75%
          </span>
        </div>
      </div>
    </div>
  );
}
