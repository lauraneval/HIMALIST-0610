// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor hooks React
import { useEffect, useState } from "react";
// Mengimpor hooks navigasi Next.js
import { usePathname } from "next/navigation";
import Link from "next/link";
// Mengimpor komponen Button
import { Button } from "@/components/ui/button";
// Mengimpor icons dari lucide-react
import { UserCircle, Settings, ListVideo, Edit, X } from "lucide-react";
// Mengimpor supabase client
import { createClient } from "@/utils/supabase/client";
// Mengimpor tipe User dari supabase
import { User } from "@supabase/supabase-js";
// Mengimpor utility clsx
import clsx from "clsx";
// Mengimpor context sidebar
import { useSidebar } from "./SidebarContext"; // Impor context

// Komponen UserNav untuk sidebar navigasi user (profile, preferences, dll)
export default function UserNav() {
    // Hook untuk mendapatkan path URL saat ini
    const pathname = usePathname();
    // State untuk menyimpan data user
    const [user, setUser] = useState<User | null>(null);
    // State untuk status loading
    const [isLoading, setIsLoading] = useState(true);
    
    // Ambil state dan fungsi dari context sidebar
    const { isOpen, closeSidebar } = useSidebar(); 

    // Effect untuk mengambil data user saat mount
    useEffect(() => {
        // Fungsi fetch user
        const fetchUser = async () => {
            // Buat supabase client
            const supabase = createClient();
            // Ambil user saat ini
            const { data: { user: currentUser } } = await supabase.auth.getUser();
            // Set state user
            setUser(currentUser);
            // Matikan loading
            setIsLoading(false);
        };
        // Jalankan fetchUser
        fetchUser();
    }, []);

    // Definisi item navigasi
    const navItems = [
        { href: "/profile", label: "Edit Profile", icon: Edit },
        { href: "/preferences", label: "My Preferences", icon: Settings },
        { href: "/watchlist", label: "Watched List", icon: ListVideo },
        { href: "/setting", label: "Account Settings", icon: Settings },
    ];

    // Render komponen
    return (
        <>
            {/* Overlay Hitam (Hanya Mobile saat sidebar terbuka) */}
            {isOpen && (
                <button
                    className="fixed inset-0 bg-black/50 z-40 md:hidden"
                    onClick={closeSidebar}
                />
            )}

            {/* Sidebar Container */}
            <aside className={clsx(
                // Styling sidebar: fixed di mobile, static di desktop, dll
                "fixed md:static top-0 left-0 h-full z-40 w-64 bg-[#1e1e1e] md:bg-transparent border-r md:border-none border-muted transition-transform duration-300 ease-in-out p-6 md:p-0",
                // Logika visibilitas:
                // Mobile: Translate berdasarkan isOpen (-translate-x-full = sembunyi)
                // Desktop: Selalu tampil (translate-x-0)
                isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
            )}>
                {/* Tombol Close (Hanya Mobile) */}
                <div className="flex justify-end mb-4 md:hidden">
                    <Button variant="ghost" size="icon" onClick={closeSidebar}>
                        <X size={24} />
                    </Button>
                </div>

                {/* Bagian Header Profile User */}
                <div className="flex flex-col items-center mb-8">
                    {/* Avatar Placeholder */}
                    <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4 border-2 border-neutral-600">
                        <UserCircle className="w-16 h-16 text-muted-foreground" />
                    </div>
                    {/* Username Display */}
                    <h2 className="text-xl font-semibold text-foreground text-center break-all">
                        {/* Tampilkan loading, username metadata, email prefix, atau default */}
                        {isLoading ? "Loading..." : user?.user_metadata?.username || user?.email?.split('@')[0] || 'User Profile'}
                    </h2>
                </div>

                {/* Navigasi Link */}
                <nav className="flex flex-col gap-y-2">
                    {navItems.map((item) => {
                        // Cek apakah item aktif berdasarkan pathname
                        const isActive = pathname === item.href;
                        return (
                            // Link navigasi
                            <Link key={item.href} href={item.href} passHref className="w-full" onClick={closeSidebar}> {/* Tutup sidebar saat link diklik */}
                                <Button
                                    // Variant button tergantung status aktif
                                    variant={isActive ? "secondary" : "ghost"}
                                    className={clsx(
                                        "w-full justify-start text-left rounded-md py-3 h-auto",
                                        isActive
                                            ? "bg-[#2a2a2a] text-foreground hover:bg-neutral-700 border border-secondary"
                                            : "text-neutral-300 hover:bg-neutral-700 hover:text-foreground"
                                    )}
                                    // Disable tombol jika sedang aktif (opsional)
                                    disabled={isActive}
                                >
                                    {/* Icon Item */}
                                    <item.icon
                                        className={clsx(
                                            "mr-2 h-4 w-4 flex-shrink-0",
                                            isActive && "text-secondary"
                                        )}
                                    /> 
                                    {/* Label Item */}
                                    <span className="truncate">{item.label}</span>
                                </Button>
                            </Link>
                        );
                    })}
                </nav>
            {/* Menutup Sidebar Container */}
            </aside>
        </>
    // Menutup return
    );
// Menutup fungsi UserNav
}