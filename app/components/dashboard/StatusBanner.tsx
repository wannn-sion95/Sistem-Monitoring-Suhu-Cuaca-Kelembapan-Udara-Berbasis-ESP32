"use client";

import { motion } from "framer-motion";
import { ShieldCheck, ShieldAlert, Cpu } from "lucide-react";
import { WeatherData, getStatus } from "@/types/weather";

export default function StatusBanner({ data, isLoading, isError }: { data: WeatherData | null, isLoading: boolean, isError: boolean }) {
  if (isLoading) return <div className="h-20 w-full animate-pulse rounded-2xl bg-white/5" />;

  const config = data ? getStatus(data.suhu, data.kelembapan, data.cahaya) : null;
  const isOptimal = config?.type === "OPTIMAL";
  const isCritical = config?.type === "KRITIS";

  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }} 
      animate={{ opacity: 1, y: 0 }}
      className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4
        ${isCritical ? 'bg-rose-500/10 border-rose-500/20' : 
          isOptimal ? 'bg-emerald-500/10 border-emerald-500/20' : 
          'bg-amber-500/10 border-amber-500/20'}`}
    >
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-full ${isCritical ? 'bg-rose-500/20 text-rose-400' : isOptimal ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
          {isCritical ? <ShieldAlert className="h-6 w-6" /> : isOptimal ? <ShieldCheck className="h-6 w-6" /> : <Cpu className="h-6 w-6" />}
        </div>
        <div>
          <h2 className="text-sm font-medium text-slate-400">Status Sistem Tambak</h2>
          <div className="flex items-center gap-2">
            <span className={`text-xl font-bold tracking-tight ${isCritical ? 'text-rose-400' : isOptimal ? 'text-emerald-400' : 'text-amber-400'}`}>
              {isError ? "KONEKSI TERPUTUS" : config?.label || "MENUNGGU DATA"}
            </span>
            {!isError && (
              <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md border ${isCritical ? 'border-rose-500/30 bg-rose-500/10' : isOptimal ? 'border-emerald-500/30 bg-emerald-500/10' : 'border-amber-500/30 bg-amber-500/10'}`}>
                {config?.sublabel}
              </span>
            )}
          </div>
        </div>
      </div>
      
      <div className="text-sm text-slate-300 bg-black/20 px-4 py-2 rounded-xl border border-white/5 w-full sm:w-auto">
        <span className="text-slate-500 text-xs block mb-0.5">Tindakan Rekomendasi:</span>
        <span className="font-medium">{isError ? "Periksa koneksi backend & Ngrok." : config?.instruction}</span>
      </div>
    </motion.div>
  );
}
