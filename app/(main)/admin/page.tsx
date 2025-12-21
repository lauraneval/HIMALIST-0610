// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor Link dari Next.js untuk navigasi
import Link from "next/link";

// Halaman Dashboard Admin (halaman index /admin)
export default function AdminPage(){
    // Render halaman
    return(
        // Container dengan flexbox
        <div className="flex items-center gap-x-5">
            {/* Link ke halaman manajemen Anime */}
            <Link href="/admin/anime">Anime</Link>
            {/* Link ke halaman manajemen Studio */}
            <Link href="/admin/studio">Studio</Link>
            {/* Link ke halaman manajemen Genre */}
            <Link href="/admin/genre">Genre</Link>
        </div>
    // Menutup return
    )
// Menutup fungsi AdminPage
}