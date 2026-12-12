"use client";

import { useEffect, useRef, useState } from "react";
import { Info } from "lucide-react";
import { WeatherData } from "@/types/weather";

interface AnalyticsCardProps {
  history: WeatherData[];
}

type MetricKey = "suhu" | "kelembapan" | "cahaya";

interface Metric {
  label: string;
  unit: string;
  color: string;
  fixed?: [number, number];
  threshold: { value: number; label: string };
}

const METRICS: Record<MetricKey, Metric> = {
  suhu: {
    label: "Suhu",
    unit: "°C",
    color: "var(--color-temp)",
    threshold: { value: 35, label: "Panas dari 35°C" },
  },
  kelembapan: {
    label: "Kelembapan",
    unit: "%",
    color: "var(--color-humid)",
    fixed: [0, 100],
    threshold: { value: 75, label: "Sangat lembab dari 75%" },
  },
  cahaya: {
    label: "Cahaya",
    unit: "%",
    color: "var(--color-light)",
    fixed: [0, 100],
    threshold: { value: 70, label: "Terik dari 70%" },
  },
};

const KEYS = Object.keys(METRICS) as MetricKey[];

function makeMock(): WeatherData[] {
  const now = Date.now();
  return Array.from({ length: 20 }, (_, i) => ({
    suhu: 28 + Math.sin(i * 0.4) * 6 + Math.random() * 2,
    kelembapan: 55 + Math.cos(i * 0.3) * 18 + Math.random() * 4,
    cahaya: 40 + Math.sin(i * 0.2) * 50 + Math.random() * 10,
    timestamp: new Date(now - (19 - i) * 5000).toISOString(),
  }));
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

function domainOf(values: number[], m: Metric): [number, number] {
  if (m.fixed) return m.fixed;
  const lo = Math.floor(Math.min(...values) - 1);
  const span = Math.max(Math.ceil(Math.max(...values) + 1) - lo, 8);
  return [lo, lo + Math.ceil(span / 4) * 4];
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

/* ── Grafik garis dengan penelusuran ──────────────────────────────────── */

function LineChart({
  values,
  times,
  metric,
  selected,
  onSelect,
}: {
  values: number[];
  times: string[];
  metric: Metric;
  selected: number;
  onSelect: (i: number | null) => void;
}) {
  const [wrapRef, w] = useWidth<HTMLDivElement>();
  const n = values.length;
  const H = w < 520 ? 210 : 270;
  const pad = { l: 40, r: 12, t: 14, b: 28 };
  const plotW = Math.max(w - pad.l - pad.r, 10);
  const plotH = H - pad.t - pad.b;
  const [lo, hi] = domainOf(values, metric);
  const step = n > 1 ? plotW / (n - 1) : 0;
  const x = (i: number) => pad.l + i * step;
  const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * plotH;

  const line = values
    .map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)
    .join(" ");
  const area = `${line} L${x(n - 1).toFixed(1)} ${pad.t + plotH} L${x(0).toFixed(1)} ${pad.t + plotH} Z`;
  const ticks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
  const showThreshold =
    metric.threshold.value > lo && metric.threshold.value < hi;
  const labelIdx = [0, Math.floor((n - 1) / 2), n - 1];

  const pick = (clientX: number, left: number) => {
    if (n < 2) return;
    const i = Math.round((clientX - left - pad.l) / step);
    onSelect(Math.min(Math.max(i, 0), n - 1));
  };

  const onKey = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = {
      ArrowLeft: Math.max(selected - 1, 0),
      ArrowRight: Math.min(selected + 1, n - 1),
      Home: 0,
      End: n - 1,
    };
    if (e.key in map) {
      e.preventDefault();
      onSelect(map[e.key]);
    }
  };

  return (
    <div
      ref={wrapRef}
      className="w-full"
      tabIndex={0}
      role="group"
      aria-label="Grafik riwayat. Tekan panah kiri atau kanan untuk memilih pembacaan."
      onKeyDown={onKey}
      onBlur={() => onSelect(null)}
    >
      {w > 0 && (
        <svg
          width={w}
          height={H}
          style={{ touchAction: "pan-y", display: "block" }}
          onPointerMove={(e) =>
            pick(e.clientX, e.currentTarget.getBoundingClientRect().left)
          }
          onPointerLeave={() => onSelect(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={pad.l}
                x2={w - pad.r}
                y1={y(t)}
                y2={y(t)}
                style={{ stroke: "var(--color-line)" }}
              />
              <text
                x={pad.l - 8}
                y={y(t) + 4}
                textAnchor="end"
                fontSize="11"
                style={{ fill: "var(--color-ink-2)" }}
              >
                {Math.round(t)}
              </text>
            </g>
          ))}

          {showThreshold && (
            <g>
              <line
                x1={pad.l}
                x2={w - pad.r}
                y1={y(metric.threshold.value)}
                y2={y(metric.threshold.value)}
                strokeDasharray="5 4"
                strokeWidth="1.5"
                style={{ stroke: "var(--color-ink-2)" }}
              />
              <text
                x={w - pad.r}
                y={y(metric.threshold.value) - 6}
                textAnchor="end"
                fontSize="11"
                fontWeight="600"
                style={{ fill: "var(--color-ink-2)" }}
              >
                {metric.threshold.label}
              </text>
            </g>
          )}

          <path d={area} style={{ fill: metric.color, opacity: 0.1 }} />
          <path
            d={line}
            fill="none"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            style={{ stroke: metric.color }}
          />

          <line
            x1={x(selected)}
            x2={x(selected)}
            y1={pad.t}
            y2={pad.t + plotH}
            strokeWidth="1.5"
            style={{ stroke: "var(--color-ink)" }}
          />
          <circle
            cx={x(selected)}
            cy={y(values[selected])}
            r="5"
            strokeWidth="2.5"
            style={{ fill: "var(--color-surface)", stroke: metric.color }}
          />

          {labelIdx.map((idx, k) => (
            <text
              key={k}
              x={x(idx)}
              y={H - 8}
              fontSize="11"
              textAnchor={k === 0 ? "start" : k === 1 ? "middle" : "end"}
              style={{ fill: "var(--color-ink-2)" }}
            >
              {fmtTime(times[idx])}
            </text>
          ))}
        </svg>
      )}
    </div>
  );
}

