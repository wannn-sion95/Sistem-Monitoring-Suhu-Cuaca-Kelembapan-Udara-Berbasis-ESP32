"use client";

import { WeatherData, getStatus } from "@/types/weather";

interface StatusCardProps {
  data: WeatherData | null;
  isLoading: boolean;
}

type Tone = "ok" | "warn" | "bad" | "wait";

/** Urutan lampu di alat: hijau, kuning, merah */
const LED_NAME = ["hijau", "kuning", "merah"] as const;
const LED_COLOR = ["#14946a", "#e3a400", "#cf4326"] as const;

/** "OPTIMAL" -> "Optimal". Label dari getStatus() bisa saja huruf besar semua. */
function sentence(s: string) {
  return s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s;
}

function Skeleton() {
  return (
    <section
      aria-busy="true"
      className="grid animate-pulse gap-8 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-14"
    >
      <div className="flex gap-5 sm:gap-7">
        <span className="w-2 shrink-0 rounded-full bg-line sm:w-3" />
        <div className="flex flex-col gap-4">
          <div className="h-5 w-56 rounded bg-line" />
          <div className="h-20 w-72 rounded bg-line" />
          <div className="h-6 w-48 rounded bg-line" />
        </div>
      </div>
      <div className="h-24 rounded bg-line" />
    </section>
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
      className="grid gap-8 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-14"
    >
      <div className="flex gap-5 sm:gap-7">
        {/* Satu-satunya elemen berwarna besar: batang status */}
        <span
          aria-hidden
          className="w-2 shrink-0 rounded-full transition-colors duration-500 sm:w-3"
          style={{ background: "var(--tone)" }}
        />
        <div>
          <h1 className="text-base text-ink-2">Kondisi tambak garam sekarang</h1>
          <p
            id="status-heading"
            className="mt-2 font-display text-6xl font-semibold leading-[0.92] tracking-tight transition-colors duration-500 sm:text-8xl"
            style={{ color: "var(--tone-text)" }}
          >
            {label}
          </p>
          <p className="mt-4 max-w-[40ch] text-xl leading-snug">{sublabel}</p>

          <div
            className="mt-6 flex items-center gap-3 text-sm text-ink-2"
            role="img"
            aria-label={
              led >= 0
                ? `Lampu pada alat menyala ${LED_NAME[led]}`
                : "Lampu pada alat belum menyala"
            }
          >
            <span className="flex gap-1.5 rounded-full bg-ink p-1.5">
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
              <strong className="font-semibold text-ink">
                {led >= 0 ? LED_NAME[led] : "belum menyala"}
              </strong>
            </span>
          </div>
        </div>
      </div>

      <div className="self-end border-t border-line pt-4 lg:border-t-0 lg:pt-0">
        <p className="text-sm font-semibold text-ink-2">Yang perlu dilakukan</p>
        <p className="mt-2 text-2xl font-semibold leading-snug">{instruction}</p>
      </div>
    </section>
  );
}
