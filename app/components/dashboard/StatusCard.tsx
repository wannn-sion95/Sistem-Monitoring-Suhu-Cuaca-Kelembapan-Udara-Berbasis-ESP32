"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  AlertTriangle,
  Activity,
  Thermometer,
  Droplets,
  Sun,
  Sparkles,
  ShieldAlert,
} from "lucide-react";
import { WeatherData, StatusConfig, getStatus } from "@/types/weather";

interface StatusCardProps {
  data: WeatherData | null;
  isLoading: boolean;
}

/**
 * Menghitung Indeks Efisiensi Penguapan Garam (0–100)
 * Suhu tinggi + Cahaya terik + Kelembapan rendah = Penguapan optimal
 */
function calculateEvaporationIndex(data: WeatherData | null): number {
  if (!data) return 0;
  const tempScore = Math.min(Math.max(((data.suhu - 20) / 20) * 100, 0), 100);
  const dryScore = Math.min(Math.max(100 - data.kelembapan, 0), 100);
  const lightScore = Math.min(Math.max(data.cahaya ?? 0, 0), 100);

  return Math.round(tempScore * 0.4 + dryScore * 0.3 + lightScore * 0.3);
}

export default function StatusCard({ data, isLoading }: StatusCardProps) {
  if (isLoading) {
    return (
      <div className="telemetry-card h-48 animate-pulse bg-white p-6">
        <div className="h-4 w-32 rounded bg-slate-200" />
        <div className="mt-4 h-8 w-56 rounded bg-slate-200" />
        <div className="mt-6 h-14 w-full rounded-xl bg-slate-100" />
      </div>
    );
  }

  const config: StatusConfig = data
    ? getStatus(data.suhu, data.kelembapan, data.cahaya)
    : {
        type: "STABIL",
        label: "MENUNGGU DATA",
        sublabel: "Menghubungkan ke perangkat telemetri ESP32...",
        instruction: "Pastikan perangkat terhubung ke jaringan Wi-Fi tambak.",
        textClass: "text-slate-700",
        borderClass: "border-slate-200",
        bgClass: "bg-slate-50",
        iconColor: "text-slate-500",
      };

  const isCritical = config.type === "KRITIS";
  const isOptimal = config.type === "OPTIMAL";

  const tone = isOptimal
    ? {
        rail: "bg-emerald-500",
        badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
        callout: "bg-emerald-50/70 border-emerald-200/80 text-emerald-900",
        ledDot: "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.75)]",
        ledLabel: "HIJAU",
        ledText: "text-emerald-700",
        iconWrap: "bg-emerald-100/80 text-emerald-600",
      }
    : isCritical
      ? {
          rail: "bg-rose-500",
          badge: "bg-rose-50 text-rose-700 ring-rose-200",
          callout: "bg-rose-50/80 border-rose-200 text-rose-900",
          ledDot: "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)] animate-blink-slow",
          ledLabel: "MERAH",
          ledText: "text-rose-700",
          iconWrap: "bg-rose-100/90 text-rose-600",
        }
      : {
          rail: "bg-amber-500",
          badge: "bg-amber-50 text-amber-800 ring-amber-200",
          callout: "bg-amber-50/70 border-amber-200/80 text-amber-950",
          ledDot: "bg-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.7)]",
          ledLabel: "KUNING",
          ledText: "text-amber-700",
          iconWrap: "bg-amber-100/80 text-amber-600",
        };

  const evapIndex = calculateEvaporationIndex(data);
  const evapLabel =
    evapIndex >= 70
      ? "Kristalisasi Optimal"
      : evapIndex >= 45
        ? "Penguapan Moderat"
        : "Penguapan Lambat";

  const evapBarColor =
    evapIndex >= 70
      ? "bg-emerald-500"
      : evapIndex >= 45
        ? "bg-amber-500"
        : "bg-rose-500";

  return (
    <motion.div className="telemetry-card relative overflow-hidden">
      {/* Subtle Left Status Rail */}
      <div className={`absolute inset-y-0 left-0 w-1.5 ${tone.rail}`} />

      <div className="grid grid-cols-1 gap-6 p-5 pl-6 sm:p-6 sm:pl-7 lg:grid-cols-12 lg:items-center">
        {/* Left: Status & Action Callout (7 cols) */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tone.iconWrap}`}
              >
                {isOptimal ? (
                  <CheckCircle2 className="h-6 w-6" />
                ) : isCritical ? (
                  <AlertTriangle className="h-6 w-6 animate-blink-slow" />
                ) : (
                  <Activity className="h-6 w-6" />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Status Operasional Tambak
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1 ring-inset ${tone.badge}`}
                  >
                    {config.type}
                  </span>
                </div>
                <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  {config.label}
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">{config.sublabel}</p>
              </div>
            </div>
          </div>

          {/* Actionable Farmer Instruction */}
          <div
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${tone.callout}`}
          >
            {isCritical ? (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-75">
                Rekomendasi Tindakan Lapangan
              </p>
              <p className="mt-0.5 text-sm font-bold leading-snug">
                {config.instruction}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Evaporation Index & Hardware Telemetry (5 cols) */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 lg:col-span-5">
          {/* Evaporation Readiness Index */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Indeks Penguapan Garam
              </span>
              <span className="font-mono-data text-lg font-bold text-slate-900">
                {data ? `${evapIndex}%` : "--"}
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
              <motion.div
                className={`h-full rounded-full ${evapBarColor}`}
                initial={{ width: 0 }}
                animate={{ width: `${evapIndex}%` }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-600">{evapLabel}</span>
              <span className="text-slate-400">Komposit 3 Sensor</span>
            </div>
          </div>

          <div className="h-px bg-slate-200/80" />

          {/* Quick Live Snapshot + Hardware LED */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 font-mono-data text-xs font-semibold text-slate-700">
              <span className="inline-flex items-center gap-1">
                <Thermometer className="h-3.5 w-3.5 text-orange-500" />
                {data ? `${data.suhu.toFixed(1)}°C` : "--"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Droplets className="h-3.5 w-3.5 text-sky-500" />
                {data ? `${data.kelembapan.toFixed(1)}%` : "--"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Sun className="h-3.5 w-3.5 text-amber-500" />
                {data ? `${(data.cahaya ?? 0).toFixed(0)}%` : "--"}
              </span>
            </div>

            {/* Physical LED Hardware Indicator */}
            <div className="inline-flex items-center gap-2 rounded-lg bg-white px-2.5 py-1 ring-1 ring-slate-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                LED Alat
              </span>
              <span className={`h-2.5 w-2.5 rounded-full ${tone.ledDot}`} />
              <span className={`font-mono-data text-[11px] font-bold ${tone.ledText}`}>
                {tone.ledLabel}
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
