// Menandakan bahwa file ini dijalankan sebagai server component/action
"use server";

// Mengimpor fungsi createClient dari utils/supabase/server untuk koneksi Supabase
import { createClient } from "@/utils/supabase/server";
// Mengimpor createClient dari supabase-js untuk membuat admin client (service role)
import { createClient as createServerAdmin } from "@supabase/supabase-js";

/**
 * Memeriksa apakah user yang sedang login adalah admin
 * @returns Object berisi status dan data user jika admin, atau error message
 */
// Fungsi asinkron requireAdmin untuk memverifikasi hak akses admin
export async function requireAdmin() {
    // Membuat instance Supabase client (konteks user saat ini)
    const supabase = await createClient();
    // Mendapatkan user dari sesi saat ini
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    // Jika terjadi error auth atau user tidak ditemukan atau email tidak ada
    if (authError || !user || !user.email) {
        // Mengembalikan objek error
        return {
            // Status sukses false
            success: false,
            // Pesan error
            error: "You must login first",
            // User null
            user: null,
            // Supabase client null
            supabase: null,
        // Mengembalikan sebagai tipe read-only (const)
        } as const;
    // Menutup blok kondisi if
    }

    // Mengambil data role user dari tabel 'user' berdasarkan email
    const { data: userData, error: roleError } = await supabase
        // Memilih tabel 'user'
        .from("user")
        // Memilih kolom 'role'
        .select("role")
        // Filter berdasarkan email user
        .eq("email", user.email)
        // Mengambil satu baris data
        .single();

    // Jika terjadi error saat ambil role atau role bukan 'admin'
    if (roleError || userData?.role !== 'admin') {
        // Mengembalikan objek error akses ditolak
        return {
            // Status sukses false
            success: false,
            // Pesan error
            error: "Access denied, only admins can perform this action",
            // User null
            user: null,
            // Supabase client null
            supabase: null,
        // Mengembalikan sebagai tipe read-only
        } as const;
    // Menutup blok kondisi if
    }

    // Jika lolos semua pengecekan, kembalikan sukses
    return {
        // Status sukses true
        success: true,
        // Error null
        error: null,
        // Data user
        user: userData,
        // Instance supabase yang valid
        supabase,
    // Mengembalikan sebagai tipe read-only
    } as const;
// Menutup fungsi requireAdmin
}

/**
 * Membuat Supabase admin client untuk operasi yang memerlukan service role
 * @returns Supabase admin client
 */
// Fungsi untuk membuat client Supabase dengan hak akses service role (super admin)
export async function createAdminClient() {
    // Membuat dan mengembalikan client Supabase baru menggunakan Service Role Key
    return createServerAdmin(
        // URL Supabase dari env
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        // Service Role Key dari env (RAHASIA)
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    // Menutup fungsi createServerAdmin
    );
// Menutup fungsi createAdminClient
}

/**
 * Memeriksa apakah user sudah login
 * @returns Object berisi status dan data user jika login, atau error message
 */
// Fungsi asinkron requireAuth untuk memverifikasi apakah user sudah login
export async function requireAuth() {
    // Membuat instance Supabase client
    const supabase = await createClient();
    // Mendapatkan user dari sesi saat ini
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    // Jika error atau user tidak ada
    if (authError || !user || !user.email) {
        // Mengembalikan objek error
        return {
            // Status sukses false
            success: false,
            // Pesan error
            error: "You must login first",
            // User null
            user: null,
            // Supabase client null
            supabase: null,
        // Mengembalikan sebagai tipe read-only
        } as const;
    // Menutup blok kondisi if
    }

    // Mengembalikan sukses jika user valid
    return {
        // Status sukses true
        success: true,
        // Error null
        error: null,
        // Data user
        user,
        // Instance supabase
        supabase,
    // Mengembalikan sebagai tipe read-only
    } as const;
// Menutup fungsi requireAuth
}

