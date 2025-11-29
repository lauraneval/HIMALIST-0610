"use client";

import { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/client";

/**
 * Custom hook untuk mengelola state autentikasi user
 * @returns Object berisi user, loading state, dan error
 */
export function useAuth() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        const supabase = createClient();
        
        // Fetch user saat pertama kali
        const fetchUser = async () => {
            try {
                const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser();
                if (userError) throw userError;
                setUser(currentUser);
            } catch (err) {
                setError(err instanceof Error ? err : new Error("Failed to fetch user"));
            } finally {
                setLoading(false);
            }
        };

        fetchUser();

        // Listen untuk perubahan auth state
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setUser(session?.user ?? null);
                setLoading(false);
            }
        );

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    return { user, loading, error };
}

