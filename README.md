<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0B132B,30:1C2541,60:3A506B,100:5BC0BE&height=260&section=header&text=ERK%20Group&fontSize=62&fontColor=ffffff&fontAlignY=36&desc=Tambak%20Garam%20IoT%20Dashboard&descAlignY=58&descSize=22&descColor=5BC0BE" width="100%" alt="Header Banner" />
</p>

<div align="center">

# Tambak Garam IoT Dashboard

*Smart Monitoring Dashboard for Salt Farm Environment*

Dashboard real-time untuk pemantauan kondisi mikro-iklim tambak garam berbasis sensor IoT ESP32. Didesain dengan arsitektur modern Glassmorphism & Deep Ocean Theme.

[![Next.js](https://img.shields.io/badge/Next.js_14+-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![Go](https://img.shields.io/badge/Go_Backend-00ADD8?style=for-the-badge&logo=go&logoColor=white)](https://go.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![ESP32](https://img.shields.io/badge/ESP32_IoT-00C896?style=for-the-badge&logo=espressif&logoColor=white)](#)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](#)

</div>

---

## Preview System

<p align="center">
  <img src="https://github.com/user-attachments/assets/af6697e9-374d-4b56-a0ba-1e4743438f77" width="90%" alt="Dashboard Preview" />
</p>

---

## Fitur Utama

- **Real-Time Monitoring**: Polling data telemetry sensor otomatis setiap 5 detik.
- **Visualisasi Data**: Circular gauge untuk suhu, wave meter untuk kelembapan, serta chart riwayat analitik.
- **Glassmorphism UI**: Antarmuka Bento Grid bertema Deep Ocean dengan aksen glowing.
- **Sistem Logika Otomatis**: Menghitung status kelayakan tambak secara akurat dari data sensor.
- **Optimasi Performa**: Dilengkapi skeleton loading & sistem retry otomatis saat koneksi backend bermasalah.

---

## Algoritma Status Tambak

Kondisi tambak ditentukan menggunakan kalkulasi variabel berikut:

| Kondisi Sensor | Status Dashboard | Deskripsi Tindakan |
| :--- | :---: | :--- |
| `Suhu >= 32°C` AND `Kelembaban <= 50%` | **OPTIMAL** | Kondisi ideal untuk pembentukan kristal garam |
| `Suhu < 26°C` OR `Kelembaban >= 75%` | **KRITIS** | Potensi hujan / kelembapan tinggi |
| *Lainnya* | **STABIL** | Kondisi pemeliharaan normal |

---

## Tech Stack

| Layer | Teknologi |
| :--- | :--- |
| **Frontend** | Next.js 14+ (App Router), TypeScript, Tailwind CSS |
| **Animation & Icons** | Framer Motion, Lucide React |
| **Backend API** | Go (Golang) Microservice |
| **Hardware & Network** | ESP32 Sensor Suite, Ngrok Tunneling |

---

## Panduan Instalasi

### 1. Clone & Dependencies

```bash
# Clone repository
git clone [https://github.com/wannn-sion95/Sistem-Monitoring-Suhu-Cuaca-Kelembapan-Udara-Berbasis-ESP32.git](https://github.com/wannn-sion95/Sistem-Monitoring-Suhu-Cuaca-Kelembapan-Udara-Berbasis-ESP32.git)
cd Sistem-Monitoring-Suhu-Cuaca-Kelembapan-Udara-Berbasis-ESP32

# Install dependencies
npm install
