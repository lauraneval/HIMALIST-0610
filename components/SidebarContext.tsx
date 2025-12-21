// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor React, createContext, useContext, dan useState
import React, { createContext, useContext, useState } from "react";

// Definisi tipe data untuk SidebarContext
type SidebarContextType = {
    // Status apakah sidebar terbuka
    isOpen: boolean;
    // Fungsi untuk toggle (buka/tutup) sidebar
    toggleSidebar: () => void;
    // Fungsi untuk menutup sidebar
    closeSidebar: () => void;
// Menutup tipe SidebarContextType
};

// Membuat Context dengan nilai awal undefined
const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

// Provider komponen untuk SidebarContext
export function SidebarProvider({ children }: { children: React.ReactNode }) {
    // State untuk menyimpan status isOpen
    const [isOpen, setIsOpen] = useState(false);

    // Fungsi untuk mengubah status isOpen menjadi kebalikannya
    const toggleSidebar = () => setIsOpen((prev) => !prev);
    // Fungsi untuk set isOpen menjadi false
    const closeSidebar = () => setIsOpen(false);

    // Render Provider dengan value yang disediakan
    return (
        <SidebarContext.Provider value={{ isOpen, toggleSidebar, closeSidebar }}>
            {children}
        </SidebarContext.Provider>
    // Menutup return
    );
// Menutup fungsi SidebarProvider
}

// Custom hook untuk menggunakan SidebarContext
export function useSidebar() {
    // Menggunakan useContext untuk mengambil value context
    const context = useContext(SidebarContext);
    // Jika context undefined (digunakan di luar provider)
    if (context === undefined) {
        // Kembalikan default value
        return { 
            isOpen: false, 
            toggleSidebar: () => {}, 
            closeSidebar: () => {} 
        };
    // Menutup blok if
    }
    // Kembalikan context value
    return context;
// Menutup fungsi useSidebar
}