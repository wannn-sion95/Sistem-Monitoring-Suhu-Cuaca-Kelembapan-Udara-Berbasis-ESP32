"use client";

import { motion } from "framer-motion";
import { Droplets, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface HumidityCardProps {
  kelembapan: number | null;
  previouskelembapan: number | null;
  isLoading: boolean;
}

export default function HumidityCard({
  kelembapan,
  previouskelembapan,
  isLoading,
}: HumidityCardProps) {
  if (isLoading)
    return <div className="glass-card h-64 animate-pulse bg-slate-100" />;

  const value = kelembapan ?? 0;
  let label = "Kering";
  let color = "text-orange-600";
  let barColor = "bg-orange-500";
  if (value >= 75) {
    label = "Sangat Lembab";
    color = "text-red-600";
    barColor = "bg-red-500";
  } else if (value >= 60) {
    label = "Lembab";
    color = "text-blue-600";
    barColor = "bg-blue-500";
  } else if (value >= 40) {
    label = "Normal";
    color = "text-green-600";
    barColor = "bg-green-500";
  }

  const delta = previouskelembapan !== null ? value - previouskelembapan : 0;

  return (
    <motion.div className="glass-card p-6 flex flex-col h-full justify-between">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-50 rounded-lg">
            <Droplets className="h-5 w-5 text-blue-500" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Kelembapan Udara
            </p>
            <p className={`text-sm font-bold ${color}`}>{label}</p>
          </div>
        </div>

        {/* Trend */}
        <div className="flex items-center gap-1 text-xs font-bold text-slate-500">
          {Math.abs(delta) < 0.5 ? (
            <Minus className="h-3 w-3" />
          ) : delta > 0 ? (
            <TrendingUp className="h-3 w-3 text-red-500" />
          ) : (
            <TrendingDown className="h-3 w-3 text-green-500" />
          )}
          {Math.abs(delta).toFixed(1)}%
        </div>
      </div>

      <div className="flex items-baseline gap-1 my-4">
        <p className={`text-6xl font-black tracking-tighter ${color}`}>
          {value.toFixed(1)}
        </p>
        <p className="text-xl font-bold text-slate-400">%</p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs font-bold text-slate-400">
          <span>0%</span>
          <span>Ambang Batas (75%)</span>
          <span>100%</span>
        </div>
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
          <motion.div
            className={`h-full ${barColor}`}
            initial={{ width: 0 }}
            animate={{ width: `${value}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>
    </motion.div>
  );
}
