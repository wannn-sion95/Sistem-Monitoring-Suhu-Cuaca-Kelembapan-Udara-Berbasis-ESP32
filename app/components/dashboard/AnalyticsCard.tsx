"use client";

import { motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  Thermometer,
  Droplets,
  Sun,
  Download,
  Info,
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { WeatherData, TEMP_RANGE } from "@/types/weather";

interface AnalyticsCardProps {
  history: WeatherData[];
}

type MetricFilter = "all" | "suhu" | "kelembapan" | "cahaya";
type ChartMode = "area" | "bar";

function generateMockHistory(): WeatherData[] {
  const now = Date.now();
  return Array.from({ length: 20 }, (_, i) => ({
    suhu: Number((30.5 + Math.sin(i * 0.35) * 4.2 + (i % 3) * 0.3).toFixed(1)),
    kelembapan: Number((58 + Math.cos(i * 0.3) * 14 + (i % 2) * 1.2).toFixed(1)),
    cahaya: Number((62 + Math.sin(i * 0.25 + 0.5) * 24).toFixed(1)),
    timestamp: new Date(now - (19 - i) * 5000).toISOString(),
  }));
}

/** Smooth Catmull-Rom-like quadratic SVG path builder */
function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx.toFixed(2)} ${p0.y.toFixed(2)}, ${cx.toFixed(2)} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

const METRIC_TABS: { id: MetricFilter; label: string; dot?: string }[] = [
  { id: "all", label: "Semua" },
  { id: "suhu", label: "Suhu", dot: "bg-orange-500" },
  { id: "kelembapan", label: "Kelembapan", dot: "bg-sky-500" },
  { id: "cahaya", label: "Cahaya", dot: "bg-amber-400" },
];