/* ── Kartu riwayat ────────────────────────────────────────────────────── */

export default function AnalyticsCard({ history }: AnalyticsCardProps) {
  const [key, setKey] = useState<MetricKey>("suhu");
  const [active, setActive] = useState<number | null>(null);
  const [mock, setMock] = useState<WeatherData[]>([]);

  const isDemo = history.length < 3;

  useEffect(() => {
    if (isDemo && mock.length === 0) setMock(makeMock());
  }, [isDemo, mock.length]);

  const rows = isDemo ? mock : history.slice(-20);

  if (rows.length < 2) {
    return (
      <div className="h-96 animate-pulse rounded-3xl border border-line bg-surface" />
    );
  }

  const m = METRICS[key];
  const values = rows.map((r) => r[key] ?? 0);
  const times = rows.map((r) => r.timestamp);
  const sel = Math.min(active ?? values.length - 1, values.length - 1);

  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const fmt = (v: number) => `${v.toFixed(1)}${m.unit}`;

  return (
    <section
      aria-labelledby="riwayat-heading"
      className="rounded-3xl border border-line bg-surface p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2
            id="riwayat-heading"
            className="font-display text-2xl font-semibold tracking-tight"
          >
            Riwayat sensor
          </h2>
          <p className="mt-1 text-sm text-ink-2">
            {rows.length} pembacaan terakhir. Data masuk tiap 5 detik.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Pilih sensor"
          className="flex rounded-full border border-line bg-paper p-1"
        >
          {KEYS.map((k) => (
            <button
              key={k}
              role="tab"
              aria-selected={k === key}
              onClick={() => setKey(k)}
              className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                k === key ? "bg-ink text-white" : "text-ink-2 hover:text-ink"
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: METRICS[k].color }}
              />
              {METRICS[k].label}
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

      <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1" aria-live="polite">
        <p
          className="font-display text-5xl font-semibold tabular-nums tracking-tight"
          style={{ color: m.color }}
        >
          {fmt(values[sel])}
        </p>
        <p className="text-base text-ink-2">
          pukul {fmtTime(times[sel])}
          {active === null ? " (terbaru)" : ""}
        </p>
      </div>

      <div className="mt-4">
        <LineChart
          values={values}
          times={times}
          metric={m}
          selected={sel}
          onSelect={setActive}
        />
      </div>

      <dl className="mt-6 grid grid-cols-3 divide-x divide-line rounded-2xl border border-line">
        {[
          ["Rata-rata", fmt(avg)],
          ["Tertinggi", fmt(max)],
          ["Terendah", fmt(min)],
        ].map(([term, val]) => (
          <div key={term} className="px-4 py-3">
            <dt className="text-sm text-ink-2">{term}</dt>
            <dd className="font-display text-xl font-semibold tabular-nums sm:text-2xl">
              {val}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
