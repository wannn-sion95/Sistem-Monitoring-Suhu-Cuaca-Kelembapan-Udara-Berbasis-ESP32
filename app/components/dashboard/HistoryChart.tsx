"use client";

import { useEffect, useRef, useState } from "react";
import { Info } from "lucide-react";
import { WeatherData } from "@/types/weather";
import { METRICS, Metric, ZONE_COLOR, fmtTime, zoneOf } from "./metrics";

const RANGES = [
  { label: "2 menit", n: 24 },
  { label: "5 menit", n: 60 },
] as const;

function makeMock(): WeatherData[] {
  const now = Date.now();
  return Array.from({ length: 60 }, (_, i) => ({
    suhu: 29 + Math.sin(i * 0.12) * 3.2 + Math.sin(i * 0.9) * 0.3,
    kelembapan: 58 + Math.cos(i * 0.1) * 14 + Math.sin(i * 0.7) * 1.2,
    cahaya: 55 + Math.sin(i * 0.08) * 32 + Math.cos(i * 0.8) * 2,
    timestamp: new Date(now - (59 - i) * 5000).toISOString(),
  }));
}

function domainOf(m: Metric, values: number[]): [number, number] {
  if (!m.dynamic) return m.domain;
  const lo0 = Math.floor(Math.min(...values) - 1);
  const hi0 = Math.ceil(Math.max(...values) + 1);
  const span = Math.max(hi0 - lo0, 12);
  const lo = Math.floor(lo0 - (span - (hi0 - lo0)) / 2);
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

function Chart({
  m,
  values,
  times,
  sel,
  scrubbing,
  onSelect,
}: {
  m: Metric;
  values: number[];
  times: string[];
  sel: number;
  scrubbing: boolean;
  onSelect: (i: number | null) => void;
}) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const narrow = w < 560;
  const H = narrow ? 240 : 340;
  const pad = { l: 40, t: 10, b: 30, r: narrow ? 18 : 124 };
  const n = values.length;
  const [lo, hi] = domainOf(m, values);
  const plotW = Math.max(w - pad.l - pad.r, 10);
  const plotH = H - pad.t - pad.b;
  const step = n > 1 ? plotW / (n - 1) : 0;
  const x = (i: number) => pad.l + i * step;
  const y = (v: number) => pad.t + (1 - (Math.min(Math.max(v, lo), hi) - lo) / (hi - lo)) * plotH;

  const line = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const ticks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);

  // Pita zona + keterangan di kolom kanan (di luar area garis)
  let from = lo;
  let prevTo: number | null = null;
  const bands = m.zones.flatMap((z) => {
    const to = Math.min(z.to, hi);
    const lower = prevTo;
    prevTo = z.to;
    const top = y(to);
    const bottom = y(from);
    const visible = to > from;
    from = Math.max(from, to);
    if (!visible) return [];
    const range =
      lower === null ? `di bawah ${z.to}` : z.to === Infinity ? `${lower} ke atas` : `${lower} sampai ${z.to}`;
    return [{ ...z, top, bottom, range }];
  });

  return (
    <div
      ref={ref}
      className="w-full"
      tabIndex={0}
      role="group"
      aria-label={`Grafik ${m.label.toLowerCase()}. Tekan panah kiri atau kanan untuk memilih pembacaan.`}
      onKeyDown={(e) => {
        const next: Record<string, number> = {
          ArrowLeft: Math.max(sel - 1, 0),
          ArrowRight: Math.min(sel + 1, n - 1),
          Home: 0,
          End: n - 1,
        };
        if (e.key in next) {
          e.preventDefault();
          onSelect(next[e.key]);
        }
      }}
      onBlur={() => onSelect(null)}
    >
      {w > 0 && (
        <svg
          width={w}
          height={H}
          className="block"
          style={{ touchAction: "pan-y" }}
          onPointerMove={(e) => {
            if (n < 2) return;
            const left = e.currentTarget.getBoundingClientRect().left;
            onSelect(Math.min(Math.max(Math.round((e.clientX - left - pad.l) / step), 0), n - 1));
          }}
          onPointerLeave={() => onSelect(null)}
        >
          {bands.map((b) => (
            <rect
              key={b.label}
              x={pad.l}
              width={plotW}
              y={b.top}
              height={Math.max(b.bottom - b.top, 0)}
              fill={ZONE_COLOR[b.tone]}
              opacity={0.15}
            />
          ))}

          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={pad.l + plotW} y1={y(t)} y2={y(t)} style={{ stroke: "var(--color-line)" }} />
              <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="12" style={{ fill: "var(--color-ink-2)" }}>
                {Math.round(t)}
              </text>
            </g>
          ))}

          {!narrow &&
            bands.map((b) => {
              const h = b.bottom - b.top;
              if (h < 16) return null;
              const cy = (b.top + b.bottom) / 2;
              const x0 = pad.l + plotW + 14;
              return (
                <g key={`g-${b.label}`}>
                  <rect x={x0 - 8} y={b.top + 1} width={3} height={Math.max(h - 2, 0)} rx={1.5} fill={ZONE_COLOR[b.tone]} />
                  <text x={x0} y={h >= 34 ? cy - 2 : cy + 4} fontSize="13" fontWeight="600" style={{ fill: "var(--color-ink)" }}>
                    {b.label}
                  </text>
                  {h >= 34 && (
                    <text x={x0} y={cy + 14} fontSize="11" style={{ fill: "var(--color-ink-2)" }}>
                      {b.range}
                    </text>
                  )}
                </g>
              );
            })}

          <path d={line} fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: m.color }} />

          {scrubbing && (
            <line x1={x(sel)} x2={x(sel)} y1={pad.t} y2={pad.t + plotH} strokeWidth="1.5" style={{ stroke: "var(--color-ink)" }} />
          )}
          <circle cx={x(sel)} cy={y(values[sel])} r="5.5" strokeWidth="3" style={{ fill: "var(--color-surface)", stroke: m.color }} />

          {[0, Math.floor((n - 1) / 2), n - 1].map((idx, k) => (
            <text
              key={idx}
              x={x(idx)}
              y={H - 8}
              fontSize="12"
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

export default function HistoryChart({ history, isLoading }: { history: WeatherData[]; isLoading: boolean }) {
  const [metricKey, setMetricKey] = useState<string>(METRICS[0].key);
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
    return <div className="h-[34rem] animate-pulse rounded-3xl bg-line/60" aria-busy="true" />;
  }

  const m = METRICS.find((x) => x.key === metricKey) ?? METRICS[0];
  const values = rows.map((r) => r[m.key] ?? 0);
  const times = rows.map((r) => r.timestamp);
  const sel = Math.min(active ?? n - 1, n - 1);
  const zone = zoneOf(m, values[sel]);
    const f = (v: number) => `${v.toFixed(1)}${m.unit}`;

  return (
    <section aria-labelledby="riwayat-heading" className="rounded-3xl border border-line bg-surface p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="riwayat-heading" className="font-display text-2xl font-semibold tracking-tight">
          Riwayat pembacaan
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <div role="tablist" aria-label="Pilih sensor" className="flex rounded-full border border-line bg-surface p-1">
            {METRICS.map((x) => (
              <button
                key={x.key}
                role="tab"
                aria-selected={x.key === m.key}
                onClick={() => setMetricKey(x.key)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  x.key === m.key ? "bg-ink text-white" : "text-ink-2 hover:text-ink"
                }`}
              >
                <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: x.color }} />
                {x.key === "suhu" ? "Suhu" : x.key === "kelembapan" ? "Kelembapan" : "Cahaya"}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Rentang waktu" className="flex rounded-full border border-line bg-surface p-1">
            {RANGES.map((r) => (
              <button
                key={r.n}
                aria-pressed={range === r.n}
                onClick={() => setRange(r.n)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  range === r.n ? "bg-ink text-white" : "text-ink-2 hover:text-ink"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isDemo && (
        <p className="mt-4 inline-flex items-center gap-2 text-sm text-ink-2">
          <Info className="h-4 w-4 shrink-0" aria-hidden />
          Menampilkan data contoh sampai pembacaan dari alat masuk.
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-baseline gap-x-5 gap-y-1">
        <p className="font-display text-5xl font-semibold leading-none tabular-nums" style={{ color: m.color }}>
          {f(values[sel])}
        </p>
        <p className="flex items-center gap-2 text-lg font-semibold">
          <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: ZONE_COLOR[zone.tone] }} />
          {zone.label}
        </p>
        <p className="text-base text-ink-2">
          {active === null ? "terbaru, pukul" : "pukul"}{" "}
          <span className="font-semibold tabular-nums text-ink">{fmtTime(times[sel])}</span>
        </p>
      </div>

      <div className="mt-4">
        <Chart m={m} values={values} times={times} sel={sel} scrubbing={active !== null} onSelect={setActive} />
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[22rem] text-left text-base">
          <caption className="pb-2 text-left text-sm text-ink-2">
            Ringkasan {rows.length} pembacaan terakhir
          </caption>
          <thead>
            <tr className="border-b border-line text-sm text-ink-2">
              <th scope="col" className="py-2 pr-4 font-medium">Sensor</th>
              <th scope="col" className="py-2 pr-4 font-medium">Terendah</th>
              <th scope="col" className="py-2 pr-4 font-medium">Rata-rata</th>
              <th scope="col" className="py-2 font-medium">Tertinggi</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {METRICS.map((x) => {
              const v = rows.map((r) => r[x.key] ?? 0);
              const fx = (n: number) => `${n.toFixed(1)}${x.unit}`;
              return (
                <tr key={x.key} className="border-b border-line last:border-0">
                  <th scope="row" className="py-2.5 pr-4 font-semibold">
                    <span className="flex items-center gap-2">
                      <span aria-hidden className="h-[3px] w-4 rounded-full" style={{ background: x.color }} />
                      {x.short}
                    </span>
                  </th>
                  <td className="py-2.5 pr-4">{fx(Math.min(...v))}</td>
                  <td className="py-2.5 pr-4">{fx(v.reduce((a, c) => a + c, 0) / v.length)}</td>
                  <td className="py-2.5">{fx(Math.max(...v))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
