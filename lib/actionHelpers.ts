// Menandakan bahwa file ini dijalankan sebagai server component/action
"use server";

// Mengimpor fungsi revalidatePath dari next/cache untuk me-refresh cache halaman
import { revalidatePath } from "next/cache";
// Mengimpor fungsi helper otentikasi dari utils/auth
import { requireAdmin, createAdminClient, requireAuth } from "@/utils/auth";
// Mengimpor tipe ActionResponse dari definisi tipe di folder lib
import type { ActionResponse } from "@/lib/types";
// Mengimpor fungsi helper validasi dan error handling
import { validateId, validateName, handleSupabaseError, extractErrorMessage } from "./helpers";
// Mengimpor tipe SupabaseClient
import type { SupabaseClient } from "@supabase/supabase-js";

// Mendefinisikan tipe client admin Supabase dari return type createAdminClient
type SupabaseAdminClient = Awaited<ReturnType<typeof createAdminClient>>;

/**
 * Helper untuk CRUD operations dengan admin check
 */
// Fungsi wrapper untuk operasi yang membutuhkan akses admin
export async function withAdminAuth<T>(
    // Menerima fungsi operasi yang menggunakan admin client
    operation: (supabaseAdmin: SupabaseAdminClient) => Promise<T>
): Promise<{ success: boolean; data?: T; error?: string }> {
    // Memeriksa apakah user adalah admin
    const authResult = await requireAdmin();
    
    // Jika bukan admin
    if (!authResult.success) {
        // Mengembalikan status gagal dan pesan error
        return { success: false, error: authResult.error };
    // Menutup blok kondisi if
    }

    // Memulai blok try untuk menjalankan operasi
    try {
        // Membuat client admin Supabase
        const supabaseAdmin = await createAdminClient();
        // Menjalankan operasi yang diberikan
        const data = await operation(supabaseAdmin);
        // Mengembalikan sukses dan data hasil operasi
        return { success: true, data };
    // Menangani error yang terjadi
    } catch (error) {
        // Mencetak error ke konsol
        console.error("Error in admin operation:", error);
        // Mengembalikan gagal dan pesan error yang diekstrak
        return { success: false, error: extractErrorMessage(error) };
    // Menutup blok try-catch
    }
// Menutup fungsi withAdminAuth
}

/**
 * Helper untuk operations dengan user auth check
 */
// Fungsi wrapper untuk operasi yang membutuhkan otentikasi user biasa
export async function withUserAuth<T>(
    // Menerima fungsi operasi yang menggunakan client biasa dan userId
    operation: (supabase: SupabaseClient, userId: string) => Promise<T>
): Promise<{ success: boolean; data?: T; error?: string; userId?: string }> {
    // Memeriksa otentikasi user
    const authResult = await requireAuth();

    // Jika otentikasi gagal atau user tidak ada
    if (!authResult.success || !authResult.user) {
        // Mengembalikan status gagal dan pesan error
        return { success: false, error: authResult.error };
    // Menutup blok kondisi if
    }

    // Memulai blok try untuk menjalankan operasi
    try {
        // Menjalankan operasi dengan client dan ID user dari hasil otentikasi
        const data = await operation(authResult.supabase, authResult.user.id);
        // Mengembalikan sukses, data, dan ID user
        return { success: true, data, userId: authResult.user.id };
    // Menangani error yang terjadi
    } catch (error) {
        // Mencetak error ke konsol
        console.error("Error in user operation:", error);
        // Mengembalikan gagal dan pesan error yang diekstrak
        return { success: false, error: extractErrorMessage(error) };
    // Menutup blok try-catch
    }
// Menutup fungsi withUserAuth
}

/**
 * Generic helper untuk Add operation (Genre, Studio)
 */
