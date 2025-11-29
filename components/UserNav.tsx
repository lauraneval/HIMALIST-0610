"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { UserCircle, Settings, ListVideo, Edit, X } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";
import clsx from "clsx";
import { useSidebar } from "./SidebarContext"; // Impor context

export default function UserNav() {
    const pathname = usePathname();
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    
    // Ambil state dan fungsi dari context
    const { isOpen, closeSidebar } = useSidebar(); 

    useEffect(() => {
        const fetchUser = async () => {
            const supabase = createClient();
            const { data: { user: currentUser } } = await supabase.auth.getUser();
            setUser(currentUser);
            setIsLoading(false);
        };
        fetchUser();
    }, []);

    const navItems = [
        { href: "/profile", label: "Edit Profile", icon: Edit },
        { href: "/preferences", label: "My Preferences", icon: Settings },
        { href: "/watchlist", label: "Watched List", icon: ListVideo },
        { href: "/setting", label: "Account Settings", icon: Settings },
    ];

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

                <div className="flex flex-col items-center mb-8">
                    <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4 border-2 border-neutral-600">
                        <UserCircle className="w-16 h-16 text-muted-foreground" />
                    </div>
                    <h2 className="text-xl font-semibold text-foreground text-center break-all">
                        {isLoading ? "Loading..." : user?.user_metadata?.username || user?.email?.split('@')[0] || 'User Profile'}
                    </h2>
                </div>

                <nav className="flex flex-col gap-y-2">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link key={item.href} href={item.href} passHref className="w-full" onClick={closeSidebar}> {/* Tutup sidebar saat link diklik */}
                                <Button
                                    variant={isActive ? "secondary" : "ghost"}
                                    className={clsx(
                                        "w-full justify-start text-left rounded-md py-3 h-auto",
                                        isActive
                                            ? "bg-[#2a2a2a] text-foreground hover:bg-neutral-700 border border-secondary"
                                            : "text-neutral-300 hover:bg-neutral-700 hover:text-foreground"
                                    )}
                                    disabled={isActive}
                                >
                                    <item.icon
                                        className={clsx(
                                            "mr-2 h-4 w-4 flex-shrink-0",
                                            isActive && "text-secondary"
                                        )}
                                    /> 
                                    <span className="truncate">{item.label}</span>
                                </Button>
                            </Link>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
}