// Mengimpor tipe ActionResponse dari definisi tipe di folder lib
import type { ActionResponse } from "@/lib/types";

/**
 * Validasi ID number (untuk genre, studio, anime, dll)
 */
// Fungsi untuk memvalidasi ID entitas, menerima number, string, atau null
export function validateId(id: number | string | null, entityName: string = "item"): { valid: boolean; id?: number; error?: string } {
    // Memeriksa jika ID null atau undefined
    if (id === null || id === undefined) {
        // Mengembalikan status tidak valid dengan pesan error
        return { valid: false, error: `Invalid ${entityName} id` };
    // Menutup blok kondisi if
    }

    // Mengkonversi ID ke tipe number jika bertipe string
    const numId = typeof id === 'string' ? Number(id) : id;
    
    // Memeriksa apakah hasil konversi adalah NaN atau kurang dari sama dengan 0
    if (Number.isNaN(numId) || numId <= 0) {
        // Mengembalikan status tidak valid
        return { valid: false, error: `Invalid ${entityName} id` };
    // Menutup blok kondisi if
    }

    // Mengembalikan status valid dan ID yang sudah dikonversi
    return { valid: true, id: numId };
// Menutup fungsi validateId
}

/**
 * Validasi name tidak kosong
 */
// Fungsi untuk memvalidasi nama entitas
export function validateName(name: string | null, entityName: string = "item"): { valid: boolean; name?: string; error?: string } {
    // Memeriksa jika nama tidak ada atau kosong setelah di-trim
    if (!name?.trim()) {
        // Mengembalikan status tidak valid dengan pesan error
        return { valid: false, error: `The ${entityName} name cannot be empty` };
    // Menutup blok kondisi if
    }

    // Mengembalikan status valid dan nama yang sudah di-trim
    return { valid: true, name: name.trim() };
// Menutup fungsi validateName
}

/**
 * Handle Supabase error dengan pengecekan unique constraint
 */
// Fungsi untuk menangani error dari Supabase secara seragam
export function handleSupabaseError(
    // Objek error dari Supabase (bisa null)
    error: { code?: string; message?: string } | null,
    // Nama entitas yang sedang diproses
    entityName: string,
    // Jenis operasi yang dilakukan
    operation: "insert" | "update" | "delete"
): ActionResponse {
    // Jika objek error tidak ada
    if (!error) {
        // Mengembalikan pesan error generik
        return { status: "error", message: `Failed to ${operation} ${entityName}` };
    // Menutup blok kondisi if
    }

    // Memeriksa kode error '23505' (Unique violation)
    if (error.code === '23505') {
        // Menentukan pesan teks berdasarkan operasi
        const operationText = operation === "insert" ? "already exists" : "Another one with that name already exists";
        // Mengembalikan pesan error spesifik duplikat
        return { status: "error", message: `A ${entityName} with that name ${operationText}` };
    // Menutup blok kondisi if
    }

    // Mencetak detail error ke konsol untuk debugging
    console.error(`Supabase ${operation} ${entityName} error:`, error.message);
    // Mengembalikan pesan error umum ke pengguna
    return { status: "error", message: `Failed to ${operation} ${entityName} in database` };
// Menutup fungsi handleSupabaseError
}

/**
 * Extract error message dari error object
 */
// Fungsi helper untuk mengekstrak pesan error dari objek unknown
export function extractErrorMessage(error: unknown, defaultMessage: string = "An unexpected error occurred"): string {
    // Jika error adalah instance dari Error
    if (error instanceof Error) {
        // Mengembalikan pesan dari properti message
        return error.message;
    // Menutup blok kondisi if
    }
    // Mengembalikan pesan default jika bukan instance Error
    return defaultMessage;
// Menutup fungsi extractErrorMessage
}

/**
 * Validasi userId string
 */
// Fungsi untuk memvalidasi user ID
export function validateUserId(userId: string | null | undefined): { valid: boolean; error?: string } {
    // Memeriksa jika ID tidak ada, bukan string, atau string kosong
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
        // Mengembalikan status tidak valid
        return { valid: false, error: "User ID is required" };
    // Menutup blok kondisi if
    }
    // Mengembalikan status valid
    return { valid: true };
// Menutup fungsi validateUserId
}


