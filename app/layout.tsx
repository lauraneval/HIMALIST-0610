// Mengimpor tipe Metadata dari Next.js untuk konfigurasi metadata halaman
import type { Metadata } from "next";
// Mengimpor font Geist dan Geist_Mono dari next/font/google untuk optimasi font
import { Geist, Geist_Mono } from "next/font/google";
// Mengimpor file CSS global
import "./globals.css";
// Mengimpor komponen LinkHandler untuk menangani navigasi link
import LinkHandler from "@/components/LinkHandler";

// Mengkonfigurasi font Geist Sans
const geistSans = Geist({
  // Variabel CSS untuk font
  variable: "--font-geist-sans",
  // Subset karakter yang digunakan
  subsets: ["latin"],
});

// Mengkonfigurasi font Geist Mono
const geistMono = Geist_Mono({
  // Variabel CSS untuk font
  variable: "--font-geist-mono",
  // Subset karakter yang digunakan
  subsets: ["latin"],
});

// Definisi metadata aplikasi
export const metadata: Metadata = {
  // Judul aplikasi
  title: "HimaList – Your Anime Tracker",
  // Deskripsi aplikasi
  description: "Track, manage, and discover anime easily.",
};

// Komponen RootLayout yang membungkus seluruh aplikasi
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Tag html dengan bahasa inggris dan class dark untuk tema gelap
    <html lang="en" className="dark">
      {/* Body dengan class font yang dikonfigurasi dan antialiased */}
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* LinkHandler membungkus konten utama untuk intercept link navigation */}
        <LinkHandler>
          {/* Container utama dengan lebar maksimum dan tinggi minimal layar */}
          <div className="mx-auto max-w-screen-lg min-h-screen flex flex-col">
            {/* Merender children (halaman aktif) */}
            {children}
          </div>
        </LinkHandler>
      </body>
    </html>
  );
}
