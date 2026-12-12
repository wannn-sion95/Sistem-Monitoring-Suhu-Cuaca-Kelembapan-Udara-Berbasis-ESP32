"use client";

import { useEffect, useRef, useState } from "react";
import { Info } from "lucide-react";
import { WeatherData } from "@/types/weather";

/* ───────────────────────────────────────────────────────────────────────
   Satu garis waktu untuk tiga sensor, seperti kertas rekaman alat ukur.
   - Skala tiap sensor TETAP, jadi getaran kecil terlihat kecil.
   - Pita warna di belakang garis = zona kondisi (Normal, Lembab, dst).
   - Arahkan kursor / sentuh / tekan panah: ketiga baris menunjuk waktu yang sama.
   ─────────────────────────────────────────────────────────────────────── */

type Key = "suhu" | "kelembapan" | "cahaya";
type ZoneTone = "cool" | "good" | "warm" | "hot" | "gray";

interface Zone {
  /** batas atas zona (eksklusif) */
  to: number;
  label: string;
  tone: ZoneTone;
}

interface Metric {
  key: Key;
  label: string;
  unit: string;
  color: string;
  zones: Zone[];
  /** rentang tampil bawaan; suhu boleh melebar kalau data keluar rentang */
  domain: [number, number];
  expandable?: boolean;
}

const ZONE_COLOR: Record<ZoneTone, string> = {
  cool: "#5f9fcf",
  good: "#2f9e72",
  warm: "#d9a02b",
  hot: "#d9614a",
  gray: "#94a9ae",
};

const METRICS: Metric[] = [
  {
    key: "suhu",
    label: "Suhu udara",
    unit: "°C",
    color: "var(--color-temp)",
    domain: [22, 42],
    expandable: true,
    zones: [
      { to: 28, label: "Sejuk", tone: "cool" },
      { to: 35, label: "Hangat", tone: "warm" },
      { to: Infinity, label: "Panas", tone: "hot" },
    ],
  },
  {
    key: "kelembapan",
    label: "Kelembapan udara",
    unit: "%",
    color: "var(--color-humid)",
    domain: [0, 100],
    zones: [
      { to: 40, label: "Kering", tone: "warm" },
      { to: 60, label: "Normal", tone: "good" },
      { to: 75, label: "Lembab", tone: "cool" },
      { to: Infinity, label: "Sangat lembab", tone: "hot" },
    ],
  },
  {
    key: "cahaya",
    label: "Intensitas cahaya",
    unit: "%",
    color: "var(--color-light)",
    domain: [0, 100],
    zones: [
      { to: 20, label: "Mendung", tone: "gray" },
      { to: 40, label: "Redup", tone: "cool" },
      { to: 70, label: "Cerah", tone: "good" },
      { to: Infinity, label: "Sangat terik", tone: "warm" },
    ],
  },
];

const RANGES = [
  { label: "2 menit", n: 24 },
  { label: "5 menit", n: 60 },
] as const;

function zoneOf(m: Metric, v: number) {
  return m.zones.find((z) => v < z.to) ?? m.zones[m.zones.length - 1];
}

function domainOf(m: Metric, values: number[]): [number, number] {
  if (!m.expandable) return m.domain;
  return [
    Math.min(m.domain[0], Math.floor(Math.min(...values) / 5) * 5),
    Math.max(m.domain[1], Math.ceil(Math.max(...values) / 5) * 5),
  ];
}

function fmtTime(iso?: string) {
  if (!iso) return "--:--:--";
  return new Date(iso)
    .toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
    .replace(/\./g, ":");
}

