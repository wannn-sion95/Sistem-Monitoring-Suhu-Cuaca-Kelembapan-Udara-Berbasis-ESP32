"use client";

import { Sun } from "lucide-react";
import ReadingCell, { Zone } from "./Reading";

interface LightCardProps {
  cahaya: number | null;
  previousCahaya: number | null;
  isLoading: boolean;
  series?: number[];
}

const ZONES: Zone[] = [
  { to: 20, label: "Mendung", tone: "gray" },
  { to: 40, label: "Redup", tone: "cool" },
  { to: 70, label: "Cerah", tone: "good" },
  { to: 100, label: "Sangat terik", tone: "warm" },
];

export default function LightCard({
  cahaya,
  previousCahaya,
  isLoading,
  series = [],
}: LightCardProps) {
  return (
    <ReadingCell
      title="Intensitas cahaya"
      icon={<Sun className="h-5 w-5" aria-hidden />}
      color="var(--color-light)"
      value={cahaya}
      unit="%"
      zones={ZONES}
      min={0}
      max={100}
      delta={
        cahaya !== null && previousCahaya !== null ? cahaya - previousCahaya : null
      }
      deltaEps={0.5}
      series={series}
      isLoading={isLoading}
    />
  );
}
