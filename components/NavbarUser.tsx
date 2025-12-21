// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor createClient untuk supabase client-side
import { createClient } from "@/utils/supabase/client";
// Mengimpor komponen Link dari Next.js
import Link from "next/link";
// Mengimpor React, hook useEffect, dan useState
import React, { useEffect, useState } from "react";
// Mengimpor komponen NavbarClient
import NavbarClient from "./NavbarClient";
// Mengimpor komponen HamburgerMenu
import HamburgerMenu from "./Hamburger";
// Mengimpor komponen Button
import { Button } from "./ui/button";
// Mengimpor ikon ChevronLeft dan ChevronRight
import { ChevronLeft, ChevronRight } from "lucide-react";
// Mengimpor useSidebar context
import { useSidebar } from "./SidebarContext";
// Mengimpor tipe User dari supabase
import { User } from "@supabase/supabase-js";

// Komponen NavbarUser (versi client-side dengan logic auth sendiri)
const NavbarUser = () => {
    // State untuk menyimpan data user
    const [user, setUser] = useState<User | null>(null);
    // State untuk status admin
    const [isAdmin, setIsAdmin] = useState(false);
    // Mengambil toggleSidebar dan status isOpen dari context
    const { toggleSidebar, isOpen } = useSidebar();

    // Effect untuk mengambil data user saat komponen dimuat
    useEffect(() => {
        // Fungsi async untuk fetch data
        const fetchData = async () => {
            // Membuat instance supabase
            const supabase = createClient();
            // Mengambil user saat ini
            const { data: { user } } = await supabase.auth.getUser();
            // Set state user
            setUser(user);

            // Jika user ada
            if (user) {
                // Cek role user di database
                const { data } = await supabase.from("user").select("role").eq("id", user.id).single();
                // Set status admin jika role adalah admin
                setIsAdmin(data?.role === "admin");
            // Menutup blok if user
            }
        // Menutup fungsi fetchData
        };
        // Panggil fungsi fetchData
        fetchData();
    // Dependency array kosong, hanya jalan sekali saat mount
    }, []);

    // Render komponen
    return (
        // Navigasi Bar
        <nav className="sticky top-0 z-50 bg-[#1e1e1e] border-b border-muted w-full flex items-center px-4 md:px-6 shadow-md h-16">
            // Container utama navbar
            <div className="w-full flex items-center justify-between relative">
                
                {/* --- KIRI: Toggle Sidebar (Mobile) & Logo --- */}
                <div className="flex items-center gap-4">
                    {/* Toggle Sidebar (Mobile Only) */}
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={toggleSidebar}
                        className="md:hidden text-foreground hover:bg-muted"
                    >
                        {/* Tampilkan ikon sesuai status isOpen */}
                        {isOpen ? (
                            <ChevronLeft size={24} />  // Tampilkan < saat terbuka
                        ) : (
                            <ChevronRight size={24} /> // Tampilkan > saat tertutup
                        // Menutup blok kondisi isOpen
                        )}
                    {/* Menutup Button */}
                    </Button>

                    {/* LOGO APLIKASI */}
                    {/* Mobile: Absolute Center */}
                    {/* Desktop: Static Left */}
                    <Link 
                        href="/" 
                        className="text-xl font-bold text-foreground whitespace-nowrap 
                                   absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 
                                   md:static md:transform-none"
                    >
                        HimaList
                    {/* Menutup Link Logo */}
                    </Link>
                {/* Menutup div kiri */}
                </div>

                {/* --- KANAN: Menu Desktop + Auth --- */}
                <div className="flex items-center gap-6"> {/* Tambah gap agar tidak terlalu mepet */}
                    
                    {/* Menu Desktop: NavbarClient */}
                    {/* Pindahkan ke sini dan beri margin right (mr) jika perlu */}
                    <div className="hidden md:block">
                        <NavbarClient isAdmin={isAdmin} />
                    </div>

                    {/* Auth & Hamburger */}
                    <div className="flex items-center gap-3">
                        {/* Hamburger Menu (Mobile Only) */}
                        <HamburgerMenu isAdmin={isAdmin} />

                        {/* Login / User (Desktop Only) */}
                        <div className="hidden md:flex items-center">
                            {/* Jika user belum login */}
                            {!user && (
                                <Link href="/login">
                                    <div className="bg-secondary text-foreground text-sm px-4 py-2 rounded hover:bg-secondary-hover">
                                        Login
                                    </div>
                                </Link>
                            // Menutup blok kondisi user
                            )}
                        // Menutup div login desktop
                        </div>
                    // Menutup div auth & hamburger
                    </div>
                // Menutup div kanan
                </div>

            // Menutup container utama
            </div>
        // Menutup nav
        </nav>
    // Menutup return
    );
// Menutup fungsi NavbarUser
};

// Ekspor komponen NavbarUser sebagai default
export default NavbarUser;