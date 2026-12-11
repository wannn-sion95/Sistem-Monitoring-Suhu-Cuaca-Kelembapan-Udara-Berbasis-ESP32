"use client";

import { motion } from "framer-motion";
import { BarChart2, Thermometer, Droplets, Info, Sun } from "lucide-react";
import { useState, useEffect } from "react";
import { WeatherData, TEMP_RANGE } from "@/types/weather";

interface AnalyticsCardProps {
  history: WeatherData[];
}

function generateMockHistory(): WeatherData[] {
  const now = Date.now();
  return Array.from({ length: 20 }, (_, i) => ({
    suhu: 28 + Math.sin(i * 0.4) * 6 + Math.random() * 2,
    kelembapan: 55 + Math.cos(i * 0.3) * 18 + Math.random() * 4,
    cahaya: 40 + Math.sin(i * 0.2) * 50 + Math.random() * 10,
    timestamp: new Date(now - (19 - i) * 5000).toISOString(),
  }));
}

interface BarProps {
  suhu: number;
  kelembapan: number;
  cahaya: number;
  index: number;
  total: number;
  isMock: boolean;
}

function Bar({ suhu, kelembapan, cahaya, index, total, isMock }: BarProps) {
  const maxTemp = TEMP_RANGE?.max || 50;
  const tempPct = Math.min((suhu / maxTemp) * 100, 100);
  const humPct = Math.min(kelembapan, 100);
  const lightPct = Math.min(cahaya || 0, 100);
  const isLatest = index === total - 1;

  return (
    <div className="group relative flex min-w-0 flex-1 flex-col items-center">
      {/* Tooltip */}
      <div className="pointer-events-none absolute -top-[72px] left-1/2 z-20 -translate-x-1/2 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <div className="flex flex-col gap-1 whitespace-nowrap rounded-md border border-line bg-card px-2.5 py-2 shadow-sm">
          <p className="numeric text-[10px] font-medium text-coral">
            {suhu?.toFixed(1) ?? 0}° <span className="text-ink-3">suhu</span>
          </p>
          <p className="numeric text-[10px] font-medium text-sea">
            {kelembapan?.toFixed(1) ?? 0}% <span className="text-ink-3">lembab</span>
          </p>
          <p className="numeric text-[10px] font-medium text-sun">
            {cahaya?.toFixed(1) ?? 0}% <span className="text-ink-3">cahaya</span>
          </p>
        </div>
      </div>

      <div className="flex h-28 w-full items-end gap-[1px]">
        <motion.div
          className={`flex-1 rounded-t-[1px] ${isMock ? "opacity-30" : "opacity-100"} ${isLatest ? "ring-1 ring-coral/40" : ""} bg-coral`}
          initial={{ height: 0 }}
          animate={{ height: `${tempPct}%` }}
          transition={{ duration: 0.5, delay: index * 0.02, ease: "easeOut" }}
          style={{ minHeight: "2px" }}
        />
        <motion.div
          className={`flex-1 rounded-t-[1px] ${isMock ? "opacity-30" : "opacity-100"} ${isLatest ? "ring-1 ring-sea/40" : ""} bg-sea`}
          initial={{ height: 0 }}
          animate={{ height: `${humPct}%` }}
          transition={{ duration: 0.5, delay: index * 0.02 + 0.03, ease: "easeOut" }}
          style={{ minHeight: "2px" }}
        />
        <motion.div
          className={`flex-1 rounded-t-[1px] ${isMock ? "opacity-30" : "opacity-100"} ${isLatest ? "ring-1 ring-sun/40" : ""} bg-sun`}
          initial={{ height: 0 }}
          animate={{ height: `${lightPct}%` }}
          transition={{ duration: 0.5, delay: index * 0.02 + 0.06, ease: "easeOut" }}
          style={{ minHeight: "2px" }}
        />
      </div>

      {isLatest && (
        <span className="absolute -bottom-3 h-1 w-1 rounded-full bg-ink-3" />
      )}
    </div>
  );
}

function StatPill({
  icon, label, value, unit, color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit: string;
  color: string;
}) {
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-line bg-paper-2/50 p-3">
      <div className={`flex items-center gap-1.5 ${color}`}>
        {icon}
        <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-3">
          {label}
        </span>
      </div>
      <p className={`numeric text-lg font-medium leading-none ${color}`}>
        {value}
        <span className="ml-0.5 text-[10px] font-medium text-ink-3">{unit}</span>
      </p>
    </div>
  );
}

export default function AnalyticsCard({ history }: AnalyticsCardProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [mockData, setMockData] = useState<WeatherData[]>([]);

  useEffect(() => {
    setIsMounted(true);
    setMockData(generateMockHistory());
  }, []);

  if (!isMounted) {
    return <div className="surface h-80 animate-pulse bg-paper-2/60" />;
  }

  const isMock = !history || history.length < 3;
  const displayData = isMock ? mockData : history.slice(-20);
  const temps = displayData.map((d) => d.suhu || 0);
  const hums = displayData.map((d) => d.kelembapan || 0);

  const avgTemp = temps.length ? temps.reduce((a, b) => a + b, 0) / temps.length : 0;
  const maxTemp = temps.length ? Math.max(...temps) : 0;
  const minTemp = temps.length ? Math.min(...temps) : 0;
  const avgHum = hums.length ? hums.reduce((a, b) => a + b, 0) / hums.length : 0;
  const maxHum = hums.length ? Math.max(...hums) : 0;

  return (
    <div className="surface p-6 sm:p-8">
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-paper-2">
              <BarChart2 className="h-4 w-4 text-ink-2" strokeWidth={1.75} />
            </div>
            <div>
              <p className="eyebrow">Tren Sensor</p>
              <h2 className="font-display text-2xl leading-tight text-ink">
                20 data terakhir
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="hidden items-center gap-4 sm:flex">
              <LegendDot className="bg-coral" label="Suhu" />
              <LegendDot className="bg-sea" label="Kelembapan" />
              <LegendDot className="bg-sun" label="Cahaya" />
            </div>
            {isMock && (
              <div className="flex items-center gap-1.5 rounded-md border border-line bg-paper-2/60 px-2 py-1">
                <Info className="h-3 w-3 text-ink-3" />
                <span className="text-[10px] font-medium text-ink-3">
                  Data contoh
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Chart */}
        <div className="flex gap-3">
          <div className="flex w-8 shrink-0 flex-col justify-between pb-3 text-right text-[9px] font-medium text-ink-4">
            <span>100</span>
            <span>75</span>
            <span>50</span>
            <span>25</span>
            <span>0</span>
          </div>

          <div className="flex flex-1 flex-col">
            <div className="relative mb-2 h-28">
              {[0, 25, 50, 75, 100].map((pct) => (
                <div
                  key={pct}
                  className="absolute inset-x-0 border-t border-line/60"
                  style={{ bottom: `${pct}%` }}
                />
              ))}
              <div className="absolute inset-0 flex items-end gap-1">
                {displayData.map((d, i) => (
                  <Bar
                    key={i}
                    suhu={d.suhu}
                    kelembapan={d.kelembapan}
                    cahaya={d.cahaya}
                    index={i}
                    total={displayData.length}
                    isMock={isMock}
                  />
                ))}
              </div>
            </div>

            <div className="mt-4 flex justify-between font-mono text-[10px] text-ink-4">
             
