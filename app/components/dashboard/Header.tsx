"use client";

import { Waves, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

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
  const [isSpinning, setIsSpinning] = useState(false);
  const [secondsAgo, setSecondsAgo] = useState<number>(0);

  useEffect(() => {
    if (!lastUpdated) return;
    setSecondsAgo(0);
    const interval = setInterval(() => {
      const diff = Math.max(
        0,
        Math.floor((Date.now() - lastUpdated.getTime()) / 1000)
      );
      setSecondsAgo(diff);
    }, 1000);
    return () => clearInterval(interval);
  }, [lastUpdated]);

  const timeString = lastUpdated
    ? lastUpdated
        .toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
        .replace(/\./g, ":")
    : "--:--:--";

  const handleManualRefresh = () => {
    setIsSpinning(true);
    onRefresh();
    setTimeout(() => setIsSpinning(false), 650);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/90 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sky-400 shadow-sm">
            <Waves className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
                ERK GROUP
              </span>
              <span className="hidden rounded bg-slate-100 px-1.5 py-0.5 font-mono-data text-[10px] font-semibold text-slate-600 sm:inline">
                v2.0
              </span>
            </div>
            <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Salt-Pan Microclimate Telemetry System
            </p>
          </div>
        </div>

        {/* Live Telemetry Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Timestamp Pill */}
          <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-1.5 md:flex">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Update
            </span>
            <span className="font-mono-data text-xs font-semibold text-slate-700">
              {timeString}
            </span>
            {lastUpdated && (
              <span className="font-mono-data text-[10px] text-slate-400">
                ({secondsAgo}d lalu)
              </span>
            )}
          </div>

          {/* Connection Status Badge */}
          <div
            className={`flex items-center gap-2 rounded-full px-2.5 py-1.5 ring-1 ring-inset sm:px-3 ${
              isConnected
                ? "bg-emerald-50/90 text-emerald-700 ring-emerald-200"
                : "bg-rose-50 text-rose-700 ring-rose-200"
            }`}
          >
            <span className="relative flex h-2 w-2">
              {isConnected && (
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping-ring" />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  isConnected ? "bg-emerald-500" : "bg-rose-500"
                }`}
              />
            </span>
            <span className="hidden items-center gap-1 text-[11px] font-bold uppercase tracking-wider sm:inline-flex">
              {isConnected ? (
                <>
                  <Wifi className="h-3 w-3" /> Live
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3" /> Offline
                </>
              )}
            </span>
          </div>

          {/* Manual Refresh Button */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={handleManualRefresh}
            aria-label="Segarkan data sensor"
            title="Segarkan data sekarang"
            className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 sm:px-3"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 transition-transform duration-500 ${
                isSpinning ? "rotate-360 text-sky-600" : ""
              }`}
            />
            <span className="hidden sm:inline">Segarkan</span>
          </motion.button>
        </div>
      </div>
    </header>
  );
}
