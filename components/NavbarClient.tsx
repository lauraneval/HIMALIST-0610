// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor komponen Link dari Next.js
import Link from "next/link";
// Mengimpor hook usePathname dari next/navigation
import { usePathname } from "next/navigation";
// Mengimpor utility clsx untuk kelas CSS kondisional
import clsx from "clsx";

// Komponen NavbarClient untuk menu navigasi desktop yang membutuhkan akses pathname
export default function NavbarClient({ isAdmin }: { isAdmin: boolean }) {
    // Mendapatkan path URL saat ini
    const pathname = usePathname();

    // Render komponen
    return (
        // Container menu navigasi (hanya tampil di layar sm ke atas)
        <div className="hidden sm:flex items-center gap-x-5 text-sm font-medium text-muted-foreground">
            {/* Cek apakah user adalah admin */}
            {isAdmin ? (
                // Menu Navigasi untuk Admin
                <>
                {/* Link ke Dashboard Admin */}
                <Link
                    href="/"
                    className={clsx(
                    "pb-1 transition-colors",
                    // Highlight aktif jika pathname adalah root
                    pathname === "/"
                        ? "text-foreground font-semibold border-b-2 border-secondary"
                        : "hover:text-foreground"
                    )}
                >
                    Dashboard
                </Link>
                {/* Link ke Manajemen Anime */}
                <Link
                    href="/admin/anime"
                    className={clsx(
                    "pb-1 transition-colors",
                    // Highlight aktif jika pathname diawali /admin/anime
                    pathname.startsWith("/admin/anime")
                        ? "text-foreground font-semibold border-b-2 border-secondary"
                        : "hover:text-foreground"
                    )}
                >
                    Anime
                </Link>
                {/* Link ke Manajemen Studio */}
                <Link
                    href="/admin/studio"
                    className={clsx(
                    "pb-1 transition-colors",
                    // Highlight aktif jika pathname diawali /admin/studio
                    pathname.startsWith("/admin/studio")
                        ? "text-foreground font-semibold border-b-2 border-secondary"
                        : "hover:text-foreground"
                    )}
                >
                    Studio
                </Link>
                {/* Link ke Manajemen Genre */}
                <Link
                    href="/admin/genre"
                    className={clsx(
                    "pb-1 transition-colors",
                    // Highlight aktif jika pathname diawali /admin/genre
                    pathname.startsWith("/admin/genre")
                        ? "text-foreground font-semibold border-b-2 border-secondary"
                        : "hover:text-foreground"
                    )}
                >
                    Genre
                </Link>
                {/* Menutup fragment admin */}
                </>
            // Jika user bukan admin (User biasa atau Guest)
            ) : (
                // Menu Navigasi untuk User/Guest
                <>
                {/* Link ke Home */}
                <Link
                    href="/"
                    className={clsx(
                    "pb-1 transition-colors",
                    // Highlight aktif jika pathname adalah root
                    pathname === "/" ? "text-foreground font-semibold" : "hover:text-foreground"
                    )}
                >
                    Home
                </Link>
                {/* Link ke Gallery */}
                <Link
                    href="/gallery"
                    className={clsx(
                    "pb-1 transition-colors",
                    // Highlight aktif jika pathname diawali /gallery
                    pathname.startsWith("/gallery")
                        ? "text-foreground font-semibold"
                        : "hover:text-foreground"
                    )}
                >
                    Gallery
                </Link>
                {/* Menutup fragment user */}
                </>
            // Menutup blok if-else isAdmin
            )}
        // Menutup div container
        </div>
    // Menutup return
    );
// Menutup fungsi NavbarClient
}
