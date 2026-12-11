/* eslint-disable react-hooks/refs */
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useRef } from "react";

import Header from "./components/dashboard/Header";
import StatusCard from "./components/dashboard/StatusCard";
import TemperatureCard from "./components/dashboard/TemperatureCard";
import HumidityCard from "./components/dashboard/HumidityCard";
import LightCard from "./components/dashboard/LightCard";
import AnalyticsCard from "./components/dashboard/AnalyticsCard";
import Footer from "./components/dashboard/Footer";
import ErrorBanner from "./components/ui/ErrorBanner";

import { useWeatherData } from "@/hooks/useWeatherData";

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
};

export default function DashboardPage() {
  const { data, history, isLoading, isError, lastUpdated, refresh } =
    useWeatherData();

  const prevDataRef = useRef<{
    suhu: number;
    kelembapan: number;
    cahaya: number;
  } | null>(null);
  const previousData = prevDataRef.current;
  if (data) {
    prevDataRef.current = {
      suhu: data.suhu,
      kelembapan: data.kelembapan,
      cahaya: data.cahaya,
    };
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        lastUpdated={lastUpdated}
        isConnected={!isError}
        onRefresh={refresh}
      />

      <main className="flex-1 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
          {/* ── Hero ── */}
          <motion.header
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-3"
          >
            <p className="eyebrow">Tambak Garam · Pemantauan Real-time</p>
            <h1 className="font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl">
              Kondisi tambak{" "}
              <em className="italic text-sea">saat ini</em>
            </h1>
            <p className="max-w-xl text-sm text-ink-3">
              Data sensor ESP32 · diperbarui otomatis setiap 5 detik dari backend
            </p>
          </motion.header>

          {/* ── Error ── */}
          <AnimatePresence>
            {isError && <ErrorBanner onRetry={refresh} />}
          </AnimatePresence>

          {/* ── Status hero (full width) ── */}
          <motion.div {...fadeUp} transition={{ duration: 0.6, delay: 0.1 }}>
            <StatusCard data={data} isLoading={isLoading} />
          </motion.div>

          {/* ── Three metric cards ── */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <motion.div {...fadeUp} transition={{ duration: 0.6, delay: 0.2 }}>
              <TemperatureCard
                suhu={data?.suhu ?? null}
                previousSuhu={previousData?.suhu ?? null}
                isLoading={isLoading}
              />
            </motion.div>
            <motion.div {...fadeUp} transition={{ duration: 0.6, delay: 0.3 }}>
              <HumidityCard
                kelembapan={data?.kelembapan ?? null}
                previouskelembapan={previousData?.kelembapan ?? null}
                isLoading={isLoading}
              />
            </motion.div>
            <motion.div {...fadeUp} transition={{ duration: 0.6, delay: 0.4 }}>
              <LightCard
                cahaya={data?.cahaya ?? null}
                previousCahaya={previousData?.cahaya ?? null}
                isLoading={isLoading}
              />
            </motion.div>
          </div>

          {/* ── Analytics ── */}
          <motion.div {...fadeUp} transition={{ duration: 0.6, delay: 0.5 }}>
            <AnalyticsCard history={history} />
          </motion.div>

          {/* ── Footer note ── */}
          <div className="mt-2 flex items-center justify-center gap-2 text-[11px] text-ink-3">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-moss opacity-40" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-moss" />
            </span>
            <span>Tersinkronisasi · data dari backend Go via Ngrok</span>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
