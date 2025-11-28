import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import React from "react";
import SearchBar from "./SearchBar";
import NavbarClient from "./NavbarClient";
import UserDropdown from "./UserDropdown";
import HamburgerMenu from "./Hamburger";

const Navbar = async () => {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    let userRole = null;
    if (user) {
        const { data: userData, error: roleError } = await supabase
        .from("user")
        .select("role")
        .eq("id", user.id)
        .single();
        if (!roleError) userRole = userData?.role;
    }
    const isAdmin = !!(user && userRole === "admin");

    const { data: allAnimeData } = await supabase
        .from("anime")
        .select("id, name, slug")
        .order("name");

    return (
        <nav className="sticky top-0 z-50 bg-[#1e1e1e] border-b border-muted w-full flex items-center px-4 md:px-6 shadow-md">
            <div className="flex w-full items-center justify-between h-16 gap-x-4 md:gap-x-8"> {/* Kurangi gap-x di mobile */}
                
                {/* PERBAIKAN 1: Tambahkan min-w-0 agar flex item bisa mengecil */}
                <div className="flex items-center gap-x-4 flex-1 min-w-0">
                    <Link href="/" className="text-xl font-bold text-foreground whitespace-nowrap hidden md:block">
                        HimaList
                    </Link>
                    
                    {/* PERBAIKAN 2: Ubah max-w-sm menjadi w-full di mobile, dan max-w-sm di sm ke atas */}
                    {/* Ini mencegah search bar lebih lebar dari layar HP */}
                    <div className="w-full sm:max-w-sm"> 
                        <SearchBar allAnime={allAnimeData || []} />
                    </div>
                </div>

                <NavbarClient isAdmin={isAdmin} />

                <div className="flex items-center gap-3 shrink-0"> {/* Tambahkan shrink-0 agar tombol login/hamburger tidak tergencet */}
                    <HamburgerMenu isAdmin={isAdmin} />
                    {!user ? (
                        <Link href="/login">
                            <div className="bg-secondary text-foreground text-sm px-4 py-2 rounded hover:bg-secondary-hover whitespace-nowrap">
                                Login
                            </div>
                        </Link>
                    ) : (
                        <UserDropdown email={user?.email ?? ""} username={user?.user_metadata?.username} />
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;