// Menandakan bahwa file ini dijalankan sebagai server component/action
"use server";

// Mengimpor fungsi createAdminClient dari utils/auth untuk membuat client Supabase dengan hak akses admin
import { createAdminClient } from "@/utils/auth";
// Mengimpor tipe ActionResponse dari definisi tipe di folder lib
import type { ActionResponse } from "@/lib/types";
// Mengimpor fungsi validasi user ID dan ekstraksi pesan error dari helper lib
import { validateUserId, extractErrorMessage } from "../lib/helpers";


// Konstanta untuk nilai skor jika user menyukai genre
const LIKE_SCORE = 5;
// Konstanta untuk nilai skor jika user tidak menyukai genre
const DISLIKE_SCORE = -15;
// Konstanta untuk nilai skor tambahan dari riwayat tontonan per genre anime
const HISTORY_SCORE_PER_ANIME_GENRE = 1;
// Batas maksimal skor yang bisa didapat dari riwayat tontonan per genre
const MAX_HISTORY_SCORE_PER_GENRE = 10;

/**
 * Menghitung skor preferensi genre untuk pengguna berdasarkan
 * tabel 'preference' dan 'history', lalu menyimpannya
 * ke tabel 'user_genre_profile'.
 *
 * @param userId - ID pengguna yang profilnya akan dihitung.
 * @returns Object dengan status sukses atau error.
 */


