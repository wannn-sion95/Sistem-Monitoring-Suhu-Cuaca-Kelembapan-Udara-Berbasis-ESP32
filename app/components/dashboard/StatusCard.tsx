"use client";

import { useEffect, useId, useState } from "react";
import { WeatherData, getStatus } from "@/types/weather";

interface StatusCardProps {
  data: WeatherData | null;
  isLoading: boolean;
}

type Tone = "ok" | "warn" | "bad" | "wait";

const LED_NAME = ["hijau", "kuning", "merah"] as const;
const LED_COLOR = ["#4be0aa", "#ffcf4a", "#ff7d5f"] as const;

function sentence(s: string) {
  return s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s;
}

function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

/* ── Pemandangan tambak: langit, matahari, dan awan mengikuti cahaya ──── */

const H = 230; // garis cakrawala
const VX = 300; // titik hilang perspektif
const BOTTOM = 400;
const ROWS = [H, H + 8, H + 18, H + 32, H + 52, H + 80, H + 120, BOTTOM];
const COLS = Array.from({ length: 19 }, (_, i) => -600 + i * 100);
const PAN_FILL = ["#eaa7b0", "#6fc1c9", "#f1f5f6"] as const;
const PAN_OPACITY = [0.85, 0.7, 0.9] as const;

const xAt = (xb: number, y: number) => VX + (xb - VX) * ((y - H) / (BOTTOM - H));

