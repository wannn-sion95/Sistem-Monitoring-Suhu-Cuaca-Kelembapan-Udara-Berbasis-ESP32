"use client";

import { Thermometer } from "lucide-react";
import { TEMP_RANGE } from "@/types/weather";
import ReadingCell, { Zone } from "./Reading";

interface TemperatureCardProps {
  suhu: number | null;
  previousSuhu: number | null;
  isLoading: boolean;
  series?: number[];
}

const ZONES: Zone[] = [
  { to: 28, label: "Sejuk", tone: "cool" },
  { to: 35, label: "Hangat", tone: "warm" },
  { to: TEMP_RANGE.max, label: "Panas", tone: "hot" },
];

export default function TemperatureCard({
  suhu,
  previousSuhu,
  isLoading,
  series = [],
}: TemperatureCardProps) {
  return (
    <ReadingCell
      title="Suhu udara"
      icon={<Thermometer className="h-5 w-5" aria-hidden />}
      color="var(--color-temp)"
      value={suhu}
      unit="°C"
      zones={ZONES}
      min={TEMP_RANGE.min}
      max={TEMP_RANGE.max}
      delta={suhu !== null && previousSuhu !== null ? suhu - previousSuhu : null}
      deltaEps={0.1}
      series={series}
      isLoading={isLoading}
    />
  );
}
