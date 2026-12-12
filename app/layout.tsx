import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ERK Group · Tambak Garam IoT",
  description: "Dashboard pemantauan kondisi cuaca tambak garam",
};

export const viewport: Viewport = {
  themeColor: "#edf2f3",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="bg-paper text-ink antialiased">
        <a
          href="#utama"
          className="sr-only rounded-lg bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60]"
        >
          Lewati ke konten
        </a>
        {children}
      </body>
    </html>
  );
}
