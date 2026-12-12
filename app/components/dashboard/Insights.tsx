"use client";

import { WeatherData } from "@/types/weather";
import {
  METRICS,
  SUPPORT_WORD,
  ZONE_COLOR,
  dewPoint,
  fmtTime,
  supportOverall,
  zoneEvents,
  zoneOf,
} from "./metrics";

const card = "rounded-3xl border border-line bg-surface p-6";

function Meter({ score }: { score: number }) {
  return (
    <span className="flex gap-1" aria-hidden>
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className="h-2.5 w-6 rounded-full"
          style={{ background: i <= score ? ZONE_COLOR.good : "var(--color-line)" }}
        />
      ))}
    </span>
  );
}

export default function Insights({
  data,
  history,
  isLoading,
}: {
  data: WeatherData | null;
  history: WeatherData[];
  isLoading: boolean;
}) {
  if (isLoading || !data) {
    return <div className="h-[34rem] animate-pulse rounded-3xl bg-line/60" aria-busy="true" />;
  }

  const rows = METRICS.map((m) => {
    const z = zoneOf(m, data[m.key]);
    return { m, z };
  });
  const total = rows.reduce((a, r) => a + r.z.support, 0);
  const overall = supportOverall(total);

  const dew = dewPoint(data.suhu, data.kelembapan);
  const gap = data.suhu - dew;
  const dewNote =
    gap < 3
      ? "Suhu hampir menyentuh titik embun. Uap mudah mengembun dan penguapan terhambat."
      : gap < 6
        ? "Udara cukup jenuh. Penguapan berjalan tapi tidak maksimal."
        : "Udara jauh dari jenuh. Penguapan tidak terhambat embun.";

  const events = zoneEvents(history.slice(-60)).slice(0, 5);

  return (
    <aside className="flex flex-col gap-4" aria-label="Informasi tambahan">
      <section className={card} aria-labelledby="dukungan-heading">
        <h2 id="dukungan-heading" className="font-display text-xl font-semibold">
          Dukungan penjemuran
        </h2>
        <p className="mt-1 text-sm text-ink-2">Perkiraan kasar dari zona tiga sensor.</p>
        <p className="mt-4 font-display text-5xl font-semibold leading-none tracking-tight">{overall}</p>
        <ul className="mt-5 divide-y divide-line">
          {rows.map(({ m, z }) => (
            <li key={m.key} className="flex items-center justify-between gap-3 py-3">
              <span className="font-semibold">{m.short}</span>
              <span className="flex items-center gap-3">
                <Meter score={z.support} />
                <span className="w-24 text-right text-sm font-semibold">{SUPPORT_WORD[z.support]}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className={card} aria-labelledby="embun-heading">
        <h2 id="embun-heading" className="font-display text-xl font-semibold">
          Titik embun
        </h2>
        <p className="mt-3 font-display text-4xl font-semibold leading-none tabular-nums">
          {dew.toFixed(1)}
          <span className="ml-1 text-xl font-medium text-ink-2">°C</span>
        </p>
        <p className="mt-2 text-sm text-ink-2">
          Selisih dengan suhu udara <span className="font-semibold text-ink">{gap.toFixed(1)}°C</span>
        </p>
        <p className="mt-3 text-base leading-snug">{dewNote}</p>
      </section>

      <section className={card} aria-labelledby="kejadian-heading">
        <h2 id="kejadian-heading" className="font-display text-xl font-semibold">
          Perubahan zona terbaru
        </h2>
        {events.length === 0 ? (
          <p className="mt-3 text-base text-ink-2">Belum ada sensor yang pindah zona dalam 5 menit terakhir.</p>
        ) : (
          <ol className="mt-3 space-y-3">
            {events.map((e, i) => (
              <li key={`${e.time}-${e.metric.key}-${i}`} className="flex gap-3">
                <span
                  aria-hidden
                  className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
                  style={{ background: ZONE_COLOR[e.to.tone] }}
                />
                <p className="text-base leading-snug">
                  <span className="font-semibold">{e.metric.short}</span> pindah dari {e.from.label.toLowerCase()} ke{" "}
                  <span className="font-semibold">{e.to.label.toLowerCase()}</span>
                  <span className="block text-sm tabular-nums text-ink-2">pukul {fmtTime(e.time)}</span>
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </aside>
  );
}
