export interface WeatherData {
  suhu: number;
  kelembapan: number;
  cahaya: number; 
  timestamp: string;
}

export interface StatusConfig {
  type: "OPTIMAL" | "KRITIS" | "STABIL";
  label: string;
  sublabel: string;
  instruction: string;
  textClass: string;
  borderClass: string;
  bgClass: string;
  iconColor: string;
}

export const TEMP_RANGE = { min: 10, max: 50 };

// Logika di-update untuk membaca intensitas cahaya (LDR)
export function getStatus(
  suhu: number,
  kelembapan: number,
  cahaya: number,
): StatusConfig {
  // Jika suhu panas, kelembapan rendah, dan matahari terik (> 70%)
  if (suhu >= 32.0 && kelembapan <= 50.0 && cahaya >= 70.0) {
    return {
      type: "OPTIMAL",
      label: "SIAP PANEN",
      sublabel: "Cuaca terik & kering.",
      instruction: "Lanjutkan penjemuran. Matahari sangat terik.",
      textClass: "text-green-700",
      borderClass: "border-green-200",
      bgClass: "bg-green-50",
      iconColor: "text-green-600",
    };
  }

  // Jika suhu dingin, udara jenuh, ATAU sangat mendung/gelap (< 20%)
  if (suhu < 26.0 || kelembapan >= 75.0 || cahaya < 20.0) {
    return {
      type: "KRITIS",
      label: "WASPADA CUACA",
      sublabel: "Mendung gelap atau kelembapan tinggi.",
      instruction:
        "TUTUP TERPAL SEKARANG! Potensi hujan atau tidak ada penguapan.",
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