export default function AnalyticsCard({ history }: AnalyticsCardProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [mockData, setMockData] = useState<WeatherData[]>([]);
  const [metric, setMetric] = useState<MetricFilter>("all");
  const [mode, setMode] = useState<ChartMode>("area");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    setIsMounted(true);
    setMockData(generateMockHistory());
  }, []);

  const isMock = !history || history.length < 3;
  const displayData = useMemo(
    () => (isMock ? mockData : history.slice(-20)),
    [isMock, mockData, history]
  );

  if (!isMounted) {
    return (
      <div className="telemetry-card h-96 w-full animate-pulse bg-white p-6" />
    );
  }

  const maxTempRange = TEMP_RANGE?.max || 50;

  // Compute statistics for all 3 sensors
  const temps = displayData.map((d) => d.suhu ?? 0);
  const hums = displayData.map((d) => d.kelembapan ?? 0);
  const lights = displayData.map((d) => d.cahaya ?? 0);

  const avg = (arr: number[]) =>
    arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

  const avgTemp = avg(temps);
  const minTemp = temps.length ? Math.min(...temps) : 0;
  const maxTemp = temps.length ? Math.max(...temps) : 0;
  const avgHum = avg(hums);
  const maxHum = hums.length ? Math.max(...hums) : 0;
  const avgLight = avg(lights);
  const maxLight = lights.length ? Math.max(...lights) : 0;

  // SVG Coordinate System
  const W = 800;
  const H = 220;
  const PAD_X = 16;
  const PAD_TOP = 16;
  const PAD_BOTTOM = 12;
  const plotW = W - PAD_X * 2;
  const plotH = H - PAD_TOP - PAD_BOTTOM;

  const getX = (index: number) =>
    displayData.length <= 1
      ? PAD_X + plotW / 2
      : PAD_X + (index / (displayData.length - 1)) * plotW;

  const normalizeVal = (val: number, type: "suhu" | "kelembapan" | "cahaya") => {
    const pct = type === "suhu" ? (val / maxTempRange) * 100 : val;
    return Math.min(Math.max(pct, 0), 100);
  };

  const getY = (pct: number) => PAD_TOP + plotH - (pct / 100) * plotH;

  const seriesPoints = {
    suhu: displayData.map((d, i) => ({
      x: getX(i),
      y: getY(normalizeVal(d.suhu ?? 0, "suhu")),
    })),
    kelembapan: displayData.map((d, i) => ({
      x: getX(i),
      y: getY(normalizeVal(d.kelembapan ?? 0, "kelembapan")),
    })),
    cahaya: displayData.map((d, i) => ({
      x: getX(i),
      y: getY(normalizeVal(d.cahaya ?? 0, "cahaya")),
    })),
  };

  // Y-axis ticks & threshold guideline adapt to active filter
  const yAxisTicks =
    metric === "suhu"
      ? [maxTempRange, maxTempRange * 0.75, maxTempRange * 0.5, maxTempRange * 0.25, 0].map(
          (v) => `${Math.round(v)}°C`
        )
      : ["100%", "75%", "50%", "25%", "0%"];

  const thresholdGuide =
    metric === "suhu"
      ? { pct: (35 / maxTempRange) * 100, label: "Batas Panas 35°C", color: "#f43f5e" }
      : metric === "kelembapan"
        ? { pct: 75, label: "Ambang Lembap 75%", color: "#f43f5e" }
        : metric === "cahaya"
          ? { pct: 70, label: "Target Terik 70%", color: "#f59e0b" }
          : null;

  const activePoint = hoveredIdx !== null ? displayData[hoveredIdx] : null;
  const activeXPercent =
    hoveredIdx !== null && displayData.length > 1
      ? (hoveredIdx / (displayData.length - 1)) * 100
      : 50;

  const handleExportCSV = () => {
    const header = "Timestamp,Suhu_C,Kelembapan_Pct,Cahaya_Pct\n";
    const rows = displayData
      .map(
        (d) =>
          `${d.timestamp},${(d.suhu ?? 0).toFixed(2)},${(d.kelembapan ?? 0).toFixed(2)},${(d.cahaya ?? 0).toFixed(2)}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `telemetri-tambak-garam-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatTime = (iso?: string) =>
    iso
      ? new Date(iso).toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      : "--:--:--";

  return (
    <div className="telemetry-card overflow-hidden p-5 sm:p-6">
      <div className="flex flex-col gap-5">
        {/* ── Header & Interactive Controls ── */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 ring-1 ring-slate-200/80">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Analitik Historis
                </p>
                {isMock && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-inset ring-amber-200">
                    <Info className="h-3 w-3" /> Simulasi
                  </span>
                )}
              </div>
              <h3 className="text-base font-extrabold tracking-tight text-slate-900">
                Tren 20 Pembacaan Sensor Terakhir
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Metric Filter Segmented Control */}
            <div className="inline-flex rounded-xl bg-slate-100 p-1 ring-1 ring-inset ring-slate-200/70">
              {METRIC_TABS.map((tab) => {
                const active = metric === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMetric(tab.id)}
                    className={`relative flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      active ? "text-slate-900" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="analyticsMetricTab"
                        className="absolute inset-0 rounded-lg bg-white shadow-2xs ring-1 ring-slate-200/80"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      {tab.dot && <span className={`h-2 w-2 rounded-full ${tab.dot}`} />}
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Chart Mode Toggle */}
            <div className="inline-flex rounded-xl bg-slate-100 p-1 ring-1 ring-inset ring-slate-200/70">
              <button
                type="button"
                onClick={() => setMode("area")}
                title="Tampilan Kurva"
                className={`rounded-lg p-1.5 transition-colors ${
                  mode === "area"
                    ? "bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200/80"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Activity className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setMode("bar")}
                title="Tampilan Batang"
                className={`rounded-lg p-1.5 transition-colors ${
                  mode === "bar"
                    ? "bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200/80"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Export CSV */}
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">CSV</span>
            </button>
          </div>
        </div>

        {/* Scale Clarification Pill when All selected */}
        {metric === "all" && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-[11px] text-slate-500 ring-1 ring-slate-200/60">
            <span>
              Mode perbandingan ternormalisasi (Suhu diskalakan{" "}
              <strong className="font-mono-data text-slate-700">
                0–{maxTempRange}°C
              </strong>
              ). Klik salah satu sensor di atas untuk skala asli & garis ambang batas.
            </span>
          </div>
        )}

        {/* ── Interactive Chart Canvas ── */}
        <div className="relative flex gap-3 pt-2">
          {/* Y-Axis Labels */}
          <div className="flex w-9 shrink-0 flex-col justify-between pb-6 text-right font-mono-data text-[10px] font-semibold text-slate-400">
            {yAxisTicks.map((tick) => (
              <span key={tick}>{tick}</span>
            ))}
          </div>

          {/* Chart Body */}
          <div className="relative flex-1">
            {/* Floating Hover Tooltip */}
            {activePoint && hoveredIdx !== null && (
              <div
                className="pointer-events-none absolute top-0 z-30 -translate-y-2 transition-all duration-100"
                style={{
                  left: `${activeXPercent}%`,
                  transform:
                    activeXPercent > 75
                      ? "translate(-100%, -8px)"
                      : activeXPercent < 25
                        ? "translate(0%, -8px)"
                        : "translate(-50%, -8px)",
                }}
              >
                <div className="rounded-xl border border-slate-200 bg-slate-900/95 px-3 py-2 text-white shadow-xl backdrop-blur-sm">
                  <p className="mb-1.5 border-b border-slate-700/80 pb-1 font-mono-data text-[10px] font-semibold text-slate-300">
                    {formatTime(activePoint.timestamp)}
                    {hoveredIdx === displayData.length - 1 ? " · TERBARU" : ""}
                  </p>
                  <div className="flex flex-col gap-1 font-mono-data text-[11px] font-semibold">
                    {(metric === "all" || metric === "suhu") && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-slate-300">
                          <span className="h-2 w-2 rounded-full bg-orange-400" />
                          Suhu
                        </span>
                        <span className="text-orange-300">
                          {(activePoint.suhu ?? 0).toFixed(1)}°C
                        </span>
                      </div>
                    )}
                    {(metric === "all" || metric === "kelembapan") && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-slate-300">
                          <span className="h-2 w-2 rounded-full bg-sky-400" />
                          Lembap
                        </span>
                        <span className="text-sky-300">
                          {(activePoint.kelembapan ?? 0).toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {(metric === "all" || metric === "cahaya") && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-slate-300">
                          <span className="h-2 w-2 rounded-full bg-amber-400" />
                          Cahaya
                        </span>
                        <span className="text-amber-300">
                          {(activePoint.cahaya ?? 0).toFixed(1)}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SVG Viewport */}
            <div
              className="relative h-56 w-full select-none"
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <svg
                viewBox={`0 0 ${W} ${H}`}
                preserveAspectRatio="none"
                className="h-full w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="gradSuhu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f97316" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#f97316" stopOpacity="0.01" />
                  </linearGradient>
                  <linearGradient id="gradHum" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.01" />
                  </linearGradient>
                  <linearGradient id="gradLight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {/* Horizontal Gridlines */}
                {[0, 25, 50, 75, 100].map((pct) => {
                  const y = getY(pct);
                  return (
                    <line
                      key={pct}
                      x1={PAD_X}
                      x2={W - PAD_X}
                      y1={y}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeWidth="1"
                      strokeDasharray={pct === 0 ? undefined : "4 4"}
                    />
                  );
                })}

                {/* Threshold Reference Line when single sensor selected */}
                {thresholdGuide && (
                  <g>
                    <line
                      x1={PAD_X}
                      x2={W - PAD_X}
                      y1={getY(thresholdGuide.pct)}
                      y2={getY(thresholdGuide.pct)}
                      stroke={thresholdGuide.color}
                      strokeWidth="1.5"
                      strokeDasharray="6 4"
                      opacity="0.7"
                    />
                  </g>
                )}

                {/* AREA / LINE MODE */}
                {mode === "area" && (
                  <>
                    {(metric === "all" || metric === "cahaya") && (
                      <g>
                        <path
                          d={`${buildSmoothPath(seriesPoints.cahaya)} L ${seriesPoints.cahaya[seriesPoints.cahaya.length - 1]?.x ?? 0} ${PAD_TOP + plotH} L ${seriesPoints.cahaya[0]?.x ?? 0} ${PAD_TOP + plotH} Z`}
                          fill="url(#gradLight)"
                        />
                        <path
                          d={buildSmoothPath(seriesPoints.cahaya)}
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                      </g>
                    )}
                    {(metric === "all" || metric === "kelembapan") && (
                      <g>
                        <path
                          d={`${buildSmoothPath(seriesPoints.kelembapan)} L ${seriesPoints.kelembapan[seriesPoints.kelembapan.length - 1]?.x ?? 0} ${PAD_TOP + plotH} L ${seriesPoints.kelembapan[0]?.x ?? 0} ${PAD_TOP + plotH} Z`}
                          fill="url(#gradHum)"
                        />
                        <path
                          d={buildSmoothPath(seriesPoints.kelembapan)}
                          fill="none"
                          stroke="#0ea5e9"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                      </g>
                    )}
                    {(metric === "all" || metric === "suhu") && (
                      <g>
                        <path
                          d={`${buildSmoothPath(seriesPoints.suhu)} L ${seriesPoints.suhu[seriesPoints.suhu.length - 1]?.x ?? 0} ${PAD_TOP + plotH} L ${seriesPoints.suhu[0]?.x ?? 0} ${PAD_TOP + plotH} Z`}
                          fill="url(#gradSuhu)"
                        />
                        <path
                          d={buildSmoothPath(seriesPoints.suhu)}
                          fill="none"
                          stroke="#f97316"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                      </g>
                    )}
                  </>
                )}

                {/* BAR MODE */}
                {mode === "bar" &&
                  displayData.map((d, i) => {
                    const cx = getX(i);
                    const slotW = plotW / Math.max(displayData.length, 1);
                    const barW =
                      metric === "all"
                        ? Math.max(slotW * 0.24, 4)
                        : Math.max(slotW * 0.55, 8);
                    const baseY = PAD_TOP + plotH;
                    const isActive = hoveredIdx === i;

                    const suhuY = getY(normalizeVal(d.suhu ?? 0, "suhu"));
                    const humY = getY(normalizeVal(d.kelembapan ?? 0, "kelembapan"));
                    const lightY = getY(normalizeVal(d.cahaya ?? 0, "cahaya"));

                    return (
                      <g key={i} opacity={hoveredIdx === null || isActive ? 1 : 0.45}>
                        {metric === "all" ? (
                          <>
                            <rect
                              x={cx - barW * 1.5 - 1}
                              y={suhuY}
                              width={barW}
                              height={Math.max(baseY - suhuY, 2)}
                              rx="2"
                              fill="#f97316"
                            />
                            <rect
                              x={cx - barW * 0.5}
                              y={humY}
                              width={barW}
                              height={Math.max(baseY - humY, 2)}
                              rx="2"
                              fill="#0ea5e9"
                            />
                            <rect
                              x={cx + barW * 0.5 + 1}
                              y={lightY}
                              width={barW}
                              height={Math.max(baseY - lightY, 2)}
                              rx="2"
                              fill="#f59e0b"
                            />
                          </>
                        ) : metric === "suhu" ? (
                          <rect
                            x={cx - barW / 2}
                            y={suhuY}
                            width={barW}
                            height={Math.max(baseY - suhuY, 2)}
                            rx="3"
                            fill="#f97316"
                          />
                        ) : metric === "kelembapan" ? (
                          <rect
                            x={cx - barW / 2}
                            y={humY}
                            width={barW}
                            height={Math.max(baseY - humY, 2)}
                            rx="3"
                            fill="#0ea5e9"
                          />
                        ) : (
                          <rect
                            x={cx - barW / 2}
                            y={lightY}
                            width={barW}
                            height={Math.max(baseY - lightY, 2)}
                            rx="3"
                            fill="#f59e0b"
                          />
                        )}
                      </g>
                    );
                  })}

                {/* Active Hover Crosshair & Highlight Dots */}
                {hoveredIdx !== null && (
                  <g>
                    <line
                      x1={getX(hoveredIdx)}
                      x2={getX(hoveredIdx)}
                      y1={PAD_TOP}
                      y2={PAD_TOP + plotH}
                      stroke="#64748b"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />
                    {mode === "area" && (
                      <>
                        {(metric === "all" || metric === "suhu") && (
                          <circle
                            cx={seriesPoints.suhu[hoveredIdx].x}
                            cy={seriesPoints.suhu[hoveredIdx].y}
                            r="5"
                            fill="#f97316"
                            stroke="#ffffff"
                            strokeWidth="2.5"
                          />
                        )}
                        {(metric === "all" || metric === "kelembapan") && (
                          <circle
                            cx={seriesPoints.kelembapan[hoveredIdx].x}
                            cy={seriesPoints.kelembapan[hoveredIdx].y}
                            r="5"
                            fill="#0ea5e9"
                            stroke="#ffffff"
                            strokeWidth="2.5"
                          />
                        )}
                        {(metric === "all" || metric === "cahaya") && (
                          <circle
                            cx={seriesPoints.cahaya[hoveredIdx].x}
                            cy={seriesPoints.cahaya[hoveredIdx].y}
                            r="5"
                            fill="#f59e0b"
                            stroke="#ffffff"
                            strokeWidth="2.5"
                          />
                        )}
                      </>
                    )}
                  </g>
                )}

                {/* Invisible Interactive Hit Columns */}
                {displayData.map((_, i) => {
                  const colW = plotW / Math.max(displayData.length, 1);
                  return (
                    <rect
                      key={`hit-${i}`}
                      x={getX(i) - colW / 2}
                      y={0}
                      width={colW}
                      height={H}
                      fill="transparent"
                      className="cursor-crosshair"
                      onMouseEnter={() => setHoveredIdx(i)}
                      onClick={() => setHoveredIdx(i)}
                    />
                  );
                })}
              </svg>

              {/* Threshold Label Badge */}
              {thresholdGuide && (
                <div
                  className="pointer-events-none absolute right-2 rounded bg-white/90 px-1.5 py-0.5 font-mono-data text-[10px] font-bold shadow-2xs ring-1 ring-slate-200"
                  style={{
                    bottom: `${thresholdGuide.pct}%`,
                    color: thresholdGuide.color,
                  }}
                >
                  {thresholdGuide.label}
                </div>
              )}
            </div>

            {/* X-Axis Timestamps */}
            <div className="mt-2 flex items-center justify-between font-mono-data text-[10px] font-semibold text-slate-400">
              <span>{formatTime(displayData[0]?.timestamp)}</span>
              <span className="hidden sm:inline">
                {formatTime(displayData[Math.floor(displayData.length / 2)]?.timestamp)}
              </span>
              <span className="text-sky-600">
                {formatTime(displayData[displayData.length - 1]?.timestamp)} (TERBARU)
              </span>
            </div>
          </div>
        </div>

        {/* ── Summary Statistics Strip (All 3 Sensors) ── */}
        <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
          <div className="flex items-center justify-between rounded-xl bg-slate-50/90 px-4 py-3 ring-1 ring-slate-200/70">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                <Thermometer className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Rata-Rata Suhu
                </p>
                <p className="font-mono-data text-base font-bold text-slate-900">
                  {avgTemp.toFixed(1)}°C
                </p>
              </div>
            </div>
            <div className="text-right font-mono-data text-[11px] text-slate-500">
              <p>Maks {maxTemp.toFixed(1)}°</p>
              <p>Min {minTemp.toFixed(1)}°</p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-50/90 px-4 py-3 ring-1 ring-slate-200/70">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                <Droplets className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Rata-Rata Lembap
                </p>
                <p className="font-mono-data text-base font-bold text-slate-900">
                  {avgHum.toFixed(1)}%
                </p>
              </div>
            </div>
            <div className="text-right font-mono-data text-[11px] text-slate-500">
              <p>Puncak</p>
              <p className="font-semibold text-sky-700">{maxHum.toFixed(1)}%</p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-50/90 px-4 py-3 ring-1 ring-slate-200/70">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <Sun className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Rata-Rata Cahaya
                </p>
                <p className="font-mono-data text-base font-bold text-slate-900">
                  {avgLight.toFixed(1)}%
                </p>
              </div>
            </div>
            <div className="text-right font-mono-data text-[11px] text-slate-500">
              <p>Puncak</p>
              <p className="font-semibold text-amber-700">{maxLight.toFixed(1)}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
