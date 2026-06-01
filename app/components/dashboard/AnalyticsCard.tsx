"use client";

import { motion } from "framer-motion";
import { BarChart2, Thermometer, Droplets, Info } from "lucide-react";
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
    timestamp: new Date(now - (19 - i) * 5000).toISOString(),
  }));
}

function Bar({ suhu, kelembapan, index, total, isMock }: any) {
  const maxTemp = TEMP_RANGE?.max || 50;
  const tempPct = Math.min((suhu / maxTemp) * 100, 100);
  const humPct = Math.min(kelembapan, 100);
  const isLatest = index === total - 1;

  return (
    <div className="group relative flex flex-col items-center gap-1 flex-1 min-w-0">
      {/* Tooltip Light Mode */}
      <div className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <div className="whitespace-nowrap rounded-xl bg-white px-3 py-2 text-[10px] font-bold ring-1 ring-slate-200 shadow-xl">
          <p className="text-orange-600">🌡 {suhu.toFixed(1)}°C</p>
          <p className="text-blue-600">💧 {kelembapan.toFixed(1)}%</p>
        </div>
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-white" />
      </div>

      <div className="flex items-end gap-0.5 h-24 w-full">
        <motion.div
          className={`flex-1 rounded-t-sm ${isMock ? "opacity-30" : "opacity-100"}
            ${isLatest ? "ring-1 ring-orange-400" : ""} bg-orange-500`}
          initial={{ height: 0 }}
          animate={{ height: `${tempPct}%` }}
          transition={{ duration: 0.6, delay: index * 0.03, ease: "easeOut" }}
          style={{ minHeight: "2px" }}
        />
        <motion.div
          className={`flex-1 rounded-t-sm ${isMock ? "opacity-30" : "opacity-100"}
            ${isLatest ? "ring-1 ring-blue-400" : ""} bg-blue-500`}
          initial={{ height: 0 }}
          animate={{ height: `${humPct}%` }}
          transition={{
            duration: 0.6,
            delay: index * 0.03 + 0.05,
            ease: "easeOut",
          }}
          style={{ minHeight: "2px" }}
        />
      </div>
      {isLatest && (
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[8px] font-bold text-blue-600">
          NOW
        </div>
      )}
    </div>
  );
}

function StatPill({ icon, label, value, unit, color }: any) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200 flex-1">
      <span className={color}>{icon}</span>
      <div>
        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
          {label}
        </p>
        <p className={`text-sm font-black ${color} leading-tight`}>
          {value}
          <span className="text-slate-500 ml-0.5 text-[10px]">{unit}</span>
        </p>
      </div>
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

  if (!isMounted)
    return (
      <div className="h-80 w-full animate-pulse rounded-3xl bg-slate-100 border border-slate-200" />
    );

  const isMock = history?.length < 3;
  const displayData = isMock ? mockData : history.slice(-20);
  const temps = displayData.map((d) => d.suhu);
  const hums = displayData.map((d) => d.kelembapan);

  const avgTemp = temps.reduce((a, b) => a + b, 0) / temps.length;
  const maxTemp = Math.max(...temps);
  const minTemp = Math.min(...temps);
  const avgHum = hums.reduce((a, b) => a + b, 0) / hums.length;
  const maxHum = Math.max(...hums);

  return (
    <div className="glass-card overflow-hidden p-6 transition-all duration-500">
      <div className="relative z-10 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 ring-1 ring-slate-200">
              <BarChart2 className="h-4 w-4 text-slate-500" strokeWidth={2} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-400">
                Tren Sensor
              </p>
              <p className="text-sm font-black text-slate-800">
                Riwayat 20 Data Terakhir
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                <span className="h-2 w-2 rounded-sm bg-orange-500" />
                Suhu
              </span>
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                <span className="h-2 w-2 rounded-sm bg-blue-500" />
                Kelembaban
              </span>
            </div>
            {isMock && (
              <div className="flex items-center gap-1 rounded-lg bg-orange-50 px-2 py-1 ring-1 ring-orange-200">
                <Info className="h-3 w-3 text-orange-500" />
                <span className="text-[10px] font-bold text-orange-600">
                  Demo
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <div className="flex flex-col justify-between pb-5 text-[9px] font-bold text-slate-400 text-right w-7 shrink-0">
            <span>100%</span>
            <span>75%</span>
            <span>50%</span>
            <span>25%</span>
            <span>0%</span>
          </div>
          <div className="flex-1 flex flex-col gap-1">
            <div className="relative h-24 mb-5">
              {[0, 25, 50, 75, 100].map((pct) => (
                <div
                  key={pct}
                  className="absolute left-0 right-0 border-t border-slate-100"
                  style={{ bottom: `${pct}%` }}
                />
              ))}
              <div className="absolute inset-0 flex items-end gap-1 px-0">
                {displayData.map((d, i) => (
                  <Bar
                    key={i}
                    suhu={d.suhu}
                    kelembapan={d.kelembapan}
                    index={i}
                    total={displayData.length}
                    isMock={isMock}
                  />
                ))}
              </div>
            </div>
            <div className="flex justify-between px-0 mt-2">
              {[
                0,
                Math.floor(displayData.length / 2),
                displayData.length - 1,
              ].map((idx) => (
                <span key={idx} className="text-[9px] font-bold text-slate-400">
                  {new Date(displayData[idx].timestamp).toLocaleTimeString(
                    "id-ID",
                    { hour: "2-digit", minute: "2-digit" },
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 mt-2">
          <StatPill
            icon={<Thermometer className="h-4 w-4" />}
            label="Rata Suhu"
            value={avgTemp.toFixed(1)}
            unit="°C"
            color="text-orange-600"
          />
          <StatPill
            icon={<Thermometer className="h-4 w-4" />}
            label="Maks/Min"
            value={`${maxTemp.toFixed(0)}/${minTemp.toFixed(0)}`}
            unit="°C"
            color="text-red-600"
          />
          <StatPill
            icon={<Droplets className="h-4 w-4" />}
            label="Rata Lembab"
            value={avgHum.toFixed(1)}
            unit="%"
            color="text-blue-600"
          />
          <StatPill
            icon={<Droplets className="h-4 w-4" />}
            label="Puncak"
            value={maxHum.toFixed(1)}
            unit="%"
            color="text-blue-800"
          />
        </div>
      </div>
    </div>
  );
}
