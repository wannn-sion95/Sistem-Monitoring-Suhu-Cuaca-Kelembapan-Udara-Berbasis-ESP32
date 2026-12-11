"use client";

import { RefreshCw, Waves } from "lucide-react";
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
    ? lastUpdated.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "--:--:--";

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sea/10 ring-1 ring-sea/15">
            <Waves className="h-4 w-4 text-sea" strokeWidth={1.75} />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-lg tracking-tight text-ink">
              ERK Group
            </span>
            <span className="mt-1 font-sans text-[9px] font-medium uppercase tracking-[0.18em] text-ink-3">
              Tambak Garam
            </span>
          </div>
        </div>

        {/* Right cluster */}
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden font-mono text-xs text-ink-2 sm:inline">
            {timeString}
          </span>

          <div
            className={`flex items-center gap-1.5 rounded-full px-2 py-1 ring-1 ${
              isConnected
                ? "bg-moss/10 ring-moss/25"
                : "bg-coral/10 ring-coral/25"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isConnected ? "bg-moss" : "bg-coral"
              }`}
            />
            <span
              className={`hidden text-[10px] font-semibold uppercase tracking-wider sm:inline ${
                isConnected ? "text-moss" : "text-coral"
              }`}
            >
              {isConnected ? "Live" : "Offline"}
            </span>
          </div>

          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={onRefresh}
            aria-label="Refresh data"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-card text-ink-3 transition-colors hover:border-line-strong hover:text-sea"
          >
            <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
          </motion.button>
        </div>
      </div>
    </header>
  );
}
