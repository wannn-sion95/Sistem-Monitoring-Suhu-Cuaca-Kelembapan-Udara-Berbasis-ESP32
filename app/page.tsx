"use client";

import { AnimatePresence } from "framer-motion";

import Header from "./components/dashboard/Header";
import StatusCard from "./components/dashboard/StatusCard";
import Readouts from "./components/dashboard/Readouts";
import HistoryChart from "./components/dashboard/HistoryChart";
import Insights from "./components/dashboard/Insights";
import Footer from "./components/dashboard/Footer";
import ErrorBanner from "./components/dashboard/ErrorBanner";

import { useWeatherData } from "@/hooks/useWeatherData";

export default function DashboardPage() {
  const { data, history, isLoading, isError, lastUpdated, refresh } =
    useWeatherData();

  return (
    <div className="flex min-h-screen flex-col">
      <Header lastUpdated={lastUpdated} isConnected={!isError} onRefresh={refresh} />

      <main id="utama" className="flex-1">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pb-16 pt-4 sm:px-6 lg:px-8">
          <AnimatePresence>
            {isError && <ErrorBanner key="error" onRetry={refresh} />}
          </AnimatePresence>

          <StatusCard data={data} isLoading={isLoading} />
          <Readouts data={data} history={history} isLoading={isLoading} />

          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
            <HistoryChart history={history} isLoading={isLoading} />
            <Insights data={data} history={history} isLoading={isLoading} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
