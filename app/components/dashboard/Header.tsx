"use client";

import { Waves, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

interface HeaderProps {
  lastUpdated: Date | null;
  isConnected: boolean;
  onRefresh: () => void;
}

export default function Header({
  lastUpdated,
  isConnected,
  onRefresh,
}: HeaderProps) {
  const timeString = lastUpdated
    ? lastUpdated
        .toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
        .replace(/\./g, ":")
    : "--:--:--";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* KIRI: Logo & Nama */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-500 ring-1 ring-blue-100">
            <Waves className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="font-display text-sm sm:text-base font-black tracking-wide text-slate-800 leading-tight">
              ERK GROUP
            </h1>
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 hidden sm:block">
              Sistem Monitoring Suhu Cuaca & Intensitas Cahaya
            </p>
          </div>
        </div>

        {/* KANAN: Status Jam & Refresh */}
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
              <span className="hidden sm:inline">Jam: </span>
              {timeString}
            </span>

            {/* Indikator Live: Di HP cuma titik hijau/merah aja, di laptop full teks */}
            <div
              className={`flex items-center gap-1.5 rounded-full px-2 py-1 sm:px-3 sm:py-1.5 ring-1 ${
                isConnected
                  ? "bg-green-50 ring-green-200"
                  : "bg-red-50 ring-red-200"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full ${isConnected ? "bg-green-500 animate-pulse" : "bg-red-500"}`}
              />
              <span
                className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-wider ${isConnected ? "text-green-600" : "text-red-600"} hidden sm:inline`}
              >
                {isConnected ? "Live Server" : "Offline"}
              </span>
            </div>
          </div>

          <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>

          {/* Tombol Refresh */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRefresh}
            className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500 ring-1 ring-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:ring-blue-200 transition-all"
          >
            <RefreshCw className="h-4 w-4 sm:h-5 sm:w-5" />
          </motion.button>
        </div>
      </div>
    </header>
  );
}
