// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor hook useState dan useEffect dari React
import { useState, useEffect } from "react"; 
// Mengimpor ikon Menu dan X dari lucide-react
import { Menu, X } from "lucide-react";
// Mengimpor komponen Link dari Next.js
import Link from "next/link";
// Mengimpor hook usePathname dari next/navigation
import { usePathname } from "next/navigation";
// Mengimpor utility clsx untuk kelas CSS kondisional
import clsx from "clsx";
// Mengimpor komponen SidebarContext
import { useSidebar } from "./SidebarContext"; 

// Mendefinisikan interface props untuk Hamburger
interface HamburgerProps {
    // Status apakah user adalah admin
    isAdmin: boolean;
// Menutup interface props
}

// Komponen Hamburger menu untuk navigasi mobile
export default function HamburgerMenu({ isAdmin }: HamburgerProps) {
    // State untuk mengontrol visibilitas menu
    const [open, setOpen] = useState(false);
    // Mendapatkan path URL saat ini
    const pathname = usePathname();

    // Mengambil state dan fungsi dari context
    const { isOpen: isSidebarOpen, closeSidebar } = useSidebar();

    // Efek: Jika Sidebar Kiri terbuka, TUTUP Hamburger Kanan
    useEffect(() => {
        if (isSidebarOpen) {
            setOpen(false);
        }
    }, [isSidebarOpen]);

    // Fungsi untuk toggle menu buka/tutup
    const toggleHamburger = () => {
        if (!open) {
            // Jika mau membuka Hamburger, pastikan Sidebar kiri tertutup dulu
            closeSidebar();
        }
        setOpen(!open);
    };

    // Render komponen
    return (
        // Wrapper div, hanya tampil di layar kecil (hidden di md ke atas)
        <div className="md:hidden"> 
            // Tombol hamburger
            <button 
                onClick={toggleHamburger} 
                className="p-2 text-foreground hover:bg-muted rounded-md"
                aria-label="Toggle menu"
            >
                {/* Tampilkan ikon X jika terbuka, ikon Menu jika tertutup */}
                {open ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Menu dropdown jika isOpen true */}
            {open && (
                <div className="absolute top-16 right-0 w-full bg-[#1e1e1e] shadow-xl p-4 flex flex-col gap-3 border-b border-muted z-40 animate-in slide-in-from-top-5">
                    // Navigasi menu
                    {isAdmin ? (
                        <>
                            {/* Link ke halaman Dashboard */}
                            <Link 
                                href="/"
                                onClick={() => setOpen(false)}
                                className={clsx(
                                    "py-2 transition-colors border-b",
                                    pathname === "/"
                                        ? "text-foreground font-semibold border-secondary border-b-2"
                                        : "hover:text-foreground border-transparent text-muted-foreground"
                                )}
                            >
                                Dashboard
                            </Link>

                            {/* Link ke halaman Anime */}
                            <Link 
                                href="/admin/anime"
                                onClick={() => setOpen(false)}
                                className={clsx(
                                    "py-2 transition-colors border-b",
                                    pathname.startsWith("/admin/anime")
                                        ? "text-foreground font-semibold border-secondary border-b-2"
                                        : "hover:text-foreground border-transparent text-muted-foreground"
                                )}
                            >
                                Anime
                            </Link>
                            {/* ... link admin lainnya ... */}
                             <Link
                                href="/admin/studio"
                                onClick={() => setOpen(false)}
                                className={clsx(
                                    "py-2 transition-colors border-b",
                                    pathname.startsWith("/admin/studio")
                                        ? "text-foreground font-semibold border-secondary border-b-2"
                                        : "hover:text-foreground border-transparent text-muted-foreground"
                                )}
                            >
                                Studio
                            </Link>
                             <Link
                                href="/admin/genre"
                                onClick={() => setOpen(false)}
                                className={clsx(
                                    "py-2 transition-colors border-b",
                                    pathname.startsWith("/admin/genre")
                                        ? "text-foreground font-semibold border-secondary border-b-2"
                                        : "hover:text-foreground border-transparent text-muted-foreground"
                                )}
                            >
                                Genre
                            </Link>
                        </>
                    ) : (
                        <>
                            {/* Link ke halaman Home */}
                            <Link 
                                href="/"
                                onClick={() => setOpen(false)}
                                className={clsx(
                                    "py-2 transition-colors border-b",
                                    pathname === "/"
                                        ? "text-foreground font-semibold border-secondary border-b-2"
                                        : "hover:text-foreground border-transparent text-muted-foreground"
                                )}
                            >
                                Home
                            </Link>

                            {/* Link ke halaman Gallery */}
                            <Link 
                                href="/gallery"
                                onClick={() => setOpen(false)}
                                className={clsx(
                                    "py-2 transition-colors border-b",
                                    pathname.startsWith("/gallery")
                                        ? "text-foreground font-semibold border-secondary border-b-2"
                                        : "hover:text-foreground border-transparent text-muted-foreground"
                                )}
                            >
                                Gallery
                            </Link>
                        </>
                    )}
                </div>
            // Menutup blok isOpen
            )}
        </div>
    // Menutup return
    );
// Menutup fungsi Hamburger
}