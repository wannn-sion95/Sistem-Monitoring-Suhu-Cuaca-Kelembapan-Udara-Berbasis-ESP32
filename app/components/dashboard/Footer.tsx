"use client";

import { Waves, ArrowUpRight } from "lucide-react";

const GithubIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.02c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A4.8 4.8 0 0 0 8 18v4" />
  </svg>
);

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-10 border-t border-slate-200/90 bg-white px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex flex-col items-center gap-1 sm:items-start">
          <div className="flex items-center gap-2">
            <Waves className="h-4 w-4 text-sky-600" />
            <span className="text-sm font-extrabold tracking-tight text-slate-900">
              ERK Group
            </span>
            <span className="font-mono-data text-[10px] font-semibold text-slate-400">
              · ESP32 Telemetry
            </span>
          </div>
          <p className="text-center text-xs text-slate-500 sm:text-left">
            © {year} ERK Group · Tugas Akhir Praktikum Mikroprosesor & Antarmuka
          </p>
        </div>

        <a
          href="https://github.com/wannn-sion95/Sistem-Monitoring-Suhu-Cuaca-Kelembapan-Udara-Berbasis-ESP32"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
        >
          <GithubIcon className="h-3.5 w-3.5" />
          <span>Repositori GitHub</span>
          <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
        </a>
      </div>
    </footer>
  );
}
