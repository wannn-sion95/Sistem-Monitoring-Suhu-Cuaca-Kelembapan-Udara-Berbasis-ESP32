"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  AlertTriangle,
  Activity,
  Thermometer,
  Droplets,
} from "lucide-react";
import { WeatherData, StatusConfig, getStatus } from "@/types/weather";

interface StatusCardProps {
  data: WeatherData | null;
  isLoading: boolean;
}

export default function StatusCard({ data, isLoading }: StatusCardProps) {
  if (isLoading)
    return <div className="glass-card h-64 animate-pulse bg-slate-100" />;

  const config: StatusConfig = data
    ? getStatus(data.suhu, data.kelembapan, data.cahaya)
    : {
        type: "STABIL",
        label: "MENUNGGU",
        sublabel: "Koneksi ke alat...",
        instruction: "Sistem sedang menghubungkan...",
        textClass: "text-slate-700",
        borderClass: "border-slate-200",
        bgClass: "bg-slate-50",
        iconColor: "text-slate-500",
      };

  const isCritical = config.type === "KRITIS";
  const isOptimal = config.type === "OPTIMAL";
  const ledText = isOptimal ? "HIJAU" : isCritical ? "MERAH" : "KUNING";

  return (
    <motion.div
      className={`glass-card p-6 border-l-8 ${config.borderClass} flex flex-col h-full justify-between gap-4`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
            Status Tambak
          </p>
          <h2
            className={`text-3xl font-black tracking-tight ${config.textClass}`}
          >
            {config.label}
          </h2>
          <p className="text-sm font-medium text-slate-500 mt-1">
            {config.sublabel}
          </p>
        </div>
        <div className={`p-4 rounded-2xl ${config.bgClass}`}>
          {isOptimal ? (
            <CheckCircle2 className={`h-10 w-10 ${config.iconColor}`} />
          ) : isCritical ? (
            <AlertTriangle
              className={`h-10 w-10 ${config.iconColor} ${isCritical ? "animate-blink-slow" : ""}`}
            />
          ) : (
            <Activity className={`h-10 w-10 ${config.iconColor}`} />
          )}
        </div>
      </div>

      {/* Kotak Instruksi Perintah */}
      <div
        className={`p-4 rounded-xl border ${config.borderClass} ${config.bgClass}`}
      >
        <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-1">
          Tindakan Petani:
        </p>
        <p className={`text-base font-bold ${config.textClass}`}>
          {config.instruction}
        </p>
      </div>

      {/* Bagian Bawah: Diperbarui agar Responsive & Tidak Berantakan di HP */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-2 pt-4 border-t border-slate-100 gap-3">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-1.5 text-slate-600">
            <Thermometer className="h-4 w-4" />
            <span className="font-bold">{data?.suhu ?? "--"}°C</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-600">
            <Droplets className="h-4 w-4" />
            <span className="font-bold">{data?.kelembapan ?? "--"}%</span>
          </div>
          {/* Tambahan Info Cahaya */}
          <div className="flex items-center gap-1.5 text-slate-600 border-l border-slate-200 pl-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-sun"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="m4.93 4.93 1.41 1.41" />
              <path d="m17.66 17.66 1.41 1.41" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="m6.34 17.66-1.41 1.41" />
              <path d="m19.07 4.93-1.41 1.41" />
            </svg>
            <span className="font-bold">{data?.cahaya ?? "--"}%</span>
          </div>
        </div>
        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 whitespace-nowrap">
          LAMPU ALAT: <span className={config.textClass}>{ledText}</span>
        </div>
      </div>
    </motion.div>
  );
}