// Fungsi helper generik untuk menangani penambahan entitas (seperti Genre atau Studio)
export async function handleAddEntity(
    // Data form yang dikirim
    formData: FormData,
    // Nama entitas (nama tabel di database)
    entityName: string,
    // Path halaman yang perlu direvalidasi setelah sukses
    revalidatePathName: string
): Promise<ActionResponse> {
    // Memeriksa akses admin
    const authResult = await requireAdmin();
    
    // Jika bukan admin
    if (!authResult.success) {
        // Mengembalikan respon error
        return { status: "error", message: authResult.error };
    // Menutup blok kondisi if
    }

    // Memvalidasi nama dari form data
    const nameValidation = validateName(formData.get('name') as string, entityName);
    // Jika nama tidak valid
    if (!nameValidation.valid) {
        // Mengembalikan pesan error validasi
        return { status: "error", message: nameValidation.error! };
    // Menutup blok kondisi if
    }

    // Membuat client admin
    const supabaseAdmin = await createAdminClient();

    // Memulai blok try untuk operasi database
    try {
        // Melakukan insert data baru ke tabel
        const { error: insertError } = await supabaseAdmin
            // Memilih tabel sesuai entityName
            .from(entityName)
            // Menyisipkan objek dengan properti nama
            .insert({ name: nameValidation.name! });

        // Jika terjadi error saat insert
        if (insertError) {
            // Menangani error supabase secara spesifik
            return handleSupabaseError(insertError, entityName, "insert");
        // Menutup blok kondisi if
        }

        // Merevalidasi cache halaman
        revalidatePath(revalidatePathName);
        // Mengembalikan respon sukses dengan pesan yang diformat
        return { status: "success", message: `${entityName.charAt(0).toUpperCase() + entityName.slice(1)} added successfully` };
    // Menangani error tak terduga
    } catch (error) {
        // Mencetak error ke konsol
        console.error(`Unexpected error in handleAdd${entityName.charAt(0).toUpperCase() + entityName.slice(1)}:`, error);
        // Mengembalikan respon error
        return { status: "error", message: extractErrorMessage(error) };
    // Menutup blok try-catch
    }
// Menutup fungsi handleAddEntity
}

/**
 * Generic helper untuk Update operation (Genre, Studio)
 */
// Fungsi helper generik untuk menangani pembaruan entitas
export async function handleUpdateEntity(
    // Data form
    formData: FormData,
    // Nama entitas
    entityName: string,
    // Path revalidasi
    revalidatePathName: string
): Promise<ActionResponse> {
    // Memeriksa akses admin
    const authResult = await requireAdmin();
    
    // Jika bukan admin
    if (!authResult.success) {
        // Mengembalikan error
        return { status: "error", message: authResult.error };
    // Menutup blok kondisi if
    }

    // Memvalidasi ID dari form
    const idValidation = validateId(formData.get('id') as string, entityName);
    // Jika ID tidak valid
    if (!idValidation.valid) {
        // Mengembalikan error validasi ID
        return { status: "error", message: idValidation.error! };
    // Menutup blok kondisi if
    }

    // Memvalidasi nama dari form
    const nameValidation = validateName(formData.get('name') as string, entityName);
    // Jika nama tidak valid
    if (!nameValidation.valid) {
        // Mengembalikan error validasi nama
        return { status: "error", message: nameValidation.error! };
    // Menutup blok kondisi if
    }

    // Membuat client admin
    const supabaseAdmin = await createAdminClient();

    // Memulai blok try untuk operasi database
    try {
        // Melakukan update data di tabel
        const { error: updateError } = await supabaseAdmin
            // Memilih tabel
            .from(entityName)
            // Update nama
            .update({ name: nameValidation.name! })
            // Filter berdasarkan ID
            .eq('id', idValidation.id!);

        // Jika terjadi error saat update
        if (updateError) {
            // Menangani error supabase
            return handleSupabaseError(updateError, entityName, "update");
        // Menutup blok kondisi if
        }

        // Merevalidasi cache halaman
        revalidatePath(revalidatePathName);
        // Mengembalikan respon sukses
        return { status: "success", message: `${entityName.charAt(0).toUpperCase() + entityName.slice(1)} updated successfully` };
    // Menangani error tak terduga
    } catch (error) {
        // Mencetak error ke konsol
        console.error(`Unexpected error in handleUpdate${entityName.charAt(0).toUpperCase() + entityName.slice(1)}:`, error);
        // Mengembalikan respon error
        return { status: "error", message: extractErrorMessage(error) };
    // Menutup blok try-catch
    }
// Menutup fungsi handleUpdateEntity
}

/**
 * Generic helper untuk Delete operation (Genre, Studio, Anime)
 */
