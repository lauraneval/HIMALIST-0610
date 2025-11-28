"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react"; // Tambah useEffect
import clsx from "clsx";
import { Menu, X } from "lucide-react";
import { useSidebar } from "./SidebarContext"; // 1. Impor Context Sidebar

export default function HamburgerMenu({ isAdmin }: { isAdmin: boolean }) {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    
    // 2. Ambil state dan fungsi dari context
    const { isOpen: isSidebarOpen, closeSidebar } = useSidebar();

    // 3. Efek: Jika Sidebar Kiri terbuka, TUTUP Hamburger Kanan
    useEffect(() => {
        if (isSidebarOpen) {
            setOpen(false);
        }
    }, [isSidebarOpen]);

    // 4. Handler saat Hamburger diklik
    const toggleHamburger = () => {
        if (!open) {
            // Jika mau membuka Hamburger, pastikan Sidebar kiri tertutup dulu
            closeSidebar();
        }
        setOpen(!open);
    };

    return (
        <div className="md:hidden"> {/* Pastikan hanya muncul di mobile */}
            <button onClick={toggleHamburger} className="p-2 text-foreground hover:bg-muted rounded-md">
                {open ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Dropdown Menu Kanan */}
            {open && (
                <div className="absolute top-16 right-0 w-full bg-[#1e1e1e] shadow-xl p-4 flex flex-col gap-3 border-b border-muted z-40 animate-in slide-in-from-top-5">
                    {isAdmin ? (
                        <>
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
            )}
        </div>
    );
}