import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import LinkHandler from "@/components/LinkHandler";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HimaList – Your Anime Tracker",
  description: "Track, manage, and discover anime easily.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <LinkHandler>
          <div className="mx-auto max-w-screen-lg min-h-screen flex flex-col">
            {children}
          </div>
        </LinkHandler>
      </body>
    </html>
  );
}
