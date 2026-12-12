"use client";

import { useMemo } from "react";
import { AnimatePresence } from "framer-motion";

import Header from "./components/dashboard/Header";
import StatusCard from "./components/dashboard/StatusCard";
import TemperatureCard from "./components/dashboard/TemperatureCard";
import HumidityCard from "./components/dashboard/HumidityCard";
import LightCard from "./components/dashboard/LightCard";
import AnalyticsCard from "./components/dashboard/AnalyticsCard";
import Footer from "./components/dashboard/Footer";
import ErrorBanner from "./components/ui/ErrorBanner";

import { useWeatherData } from "@/hooks/useWeatherData";

export default function DashboardPage() {
  const { data, history, isLoading, isError, lastUpdated, refresh } =
    useWeatherData();

  // Pembacaan sebelumnya diambil dari riwayat, bukan dari ref saat render,
  // jadi panah tren tidak ikut hilang tiap komponen dirender ulang.
  const previous = history.length > 1 ? history[history.length - 2] : null;

  const series = useMemo(() => {
    const recent = history.slice(-20);
    return {
      suhu: recent.map((d) => d.suhu),
      kelembapan: recent.map((d) => d.kelembapan),
      cahaya: recent.map((d) => d.cahaya),
    };
  }, [history]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        lastUpdated={lastUpdated}
        isConnected={!isError}
        onRefresh={refresh}
      />

      <main id="utama" className="flex-1 px-4 pb-10 pt-5 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-5">
          <AnimatePresence>
            {isError && <ErrorBanner key="error" onRetry={refresh} />}
          </AnimatePresence>

          <StatusCard data={data} isLoading={isLoading} />

          <section
            aria-label="Pembacaan sensor"
            className="overflow-hidden rounded-3xl border border-line bg-surface"
          >
            <div className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
              <TemperatureCard
                suhu={data?.suhu ?? null}
                previousSuhu={previous?.suhu ?? null}
                isLoading={isLoading}
                series={series.suhu}
              />
              <HumidityCard
                kelembapan={data?.kelembapan ?? null}
                previouskelembapan={previous?.kelembapan ?? null}
                isLoading={isLoading}
                series={series.kelembapan}
              />
              <LightCard
                cahaya={data?.cahaya ?? null}
                previousCahaya={previous?.cahaya ?? null}
                isLoading={isLoading}
                series={series.cahaya}
              />
            </div>
          </section>

          <AnalyticsCard history={history} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