function PondScene({ light }: { light: number | null }) {
  const uid = useId().replace(/:/g, "");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const level = ready ? Math.min(Math.max(light ?? 40, 0), 100) / 100 : 0;
  const skyTop = mix("#071a24", "#2f8fb3", level);
  const skyLow = mix("#143a49", "#cfe9ee", level);
  const sunLift = (1 - level) * 200; // 0 = tinggi, 200 = tenggelam
  const stars = Math.max(0, 1 - level * 3.5);
  const clouds = Math.max(0, 0.75 - level);

  return (
    <svg
      viewBox="0 0 600 400"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden
    >
      <defs>
        <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="1" stopColor={skyLow} />
        </linearGradient>
        <linearGradient id={`ref-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`sky-clip-${uid}`}>
          <rect x="0" y="0" width="600" height={H} />
        </clipPath>
      </defs>

      <rect x="0" y="0" width="600" height={H} fill={`url(#sky-${uid})`} />

      {/* Bintang muncul saat gelap */}
      <g fill="#fff" opacity={stars}>
        {[[60, 40], [140, 90], [230, 30], [310, 70], [390, 28], [520, 60], [570, 130], [90, 160]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />
        ))}
      </g>

      {/* Matahari */}
      <g clipPath={`url(#sky-clip-${uid})`}>
        <g
          style={{
            transform: `translateY(${sunLift}px)`,
            transition: "transform 1.6s cubic-bezier(0.2,0.7,0.2,1)",
          }}
        >
          <circle cx="440" cy="92" r="78" fill="#fff3c4" opacity="0.14" />
          <circle cx="440" cy="92" r="52" fill="#fff3c4" opacity="0.22" />
          <circle cx="440" cy="92" r="32" fill="#fff6d6" />
        </g>
      </g>

      {/* Awan menutup saat cahaya rendah */}
      <g fill="#ffffff" opacity={clouds * 0.55} style={{ transition: "opacity 1.6s" }}>
        <ellipse cx="380" cy="104" rx="70" ry="16" />
        <ellipse cx="420" cy="92" rx="46" ry="16" />
        <ellipse cx="170" cy="70" rx="58" ry="13" />
        <ellipse cx="200" cy="60" rx="34" ry="12" />
      </g>

      {/* Petak tambak dalam perspektif */}
      <rect x="0" y={H} width="600" height={BOTTOM - H} fill="#0e3340" />
      {ROWS.slice(0, -1).map((y0, j) => {
        const y1 = ROWS[j + 1];
        return COLS.slice(0, -1).map((c0, i) => {
          const c1 = COLS[i + 1];
          const k = (i * 2 + j) % 3;
          const pts = `${xAt(c0, y0)},${y0} ${xAt(c1, y0)},${y0} ${xAt(c1, y1)},${y1} ${xAt(c0, y1)},${y1}`;
          return (
            <polygon
              key={`${i}-${j}`}
              points={pts}
              fill={PAN_FILL[k]}
              opacity={PAN_OPACITY[k]}
              stroke="#f3e8cf"
              strokeWidth="1.4"
            />
          );
        });
      })}

      {/* Pantulan matahari di air */}
      <polygon
        points={`${440 - 3},${H} ${440 + 3},${H} ${440 + 46},${BOTTOM} ${440 - 46},${BOTTOM}`}
        fill={`url(#ref-${uid})`}
        style={{ opacity: level * 0.55, transition: "opacity 1.6s" }}
      />

      {/* Tumpukan garam di pematang */}
      <g>
        <polygon points="470,282 522,232 574,282" fill="#ffffff" />
        <polygon points="522,232 574,282 534,282" fill="#c3d6db" />
        <polygon points="430,290 468,256 508,290" fill="#ffffff" />
        <polygon points="468,256 508,290 478,290" fill="#c3d6db" />
        <ellipse cx="500" cy="286" rx="78" ry="5" fill="#000" opacity="0.22" />
      </g>
    </svg>
  );
}

function Skeleton() {
  return (
    <section
      data-tone="wait"
      aria-busy="true"
      className="h-[26rem] animate-pulse rounded-[2rem] bg-deep"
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
  const sublabel = config ? config.sublabel : "Menghubungkan ke alat di tambak.";
  const instruction = config
    ? config.instruction
    : "Belum ada yang perlu dilakukan. Tunggu pembacaan pertama masuk.";

  return (
    <section
      data-tone={tone}
      aria-labelledby="status-heading"
      className="relative isolate overflow-hidden rounded-[2rem] bg-deep text-white"
    >
      <div className="hero-fade absolute inset-x-0 bottom-0 h-48 lg:inset-y-0 lg:left-auto lg:right-0 lg:h-auto lg:w-[62%]">
        <PondScene light={data?.cahaya ?? null} />
      </div>

      <div className="relative z-10 flex min-h-[26rem] flex-col justify-between gap-10 p-6 pb-44 sm:p-10 sm:pb-48 lg:max-w-[58%] lg:pb-10">
        <div>
          <h1 className="text-base text-white/75">Kondisi tambak garam sekarang</h1>
          <p
            id="status-heading"
            className="mt-2 font-display text-6xl font-semibold leading-[0.92] tracking-tight transition-colors duration-500 sm:text-7xl"
            style={{ color: "var(--tone-bright)" }}
          >
            {label}
          </p>
          <p className="mt-4 max-w-[34ch] text-xl leading-snug text-white/90">{sublabel}</p>
        </div>

        <div className="flex flex-col gap-5">
          <div
            className="rounded-2xl border-l-4 bg-white/10 p-4 backdrop-blur-sm sm:p-5"
            style={{ borderColor: "var(--tone-bright)" }}
          >
            <p className="text-sm font-semibold text-white/70">Yang perlu dilakukan</p>
            <p className="mt-1 text-xl font-semibold leading-snug">{instruction}</p>
          </div>

          <div
            className="flex items-center gap-3 text-sm text-white/75"
            role="img"
            aria-label={led >= 0 ? `Lampu pada alat menyala ${LED_NAME[led]}` : "Lampu pada alat belum menyala"}
          >
            <span className="flex gap-1.5 rounded-full bg-black/35 p-1.5">
              {LED_COLOR.map((c, i) => (
                <span
                  key={c}
                  className="h-3.5 w-3.5 rounded-full transition-colors"
                  style={{ background: i === led ? c : "rgba(255,255,255,0.16)" }}
                />
              ))}
            </span>
            <span>
              Lampu pada alat:{" "}
              <strong className="font-semibold text-white">{led >= 0 ? LED_NAME[led] : "belum menyala"}</strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