// Fungsi helper generik untuk menangani penghapusan entitas
export async function handleDeleteEntity(
    // ID entitas yang akan dihapus
    id: number,
    // Nama entitas
    entityName: string,
    // Path revalidasi
    revalidatePathName: string,
    // Opsional: Fungsi pembersihan tambahan (misalnya hapus relasi)
    additionalCleanup?: (supabaseAdmin: SupabaseAdminClient, id: number) => Promise<{ success: boolean; error?: string }>
): Promise<ActionResponse> {
    // Memeriksa akses admin
    const authResult = await requireAdmin();
    
    // Jika bukan admin
    if (!authResult.success) {
        // Mengembalikan error
        return { status: "error", message: authResult.error };
    // Menutup blok kondisi if
    }

    // Memvalidasi ID
    const idValidation = validateId(id, entityName);
    // Jika ID tidak valid
    if (!idValidation.valid) {
        // Mengembalikan error validasi
        return { status: "error", message: idValidation.error! };
    // Menutup blok kondisi if
    }

    // Membuat client admin
    const supabaseAdmin = await createAdminClient();

    // Memulai blok try
    try {
        // Run additional cleanup if provided (e.g., delete related records)
        // Menjalankan pembersihan tambahan jika disediakan
        if (additionalCleanup) {
            // Memanggil fungsi cleanup
            const cleanupResult = await additionalCleanup(supabaseAdmin, idValidation.id!);
            // Jika cleanup gagal
            if (!cleanupResult.success) {
                // Mengembalikan warning
                return { status: "warning", message: cleanupResult.error || "Failed to delete related records" };
            // Menutup blok kondisi if
            }
        // Menutup blok kondisi if additionalCleanup
        }

        // Melakukan penghapusan data dari tabel
        const { error: deleteError } = await supabaseAdmin
            // Memilih tabel
            .from(entityName)
            // Hapus data
            .delete()
            // Filter berdasarkan ID
            .eq('id', idValidation.id!);

        // Jika terjadi error saat hapus
        if (deleteError) {
            // Menangani error supabase
            return handleSupabaseError(deleteError, entityName, "delete");
        // Menutup blok kondisi if
        }

        // Merevalidasi cache halaman
        revalidatePath(revalidatePathName);
        // Mengembalikan respon sukses
        return { status: "success", message: `${entityName.charAt(0).toUpperCase() + entityName.slice(1)} deleted successfully` };
    // Menangani error tak terduga
    } catch (error) {
        // Mencetak error ke konsol
        console.error(`Unexpected error in handleDelete${entityName.charAt(0).toUpperCase() + entityName.slice(1)}:`, error);
        // Mengembalikan respon error
        return { status: "error", message: extractErrorMessage(error) };
    // Menutup blok try-catch
    }
// Menutup fungsi handleDeleteEntity
}

/**
 * Helper untuk check duplicate sebelum insert (History, Preference)
 */
// Fungsi helper untuk memeriksa apakah data duplikat sudah ada di database
export async function checkDuplicate(
    // Client Supabase
    supabase: SupabaseClient,
    // Nama tabel
    tableName: string,
    // ID user
    userId: string,
    // Objek filter untuk pencarian duplikat
    filters: Record<string, unknown>
): Promise<{ exists: boolean; error?: unknown }> {
    // Memulai blok try
    try {
        // Melakukan query count ke database
        const { count, error } = await supabase
            // Memilih tabel
            .from(tableName)
            // Memilih ID dengan opsi count exact dan head (hanya metadata, tanpa data body)
            .select('id', { count: 'exact', head: true })
            // Filter berdasarkan user_id
            .eq('user_id', userId)
            // Filter tambahan berdasarkan parameter filters
            .match(filters);

        // Jika terjadi error query
        if (error) {
            // Mencetak error ke konsol
            console.error(`${tableName} check error:`, error);
            // Mengembalikan status exists false dan errornya
            return { exists: false, error };
        // Menutup blok kondisi if
        }

        // Mengembalikan true jika count tidak null dan lebih dari 0
        return { exists: count !== null && count > 0 };
    // Menangani error eksekusi
    } catch (error) {
        // Mengembalikan false dan error
        return { exists: false, error };
    // Menutup blok try-catch
    }
// Menutup fungsi checkDuplicate
}

/**
 * Helper untuk update profile setelah perubahan history/preference
 */
// Fungsi helper untuk memicu pembaruan profil user setelah ada perubahan data
export async function updateProfileAfterChange(
    // ID user
    userId: string,
    // Fungsi untuk menghitung dan menyimpan profil
    calculateAndSaveUserProfile: (userId: string) => Promise<ActionResponse>
): Promise<void> {
    // Memanggil fungsi kalkulasi profil
    const profileResult = await calculateAndSaveUserProfile(userId);
    // Jika statusnya error
    if (profileResult.status === "error") {
        // Mencetak error ke konsol
        console.error("Failed to update profile:", profileResult.message);
    // Menutup blok kondisi if
    }
// Menutup fungsi updateProfileAfterChange
}

