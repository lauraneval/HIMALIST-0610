// Menandakan bahwa file ini dijalankan sebagai server component/action
"use server";

// Mengimpor fungsi revalidatePath dari next/cache untuk me-refresh cache halaman
import { revalidatePath } from "next/cache";
// Mengimpor fungsi requireAdmin dan createAdminClient dari utils/auth untuk otentikasi admin
import { requireAdmin, createAdminClient } from "@/utils/auth";
// Mengimpor tipe ActionResponse dari definisi tipe di folder lib
import type { ActionResponse } from "@/lib/types";
// Mengimpor fungsi helper untuk validasi ID, penanganan error supabase, dan ekstraksi pesan error
import { validateId, handleSupabaseError, extractErrorMessage } from "../lib/helpers";
// Mengimpor fungsi createSlug untuk membuat slug URL dari string
import { createSlug } from "@/lib/utils";
// Mengimpor fungsi helper untuk menghapus entitas
import { handleDeleteEntity } from "../lib/actionHelpers";

// Type untuk Supabase Admin Client yang didapat dari return type fungsi createAdminClient
type SupabaseAdminClient = Awaited<ReturnType<typeof createAdminClient>>;

// Helper Types
// Tipe data untuk form input anime
type AnimeFormData = {
    // Nama anime
    name: string;
    // ID studio pembuat anime
    studioId: number;
    // Deskripsi anime
    description: string;
    // URL gambar anime (bisa null)
    image: string | null;
    // Array ID genre yang terkait dengan anime
    genreIds: number[];
};

// Helper Functions

// Fungsi validasi ID studio dari string
function validateStudioId(studioIdStr: string | null): { valid: boolean; id?: number; error?: string } {
    // Memanggil helper validateId untuk memvalidasi string sebagai ID studio
    const validation = validateId(studioIdStr, "studio");
    // Jika validasi gagal
    if (!validation.valid) {
        // Mengembalikan status tidak valid dan pesan error kustom
        return { valid: false, error: "Invalid studio selected" };
    // Menutup blok kondisi if
    }
    // Mengembalikan hasil validasi jika sukses
    return validation;
// Menutup fungsi validateStudioId
}

// Fungsi untuk memparsing dan memvalidasi data form anime
function parseAnimeFormData(formData: FormData): { valid: boolean; data?: AnimeFormData; error?: string } {
    // Mengambil nilai 'name' dari form data
    const name = formData.get('name') as string;
    // Mengambil nilai 'studio_id' dari form data
    const studioIdStr = formData.get('studio_id') as string;
    // Mengambil nilai 'description' dari form data
    const description = formData.get('description') as string;
    // Mengambil nilai 'image' dari form data
    const image = formData.get('image') as string;
    // Mengambil semua nilai 'genre_ids' dari form data sebagai array string
    const genreIds = formData.getAll('genre_ids') as string[];

    // Memvalidasi kelengkapan data wajib (nama, studio, deskripsi)
    if (!name?.trim() || !studioIdStr || !description?.trim()) {
        // Mengembalikan error jika ada data wajib yang kosong
        return { valid: false, error: "The name, studio, and description cannot be empty" };
    // Menutup blok kondisi if
    }

    // Memvalidasi ID studio menggunakan helper function
    const studioValidation = validateStudioId(studioIdStr);
    // Jika ID studio tidak valid
    if (!studioValidation.valid) {
        // Mengembalikan error validasi studio
        return { valid: false, error: studioValidation.error };
    // Menutup blok kondisi if
    }

    // Memproses array genre ID
    const validGenreIds = genreIds
        // Mengkonversi string ke number
        .map((genreId) => Number(genreId))
        // Memfilter hasil yang bukan angka (NaN) atau <= 0
        .filter((id) => !Number.isNaN(id) && id > 0);

    // Mengembalikan objek hasil parsing yang valid
    return {
        // Status valid
        valid: true,
        // Data hasil parsing
        data: {
            // Nama anime di-trim whitespace-nya
            name: name.trim(),
            // ID studio yang sudah divalidasi
            studioId: studioValidation.id!,
            // Deskripsi anime di-trim
            description: description.trim(),
            // URL gambar di-trim, atau null jika kosong
            image: image?.trim() || null,
            // Array ID genre yang valid
            genreIds: validGenreIds
        // Menutup objek data
        }
    // Menutup objek return
    };
// Menutup fungsi parseAnimeFormData
}

// Fungsi untuk membuat objek data anime siap insert/update database dari data form yang sudah diparsing
function createAnimeData(formData: AnimeFormData) {
    // Mengembalikan objek dengan properti yang sesuai dengan kolom tabel database
    return {
        // Nama anime
        name: formData.name,
        // Slug dibuat dari nama anime
        slug: createSlug(formData.name),
        // Deskripsi anime
        description: formData.description,
        // URL gambar anime
        image: formData.image,
        // ID studio
        studio_id: formData.studioId
    // Menutup objek return
    };
// Menutup fungsi createAnimeData
}

