"use server";

import { createAdminClient } from "@/utils/auth";
import type { ActionResponse } from "@/lib/types";


const LIKE_SCORE = 5;
const DISLIKE_SCORE = -15;
const HISTORY_SCORE_PER_ANIME_GENRE = 1;
const MAX_HISTORY_SCORE_PER_GENRE = 10;

/**
 * Menghitung skor preferensi genre untuk pengguna berdasarkan
 * tabel 'preference' dan 'history', lalu menyimpannya
 * ke tabel 'user_genre_profile'.
 *
 * @param userId - ID pengguna yang profilnya akan dihitung.
 * @returns Object dengan status sukses atau error.
 */


export async function calculateAndSaveUserProfile(userId: string): Promise<ActionResponse> {
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
        return { status: "error", message: "User ID is required." };
    }

    const supabase = await createAdminClient();

    // Objek untuk menyimpan skor genre MENTAH
    const rawGenreScores: { [key: number]: number } = {};

    try {
        // --- Langkah 1: Ambil Preferences ---
        const { data: preferences, error: prefError } = await supabase
            .from('preference')
            .select('genre_id, type')
            .eq('user_id', userId);

        if (prefError) throw prefError;

        preferences?.forEach(pref => {
            if (pref.type === 'like') {
                rawGenreScores[pref.genre_id] = (rawGenreScores[pref.genre_id] || 0) + LIKE_SCORE;
            } else if (pref.type === 'dislike') {
                rawGenreScores[pref.genre_id] = (rawGenreScores[pref.genre_id] || 0) + DISLIKE_SCORE;
            }
        });

        // --- Langkah 2: Ambil History ---
        const { data: historyItems, error: historyError } = await supabase
            .from('history')
            .select(`
                anime (
                    anime_genres ( genre_id )
                )
            `)
            .eq('user_id', userId);

        if (historyError) throw historyError;

        const historyGenreContribution: { [key: number]: number } = {};

        // --- 1. DEFINISIKAN TIPE DATA LOKAL ---
        // Definisikan bentuk data yang kita harapkan dari query agar TypeScript senang
        type AnimeGenreData = {
            genre_id: number
        };

        type AnimeData = {
            anime_genres: AnimeGenreData[]
        };

        type HistoryRow = {
            anime: AnimeData | AnimeData[] | null
        };

        // --- 2. PROSES DATA DENGAN TIPE YANG BENAR ---
        // Cast historyItems ke tipe HistoryRow[] menggunakan 'unknown' sebagai perantara
        (historyItems as unknown as HistoryRow[])?.forEach((row) => {
            // Cek struktur array/objek anime seperti sebelumnya
            const animeList = Array.isArray(row.anime) ? row.anime : (row.anime ? [row.anime] : []);

            // Iterasi setiap anime (sekarang animeData sudah bertipe AnimeData, bukan any)
            animeList.forEach((animeData) => {
                if (animeData.anime_genres) {
                    animeData.anime_genres.forEach((ag: { genre_id: number }) => {
                        const genreId = ag.genre_id;
                        const currentContribution = historyGenreContribution[genreId] || 0;
                        if (currentContribution < MAX_HISTORY_SCORE_PER_GENRE) {
                            rawGenreScores[genreId] = (rawGenreScores[genreId] || 0) + HISTORY_SCORE_PER_ANIME_GENRE;
                            historyGenreContribution[genreId] = currentContribution + HISTORY_SCORE_PER_ANIME_GENRE;
                        }
                    });
                }
            });
        });

        // --- Langkah 3: Normalisasi Skor (-1 s/d 1) ---
        const normalizedGenreScores: { [key: number]: number } = {};
        const scores = Object.values(rawGenreScores);

        if (scores.length > 0) {
            const maxScore = Math.max(...scores);
            const minScore = Math.min(...scores);

            // Iterasi semua genreId yang ada skornya
            for (const [genreIdStr, score] of Object.entries(rawGenreScores)) {
                const genreId = Number(genreIdStr);
                let normalizedScore = 0;

                if (maxScore === minScore) {
                    // Edge case: Jika semua skor sama (atau cuma 1 data), 
                    // kita bisa set ke 0 (netral) atau 1 (positif). 
                    // Disini saya set ke 1 jika skor positif, -1 jika negatif, 0 jika 0.
                    normalizedScore = score > 0 ? 1 : (score < 0 ? -1 : 0);
                } else {
                    // Rumus Min-Max Scaling ke range [-1, 1]
                    // Formula: 2 * ((x - min) / (max - min)) - 1
                    normalizedScore = 2 * ((score - minScore) / (maxScore - minScore)) - 1;
                }

                // Simpan hasil (dibulatkan 4 desimal biar rapi)
                normalizedGenreScores[genreId] = Number(normalizedScore.toFixed(4));
            }
        }

        // --- Langkah 4: Simpan Hasil Normalisasi ---
        const { error: upsertError } = await supabase
            .from('user_genre_profile')
            .upsert({
                user_id: userId,
                genre_scores: normalizedGenreScores // Simpan skor ternormalisasi
            }, { onConflict: 'user_id' });

        if (upsertError) throw upsertError;

        console.log(`Successfully calculated and saved normalized profile for user: ${userId}`);
        return { status: "success", message: "User profile updated." };

    } catch (error: unknown) {
        let errorMessage = "Failed to update profile due to an unknown error.";
        if (error instanceof Error) {
            errorMessage = `Failed to update profile: ${error.message}`;
        }
        console.error(`Error calculating profile for user ${userId}:`, error);
        return { status: "error", message: errorMessage };
    }
}

