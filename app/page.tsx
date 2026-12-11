"use client";

import { motion } from "framer-motion";
import Header from "./components/dashboard/Header";
import StatusBanner from "./components/dashboard/StatusBanner";
import MetricCard from "./components/dashboard/MetricCard";
import AnalyticsCard from "./components/dashboard/AnalyticsCard";
import { useWeatherData } from "@/hooks/useWeatherData";
import { Thermometer, Droplets, Sun } from "lucide-react";

export default function DashboardPage() {
  const { data, history, isLoading, isError, lastUpdated, refresh } = useWeatherData();

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />

      <Header lastUpdated={lastUpdated} isConnected={!isError} onRefresh={refresh} />

      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        <div className="mx-auto max-w-6xl flex flex-col gap-6">
          
          {/* Status Banner */}
          <StatusBanner data={data} isLoading={isLoading} isError={isError} />

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <MetricCard
              title="Suhu Udara"
              value={data?.suhu ?? null}
              unit="°C"
              icon={<Thermometer className="w-5 h-5" />}
              color="cyan"
              trend={data && history.length > 1 ? data.suhu - history[history.length - 2].suhu : 0}
              isLoading={isLoading}
            />
            <MetricCard
              title="Kelembapan"
              value={data?.kelembapan ?? null}
              unit="%"
              icon={<Droplets className="w-5 h-5" />}
              color="indigo"
              trend={data && history.length > 1 ? data.kelembapan - history[history.length - 2].kelembapan : 0}
              isLoading={isLoading}
            />
            <MetricCard
              title="Intensitas Cahaya"
              value={data?.cahaya ?? null}
              unit="%"
              icon={<Sun className="w-5 h-5" />}
              color="amber"
              trend={data && history.length > 1 ? data.cahaya - history[history.length - 2].cahaya : 0}
              isLoading={isLoading}
            />
          </div>

          {/* Analytics Section */}
          <AnalyticsCard history={history} isLoading={isLoading} />
          
        </div>
      </main>
    </div>
  );
}
