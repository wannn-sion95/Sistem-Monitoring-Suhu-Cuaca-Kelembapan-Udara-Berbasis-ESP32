"use client";

import { AnimatePresence } from "framer-motion";

import Header from "./components/dashboard/Header";
import StatusCard from "./components/dashboard/StatusCard";
import SensorRecorder from "./components/dashboard/SensorRecorder";
import Footer from "./components/dashboard/Footer";
import ErrorBanner from "./components/ui/ErrorBanner";

import { useWeatherData } from "@/hooks/useWeatherData";

export default function DashboardPage() {
  const { data, history, isLoading, isError, lastUpdated, refresh } =
    useWeatherData();

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        lastUpdated={lastUpdated}
        isConnected={!isError}
        onRefresh={refresh}
      />

      <main id="utama" className="flex-1">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pb-12 pt-4 sm:px-6 lg:px-8">
          <AnimatePresence>
            {isError && <ErrorBanner key="error" onRetry={refresh} />}
          </AnimatePresence>

          <StatusCard data={data} isLoading={isLoading} />
          <SensorRecorder history={history} isLoading={isLoading} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
