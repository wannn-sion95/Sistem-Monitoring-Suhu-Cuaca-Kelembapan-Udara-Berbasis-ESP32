export interface WeatherData {
  suhu: number;
  kelembapan: number;
  timestamp: string;
}

export interface StatusConfig {
  type: "OPTIMAL" | "KRITIS" | "STABIL";
  label: string;
  sublabel: string;
  instruction: string; // Teks instruksi langsung ke petani
  textClass: string;
  borderClass: string;
  bgClass: string;
  iconColor: string;
}

export const TEMP_RANGE = { min: 10, max: 50 };

export function getStatus(suhu: number, kelembapan: number): StatusConfig {
  if (suhu >= 32.0 && kelembapan <= 50.0) {
    return {
      type: "OPTIMAL",
      label: "SIAP PANEN",
      sublabel: "Cuaca terik & kering.",
      instruction: "Lanjutkan penjemuran. Cuaca sangat mendukung.",
      textClass: "text-green-700",
      borderClass: "border-green-200",
      bgClass: "bg-green-50",
      iconColor: "text-green-600",
    };
  }

  if (suhu < 26.0 || kelembapan >= 75.0) {
    return {
      type: "KRITIS",
      label: "WASPADA HUJAN",
      sublabel: "Suhu dingin/udara sangat lembab.",
      instruction: "TUTUP TERPAL SEKARANG! Potensi hujan turun.",
      textClass: "text-red-700",
      borderClass: "border-red-200",
      bgClass: "bg-red-50",
      iconColor: "text-red-600",
    };
  }

  return {
    type: "STABIL",
    label: "NORMAL",
    sublabel: "Kondisi transisi.",
    instruction: "Pantau berkala. Belum ada tindakan khusus.",
    textClass: "text-orange-700",
    borderClass: "border-orange-200",
    bgClass: "bg-orange-50",
    iconColor: "text-orange-600",
  };
}
