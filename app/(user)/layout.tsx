import NavbarUser from "@/components/NavbarUser";
import UserNav from "@/components/UserNav";
import { SidebarProvider } from "@/components/SidebarContext"; // Impor Provider
import React from "react";

export default function UserLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    return (
        // Bungkus seluruh layout user dengan Provider
        <SidebarProvider> 
            <div className="min-h-screen bg-[#1e1e1e] flex flex-col">
                <NavbarUser />
                <div className="flex flex-1 flex-col md:flex-row py-8 px-4 md:px-8 gap-8 text-foreground max-w-7xl mx-auto w-full relative">
                    {/* UserNav sekarang akan merespons context */}
                    <UserNav /> 
                    <main className="w-full md:flex-1 min-w-0">
                        {children}
                    </main>
                </div>
            </div>
        </SidebarProvider>
    );
}