// Mendefinisikan fungsi asinkron calculateAndSaveUserProfile untuk menghitung dan menyimpan profil preferensi user
export async function calculateAndSaveUserProfile(userId: string): Promise<ActionResponse> {
    // Memvalidasi format user ID yang diberikan
    const userIdValidation = validateUserId(userId);
    // Jika validasi user ID tidak valid
    if (!userIdValidation.valid) {
        // Mengembalikan respon error dengan pesan validasi
        return { status: "error", message: userIdValidation.error! };
    // Menutup blok kondisi if
    }

    // Membuat instance client Supabase dengan hak akses admin
    const supabase = await createAdminClient();

    // Menginisialisasi objek untuk menyimpan skor genre mentah (sebelum normalisasi)
    const rawGenreScores: { [key: number]: number } = {};

    // Memulai blok try untuk menangani kemungkinan error saat proses perhitungan
    try {
        // --- Langkah 1: Ambil Preferences ---
        // Mengambil data preferensi (like/dislike) user dari database
        const { data: preferences, error: prefError } = await supabase
            // Memilih tabel 'preference'
            .from('preference')
            // Memilih kolom genre_id dan type
            .select('genre_id, type')
            // Filter berdasarkan user_id
            .eq('user_id', userId);

        // Jika terjadi error saat mengambil preferensi, lempar error
        if (prefError) throw prefError;

        // Melakukan iterasi pada setiap preferensi yang ditemukan
        preferences?.forEach(pref => {
            // Jika tipe preferensi adalah 'like'
            if (pref.type === 'like') {
                // Menambahkan skor LIKE_SCORE ke genre tersebut
                rawGenreScores[pref.genre_id] = (rawGenreScores[pref.genre_id] || 0) + LIKE_SCORE;
            // Jika tipe preferensi adalah 'dislike'
            } else if (pref.type === 'dislike') {
                // Mengurangkan skor DISLIKE_SCORE dari genre tersebut (menambah nilai negatif)
                rawGenreScores[pref.genre_id] = (rawGenreScores[pref.genre_id] || 0) + DISLIKE_SCORE;
            // Menutup blok kondisi if-else
            }
        // Menutup fungsi forEach
        });

        // --- Langkah 2: Ambil History ---
        // Mengambil data riwayat tontonan user beserta genre animenya
        const { data: historyItems, error: historyError } = await supabase
            // Memilih tabel 'history'
            .from('history')
            // Melakukan join ke tabel anime dan anime_genres untuk mendapatkan genre_id
            .select(`
                anime (
                    anime_genres ( genre_id )
                )
            `)
            // Filter berdasarkan user_id
            .eq('user_id', userId);

        // Jika terjadi error saat mengambil history, lempar error
        if (historyError) throw historyError;

        // Objek untuk melacak kontribusi skor dari history per genre agar tidak melebihi batas
        const historyGenreContribution: { [key: number]: number } = {};

        // --- 1. DEFINISIKAN TIPE DATA LOKAL ---
        // Definisikan bentuk data genre anime yang diharapkan
        type AnimeGenreData = {
            genre_id: number
        };

        // Definisikan bentuk data anime yang memiliki array genre
        type AnimeData = {
            anime_genres: AnimeGenreData[]
        };

        // Definisikan bentuk baris data history yang berisi data anime
        type HistoryRow = {
            anime: AnimeData | AnimeData[] | null
        };

        // --- 2. PROSES DATA DENGAN TIPE YANG BENAR ---
        // Melakukan casting historyItems ke tipe HistoryRow[] agar aman secara tipe
        (historyItems as unknown as HistoryRow[])?.forEach((row) => {
            // Memastikan data anime berupa array, jika tunggal dijadikan array, jika null array kosong
            const animeList = Array.isArray(row.anime) ? row.anime : (row.anime ? [row.anime] : []);

            // Melakukan iterasi untuk setiap item anime dalam list
            animeList.forEach((animeData) => {
                // Memeriksa apakah data anime memiliki genre
                if (animeData.anime_genres) {
                    // Melakukan iterasi untuk setiap genre dalam anime tersebut
                    animeData.anime_genres.forEach((ag: { genre_id: number }) => {
                        // Mengambil ID genre
                        const genreId = ag.genre_id;
                        // Mendapatkan kontribusi skor history saat ini untuk genre ini
                        const currentContribution = historyGenreContribution[genreId] || 0;
                        // Jika kontribusi belum mencapai batas maksimal per genre
                        if (currentContribution < MAX_HISTORY_SCORE_PER_GENRE) {
                            // Menambahkan skor history ke skor mentah genre
                            rawGenreScores[genreId] = (rawGenreScores[genreId] || 0) + HISTORY_SCORE_PER_ANIME_GENRE;
                            // Memperbarui catatan kontribusi history untuk genre ini
                            historyGenreContribution[genreId] = currentContribution + HISTORY_SCORE_PER_ANIME_GENRE;
                        // Menutup blok kondisi if batas skor
                        }
                    // Menutup forEach genre
                    });
                // Menutup blok kondisi if ada genre
                }
            // Menutup forEach anime
            });
        // Menutup forEach row history
        });

        // --- Langkah 3: Normalisasi Skor (-1 s/d 1) ---
        // Menginisialisasi objek untuk menyimpan skor yang sudah dinormalisasi
        const normalizedGenreScores: { [key: number]: number } = {};
        // Mengambil semua nilai skor dari objek rawGenreScores
        const scores = Object.values(rawGenreScores);

        // Jika ada skor yang terkumpul
        if (scores.length > 0) {
            // Mencari nilai skor tertinggi
            const maxScore = Math.max(...scores);
            // Mencari nilai skor terendah
            const minScore = Math.min(...scores);

            // Melakukan iterasi untuk setiap genre dan skor mentahnya
            for (const [genreIdStr, score] of Object.entries(rawGenreScores)) {
                // Mengubah key string menjadi number untuk ID genre
                const genreId = Number(genreIdStr);
                // Variabel untuk menyimpan skor normalisasi sementara
                let normalizedScore = 0;

                // Jika skor maksimal sama dengan skor minimal (semua skor sama)
                if (maxScore === minScore) {
                    // Edge case: Menentukan nilai normalisasi jika tidak ada variasi skor
                    // Jika skor positif jadi 1, negatif jadi -1, nol tetap 0
                    normalizedScore = score > 0 ? 1 : (score < 0 ? -1 : 0);
                // Jika ada variasi skor
                } else {
                    // Menggunakan rumus Min-Max Scaling untuk rentang [-1, 1]
                    // Rumus: 2 * ((x - min) / (max - min)) - 1
                    normalizedScore = 2 * ((score - minScore) / (maxScore - minScore)) - 1;
                // Menutup blok if-else
                }

                // Menyimpan skor yang sudah dinormalisasi, dibulatkan 4 desimal
                normalizedGenreScores[genreId] = Number(normalizedScore.toFixed(4));
            // Menutup loop for
            }
        // Menutup blok if scores.length > 0
        }

        // --- Langkah 4: Simpan Hasil Normalisasi ---
        // Menyimpan atau memperbarui data profil genre user di database
        const { error: upsertError } = await supabase
            // Memilih tabel 'user_genre_profile'
            .from('user_genre_profile')
            // Melakukan upsert (update jika ada, insert jika belum)
            .upsert({
                // ID user
                user_id: userId,
                // Data skor genre yang sudah dinormalisasi
                genre_scores: normalizedGenreScores 
            // Opsi konflik: jika user_id sama, lakukan update
            }, { onConflict: 'user_id' });

        // Jika terjadi error saat upsert, lempar error
        if (upsertError) throw upsertError;

        // Mencetak pesan sukses ke konsol server
        console.log(`Successfully calculated and saved normalized profile for user: ${userId}`);
        // Mengembalikan respon sukses
        return { status: "success", message: "User profile updated." };

    // Menangani error yang terjadi selama proses
    } catch (error: unknown) {
        // Mencetak pesan error lengkap ke konsol
        console.error(`Error calculating profile for user ${userId}:`, error);
        // Mengembalikan respon error dengan pesan yang diekstrak
        return { status: "error", message: extractErrorMessage(error, "Failed to update profile due to an unknown error.") };
    // Menutup blok try-catch
    }
// Menutup fungsi calculateAndSaveUserProfile
}

