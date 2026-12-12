"use client";

import { motion } from "framer-motion";
import { WifiOff, RefreshCw } from "lucide-react";

interface ErrorBannerProps {
  onRetry: () => void;
}

export default function ErrorBanner({ onRetry }: ErrorBannerProps) {
  return (
    <motion.div
      role="alert"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3 }}
      className="overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-alert-line bg-alert-bg px-4 py-3.5 text-alert-ink">
        <div className="flex items-start gap-3">
          <WifiOff className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <div>
            <p className="font-semibold">Data tidak masuk dari server</p>
            <p className="text-sm">
              Pastikan backend Go dan Ngrok sedang berjalan, lalu coba lagi.
              Angka di bawah mungkin bukan yang terbaru.
            </p>
          </div>
        </div>
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-xl border border-alert-ink/30 bg-white/70 px-3.5 py-2 text-sm font-semibold transition-colors hover:bg-white"
        >
          <RefreshCw className="h-4 w-4" aria-hidden />
          Coba lagi
        </button>
      </div>
    </motion.div>
  );
}
