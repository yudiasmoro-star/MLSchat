import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

// Tipografi berkelas: serif elegan (Fraunces) untuk judul,
// sans bersih & netral (Inter) untuk teks.
const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MLSchat — obrolan yang benar-benar milikmu",
  description:
    "Ruang percakapan terenkripsi untuk teman dekat dan komunitas kecil. Daftar tanpa nomor HP.",
};

export const viewport: Viewport = {
  themeColor: "#0e0f0d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
