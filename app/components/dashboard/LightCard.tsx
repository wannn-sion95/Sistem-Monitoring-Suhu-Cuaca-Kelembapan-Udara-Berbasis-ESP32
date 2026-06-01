"use client";

import { motion } from "framer-motion";
import { Sun, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface LightCardProps {
  cahaya: number | null;
  previousCahaya: number | null;
  isLoading: boolean;
}

export default function LightCard({
  cahaya,
  previousCahaya,
  isLoading,
}: LightCardProps) {
  if (isLoading)
    return <div className="glass-card h-64 animate-pulse bg-slate-100" />;

  const value = cahaya ?? 0;

  let label = "Mendung";
  let color = "text-slate-500";
  let barColor = "bg-slate-400";
  let bgIconColor = "bg-slate-100";
  if (value >= 70) {
    label = "Sangat Terik";
    color = "text-amber-600";
    barColor = "bg-amber-500";
    bgIconColor = "bg-amber-50";
  } else if (value >= 40) {
    label = "Cerah";
    color = "text-yellow-600";
    barColor = "bg-yellow-500";
    bgIconColor = "bg-yellow-50";
  } else if (value >= 20) {
    label = "Redup";
    color = "text-orange-500";
    barColor = "bg-orange-400";
    bgIconColor = "bg-orange-50";
  }

  const delta = previousCahaya !== null ? value - previousCahaya : 0;

  return (
    <motion.div className="glass-card p-6 flex flex-col h-full justify-between">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg ${bgIconColor}`}>
            <Sun className={`h-5 w-5 ${color}`} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Intensitas Cahaya
            </p>
            <p className={`text-sm font-bold ${color}`}>{label}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-xs font-bold text-slate-500">
          {Math.abs(delta) < 0.5 ? (
            <Minus className="h-3 w-3" />
          ) : delta > 0 ? (
            <TrendingUp className="h-3 w-3 text-amber-500" />
          ) : (
            <TrendingDown className="h-3 w-3 text-slate-400" />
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
        <div className="flex justify-between text-[10px] font-bold text-slate-400">
          <span>0%</span>
          <span>Terik (70%)</span>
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
