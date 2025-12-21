// Menandakan bahwa file ini dijalankan sebagai server component/action
"use server";

// Mengimpor fungsi revalidatePath dari next/cache untuk me-refresh cache halaman
import { revalidatePath } from "next/cache";
// Mengimpor fungsi requireAuth dari utils/auth untuk memeriksa status otentikasi
import { requireAuth } from "@/utils/auth";
// Mengimpor fungsi calculateAndSaveUserProfile dari file profile untuk menghitung profil user
import { calculateAndSaveUserProfile } from "./profile";
// Mengimpor tipe ActionResponse dari definisi tipe di folder lib
import type { ActionResponse } from "@/lib/types";
// Mengimpor fungsi validasi ID dan ekstraksi pesan error dari helper lib
import { validateId, extractErrorMessage } from "../lib/helpers";
// Mengimpor fungsi cek duplikat dan update profil dari action helpers
import { checkDuplicate, updateProfileAfterChange } from "../lib/actionHelpers";

// Mendefinisikan fungsi asinkron handleAddPreferences untuk menambahkan preferensi genre (like/dislike)
export async function handleAddPreferences(genreId: number, type: 'like' | 'dislike'): Promise<ActionResponse> {
    // Memeriksa otentikasi user dan mendapatkan hasilnya
    const authResult = await requireAuth();

    // Jika otentikasi gagal atau user tidak ditemukan
    if (!authResult.success || !authResult.user) {
        // Mengembalikan respon error dengan pesan dari hasil otentikasi
        return { status: "error", message: authResult.error };
    // Menutup blok kondisi if
    }

    // Memvalidasi ID genre yang diberikan
    const idValidation = validateId(genreId, "genre");
    // Jika validasi ID tidak valid
    if (!idValidation.valid) {
        // Mengembalikan respon error dengan pesan validasi
        return { status: "error", message: idValidation.error! };
    // Menutup blok kondisi if
    }

    // Memeriksa apakah tipe preferensi valid (harus 'like' atau 'dislike')
    if (type !== 'like' && type !== 'dislike') {
        // Mengembalikan respon error jika tipe tidak valid
        return { status: "error", message: "Invalid preference type" };
    // Menutup blok kondisi if
    }

    // Memulai blok try untuk menangani operasi database
    try {
        // Memeriksa apakah preferensi genre ini sudah ada untuk user
        const duplicateCheck = await checkDuplicate(
            // Menggunakan instance supabase dari hasil otentikasi
            authResult.supabase,
            // Nama tabel 'preference'
            'preference',
            // ID user
            authResult.user.id,
            // Kriteria pencarian duplikat (genre_id dan type)
            { genre_id: idValidation.id!, type }
        // Menutup pemanggilan fungsi checkDuplicate
        );

        // Jika data duplikat ditemukan
        if (duplicateCheck.exists) {
            // Mengembalikan respon warning bahwa genre sudah ada di list
            return { status: "warning", message: `Genre already in ${type} list` };
        // Menutup blok kondisi if
        }

        // Melakukan operasi insert ke tabel preference
        const { error: insertError } = await authResult.supabase
            // Memilih tabel 'preference'
            .from('preference')
            // Menyisipkan data baru
            .insert({
                // Menyimpan ID user
                user_id: authResult.user.id,
                // Menyimpan ID genre
                genre_id: idValidation.id!,
                // Menyimpan tipe preferensi (like/dislike)
                type: type
            // Menutup objek insert
            });

        // Jika terjadi error saat insert database
        if (insertError) {
            // Mencetak pesan error ke konsol
            console.error("Supabase insert error:", insertError.message);
            // Mengembalikan respon error ke client
            return { status: "error", message: "Failed to add preference to database" };
        // Menutup blok kondisi if
        }

        // Memperbarui profil user setelah perubahan data preferensi
        await updateProfileAfterChange(authResult.user.id, calculateAndSaveUserProfile);

        // Me-refresh cache halaman "/preferences"
        revalidatePath("/preferences");
        // Mengembalikan respon sukses dengan pesan yang sesuai tipe
        return { status: "success", message: `Genre added to ${type} list` };
    // Menangani error yang terjadi di dalam blok try
    } catch (error) {
        // Mencetak error ke konsol
        console.error("Error in handleAddPreferences:", error);
        // Mengembalikan respon error dengan pesan yang diekstrak
        return { status: "error", message: extractErrorMessage(error) };
    // Menutup blok try-catch
    }
// Menutup fungsi handleAddPreferences
}

// Mendefinisikan fungsi asinkron handleRemovePreferences untuk menghapus preferensi
export async function handleRemovePreferences(preferenceId: number): Promise<ActionResponse> {
    // Memeriksa otentikasi user dan mendapatkan hasilnya
    const authResult = await requireAuth();

    // Jika otentikasi gagal atau user tidak ditemukan
    if (!authResult.success || !authResult.user) {
        // Mengembalikan respon error dengan pesan dari hasil otentikasi
        return { status: "error", message: authResult.error };
    // Menutup blok kondisi if
    }

    // Memvalidasi ID preferensi yang diberikan
    const idValidation = validateId(preferenceId, "preference");
    // Jika validasi ID tidak valid
    if (!idValidation.valid) {
        // Mengembalikan respon error dengan pesan validasi
        return { status: "error", message: idValidation.error! };
    // Menutup blok kondisi if
    }

    // Memulai blok try untuk menangani operasi database
    try {
        // Melakukan operasi delete pada tabel preference
        const { error: deleteError } = await authResult.supabase
            // Memilih tabel 'preference'
            .from('preference')
            // Menghapus data
            .delete()
            // Kondisi hapus dimana kolom 'id' sama dengan ID preferensi
            .eq('id', idValidation.id!);

        // Jika terjadi error saat delete database
        if (deleteError) {
            // Mencetak pesan error ke konsol
            console.error("Supabase delete error:", deleteError.message);
            // Mengembalikan respon error ke client
            return { status: "error", message: "Failed to remove preference from database" };
        // Menutup blok kondisi if
        }

        // Memperbarui profil user setelah perubahan data preferensi
        await updateProfileAfterChange(authResult.user.id, calculateAndSaveUserProfile);

        // Me-refresh cache halaman "/preferences"
        revalidatePath("/preferences");
        // Mengembalikan respon sukses
        return { status: "success", message: "Preference removed" };
    // Menangani error yang terjadi di dalam blok try
    } catch (error) {
        // Mencetak error ke konsol
        console.error("Error in handleRemovePreferences:", error);
        // Mengembalikan respon error dengan pesan yang diekstrak
        return { status: "error", message: extractErrorMessage(error) };
    // Menutup blok try-catch
    }
// Menutup fungsi handleRemovePreferences
}
