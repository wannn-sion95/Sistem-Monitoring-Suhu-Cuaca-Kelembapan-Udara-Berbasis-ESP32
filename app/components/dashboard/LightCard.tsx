"use client";

import { motion } from "framer-motion";
import { Sun, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface LightCardProps {
  cahaya: number | null;
  previousCahaya: number | null;
  isLoading: boolean;
}

export default function LightCard({
  cahaya, previousCahaya, isLoading,
}: LightCardProps) {
  if (isLoading)
    return <div className="surface h-64 animate-pulse bg-paper-2/60" />;

  const v = cahaya ?? 0;
  let label = "Mendung", color = "text-ink-3", bar = "bg-ink-4";
  if (v >= 70)      { label = "Sangat Terik"; color = "text-gold";  bar = "bg-gold";  }
  else if (v >= 40) { label = "Cerah";        color = "text-sun";   bar = "bg-sun";   }
  else if (v >= 20) { label = "Redup";        color = "text-sun";   bar = "bg-sun";   }

  const d = previousCahaya !== null ? v - previousCahaya : 0;

  return (
    <div className="surface flex h-full flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sun className={`h-4 w-4 ${color}`} strokeWidth={1.75} />
          <div>
            <p className="eyebrow">Intensitas Cahaya</p>
            <p className={`text-xs font-semibold ${color}`}>{label}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[11px] font-medium text-ink-3">
          {Math.abs(d) < 0.5 ? (
            <Minus className="h-3 w-3" />
          ) : d > 0 ? (
            <TrendingUp className="h-3 w-3 text-sun" />
          ) : (
            <TrendingDown className="h-3 w-3 text-ink-3" />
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
          <span>70% Terik</span>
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
