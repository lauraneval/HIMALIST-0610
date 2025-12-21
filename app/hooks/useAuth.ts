// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor useState dan useEffect dari React
import { useState, useEffect } from "react";
// Mengimpor tipe User dari Supabase
import { User } from "@supabase/supabase-js";
// Mengimpor client Supabase
import { createClient } from "@/utils/supabase/client";

/**
 * Custom hook untuk mengelola state autentikasi user
 * @returns Object berisi user, loading state, dan error
 */
// Hook useAuth
export function useAuth() {
    // State untuk menyimpan data user
    const [user, setUser] = useState<User | null>(null);
    // State untuk status loading
    const [loading, setLoading] = useState<boolean>(true);
    // State untuk menyimpan error
    const [error, setError] = useState<Error | null>(null);

    // Effect yang berjalan saat mount
    useEffect(() => {
        // Membuat instance supabase client
        const supabase = createClient();
        
        // Fetch user saat pertama kali
        const fetchUser = async () => {
            try {
                // Ambil data user
                const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser();
                // Jika error, lempar exception
                if (userError) throw userError;
                // Set user state
                setUser(currentUser);
            } catch (err) {
                // Set error state
                setError(err instanceof Error ? err : new Error("Failed to fetch user"));
            } finally {
                // Set loading false
                setLoading(false);
            }
        };

        // Panggil fungsi fetchUser
        fetchUser();

        // Listen untuk perubahan auth state (login/logout/refresh)
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                // Update user state berdasarkan sesi
                setUser(session?.user ?? null);
                // Pastikan loading false
                setLoading(false);
            }
        );

        // Cleanup subscription saat unmount
        return () => {
            subscription.unsubscribe();
        };
    }, []);

    // Kembalikan state
    return { user, loading, error };
}

