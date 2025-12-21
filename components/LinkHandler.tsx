// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor hook usePathname dari next/navigation
import { usePathname } from 'next/navigation';
// Mengimpor hook useEffect dari React
import { useEffect } from 'react';

// Komponen untuk menangani klik link dan scroll behavior
export default function LinkHandler({ children }: { children: React.ReactNode }) {
    // Mendapatkan pathname saat ini
    const pathname = usePathname();

    // Effect untuk menangani event click pada link
    useEffect(() => {
        // Fungsi handler click
        const handleClick = (event: MouseEvent) => {
            // Cari elemen <a> terdekat dari elemen yang diklik
            const link = (event.target as Element)?.closest('a');

            // Jika elemen link ditemukan
            if (link) {
                // Ambil atribut href
                const href = link.getAttribute('href');
                // Jika href ada
                if (href) {
                    try {
                        // Buat URL absolut dari href untuk perbandingan yang andal
                        const linkUrl = new URL(href, window.location.origin);
                        
                        // Bandingkan pathname link dengan pathname saat ini
                        if (linkUrl.pathname === pathname && linkUrl.search === "" && linkUrl.hash === "") { 
                             // Hanya scroll jika path sama PERSIS (tanpa query/hash baru)
                            
                            // Cegah navigasi default (yang tidak akan melakukan apa-apa)
                            event.preventDefault(); 
                            
                            // Scroll ke atas dengan animasi smooth
                            window.scrollTo({
                                top: 0,
                                behavior: 'smooth'
                            });
                        // Menutup blok if pathname
                        }
                    // Menutup blok try
                    } catch (e) {
                        // Log error jika parsing URL gagal
                        console.error("Could not parse link href:", href, e);
                    // Menutup blok catch
                    }
                // Menutup blok if href
                }
            // Menutup blok if link
            }
        // Menutup fungsi handleClick
        };

        // Tambahkan listener ke document
        document.addEventListener('click', handleClick);

        // Cleanup: Hapus listener saat komponen unmount
        return () => {
            document.removeEventListener('click', handleClick);
        };
    // Dependency array: jalankan ulang jika pathname berubah
    }, [pathname]); // Pasang ulang listener jika pathname berubah

    // Render children seperti biasa
    return <>{children}</>; 
// Menutup fungsi LinkHandler
}