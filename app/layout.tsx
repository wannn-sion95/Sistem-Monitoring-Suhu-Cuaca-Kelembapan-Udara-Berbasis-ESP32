import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ERK Group | IoT Monitoring",
  description: "Sistem Pemantauan Tambak Garam Real-time",
};

export const viewport: Viewport = {
  themeColor: "#09090B",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="dark">
      <body className="antialiased bg-[#09090B] text-[#FAFAFA]">
        {children}
      </body>
    </html>
  );
}