function makeMock(): WeatherData[] {
  const now = Date.now();
  return Array.from({ length: 60 }, (_, i) => ({
    suhu: 29 + Math.sin(i * 0.12) * 3.2 + Math.sin(i * 0.9) * 0.3,
    kelembapan: 58 + Math.cos(i * 0.1) * 14 + Math.sin(i * 0.7) * 1.2,
    cahaya: 55 + Math.sin(i * 0.08) * 32 + Math.cos(i * 0.8) * 2,
    timestamp: new Date(now - (59 - i) * 5000).toISOString(),
  }));
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/* ── Satu baris grafik ────────────────────────────────────────────────── */

const H = 120;
const PAD = { t: 6, b: 6, r: 40 };
const HALO = {
  paintOrder: "stroke",
  stroke: "var(--color-surface)",
  strokeWidth: 3,
  strokeLinejoin: "round",
} as const;

function Strip({
  metric,
  values,
  sel,
  scrubbing,
  onSelect,
}: {
  metric: Metric;
  values: number[];
  sel: number;
  scrubbing: boolean;
  onSelect: (i: number | null) => void;
}) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const n = values.length;
  const [lo, hi] = domainOf(metric, values);
  const plotW = Math.max(w - PAD.r, 10);
  const step = n > 1 ? plotW / (n - 1) : 0;
  const x = (i: number) => i * step;
  const y = (v: number) =>
    PAD.t + (1 - (Math.min(Math.max(v, lo), hi) - lo) / (hi - lo)) * (H - PAD.t - PAD.b);

  const path = values
    .map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)
    .join(" ");

  let from = lo;
  const bands = metric.zones.map((z) => {
    const to = Math.min(z.to, hi);
    const band = { ...z, from, upper: to, top: y(to), bottom: y(from) };
    from = to;
    return band;
  });

  return (
    <div ref={ref} className="w-full">
      {w > 0 && (
        <svg
          width={w}
          height={H}
          className="block"
          style={{ touchAction: "pan-y" }}
          onPointerMove={(e) => {
            if (n < 2) return;
            const left = e.currentTarget.getBoundingClientRect().left;
            onSelect(Math.min(Math.max(Math.round((e.clientX - left) / step), 0), n - 1));
          }}
          onPointerLeave={() => onSelect(null)}
        >
          {bands.map((b) => (
            <rect
              key={b.label}
              x={0}
              width={w}
              y={b.top}
              height={Math.max(b.bottom - b.top, 0)}
              fill={ZONE_COLOR[b.tone]}
              opacity={0.16}
            />
          ))}

          {bands.slice(0, -1).map((b) =>
            b.upper < hi ? (
              <g key={`l-${b.label}`}>
                <line
                  x1={0}
                  x2={w}
                  y1={b.top}
                  y2={b.top}
                  strokeDasharray="3 4"
                  style={{ stroke: "var(--color-ink-2)", opacity: 0.45 }}
                />
                <text
                  x={w - 4}
                  y={b.top - 4}
                  textAnchor="end"
                  fontSize="11"
                  style={{ ...HALO, fill: "var(--color-ink-2)" }}
                >
                  {b.upper}
                </text>
              </g>
            ) : null,
          )}

          {bands.map((b) =>
            b.bottom - b.top >= 16 ? (
              <text
                key={`t-${b.label}`}
                x={8}
                y={(b.top + b.bottom) / 2 + 4}
                fontSize="11"
                style={{ ...HALO, fill: "var(--color-ink-2)" }}
              >
                {b.label}
              </text>
            ) : null,
          )}

          <path
            d={path}
            fill="none"
            strokeWidth="2.25"
            strokeLinejoin="round"
            strokeLinecap="round"
            style={{ stroke: metric.color }}
          />

          {scrubbing && (
            <line
              x1={x(sel)}
              x2={x(sel)}
              y1={PAD.t}
              y2={H - PAD.b}
              strokeWidth="1.5"
              style={{ stroke: "var(--color-ink)" }}
            />
          )}
          <circle
            cx={x(sel)}
            cy={y(values[sel])}
            r="4.5"
            strokeWidth="2.5"
            style={{ fill: "var(--color-surface)", stroke: metric.color }}
          />
        </svg>
      )}
    </div>
  );
}

/* ── Panel rekaman ────────────────────────────────────────────────────── */

