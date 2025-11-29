"use client";

import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import NavbarClient from "./NavbarClient";
import HamburgerMenu from "./Hamburger";
import { Button } from "./ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSidebar } from "./SidebarContext";
import { User } from "@supabase/supabase-js";

const NavbarUser = () => {
    const [user, setUser] = useState<User | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const { toggleSidebar, isOpen } = useSidebar();

    useEffect(() => {
        const fetchData = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);

            if (user) {
                const { data } = await supabase.from("user").select("role").eq("id", user.id).single();
                setIsAdmin(data?.role === "admin");
            }
        };
        fetchData();
    }, []);

    return (
        <nav className="sticky top-0 z-50 bg-[#1e1e1e] border-b border-muted w-full flex items-center px-4 md:px-6 shadow-md h-16">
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
                        {isOpen ? (
                            <ChevronLeft size={24} />  // Tampilkan < saat terbuka
                        ) : (
                            <ChevronRight size={24} /> // Tampilkan > saat tertutup
                        )}
                    </Button>

                    {/* LOGO */}
                    {/* Mobile: Absolute Center */}
                    {/* Desktop: Static Left */}
                    <Link 
                        href="/" 
                        className="text-xl font-bold text-foreground whitespace-nowrap 
                                   absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 
                                   md:static md:transform-none"
                    >
                        HimaList
                    </Link>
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
                            {!user && (
                                <Link href="/login">
                                    <div className="bg-secondary text-foreground text-sm px-4 py-2 rounded hover:bg-secondary-hover">
                                        Login
                                    </div>
                                </Link>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </nav>
    );
};

export default NavbarUser;