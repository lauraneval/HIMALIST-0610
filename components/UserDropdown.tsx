// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor icon UserCircle dari lucide-react
import { UserCircle } from "lucide-react";
// Mengimpor komponen Button
import { Button } from "./ui/button";
// Mengimpor komponen DropdownMenu dan sub-komponennya
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
// Mengimpor komponen Link dari Next.js
import Link from "next/link";
// Mengimpor komponen Logout
import Logout from "./Logout";

// Interface untuk props UserDropdown
interface UserDropdownProps {
    email: string;
    username: string;
}

// Komponen UserDropdown untuk menu user di navbar
export default function UserDropdown({ email, username }: UserDropdownProps) {
    // Render komponen
    return (
        // Wrapper DropdownMenu
        <DropdownMenu>
        {/* Trigger untuk membuka dropdown */}
        <DropdownMenuTrigger asChild>
            <Button
            variant="ghost"
            className="flex items-center gap-2 px-3 py-2 rounded-full hover:bg-neutral-800"
            >
                {/* Menampilkan username */}
                <span className="text-sm font-medium text-foreground">
                    {username}
                </span>
                {/* Icon user profile */}
                <UserCircle className="h-10 w-10 text-muted-foreground hover:text-foreground transition-colors hidden md:block" />
            </Button>
        </DropdownMenuTrigger>

        {/* Konten Dropdown */}
        <DropdownMenuContent
            className="w-56 bg-[#2a2a2a] border-neutral-700 text-white"
            align="end"
        >
            {/* Label Dropdown dengan info user */}
            <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">Signed in as</p>
                <p className="text-xs leading-none text-muted-foreground truncate">
                {email}
                </p>
            </div>
            </DropdownMenuLabel>

            {/* Separator */}
            <DropdownMenuSeparator className="bg-neutral-700" />

            {/* Menu Item: Profile */}
            <DropdownMenuItem className="cursor-pointer hover:bg-neutral-700 focus:bg-neutral-700">
            <Link href="/profile" className="w-full block">
                Profile
            </Link>
            </DropdownMenuItem>

            {/* Menu Item: Preference */}
            <DropdownMenuItem className="cursor-pointer hover:bg-neutral-700 focus:bg-neutral-700">
            <Link href="/preferences" className="w-full block">
                Preference
            </Link>
            </DropdownMenuItem>

            {/* Menu Item: Watchlist */}
            <DropdownMenuItem className="cursor-pointer hover:bg-neutral-700 focus:bg-neutral-700">
            <Link href="/watchlist" className="w-full block">
                Watchlist
            </Link>
            </DropdownMenuItem>

            {/* Separator */}
            <DropdownMenuSeparator className="bg-neutral-700" />

            {/* Menu Item: Logout (menggunakan komponen Logout) */}
            <DropdownMenuItem asChild className="p-0">
            <Logout />
            </DropdownMenuItem>
        </DropdownMenuContent>
        {/* Menutup DropdownMenu */}
        </DropdownMenu>
    // Menutup return
    );
// Menutup fungsi UserDropdown
}