export default function SensorRecorder({
  history,
  isLoading,
}: {
  history: WeatherData[];
  isLoading: boolean;
}) {
  const [range, setRange] = useState<number>(RANGES[1].n);
  const [active, setActive] = useState<number | null>(null);
  const [mock, setMock] = useState<WeatherData[]>([]);

  const isDemo = !isLoading && history.length < 3;

  useEffect(() => {
    if (isDemo && mock.length === 0) setMock(makeMock());
  }, [isDemo, mock.length]);

  const rows = (isDemo ? mock : history).slice(-range);
  const n = rows.length;

  if (isLoading || n < 2) {
    return (
      <div className="h-[34rem] animate-pulse rounded-2xl border border-line bg-surface" aria-busy="true" />
    );
  }

  const sel = Math.min(active ?? n - 1, n - 1);
  const scrubbing = active !== null;
  const times = rows.map((r) => r.timestamp);

  const onKey = (e: React.KeyboardEvent) => {
    const next: Record<string, number> = {
      ArrowLeft: Math.max(sel - 1, 0),
      ArrowRight: Math.min(sel + 1, n - 1),
      Home: 0,
      End: n - 1,
    };
    if (e.key in next) {
      e.preventDefault();
      setActive(next[e.key]);
    }
  };

  return (
    <section
      aria-labelledby="riwayat-heading"
      className="rounded-2xl border border-line bg-surface p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="riwayat-heading" className="font-display text-2xl font-semibold tracking-tight">
            Riwayat pembacaan
          </h2>
          <p className="mt-1 text-sm text-ink-2" aria-live="off">
            {scrubbing ? "Pembacaan pukul" : "Pembacaan terbaru, pukul"}{" "}
            <span className="font-semibold tabular-nums text-ink">{fmtTime(times[sel])}</span>
            . Geser jari atau kursor di grafik untuk melihat waktu lain.
          </p>
        </div>

        <div role="group" aria-label="Rentang waktu" className="flex rounded-full border border-line bg-paper p-1">
          {RANGES.map((r) => (
            <button
              key={r.n}
              aria-pressed={range === r.n}
              onClick={() => setRange(r.n)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                range === r.n ? "bg-ink text-white" : "text-ink-2 hover:text-ink"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {isDemo && (
        <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-paper px-3 py-2 text-sm text-ink-2">
          <Info className="h-4 w-4 shrink-0" aria-hidden />
          Menampilkan data contoh sampai pembacaan dari alat masuk.
        </p>
      )}

      <div
        role="group"
        aria-label="Grafik tiga sensor. Tekan panah kiri atau kanan untuk memilih pembacaan."
        tabIndex={0}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        className="mt-5 rounded-lg outline-offset-8"
      >
        {METRICS.map((m) => {
          const values = rows.map((r) => r[m.key] ?? 0);
          const v = values[sel];
          const zone = zoneOf(m, v);
          return (
            <div
              key={m.key}
              className="grid gap-x-8 gap-y-3 border-t border-line py-5 first:border-t-0 md:grid-cols-[minmax(0,1fr)_13rem]"
            >
              <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 md:col-start-2 md:row-start-1 md:grid-cols-1 md:content-center md:gap-y-2">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <span aria-hidden className="h-[3px] w-4 rounded-full" style={{ background: m.color }} />
                  {m.label}
                </p>
                <p className="col-start-2 row-span-2 row-start-1 font-display text-5xl font-semibold leading-none tracking-tight tabular-nums md:col-start-1 md:row-span-1 md:row-start-auto">
                  {v.toFixed(1)}
                  <span className="ml-1 text-xl font-medium text-ink-2">{m.unit}</span>
                </p>
                <p className="flex items-center gap-2 text-sm">
                  <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: ZONE_COLOR[zone.tone] }} />
                  {zone.label}
                </p>
                <p className="hidden text-sm text-ink-2 md:block">
                  Antara {Math.min(...values).toFixed(1)} dan {Math.max(...values).toFixed(1)}
                  {m.unit} dalam rentang ini
                </p>
              </div>

              <div className="md:col-start-1 md:row-start-1">
                <Strip metric={m} values={values} sel={sel} scrubbing={scrubbing} onSelect={setActive} />
              </div>
            </div>
          );
        })}

        <div className="grid md:grid-cols-[minmax(0,1fr)_13rem] md:gap-x-8">
          <div className="flex justify-between pr-10 text-xs tabular-nums text-ink-2">
            {[0, Math.floor((n - 1) / 2), n - 1].map((i) => (
              <span key={i}>{fmtTime(times[i])}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
