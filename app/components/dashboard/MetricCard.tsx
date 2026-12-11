"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { ReactNode } from "react";

interface MetricCardProps {
  title: string;
  value: number | null;
  unit: string;
  icon: ReactNode;
  color: "cyan" | "indigo" | "amber";
  trend: number;
  isLoading: boolean;
}

const colorMap = {
  cyan: { text: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/20", glow: "glow-cyan" },
  indigo: { text: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/20", glow: "glow-indigo" },
  amber: { text: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", glow: "glow-amber" },
};

export default function MetricCard({ title, value, unit, icon, color, trend, isLoading }: MetricCardProps) {
  const theme = colorMap[color];
  
  if (isLoading) return <div className="h-40 rounded-2xl bg-white/5 animate-pulse" />;

  const isUp = trend > 0.1;
  const isDown = trend < -0.1;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl bg-[#18181B] border border-white/5 p-6 group hover:border-white/10 transition-colors"
    >
      {/* Subtle hover gradient */}
      <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 ${theme.bg}`} />
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className={`p-2.5 rounded-xl ${theme.bg} ${theme.text}`}>
          {icon}
        </div>
        
        <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg bg-white/5 border border-white/5
          ${isUp ? 'text-rose-400' : isDown ? 'text-emerald-400' : 'text-slate-400'}`}>
          {isUp ? <ArrowUpRight className="w-3 h-3" /> : isDown ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
          {Math.abs(trend).toFixed(1)}
        </div>
      </div>

      <div className="relative z-10">
        <p className="text-sm font-medium text-slate-400 mb-1">{title}</p>
        <div className="flex items-baseline gap-1">
          <span className={`font-mono text-5xl font-bold tracking-tighter ${theme.text}`}>
            {value !== null ? value.toFixed(1) : "--"}
          </span>
          <span className="text-lg font-medium text-slate-500">{unit}</span>
        </div>
      </div>
    </motion.div>
  );
}
