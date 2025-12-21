// Mengimpor komponen NavbarUser
import NavbarUser from "@/components/NavbarUser";
// Mengimpor komponen UserNav (Sidebar navigasi user)
import UserNav from "@/components/UserNav";
// Mengimpor SidebarProvider dari context
import { SidebarProvider } from "@/components/SidebarContext"; // Impor Provider
// Mengimpor React
import React from "react";

// Layout khusus untuk halaman user (Profile, Settings, Preferences, Watchlist)
export default function UserLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    // Render layout
    return (
        // Bungkus seluruh layout user dengan Provider agar Sidebar bisa diakses
        <SidebarProvider> 
            {/* Container utama dengan min-height screen dan background gelap */}
            <div className="min-h-screen bg-[#1e1e1e] flex flex-col">
                {/* Navbar User di bagian atas */}
                <NavbarUser />
                {/* Container konten dengan flex layout untuk sidebar dan main content */}
                <div className="flex flex-1 flex-col md:flex-row py-8 px-4 md:px-8 gap-8 text-foreground max-w-7xl mx-auto w-full relative">
                    {/* UserNav (Sidebar) yang responsif */}
                    <UserNav /> 
                    {/* Konten utama halaman */}
                    <main className="w-full md:flex-1 min-w-0">
                        {children}
                    </main>
                </div>
            {/* Menutup div utama */}
            </div>
        {/* Menutup SidebarProvider */}
        </SidebarProvider>
    // Menutup return
    );
// Menutup fungsi UserLayout
}