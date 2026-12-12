"use client";

import { useEffect, useState } from "react";
import { WeatherData, getStatus } from "@/types/weather";

interface StatusCardProps {
  data: WeatherData | null;
  isLoading: boolean;
}

type Tone = "ok" | "warn" | "bad" | "wait";

/** Urutan lampu di alat: hijau, kuning, merah */
const LED_NAME = ["hijau", "kuning", "merah"] as const;
const LED_COLOR = ["#3ddc84", "#ffd23f", "#ff5b47"] as const;

/** "OPTIMAL" -> "Optimal". Label dari getStatus() bisa saja huruf besar semua. */
function sentence(s: string) {
  return s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s;
}

/* ── Pemandangan petak tambak: matahari mengikuti intensitas cahaya ───── */
function PondScene({ light }: { light: number | null }) {
  // Matahari "terbit" sekali saat halaman dibuka
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const level = ready ? Math.min(Math.max(light ?? 35, 0), 100) / 100 : 0;
  const lift = (1 - level) * 135; // 0 = tinggi, 135 = tenggelam di cakrawala
  const sunOpacity = 0.4 + level * 0.6;

  return (
    <svg
      viewBox="0 0 480 260"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden
    >
      <defs>
        <clipPath id="sky">
          <rect x="0" y="0" width="480" height="150" />
        </clipPath>
      </defs>

      {/* Matahari */}
      <g clipPath="url(#sky)">
        <g
          className="sun"
          style={{ transform: `translateY(${lift}px)`, opacity: sunOpacity }}
        >
          <circle cx="340" cy="58" r="58" fill="#fff3c4" opacity="0.16" />
          <circle cx="340" cy="58" r="40" fill="#fff3c4" opacity="0.22" />
          <circle cx="340" cy="58" r="26" fill="#fff3c4" />
        </g>
      </g>

      {/* Petak air tambak */}
      <rect x="0" y="150" width="480" height="110" fill="currentColor" opacity="0.1" />
      <line x1="0" y1="150" x2="480" y2="150" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />

      {/* Pematang dalam perspektif */}
      <g stroke="currentColor" strokeWidth="1.2" opacity="0.28">
        {[-240, -120, 0, 120, 240, 360, 480, 600, 720].map((x) => (
          <line key={x} x1="240" y1="150" x2={x} y2="260" />
        ))}
        {[160, 175, 195, 222, 258].map((y) => (
          <line key={y} x1="0" y1={y} x2="480" y2={y} />
        ))}
      </g>

      {/* Pantulan matahari di air */}
      <g fill="#fff3c4" className="sun-reflection" style={{ opacity: level * 0.9 }}>
        {[
          { y: 158, w: 46 },
          { y: 172, w: 34 },
          { y: 190, w: 24 },
          { y: 214, w: 15 },
          { y: 244, w: 8 },
        ].map(({ y, w }) => (
          <rect key={y} x={340 - w / 2} y={y} width={w} height="3" rx="1.5" />
        ))}
      </g>

      {/* Tumpukan garam */}
      <g fill="#ffffff" opacity="0.92">
        <polygon points="36,150 76,116 118,150" />
        <polygon points="90,150 122,128 156,150" />
      </g>
    </svg>
  );
}

function Skeleton() {
  return (
    <section
      data-tone="wait"
      aria-busy="true"
      className="hero h-[22rem] animate-pulse rounded-[2rem] lg:h-[24rem]"
    />
  );
}

export default function StatusCard({ data, isLoading }: StatusCardProps) {
  if (isLoading) return <Skeleton />;

  const config = data ? getStatus(data.suhu, data.kelembapan, data.cahaya) : null;

  const tone: Tone = !config
    ? "wait"
    : config.type === "OPTIMAL"
      ? "ok"
      : config.type === "KRITIS"
        ? "bad"
        : "warn";

  const led: number = tone === "ok" ? 0 : tone === "warn" ? 1 : tone === "bad" ? 2 : -1;

  const label = config ? sentence(config.label) : "Menunggu data";
  const sublabel = config ? config.sublabel : "Menghubungkan ke alat di tambak";
  const instruction = config
    ? config.instruction
    : "Belum ada yang perlu dilakukan. Tunggu pembacaan pertama masuk.";

  return (
    <section
      data-tone={tone}
      aria-labelledby="status-heading"
      className="hero relative overflow-hidden rounded-[2rem]"
    >
      <div className="grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="relative z-10 flex flex-col gap-6 p-6 sm:p-10">
          <div>
            <h1 className="text-base font-medium opacity-85">
              Kondisi tambak garam sekarang
            </h1>
            <p
              id="status-heading"
              className="mt-3 font-display text-5xl font-semibold leading-[0.95] tracking-tight sm:text-7xl"
            >
              {label}
            </p>
            <p className="mt-4 max-w-[36ch] text-lg leading-snug opacity-90">
              {sublabel}
            </p>
          </div>

          <div className="hero-panel rounded-2xl p-4 sm:p-5">
            <p className="text-sm font-semibold opacity-80">
              Yang perlu dilakukan
            </p>
            <p className="mt-1 text-xl font-semibold leading-snug">
              {instruction}
            </p>
          </div>

          <div
            className="flex items-center gap-3 text-sm"
            role="img"
            aria-label={
              led >= 0
                ? `Lampu pada alat menyala ${LED_NAME[led]}`
                : "Lampu pada alat belum menyala"
            }
          >
            <span className="flex gap-1.5 rounded-full bg-black/25 p-1.5">
              {LED_COLOR.map((c, i) => (
                <span
                  key={c}
                  className={`h-3.5 w-3.5 rounded-full transition-colors ${i === led ? "ring-2 ring-white/80" : ""}`}
                  style={{
                    background: i === led ? c : "rgba(255,255,255,0.18)",
                  }}
                />
              ))}
            </span>
            <span>
              Lampu pada alat:{" "}
              <strong className="font-semibold">
                {led >= 0 ? LED_NAME[led] : "belum menyala"}
              </strong>
            </span>
          </div>
        </div>

        <div className="relative h-44 lg:h-auto lg:min-h-[22rem]">
          <PondScene light={data?.cahaya ?? null} />
        </div>
      </div>
    </section>
  );
}
