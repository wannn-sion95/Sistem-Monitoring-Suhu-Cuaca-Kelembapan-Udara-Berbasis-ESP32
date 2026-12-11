"use client";

import { motion } from "framer-motion";
import { Droplets, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface HumidityCardProps {
  kelembapan: number | null;
  previouskelembapan: number | null;
  isLoading: boolean;
}

export default function HumidityCard({
  kelembapan, previouskelembapan, isLoading,
}: HumidityCardProps) {
  if (isLoading)
    return <div className="surface h-64 animate-pulse bg-paper-2/60" />;

  const v = kelembapan ?? 0;
  let label = "Kering", color = "text-sun", bar = "bg-sun";
  if (v >= 75)      { label = "Sangat Lembab"; color = "text-coral"; bar = "bg-coral"; }
  else if (v >= 60) { label = "Lembab";        color = "text-sea";   bar = "bg-sea";   }
  else if (v >= 40) { label = "Normal";        color = "text-moss";  bar = "bg-moss";  }

  const d = previouskelembapan !== null ? v - previouskelembapan : 0;

  return (
    <div className="surface flex h-full flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Droplets className={`h-4 w-4 ${color}`} strokeWidth={1.75} />
          <div>
            <p className="eyebrow">Kelembapan</p>
            <p className={`text-xs font-semibold ${color}`}>{label}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[11px] font-medium text-ink-3">
          {Math.abs(d) < 0.5 ? (
            <Minus className="h-3 w-3" />
          ) : d > 0 ? (
            <TrendingUp className="h-3 w-3 text-coral" />
          ) : (
            <TrendingDown className="h-3 w-3 text-sea" />
          )}
          {Math.abs(d).toFixed(1)}%
        </div>
      </div>

      <div className="my-2 flex items-baseline gap-1">
        <p className={`numeric text-5xl font-medium tracking-tight ${color}`}>
          {v.toFixed(1)}
        </p>
        <p className="text-base font-medium text-ink-3">%</p>
      </div>

      <div className="mt-auto space-y-1.5">
        <div className="flex justify-between text-[10px] font-medium text-ink-4">
          <span>0%</span>
          <span>75% Ambang</span>
          <span>100%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-paper-2">
          <motion.div
            className={`h-full rounded-full ${bar}`}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(v, 100)}%` }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
    </div>
  );
}
