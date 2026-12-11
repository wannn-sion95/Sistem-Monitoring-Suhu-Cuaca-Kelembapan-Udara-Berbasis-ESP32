"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  AlertTriangle,
  Activity,
  Thermometer,
  Droplets,
  Sun,
} from "lucide-react";
import { WeatherData, StatusConfig, getStatus } from "@/types/weather";

interface StatusCardProps {
  data: WeatherData | null;
  isLoading: boolean;
}

const STATUS_STYLES = {
  OPTIMAL: {
    Icon: CheckCircle2,
    text: "text-moss",
    tint: "bg-moss/10",
    ring: "ring-moss/20",
    dot: "bg-moss",
  },
  STABIL: {
    Icon: Activity,
    text: "text-sun",
    tint: "bg-sun/10",
    ring: "ring-sun/20",
    dot: "bg-sun",
  },
  KRITIS: {
    Icon: AlertTriangle,
    text: "text-coral",
    tint: "bg-coral/10",
    ring: "ring-coral/20",
    dot: "bg-coral",
  },
} as const;

const FALLBACK: StatusConfig = {
  type: "STABIL",
  label: "MENUNGGU",
  sublabel: "Menghubungkan ke alat...",
  instruction: "Sistem sedang menyiapkan koneksi sensor",
  textClass: "",
  borderClass: "",
  bgClass: "",
  iconColor: "",
};

export default function StatusCard({ data, isLoading }: StatusCardProps) {
  if (isLoading) {
    return <div className="surface h-64 animate-pulse bg-paper-2/60" />;
  }

  const config: StatusConfig = data
    ? getStatus(data.suhu, data.kelembapan, data.cahaya)
    : FALLBACK;

  const style =
    STATUS_STYLES[config.type as keyof typeof STATUS_STYLES] ??
    STATUS_STYLES.STABIL;
  const { Icon } = style;

  return (
    <motion.div className="surface relative overflow-hidden p-6 sm:p-8">
      {/* Decorative gradient corner */}
      <div
        className={`pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full ${style.tint} blur-3xl opacity-60`}
        aria-hidden
      />

      <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-start">
        {/* Left: narrative */}
        <div className="flex flex-col gap-5">
          <p className="eyebrow">Status tambak saat ini</p>

          <div className="flex items-baseline gap-4">
            <h2
              className={`font-display text-6xl leading-[0.9] tracking-tight sm:text-7xl ${style.text}`}
            >
              {config.label}
            </h2>
            <span
              className={`mb-2 h-2 w-2 rounded-full ${style.dot} ${config.type === "KRITIS" ? "animate-blink-slow" : ""}`}
            />
          </div>

          <p className="max-w-md text-[15px] leading-relaxed text-ink-2">
            {config.sublabel}
          </p>

          <div className="inline-flex w-fit items-center gap-3 rounded-lg border border-line bg-paper-2/60 px-4 py-2.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-3">
              Tindakan
            </span>
            <span className="text-sm font-semibold text-ink">
              {config.instruction}
            </span>
          </div>
        </div>

        {/* Right: icon */}
        <div className="hidden items-center justify-center md:flex">
          <div className="relative">
            {config.type === "KRITIS" && (
              <span
                className={`absolute inset-0 animate-pulse-ring rounded-full ${style.tint}`}
                aria-hidden
              />
            )}
            <div
              className={`relative flex h-32 w-32 items-center justify-center rounded-full ${style.tint} ring-1 ${style.ring}`}
            >
              <Icon className={`h-14 w-14 ${style.text}`} strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: metric strip */}
      <div className="relative mt-8 grid grid-cols-3 gap-4 border-t border-line pt-6 sm:gap-6">
        <Stat
          icon={<Thermometer className="h-3.5 w-3.5" />}
          label="Suhu"
          value={data ? `${data.suhu.toFixed(1)}°C` : "--"}
        />
        <Stat
          icon={<Droplets className="h-3.5 w-3.5" />}
          label="Kelembapan"
          value={data ? `${data.kelembapan.toFixed(1)}%` : "--"}
        />
        <Stat
          icon={<Sun className="h-3.5 w-3.5" />}
          label="Cahaya"
          value={data ? `${data.cahaya.toFixed(1)}%` : "--"}
        />
      </div>
    </motion.div>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-1.5 text-ink-3">
        {icon}
        <span className="text-[10px] font-semibold uppercase tracking-wider">
          {label}
        </span>
      </div>
      <span className="numeric text-xl font-medium text-ink">{value}</span>
    </div>
  );
}
