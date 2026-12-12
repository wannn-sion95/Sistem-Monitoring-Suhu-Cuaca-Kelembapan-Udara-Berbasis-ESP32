import type { WeatherData } from "@/types/weather";

export type Key = "suhu" | "kelembapan" | "cahaya";
export type ZoneTone = "cool" | "good" | "warm" | "hot" | "gray";

export interface Zone {
  /** batas atas zona (eksklusif) */
  to: number;
  label: string;
  tone: ZoneTone;
  /** kalimat singkat untuk petani */
  note: string;
  /** dukungan terhadap penjemuran garam: 0 menghambat … 3 sangat baik */
  support: 0 | 1 | 2 | 3;
}

export interface Metric {
  key: Key;
  label: string;
  short: string;
  unit: string;
  color: string;
  zones: Zone[];
  /** rentang skala pada bar zona */
  gauge: [number, number];
  /** rentang tetap pada grafik; suhu mengikuti data (lihat HistoryChart) */
  domain: [number, number];
  dynamic?: boolean;
}

export const ZONE_COLOR: Record<ZoneTone, string> = {
  cool: "#5f9fcf",
  good: "#2f9e72",
  warm: "#d9a02b",
  hot: "#d9614a",
  gray: "#94a9ae",
};

export const METRICS: Metric[] = [
  {
    key: "suhu",
    label: "Suhu udara",
    short: "Suhu",
    unit: "°C",
    color: "var(--color-temp)",
    gauge: [15, 45],
    domain: [20, 40],
    dynamic: true,
    zones: [
      { to: 28, label: "Sejuk", tone: "cool", support: 1, note: "Penguapan lambat karena suhu di bawah 28°C." },
      { to: 35, label: "Hangat", tone: "warm", support: 2, note: "Suhu baik, penguapan berjalan lancar." },
      { to: Infinity, label: "Panas", tone: "hot", support: 3, note: "Suhu tinggi, penguapan paling cepat." },
    ],
  },
  {
    key: "kelembapan",
    label: "Kelembapan udara",
    short: "Kelembapan",
    unit: "%",
    color: "var(--color-humid)",
    gauge: [0, 100],
    domain: [0, 100],
    zones: [
      { to: 40, label: "Kering", tone: "warm", support: 3, note: "Udara kering, penguapan cepat." },
      { to: 60, label: "Normal", tone: "good", support: 2, note: "Kelembapan wajar untuk penjemuran." },
      { to: 75, label: "Lembab", tone: "cool", support: 1, note: "Udara lembab, penguapan mulai melambat." },
      { to: Infinity, label: "Sangat lembab", tone: "hot", support: 0, note: "Udara sangat lembab, penguapan terhambat." },
    ],
  },
  {
    key: "cahaya",
    label: "Intensitas cahaya",
    short: "Cahaya",
    unit: "%",
    color: "var(--color-light)",
    gauge: [0, 100],
    domain: [0, 100],
    zones: [
      { to: 20, label: "Mendung", tone: "gray", support: 0, note: "Matahari tertutup, pengeringan lambat." },
      { to: 40, label: "Redup", tone: "cool", support: 1, note: "Cahaya kurang, pengeringan belum optimal." },
      { to: 70, label: "Cerah", tone: "good", support: 2, note: "Cahaya cukup untuk penjemuran." },
      { to: Infinity, label: "Sangat terik", tone: "warm", support: 3, note: "Matahari terik, pengeringan paling cepat." },
    ],
  },
];

export function zoneOf(m: Metric, v: number): Zone {
  return m.zones.find((z) => v < z.to) ?? m.zones[m.zones.length - 1];
}

export function fmtTime(iso?: string) {
  if (!iso) return "--:--:--";
  return new Date(iso)
    .toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .replace(/\./g, ":");
}

export type Reading = Pick<WeatherData, Key>;

/* ── Turunan informasi ─────────────────────────────────────────────────── */

export const SUPPORT_WORD = ["Menghambat", "Kurang", "Cukup", "Sangat baik"] as const;

export function supportOverall(total: number) {
  return total >= 7 ? "Tinggi" : total >= 4 ? "Sedang" : "Rendah";
}

/** Titik embun (rumus Magnus). Suhu udara & kelembapan relatif -> °C */
export function dewPoint(t: number, rh: number) {
  const a = 17.62;
  const b = 243.12;
  const g = Math.log(Math.max(rh, 1) / 100) + (a * t) / (b + t);
  return (b * g) / (a - g);
}

/** Kemiringan tren per menit (regresi linear pada ~1 menit terakhir). null bila data kurang. */
export function slopePerMinute(rows: WeatherData[], key: Key, count = 12): number | null {
  const r = rows.slice(-count);
  if (r.length < 4) return null;
  const t0 = new Date(r[0].timestamp).getTime();
  const xs = r.map((d) => (new Date(d.timestamp).getTime() - t0) / 60000);
  const ys = r.map((d) => d[key]);
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  let num = 0;
  let den = 0;
  xs.forEach((x, i) => {
    num += (x - mx) * (ys[i] - my);
    den += (x - mx) ** 2;
  });
  return den === 0 ? null : num / den;
}

export interface ZoneEvent {
  time: string;
  metric: Metric;
  to: Zone;
  from: Zone;
}

/** Kapan sebuah sensor pindah zona, terbaru di atas */
export function zoneEvents(rows: WeatherData[]): ZoneEvent[] {
  const out: ZoneEvent[] = [];
  if (rows.length < 2) return out;
  for (const m of METRICS) {
    let prev = zoneOf(m, rows[0][m.key]);
    for (let i = 1; i < rows.length; i++) {
      const z = zoneOf(m, rows[i][m.key]);
      if (z.label !== prev.label) {
        out.push({ time: rows[i].timestamp, metric: m, from: prev, to: z });
        prev = z;
      }
    }
  }
  return out.sort((a, b) => (a.time < b.time ? 1 : -1));
}
