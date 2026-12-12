"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";

interface HeaderProps {
  lastUpdated: Date | null;
  isConnected: boolean;
  onRefresh: () => void;
}

/** Jam yang berdetak tiap detik supaya "diperbarui X detik lalu" selalu benar */
function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

function ageText(sec: number) {
  if (sec < 5) return "baru saja";
  if (sec < 60) return `${sec} detik lalu`;
  return `${Math.floor(sec / 60)} menit lalu`;
}

const STATE = {
  live: { label: "Terhubung", dot: "bg-[#1f9d63] animate-live" },
  stale: { label: "Data tertunda", dot: "bg-[#d99a00]" },
  offline: { label: "Terputus", dot: "bg-[#c93f1f]" },
  wait: { label: "Menunggu data", dot: "bg-ink-2" },
} as const;

export default function Header({
  lastUpdated,
  isConnected,
  onRefresh,
}: HeaderProps) {
  const now = useNow();
  const [spinning, setSpinning] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const ageSec =
    lastUpdated && now
      ? Math.max(0, Math.round((now - lastUpdated.getTime()) / 1000))
      : null;

  const key = !isConnected
    ? "offline"
    : ageSec === null
      ? "wait"
      : ageSec > 20
        ? "stale"
        : "live";
  const s = STATE[key];

  const handleRefresh = () => {
    setSpinning(true);
    onRefresh();
    timer.current = window.setTimeout(() => setSpinning(false), 900);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-white">
            {/* Kristal garam */}
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M12 3 20 8v8l-8 5-8-5V8z" />
              <path d="M12 3v18M4 8l8 5 8-5" />
            </svg>
          </div>
          <div className="min-w-0 leading-tight">
            <p className="font-display text-lg font-semibold">ERK Group</p>
            <p className="hidden truncate text-sm text-ink-2 sm:block">
              Pemantauan suhu, kelembapan, dan cahaya tambak garam
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div
            role="status"
            className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-sm"
          >
            <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} />
            <span className="font-semibold">{s.label}</span>
            {ageSec !== null && (
              <span className="hidden text-ink-2 md:inline">
                Diperbarui {ageText(ageSec)}
              </span>
            )}
          </div>

          <button
            onClick={handleRefresh}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm font-semibold transition-colors hover:bg-white active:scale-[0.97] sm:px-4"
          >
            <RefreshCw
              className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`}
              aria-hidden
            />
            <span className="hidden sm:inline">Segarkan</span>
            <span className="sr-only sm:hidden">Segarkan data</span>
          </button>
        </div>
      </div>
    </header>
  );
}
