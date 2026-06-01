import { useState, useEffect, useCallback } from "react";
import { WeatherData } from "@/types/weather";

function generateInitialMock(): WeatherData[] {
  const now = Date.now();
  return Array.from({ length: 20 }, (_, i) => {
    const suhu = Number((23 + (i % 3) * 4.5 + Math.random() * 2).toFixed(1));
    const kelembapan = Number(
      (40 + (i % 3) * 15 + Math.random() * 5).toFixed(1),
    );
    // Tambahan: Generate data cahaya awal
    const cahaya = Number((30 + (i % 3) * 25 + Math.random() * 10).toFixed(1));

    return {
      suhu,
      kelembapan,
      cahaya,
      timestamp: new Date(now - (19 - i) * 5000).toISOString(),
    };
  });
}

export function useWeatherData() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [history, setHistory] = useState<WeatherData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const refresh = useCallback(() => {
    setIsLoading(true);
    const initialTimer = setTimeout(() => {
      const initialHistory = generateInitialMock();
      setHistory(initialHistory);
      setData(initialHistory[initialHistory.length - 1]);
      setLastUpdated(new Date());
      setIsLoading(false);
      setIsError(false);
    }, 800);
    return () => clearTimeout(initialTimer);
  }, []);

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      refresh();
    }, 0);

    const interval = setInterval(() => {
      const rollDice = Math.random();
      let suhu = 29.5;
      let kelembapan = 60.0;
      let cahaya = 50.0; // Default transisi

      if (rollDice < 0.33) {
        // OPTIMAL: Panas, Kering, Terik Matahari
        suhu = Number((32.5 + Math.random() * 3).toFixed(1));
        kelembapan = Number((38.0 + Math.random() * 10).toFixed(1));
        cahaya = Number((75.0 + Math.random() * 20).toFixed(1));
      } else if (rollDice < 0.66) {
        // KRITIS: Dingin, Lembab, Mendung Gelap
        suhu = Number((23.0 + Math.random() * 2.5).toFixed(1));
        kelembapan = Number((76.0 + Math.random() * 10).toFixed(1));
        cahaya = Number((15.0 + Math.random() * 15).toFixed(1));
      } else {
        // STABIL: Normal
        suhu = Number((27.0 + Math.random() * 4).toFixed(1));
        kelembapan = Number((52.0 + Math.random() * 15).toFixed(1));
        cahaya = Number((45.0 + Math.random() * 20).toFixed(1));
      }

      const newData: WeatherData = {
        suhu,
        kelembapan,
        cahaya,
        timestamp: new Date().toISOString(),
      };

      setData(newData);
      setLastUpdated(new Date());
      setHistory((prev) => [...prev.slice(-19), newData]);
    }, 5000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [refresh]);

  return { data, history, isLoading, isError, lastUpdated, refresh };
}
