import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ERK Group · Tambak Garam",
  description: "Pemantauan kondisi cuaca tambak garam · real-time",
};

export const viewport: Viewport = {
  themeColor: "#FAF6EE",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="dotted-bg">{children}</body>
    </html>
  );
}
