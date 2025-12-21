// Mengimpor fungsi createClient untuk server component
import { createClient } from "@/utils/supabase/server";
// Mengimpor komponen Link dari Next.js
import Link from "next/link";
// Mengimpor React
import React from "react";
// Mengimpor komponen SearchBar
import SearchBar from "./SearchBar";
// Mengimpor komponen NavbarClient
import NavbarClient from "./NavbarClient";
// Mengimpor komponen UserDropdown
import UserDropdown from "./UserDropdown";
// Mengimpor komponen HamburgerMenu
import HamburgerMenu from "./Hamburger";

// Komponen Navbar (Server Component)
const Navbar = async () => {
    // Membuat instance supabase client server-side
    const supabase = await createClient();
    // Mengambil data user yang sedang login
    const { data: { user } } = await supabase.auth.getUser();

    // Inisialisasi variabel userRole
    let userRole = null;
    // Jika ada user yang login
    if (user) {
        // Ambil data role user dari tabel 'user'
        const { data: userData, error: roleError } = await supabase
        .from("user")
        .select("role")
        .eq("id", user.id)
        .single();
        // Jika tidak ada error, set userRole
        if (!roleError) userRole = userData?.role;
    // Menutup blok if user
    }
    // Cek apakah user adalah admin
    const isAdmin = !!(user && userRole === "admin");

    // Mengambil data semua anime untuk search bar
    const { data: allAnimeData } = await supabase
        .from("anime")
        .select("id, name, slug")
        .order("name");

    // Render komponen
    return (
        // Element Navigasi utama
        <nav className="sticky top-0 z-50 bg-[#1e1e1e] border-b border-muted w-full flex items-center px-4 md:px-6 shadow-md">
            // Container flex untuk konten navbar
            <div className="flex w-full items-center justify-between h-16 gap-x-4 md:gap-x-8"> {/* Kurangi gap-x di mobile */}
                
                {/* PERBAIKAN 1: Tambahkan min-w-0 agar flex item bisa mengecil */}
                {/* Bagian Kiri: Logo dan Search Bar */}
                <div className="flex items-center gap-x-4 flex-1 min-w-0">
                    // Logo Aplikasi (Link ke Home)
                    <Link href="/" className="text-xl font-bold text-foreground whitespace-nowrap hidden md:block">
                        HimaList
                    </Link>
                    
                    {/* PERBAIKAN 2: Ubah max-w-sm menjadi w-full di mobile, dan max-w-sm di sm ke atas */}
                    {/* Ini mencegah search bar lebih lebar dari layar HP */}
                    // Wrapper untuk Search Bar
                    <div className="w-full sm:max-w-sm"> 
                        {/* Komponen SearchBar dengan data anime */}
                        <SearchBar allAnime={allAnimeData || []} />
                    </div>
                // Menutup div bagian kiri
                </div>

                {/* Komponen NavbarClient untuk menu navigasi yang butuh interaksi client */}
                <NavbarClient isAdmin={isAdmin} />

                {/* Bagian Kanan: Auth dan Hamburger */}
                <div className="flex items-center gap-3 shrink-0"> {/* Tambahkan shrink-0 agar tombol login/hamburger tidak tergencet */}
                    {/* Cek jika user belum login */}
                    {!user ? (
                        // Tombol Login
                        <Link href="/login">
                            <div className="bg-secondary text-foreground text-sm px-4 py-2 rounded hover:bg-secondary-hover whitespace-nowrap">
                                Login
                            </div>
                        </Link>
                    // Jika user sudah login
                    ) : (
                        // Tampilkan Dropdown User
                        <UserDropdown email={user?.email ?? ""} username={user?.user_metadata?.username} />
                    // Menutup blok kondisi user
                    )}
                    {/* Komponen Hamburger Menu untuk mobile */}
                    <HamburgerMenu isAdmin={isAdmin} />
                // Menutup div bagian kanan
                </div>
            // Menutup container flex utama
            </div>
        // Menutup nav
        </nav>
    // Menutup return
    );
// Menutup fungsi Navbar
};

// Ekspor komponen Navbar sebagai default
export default Navbar;