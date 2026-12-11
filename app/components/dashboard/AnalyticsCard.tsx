"use client";

import { motion } from "framer-motion";
import { Activity, BarChart3 } from "lucide-react";
import { WeatherData } from "@/types/weather";

export default function AnalyticsCard({ history, isLoading }: { history: WeatherData[], isLoading: boolean }) {
  if (isLoading) return <div className="h-80 rounded-2xl bg-white/5 animate-pulse" />;

  const displayData = history.slice(-20);
  const hasData = displayData.length > 0;
  
  // Find min/max for scaling (with some padding)
  const temps = displayData.map(d => d.suhu);
  const maxTemp = Math.max(...temps, 40);
  const minTemp = Math.min(...temps, 20);

  // SVG Path generation for smooth area chart
  const width = 800;
  const height = 200;
  
  const points = displayData.map((d, i) => {
    const x = (i / Math.max(displayData.length - 1, 1)) * width;
    // Invert Y because SVG 0 is at top
    const normalizedY = (d.suhu - minTemp) / (maxTemp - minTemp || 1);
    const y = height - (normalizedY * height);
    return { x, y };
  });

  const linePath = points.reduce((acc, point, i, a) => {
    if (i === 0) return `M ${point.x},${point.y}`;
    const prev = a[i - 1];
    const cp1x = prev.x + (point.x - prev.x) / 2;
    return `${acc} C ${cp1x},${prev.y} ${cp1x},${point.y} ${point.x},${point.y}`;
  }, "");

  const areaPath = points.length > 0 
    ? `${linePath} L ${width},${height} L 0,${height} Z` 
    : "";

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="rounded-2xl bg-[#18181B] border border-white/5 p-6"
    >
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/5 rounded-lg text-slate-300">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Grafik Suhu Real-time</h3>
            <p className="text-xs text-slate-400">20 data historis terakhir</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 bg-cyan-500/10 px-3 py-1.5 rounded-full border border-cyan-500/20">
          <Activity className="w-3 h-3" />
          Live Feed
        </div>
      </div>

      {!hasData ? (
        <div className="h-[200px] flex items-center justify-center text-slate-500 text-sm">
          Menunggu data sensor...
        </div>
      ) : (
        <div className="relative w-full h-[200px]">
          {/* Grid Lines */}
          <div className="absolute inset-0 flex flex-col justify-between">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="w-full border-t border-white/5" />
            ))}
          </div>
          
          {/* Chart SVG */}
          <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 w-full h-full overflow-visible preserve-3d" preserveAspectRatio="none">
            <defs>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
              </linearGradient>
            </defs>
            
            {/* Area */}
            <motion.path 
              d={areaPath} 
              fill="url(#areaGradient)" 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
            />
            
            {/* Line */}
            <motion.path 
              d={linePath} 
              fill="none" 
              stroke="#22D3EE" 
              strokeWidth="2.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            />
            
            {/* Data Points */}
            {points.map((p, i) => (
              <circle 
                key={i} cx={p.x} cy={p.y} r="3" 
                fill="#09090B" stroke="#22D3EE" strokeWidth="2" 
              />
            ))}
          </svg>
          
          {/* Y-Axis Labels */}
          <div className="absolute top-0 -left-4 transform -translate-x-full h-full flex flex-col justify-between text-[10px] font-mono text-slate-500">
            <span>{maxTemp.toFixed(0)}°</span>
            <span>{((maxTemp + minTemp) / 2).toFixed(0)}°</span>
            <span>{minTemp.toFixed(0)}°</span>
          </div>
        </div>
      )}
      
      {/* X-Axis Labels */}
      <div className="flex justify-between mt-4 text-[10px] font-mono text-slate-500">
        <span>{displayData[0] ? new Date(displayData[0].timestamp).toLocaleTimeString("id-ID", {hour: '2-digit', minute:'2-digit'}) : "--:--"}</span>
        <span>{displayData[Math.floor(displayData.length/2)] ? new Date(displayData[Math.floor(displayData.length/2)].timestamp).toLocaleTimeString("id-ID", {hour: '2-digit', minute:'2-digit'}) : "--:--"}</span>
        <span>{displayData[displayData.length-1] ? new Date(displayData[displayData.length-1].timestamp).toLocaleTimeString("id-ID", {hour: '2-digit', minute:'2-digit'}) : "--:--"}</span>
      </div>
    </motion.div>
  );
}
