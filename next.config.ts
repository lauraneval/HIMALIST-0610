import type { NextConfig } from "next";

// Definisi Content Security Policy (CSP)
// PERBAIKAN: Menambahkan 'connect-src' untuk mengizinkan fetch data ke Supabase
const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data: https://i.imgur.com https://cdn.myanimelist.net https://cdn-eu.anidb.net https://wallpapercave.com https://*.supabase.co;
  font-src 'self';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  upgrade-insecure-requests;
  connect-src 'self' https://*.supabase.co; 
`;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  
  // 1. Fix: Menghilangkan header "X-Powered-By: Next.js" (Low Risk ZAP)
  poweredByHeader: false,

  // Konfigurasi Image Anda yang sudah ada
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.imgur.com" },
      { protocol: "https", hostname: "cdn.myanimelist.net" },
      { protocol: "https", hostname: "cdn-eu.anidb.net" },
      { protocol: "https", hostname: "wallpapercave.com" },
      // Saya tambahkan Supabase juga untuk jaga-jaga jika nanti pakai storage user avatar
      { protocol: "https", hostname: "**.supabase.co" }, 
    ],
  },

  // 2. Menambahkan Security Headers (Medium & Low Risk ZAP)
  async headers() {
    return [
      {
        source: '/:path*', // Terapkan ke semua rute
        headers: [
          {
            // Mencegah serangan Clickjacking
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            // Mencegah browser melakukan MIME-sniffing
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            // Perlindungan XSS dasar
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            // Kontrol informasi referrer
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            // Content Security Policy (Mitigasi XSS & Injection)
            key: 'Content-Security-Policy',
            value: ContentSecurityPolicy.replace(/\n/g, ''), // Menghapus newline agar valid
          },
        ],
      },
    ];
  },
};

export default nextConfig;