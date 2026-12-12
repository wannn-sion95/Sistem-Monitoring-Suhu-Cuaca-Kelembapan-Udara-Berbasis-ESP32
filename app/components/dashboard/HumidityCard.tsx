"use client";

import { Droplets } from "lucide-react";
import ReadingCell, { Zone } from "./Reading";

interface HumidityCardProps {
  kelembapan: number | null;
  previouskelembapan: number | null;
  isLoading: boolean;
  series?: number[];
}

const ZONES: Zone[] = [
  { to: 40, label: "Kering", tone: "warm" },
  { to: 60, label: "Normal", tone: "good" },
  { to: 75, label: "Lembab", tone: "cool" },
  { to: 100, label: "Sangat lembab", tone: "hot" },
];

export default function HumidityCard({
  kelembapan,
  previouskelembapan,
  isLoading,
  series = [],
}: HumidityCardProps) {
  return (
    <ReadingCell
      title="Kelembapan udara"
      icon={<Droplets className="h-5 w-5" aria-hidden />}
      color="var(--color-humid)"
      value={kelembapan}
      unit="%"
      zones={ZONES}
      min={0}
      max={100}
      delta={
        kelembapan !== null && previouskelembapan !== null
          ? kelembapan - previouskelembapan
          : null
      }
      deltaEps={0.5}
      series={series}
      isLoading={isLoading}
    />
  );
}