// Fungsi asinkron untuk menyisipkan relasi genre-anime ke database
async function insertAnimeGenres(
    // Client admin supabase
    supabaseAdmin: SupabaseAdminClient,
    // ID anime
    animeId: number,
    // Array ID genre
    genreIds: number[]
): Promise<{ success: boolean; error?: string }> {
    // Jika tidak ada genre yang dipilih
    if (genreIds.length === 0) {
        // Langsung kembalikan sukses
        return { success: true };
    // Menutup blok kondisi if
    }

    // Membuat array objek untuk bulk insert
    const genresToInsert = genreIds.map((genreId) => ({
        // ID anime
        anime_id: animeId,
        // ID genre
        genre_id: genreId
    // Menutup fungsi map
    }));

    // Melakukan insert ke tabel 'anime_genres'
    const { error: insertGenreError } = await supabaseAdmin
        // Memilih tabel
        .from('anime_genres')
        // Menyisipkan data array
        .insert(genresToInsert);

    // Jika terjadi error saat insert
    if (insertGenreError) {
        // Mencetak error ke konsol
        console.error('Supabase insert genre relation error:', insertGenreError);
        // Mengembalikan status gagal dan pesan error
        return { success: false, error: insertGenreError.message };
    // Menutup blok kondisi if
    }

    // Mengembalikan status sukses jika berhasil
    return { success: true };
// Menutup fungsi insertAnimeGenres
}

// Fungsi asinkron untuk memperbarui relasi genre-anime (hapus lama, tambah baru)
async function updateAnimeGenres(
    // Client admin supabase
    supabaseAdmin: SupabaseAdminClient,
    // ID anime
    animeId: number,
    // Array ID genre baru
    genreIds: number[]
): Promise<{ success: boolean; error?: string }> {
    // Delete existing genres first
    // Menghapus semua relasi genre yang sudah ada untuk anime ini
    const { error: deleteGenreError } = await supabaseAdmin
        // Memilih tabel 'anime_genres'
        .from('anime_genres')
        // Melakukan penghapusan
        .delete()
        // Filter berdasarkan anime_id
        .eq('anime_id', animeId);

    // Jika terjadi error saat menghapus
    if (deleteGenreError) {
        // Mencetak error ke konsol
        console.error('Supabase delete genre relation error:', deleteGenreError);
        // Mengembalikan status gagal dan pesan error
        return { success: false, error: deleteGenreError.message };
    // Menutup blok kondisi if
    }

    // Insert new genres
    // Memanggil fungsi insertAnimeGenres untuk menambahkan genre-genre baru
    return await insertAnimeGenres(supabaseAdmin, animeId, genreIds);
// Menutup fungsi updateAnimeGenres
}

// Fungsi asinkron utama untuk menangani penambahan anime baru dari form
export async function handleAddAnime(formData: FormData): Promise<ActionResponse> {
    // Memverifikasi bahwa user adalah admin
    const authResult = await requireAdmin();
    
    // Jika bukan admin atau otentikasi gagal
    if (!authResult.success) {
        // Mengembalikan respon error
        return { status: "error", message: authResult.error };
    // Menutup blok kondisi if
    }

    // Memparsing dan memvalidasi data form
    const formValidation = parseAnimeFormData(formData);
    // Jika data form tidak valid
    if (!formValidation.valid || !formValidation.data) {
        // Mengembalikan respon error dengan pesan validasi
        return { status: "error", message: formValidation.error! };
    // Menutup blok kondisi if
    }

    // Membuat client admin Supabase baru
    const supabaseAdmin = await createAdminClient();
    // Membuat objek data anime dari hasil validasi form
    const animeData = createAnimeData(formValidation.data);

    // Memulai blok try untuk transaksi database
    try {
        // Menyisipkan data anime baru ke tabel 'anime'
        const { data: newAnime, error: insertAnimeError } = await supabaseAdmin
            // Memilih tabel
            .from("anime")
            // Insert data
            .insert(animeData)
            // Meminta return data kolom 'id'
            .select('id')
            // Mengambil satu baris hasil
            .single();

        // Jika insert gagal atau tidak ada data yang dikembalikan
        if (insertAnimeError || !newAnime) {
            // Jika ada objek error spesifik
            if (insertAnimeError) {
                // Menangani error supabase dengan helper
                return handleSupabaseError(insertAnimeError, "anime", "insert");
            // Menutup blok kondisi if
            }
            // Mengembalikan error umum jika tidak ada objek error tapi gagal
            return { status: "error", message: "Failed to add anime to database" };
        // Menutup blok kondisi if
        }

        // Menyisipkan relasi genre untuk anime yang baru dibuat
        const genreResult = await insertAnimeGenres(supabaseAdmin, newAnime.id, formValidation.data.genreIds);
        // Jika insert genre gagal
        if (!genreResult.success) {
            // Mengembalikan warning: anime terbuat tapi genre gagal
            return { status: "warning", message: 'Anime created, but failed to add genres' };
        // Menutup blok kondisi if
        }

        // Merevalidasi cache halaman admin anime agar data baru muncul
        revalidatePath("/admin/anime");
        // Mengembalikan respon sukses
        return { status: "success", message: "Anime added successfully" };
    // Menangani error tak terduga
    } catch (error) {
        // Mencetak error ke konsol
        console.error("Unexpected error in handleAddAnime:", error);
        // Mengembalikan respon error
        return { status: "error", message: extractErrorMessage(error) };
    // Menutup blok try-catch
    }
// Menutup fungsi handleAddAnime
}

