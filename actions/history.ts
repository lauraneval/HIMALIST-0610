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

// Mendefinisikan fungsi asinkron handleAddToHistory untuk menambahkan anime ke riwayat tontonan
export async function handleAddToHistory(animeId: number): Promise<ActionResponse> {
    // Memeriksa otentikasi user dan mendapatkan hasilnya
    const authResult = await requireAuth();

    // Jika otentikasi gagal atau user tidak ditemukan
    if (!authResult.success || !authResult.user) {
        // Mengembalikan respon error dengan pesan dari hasil otentikasi
        return { status: "error", message: authResult.error };
    // Menutup blok kondisi if
    }

    // Memvalidasi ID anime yang diberikan
    const idValidation = validateId(animeId, "anime");
    // Jika validasi ID tidak valid
    if (!idValidation.valid) {
        // Mengembalikan respon error dengan pesan validasi
        return { status: "error", message: idValidation.error! };
    // Menutup blok kondisi if
    }

    // Memulai blok try untuk menangani kemungkinan error saat operasi database
    try {
        // Memeriksa apakah anime sudah ada di riwayat tontonan user
        const duplicateCheck = await checkDuplicate(
            // Menggunakan instance supabase dari hasil otentikasi
            authResult.supabase,
            // Nama tabel yang diperiksa adalah 'history'
            'history',
            // ID user yang sedang login
            authResult.user.id,
            // Kriteria pencarian duplikat berdasarkan anime_id
            { anime_id: idValidation.id! }
        // Menutup pemanggilan fungsi checkDuplicate
        );

        // Jika data duplikat ditemukan (sudah ada di history)
        if (duplicateCheck.exists) {
            // Mengembalikan respon warning bahwa anime sudah ada di history
            return { status: "warning", message: "Already in your history" };
        // Menutup blok kondisi if
        }

        // Melakukan operasi insert ke tabel history
        const { error: insertError } = await authResult.supabase
            // Memilih tabel 'history'
            .from('history')
            // Menyisipkan data baru
            .insert({
                // Menyimpan ID user
                user_id: authResult.user.id,
                // Menyimpan ID anime
                anime_id: idValidation.id!
            // Menutup objek insert
            });

        // Jika terjadi error saat insert database
        if (insertError) {
            // Mencetak pesan error ke konsol untuk debugging
            console.error("Supabase insert error:", insertError.message);
            // Mengembalikan respon error ke client
            return { status: "error", message: "Failed to add history to database" };
        // Menutup blok kondisi if
        }

        // Memperbarui profil user setelah perubahan data history
        await updateProfileAfterChange(authResult.user.id, calculateAndSaveUserProfile);

        // Me-refresh cache halaman "/anime" agar data terbaru muncul
        revalidatePath("/anime");
        // Mengembalikan respon sukses
        return { status: "success", message: "Added to watched history" };
    // Menangani error yang terjadi di dalam blok try
    } catch (error) {
        // Mencetak error ke konsol
        console.error("Error in handleAddToHistory:", error);
        // Mengembalikan respon error dengan pesan yang diekstrak dari error object
        return { status: "error", message: extractErrorMessage(error) };
    // Menutup blok try-catch
    }
// Menutup fungsi handleAddToHistory
}

// Mendefinisikan fungsi asinkron handleRemoveFromHistory untuk menghapus item dari riwayat
export async function handleRemoveFromHistory(historyId: number): Promise<ActionResponse> {
    // Memeriksa otentikasi user dan mendapatkan hasilnya
    const authResult = await requireAuth();

    // Jika otentikasi gagal atau user tidak ditemukan
    if (!authResult.success || !authResult.user) {
        // Mengembalikan respon error dengan pesan dari hasil otentikasi
        return { status: "error", message: authResult.error };
    // Menutup blok kondisi if
    }

    // Memvalidasi ID history yang diberikan
    const idValidation = validateId(historyId, "history");
    // Jika validasi ID tidak valid
    if (!idValidation.valid) {
        // Mengembalikan respon error dengan pesan validasi
        return { status: "error", message: idValidation.error! };
    // Menutup blok kondisi if
    }

    // Memulai blok try untuk menangani operasi database
    try {
        // Melakukan operasi delete pada tabel history
        const { error: deleteError } = await authResult.supabase
            // Memilih tabel 'history'
            .from('history')
            // Menghapus data
            .delete()
            // Kondisi hapus dimana kolom 'id' sama dengan ID history yang divalidasi
            .eq('id', idValidation.id!);

        // Jika terjadi error saat delete database
        if (deleteError) {
            // Mencetak pesan error ke konsol
            console.error("Supabase delete error:", deleteError.message);
            // Mengembalikan respon error ke client
            return { status: "error", message: "Failed to remove history from database" };
        // Menutup blok kondisi if
        }

        // Memperbarui profil user setelah perubahan data history
        await updateProfileAfterChange(authResult.user.id, calculateAndSaveUserProfile);

        // Me-refresh cache halaman "/watchlist"
        revalidatePath("/watchlist");
        // Mengembalikan respon sukses
        return { status: "success", message: "Removed from watchlist" };
    // Menangani error yang terjadi di dalam blok try
    } catch (error) {
        // Mencetak error ke konsol
        console.error("Error in handleRemoveFromHistory:", error);
        // Mengembalikan respon error dengan pesan yang diekstrak
        return { status: "error", message: extractErrorMessage(error) };
    // Menutup blok try-catch
    }
// Menutup fungsi handleRemoveFromHistory
}
