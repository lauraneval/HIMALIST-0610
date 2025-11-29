"use server";

import { createClient } from "@/utils/supabase/server";
import { createClient as createServerAdmin } from "@supabase/supabase-js";

/**
 * Memeriksa apakah user yang sedang login adalah admin
 * @returns Object berisi status dan data user jika admin, atau error message
 */
export async function requireAdmin() {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user || !user.email) {
        return {
            success: false,
            error: "You must login first",
            user: null,
            supabase: null,
        } as const;
    }

    const { data: userData, error: roleError } = await supabase
        .from("user")
        .select("role")
        .eq("email", user.email)
        .single();

    if (roleError || userData?.role !== 'admin') {
        return {
            success: false,
            error: "Access denied, only admins can perform this action",
            user: null,
            supabase: null,
        } as const;
    }

    return {
        success: true,
        error: null,
        user: userData,
        supabase,
    } as const;
}

/**
 * Membuat Supabase admin client untuk operasi yang memerlukan service role
 * @returns Supabase admin client
 */
export async function createAdminClient() {
    return createServerAdmin(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
}

/**
 * Memeriksa apakah user sudah login
 * @returns Object berisi status dan data user jika login, atau error message
 */
export async function requireAuth() {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user || !user.email) {
        return {
            success: false,
            error: "You must login first",
            user: null,
            supabase: null,
        } as const;
    }

    return {
        success: true,
        error: null,
        user,
        supabase,
    } as const;
}