// Fungsi asinkron utama untuk menangani pembaruan data anime
export async function handleUpdateAnime(formData: FormData): Promise<ActionResponse> {
    // Memverifikasi bahwa user adalah admin
    const authResult = await requireAdmin();
    
    // Jika bukan admin
    if (!authResult.success) {
        // Mengembalikan respon error
        return { status: "error", message: authResult.error };
    // Menutup blok kondisi if
    }

    // Memvalidasi ID anime yang akan diupdate dari form
    const idValidation = validateId(formData.get('id') as string, "anime");
    // Jika ID tidak valid
    if (!idValidation.valid) {
        // Mengembalikan respon error
        return { status: "error", message: idValidation.error! };
    // Menutup blok kondisi if
    }

    // Memparsing dan memvalidasi data form lainnya
    const formValidation = parseAnimeFormData(formData);
    // Jika data form tidak valid
    if (!formValidation.valid || !formValidation.data) {
        // Mengembalikan respon error
        return { status: "error", message: formValidation.error! };
    // Menutup blok kondisi if
    }

    // Membuat client admin Supabase
    const supabaseAdmin = await createAdminClient();
    // Membuat objek data anime yang diperbarui
    const animeData = createAnimeData(formValidation.data);

    // Memulai blok try untuk transaksi database
    try {
        // Mengupdate data anime di tabel 'anime'
        const { error: updateAnimeError } = await supabaseAdmin
            // Memilih tabel
            .from('anime')
            // Melakukan update dengan data baru
            .update(animeData)
            // Filter berdasarkan ID
            .eq('id', idValidation.id!);

        // Jika update gagal
        if (updateAnimeError) {
            // Menangani error supabase
            return handleSupabaseError(updateAnimeError, "anime", "update");
        // Menutup blok kondisi if
        }

        // Memperbarui relasi genre (hapus lama, insert baru)
        const genreResult = await updateAnimeGenres(supabaseAdmin, idValidation.id!, formValidation.data.genreIds);
        // Jika update genre gagal
        if (!genreResult.success) {
            // Mengembalikan warning
            return { status: "warning", message: 'Anime updated, but failed to update genres' };
        // Menutup blok kondisi if
        }

        // Merevalidasi cache halaman admin anime
        revalidatePath("/admin/anime");
        // Mengembalikan respon sukses
        return { status: "success", message: "Anime updated successfully" };
    // Menangani error tak terduga
    } catch (error) {
        // Mencetak error ke konsol
        console.error("Unexpected error in handleUpdateAnime:", error);
        // Mengembalikan respon error
        return { status: "error", message: extractErrorMessage(error) };
    // Menutup blok try-catch
    }
// Menutup fungsi handleUpdateAnime
}

// Fungsi asinkron untuk menangani penghapusan anime
export async function handleDeleteAnime(animeId: number): Promise<ActionResponse> {
    // Memanggil helper handleDeleteEntity yang generik untuk menghapus entitas
    return handleDeleteEntity(
        // ID anime yang akan dihapus
        animeId,
        // Nama entitas untuk pesan error/log
        "anime",
        // Path yang perlu direvalidasi setelah penghapusan
        "/admin/anime",
        // Callback function tambahan untuk dijalankan sebelum penghapusan utama (untuk hapus relasi)
        async (supabaseAdmin, id) => {
            // Menghapus relasi genre di tabel 'anime_genres'
            const { error: deleteGenreError } = await supabaseAdmin
                // Memilih tabel
                .from('anime_genres')
                // Hapus data
                .delete()
                // Filter berdasarkan anime_id
                .eq('anime_id', id);

            // Jika penghapusan relasi gagal
            if (deleteGenreError) {
                // Mencetak error ke konsol
                console.error("Supabase delete genre relations error:", deleteGenreError.message);
                // Mengembalikan status gagal
                return { success: false, error: "Failed to delete genre relations" };
            // Menutup blok kondisi if
            }
            // Mengembalikan status sukses jika berhasil hapus relasi
            return { success: true };
        // Menutup callback function
        }
    // Menutup pemanggilan handleDeleteEntity
    );
// Menutup fungsi handleDeleteAnime
}
