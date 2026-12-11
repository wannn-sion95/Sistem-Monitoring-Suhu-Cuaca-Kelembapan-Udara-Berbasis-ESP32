"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Radio, Cpu } from "lucide-react";

// ── Components ────────────────────────────────────────────────────────────────
import Header from "./components/dashboard/Header";
import StatusCard from "./components/dashboard/StatusCard";
import TemperatureCard from "./components/dashboard/TemperatureCard";
import HumidityCard from "./components/dashboard/HumidityCard";
import LightCard from "./components/dashboard/LightCard";
import AnalyticsCard from "./components/dashboard/AnalyticsCard";
import Footer from "./components/dashboard/Footer";
import ErrorBanner from "./components/ui/ErrorBanner";

// ── Hook ──────────────────────────────────────────────────────────────────────
import { useWeatherData } from "@/hooks/useWeatherData";

interface Snapshot {
  suhu: number;
  kelembapan: number;
  cahaya: number;
  timestamp?: string;
}

const gridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.08,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 320,
      damping: 28,
    },
  },
};

export default function DashboardPage() {
  const { data, history, isLoading, isError, lastUpdated, refresh } =
    useWeatherData();

  // Track previous sensor snapshot safely via effect (prevents render-phase mutation)
  const latestRef = useRef<Snapshot | null>(null);
  const [previousData, setPreviousData] = useState<Snapshot | null>(null);

  useEffect(() => {
    if (!data) return;

    const currentStamp = data.timestamp ?? `${data.suhu}-${data.kelembapan}-${data.cahaya}`;
    const lastStamp = latestRef.current?.timestamp;

    if (latestRef.current && currentStamp !== lastStamp) {
      setPreviousData(latestRef.current);
    }

    latestRef.current = {
      suhu: data.suhu,
      kelembapan: data.kelembapan,
      cahaya: data.cahaya ?? 0,
      timestamp: currentStamp,
    };
  }, [data]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        lastUpdated={lastUpdated}
        isConnected={!isError}
        onRefresh={refresh}
      />

      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5">
          <AnimatePresence>
            {isError && <ErrorBanner onRetry={refresh} />}
          </AnimatePresence>

          {/* ── Top Telemetry Title Bar ── */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 ring-1 ring-inset ring-sky-200">
                  <Radio className="h-3 w-3" />
                  Telemetri Mikroklimat
                </span>
                <span className="font-mono-data text-[11px] font-medium text-slate-400">
                  NODE-01 · ESP32
                </span>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[28px]">
                Pemantauan Cuaca{" "}
                <span className="text-sky-600">Tambak Garam</span>
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 ring-1 ring-slate-200/80 shadow-2xs">
                <Cpu className="h-3.5 w-3.5 text-slate-400" />
                <span className="font-medium text-slate-700">3 Sensor Aktif</span>
                <span className="text-slate-300">|</span>
                <span className="font-mono-data text-[11px] text-slate-500">
                  Polling 5d
                </span>
              </div>
            </div>
          </motion.section>

          {/* ── Dashboard Grid ── */}
          <motion.div
            variants={gridVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-4 md:grid-cols-3"
          >
            {/* Row 1: Executive Status Command Banner */}
            <motion.div variants={cardVariants} className="md:col-span-3">
              <StatusCard data={data} isLoading={isLoading} />
            </motion.div>

            {/* Row 2: 3 Symmetric Sensor Telemetry Cards */}
            <motion.div variants={cardVariants}>
              <TemperatureCard
                suhu={data?.suhu ?? null}
                previousSuhu={previousData?.suhu ?? null}
                isLoading={isLoading}
              />
            </motion.div>

            <motion.div variants={cardVariants}>
              <HumidityCard
                kelembapan={data?.kelembapan ?? null}
                previouskelembapan={previousData?.kelembapan ?? null}
                isLoading={isLoading}
              />
            </motion.div>

            <motion.div variants={cardVariants}>
              <LightCard
                cahaya={data?.cahaya ?? null}
                previousCahaya={previousData?.cahaya ?? null}
                isLoading={isLoading}
              />
            </motion.div>

            {/* Row 3: Interactive Multi-Sensor Analytics */}
            <motion.div variants={cardVariants} className="md:col-span-3">
              <AnalyticsCard history={history} />
            </motion.div>
          </motion.div>

          {/* ── Stream Telemetry Footnote ── */}
          <div className="flex items-center justify-center gap-2 pt-1 text-xs text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/70" />
            <span>
              Sinkronisasi otomatis setiap{" "}
              <strong className="font-mono-data font-semibold text-slate-700">
                5 detik
              </strong>{" "}
              dari server telemetri
            </span>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
