// Menandakan bahwa file ini dijalankan sebagai server component/action
"use server";

// Mengimpor fungsi createAdminClient dari utils/auth untuk membuat client Supabase dengan hak akses admin
import { createAdminClient } from "@/utils/auth";
// Mengimpor tipe-tipe data yang diperlukan dari lib/types
import { AnimeScore, FetchedAnimeDetails, RecommendedAnime } from "@/lib/types";
// Mengimpor fungsi validasi user ID dan ekstraksi pesan error dari helper lib
import { validateUserId, extractErrorMessage } from "../lib/helpers";

/**
 * Menghasilkan rekomendasi anime yang bervariasi.
 * Memfilter kandidat berdasarkan genre yang disukai, membatasi sekuel/entri terkait,
 * dan membatasi jumlah item per studio.
 *
 * @param userId - ID pengguna yang meminta rekomendasi.
 * @param limit - Jumlah akhir rekomendasi yang diinginkan (default 10).
 * @param candidateLimit - Jumlah maksimal kandidat awal yang diambil dan dinilai (default 1000).
 * @param poolMultiplier - Mengambil detail untuk limit * poolMultiplier kandidat potensial (default 3).
 * @param studioLimit - Jumlah maksimal rekomendasi per studio (default 2).
 * @returns Object dengan status dan daftar detail anime yang direkomendasikan.
 */

// Mendefinisikan fungsi asinkron getAnimeRecommendations untuk mendapatkan rekomendasi anime
export async function getAnimeRecommendations(
    // Parameter ID user
    userId: string,
    // Parameter batas jumlah rekomendasi (default 10)
    limit: number = 10,
    // Parameter batas kandidat awal untuk performa (default 1000)
    candidateLimit: number = 1000, 
    // Parameter pengali pool untuk mengambil lebih banyak kandidat awal (default 3)
    poolMultiplier: number = 3, 
    // Parameter batas jumlah anime per studio (default 2)
    studioLimit: number = 2
) {
    // Memvalidasi format user ID yang diberikan
    const userIdValidation = validateUserId(userId);
    // Jika validasi user ID tidak valid
    if (!userIdValidation.valid) {
        // Mengembalikan respon error dan list rekomendasi kosong
        return { status: "error", message: userIdValidation.error!, recommendations: [] };
    // Menutup blok kondisi if
    }

    // Membuat instance client Supabase dengan hak akses admin
    const supabaseAdmin = await createAdminClient();

    // Menginisialisasi objek untuk menyimpan skor genre user
    let userGenreScores: { [key: number]: number } = {};
    // Menginisialisasi array untuk menyimpan ID genre yang disukai (skor positif)
    let positiveGenreIds: number[] = [];

    // Memulai blok try untuk menangani error selama proses rekomendasi
    try {
        // --- Step 1: Get User Profile & Positive Genres ---
        // Mengambil data profil genre user dari database
        const { data: profileData, error: profileError } = await supabaseAdmin
            // Memilih tabel 'user_genre_profile'
            .from('user_genre_profile')
            // Memilih kolom 'genre_scores'
            .select('genre_scores')
            // Filter berdasarkan user_id
            .eq('user_id', userId)
            // Mengambil satu baris data
            .single();

        // Jika ada error selain 'data tidak ditemukan' (code PGRST116), lempar error
        if (profileError && profileError.code !== 'PGRST116') throw profileError; 

        // Jika data profil ditemukan dan memiliki genre_scores
        if (profileData?.genre_scores) {
            // Menyimpan skor genre ke variabel userGenreScores
            userGenreScores = profileData.genre_scores as { [key: number]: number };
            // Mendapatkan ID genre yang memiliki skor lebih dari 0
            positiveGenreIds = Object.entries(userGenreScores)
                // Filter hanya yang skornya positif
                .filter(([, score]) => score > 0)
                // Mengambil ID genre (key) dan mengubahnya menjadi angka
                .map(([genreId]) => Number.parseInt(genreId, 10));
        // Menutup blok kondisi if
        }

        // Handle case where user has no profile or no positive scores yet (fallback needed)
        // Jika tidak ada genre positif yang ditemukan (profil kosong atau baru)
        if (positiveGenreIds.length === 0) {
            // Mencetak peringatan ke konsol
            console.warn(`No positive genres found for user ${userId}. Consider fallback (e.g., popular anime).`);
            // Mengembalikan warning dan list kosong (bisa diimplementasikan fallback logik di sini)
            return { status: "warning", message: "No preferences found to generate recommendations.", recommendations: [] };
        // Menutup blok kondisi if
        }

        // --- Step 2: Get Watched Anime IDs ---
        // Mengambil daftar ID anime yang sudah ditonton oleh user
        const { data: watchedAnimeIdsData, error: historyError } = await supabaseAdmin
            // Memilih tabel 'history'
            .from('history')
            // Memilih kolom 'anime_id'
            .select('anime_id')
            // Filter berdasarkan user_id
            .eq('user_id', userId);

        // Jika terjadi error saat mengambil history, lempar error
        if (historyError) throw historyError;
        // Membuat Set dari ID anime yang sudah ditonton untuk pencarian cepat
        const watchedAnimeIds = new Set(watchedAnimeIdsData?.map(h => h.anime_id) || []);

        // --- Step 3: Fetch Candidate Anime IDs (Filtered) ---
        // Mengambil kandidat ID anime yang memiliki setidaknya satu genre positif
        // DAN belum ada di daftar tontonan.
        const { data: candidateAnimeIdsData, error: candidateError } = await supabaseAdmin
            // Memilih tabel 'anime_genres' sebagai penghubung
            .from('anime_genres')
            // Memilih kolom 'anime_id'
            .select('anime_id')
            // Filter genre_id yang ada di daftar positiveGenreIds
            .in('genre_id', positiveGenreIds) 
            // Mengecualikan anime yang sudah ditonton (not in watchedAnimeIds)
            .not('anime_id', 'in', `(${Array.from(watchedAnimeIds).join(',') || '0'})`) 
            // Membatasi jumlah pengambilan data (dilebihkan karena mungkin ada duplikat anime_id)
            .limit(candidateLimit * 5); 

        // Jika terjadi error saat mengambil kandidat, lempar error
        if (candidateError) throw candidateError;

        // Get unique candidate IDs
        // Mengambil ID unik dari kandidat yang didapat (menghilangkan duplikat)
        const uniqueCandidateIds = Array.from(new Set(candidateAnimeIdsData?.map(ag => ag.anime_id) || []));

        // Ensure we don't exceed the candidate limit after getting unique IDs
        // Membatasi jumlah kandidat akhir sesuai limit yang ditentukan
        const finalCandidateIds = uniqueCandidateIds.slice(0, candidateLimit);

        // Jika tidak ada kandidat yang ditemukan
        if (finalCandidateIds.length === 0) {
            // Mengembalikan sukses dengan pesan tidak ada anime baru
            return { status: "success", message: "No new anime found matching preferences", recommendations: [] };
        // Menutup blok kondisi if
        }


        // --- Step 4: Fetch Genres for Final Candidates ---
        // Mengambil data genre untuk semua kandidat anime yang terpilih
        const { data: candidatesWithGenres, error: genresError } = await supabaseAdmin
            // Memilih tabel 'anime_genres'
            .from('anime_genres')
            // Memilih kolom anime_id dan genre_id
            .select('anime_id, genre_id')
            // Filter berdasarkan daftar ID kandidat final
            .in('anime_id', finalCandidateIds);

        // Jika terjadi error saat mengambil genre kandidat, lempar error
        if (genresError) throw genresError;

        // Group genres by anime_id for easier scoring
        // Membuat Map untuk mengelompokkan genre berdasarkan anime_id
        const candidateGenresMap = new Map<number, number[]>();
        // Iterasi setiap baris data genre yang didapat
        candidatesWithGenres?.forEach(ag => {
            // Jika anime_id belum ada di map, buat array baru
            if (!candidateGenresMap.has(ag.anime_id)) {
                candidateGenresMap.set(ag.anime_id, []);
            // Menutup blok if
            }
            // Menambahkan genre_id ke array milik anime_id tersebut
            candidateGenresMap.get(ag.anime_id)?.push(ag.genre_id);
        // Menutup forEach
        });


        // --- Step 5: Score Candidates ---
        // Array untuk menyimpan skor setiap anime
        const animeScores: AnimeScore[] = [];
        // Iterasi setiap kandidat anime
        finalCandidateIds.forEach(animeId => {
            // Inisialisasi skor anime saat ini
            let currentAnimeScore = 0;
            // Mengambil daftar genre untuk anime ini dari map
            const genres = candidateGenresMap.get(animeId) || [];

            // Menjumlahkan skor genre user untuk setiap genre yang dimiliki anime
            genres.forEach(genreId => {
                currentAnimeScore += userGenreScores[genreId] || 0;
            // Menutup forEach genre
            });

            // Hanya mempertimbangkan anime dengan total skor positif
            if (currentAnimeScore > 0) {
                // Menambahkan anime dan skornya ke array hasil
                animeScores.push({ anime_id: animeId, score: currentAnimeScore });
            // Menutup blok if
            }
        // Menutup forEach anime
        });

        // --- Step 6: Sort & Get Top N IDs ---
        // Mengurutkan anime berdasarkan skor dari tinggi ke rendah
        animeScores.sort((a, b) => b.score - a.score);
        // Mengambil sejumlah ID teratas (lebih banyak dari limit untuk filtering lanjutan)
        const potentialTopIds = animeScores.slice(0, limit * poolMultiplier).map(item => item.anime_id); 

        // --- Step 7: Fetch Details for Top N ---
        // Jika tidak ada kandidat top yang ditemukan
        if (potentialTopIds.length === 0) {
            // Mengembalikan sukses dengan list kosong
            return { status: "success", message: "No specific recommendations found", recommendations: [] };
        // Menutup blok if
        }

        // Mengambil detail lengkap anime dari database untuk kandidat terpilih
        const { data: fetchedDetails, error: detailsError } = await supabaseAdmin
            // Memilih tabel 'anime'
            .from('anime')
            // Memilih kolom id, nama, slug, gambar, dan nama studio
            .select('id, name, slug, image, studio ( name )') 
            // Filter berdasarkan ID kandidat potensial
            .in('id', potentialTopIds);

        // Jika terjadi error saat mengambil detail, lempar error
        if (detailsError) throw detailsError;

        // Casting hasil query ke tipe FetchedAnimeDetails[]
        const potentialRecsDetails = (fetchedDetails as unknown as FetchedAnimeDetails[]) || [];

        // --- Step 8: Filter Pool for Sequels and Studio Diversity ---
        // Array untuk menyimpan rekomendasi final
        const finalRecommendations: RecommendedAnime[] = [];
        // Set untuk melacak nama seri dasar yang sudah dimasukkan (untuk menghindari sekuel berlebihan)
        const includedSeriesNames = new Set<string>(); 
        // Map untuk melacak jumlah rekomendasi per studio
        const includedStudioCounts = new Map<number, number>(); 

        // Membuat map untuk akses cepat detail anime berdasarkan ID
        const detailsMap = new Map(potentialRecsDetails?.map(anime => [anime.id, anime]));

        // Iterate through IDs in SCORE ORDER
        // Melakukan iterasi pada ID anime sesuai urutan skor tertinggi
        for (const animeId of potentialTopIds) {
            // Jika jumlah rekomendasi sudah mencapai batas limit
            if (finalRecommendations.length >= limit) {
                // Hentikan iterasi
                break; 
            // Menutup blok if
            }

            // Mengambil detail anime dari map
            const anime = detailsMap.get(animeId);
            // Jika detail tidak ditemukan, lewati
            if (!anime) continue; 

            // a) Simple Sequel Check (based on name)
            // Melakukan pengecekan sekuel sederhana berdasarkan nama
            
            // --- PERBAIKAN KEAMANAN (ReDoS Fix) ---
            // 1. Batasi panjang input sebelum regex (misal max 100 karakter)
            const safeName = anime.name.slice(0, 100); 

            // 2. Gunakan metode pencarian string sederhana
            // Daftar kata kunci sequel/season
            const sequelKeywords = ["Movie", "Season", "Part", "OVA", "Special", "II", "III", "IV", "V"];
            // Inisialisasi nama dasar dengan nama aman
            let baseName = safeName;

            // Cek apakah judul mengandung kata kunci sequel
            for (const keyword of sequelKeywords) {
                // Mencari indeks kata kunci secara case-insensitive
                const index = baseName.toLowerCase().indexOf(` ${keyword.toLowerCase()}`);
                // Jika kata kunci ditemukan
                if (index !== -1) {
                    // Memotong string sampai sebelum kata kunci
                    baseName = baseName.substring(0, index);
                    // Keluar dari loop kata kunci
                    break; 
                // Menutup blok if
                }
            // Menutup loop for keywords
            }
            
            // Fallback: Cek angka di akhir (misal "Naruto 2") menggunakan regex linear aman
            const numberMatch = baseName.match(/^(.*?)\s+\d+$/);
            // Jika cocok dengan pola "Nama Angka"
            if (numberMatch) {
                // Ambil grup pertama (Nama)
                baseName = numberMatch[1];
            // Menutup blok if
            }

            // Membersihkan whitespace dan mengubah ke huruf kecil
            baseName = baseName.trim().toLowerCase();
            // --- AKHIR PERBAIKAN ---

            // Jika nama seri dasar sudah ada di daftar rekomendasi
            if (includedSeriesNames.has(baseName.toLowerCase())) {
                // Lewati anime ini (dianggap sekuel/terkait)
                continue; 
            // Menutup blok if
            }

            // b) Studio Limit Check
            // Mendapatkan ID studio (jika ada)
            const studioId = anime.studio?.id;
            // Jika memiliki ID studio
            if (studioId) {
                // Mengambil jumlah anime dari studio ini yang sudah masuk rekomendasi
                const currentStudioCount = includedStudioCounts.get(studioId) || 0;
                // Jika sudah mencapai batas per studio
                if (currentStudioCount >= studioLimit) {
                    // Lewati anime ini
                    continue; 
                // Menutup blok if
                }
            // Menutup blok if studioId
            }

            // If not skipped, add to final list and update trackers
            // Jika lolos semua filter, tambahkan ke daftar rekomendasi
            finalRecommendations.push({
                // ID anime
                id: anime.id,
                // Nama anime
                name: anime.name,
                // Slug anime
                slug: anime.slug,
                // Gambar anime
                image: anime.image,
                // Data studio (hanya nama)
                studio: anime.studio ? { name: anime.studio.name } : null
            // Menutup objek push
            });
            // Menambahkan nama seri dasar ke set yang sudah disertakan
            includedSeriesNames.add(baseName.toLowerCase());
            // Jika ada ID studio
            if (studioId) {
                // Update counter untuk studio tersebut
                includedStudioCounts.set(studioId, (includedStudioCounts.get(studioId) || 0) + 1);
            // Menutup blok if
            }
        // Menutup loop for potentialTopIds
        }

        // Mengembalikan hasil sukses dengan daftar rekomendasi
        return { status: "success", message: "Recommendations generated", recommendations: finalRecommendations };

    // Menangani error yang terjadi di dalam blok try
    } catch (error: unknown) {
        // Mencetak error ke konsol
        console.error(`Error generating recommendations for user ${userId}:`, error);
        // Mengembalikan respon error dengan pesan yang diekstrak
        return { 
            status: "error", 
            message: extractErrorMessage(error, "Failed to generate recommendations due to an unknown error"), 
            recommendations: [] 
        // Menutup objek return error
        };
    // Menutup blok try-catch
    }
// Menutup fungsi getAnimeRecommendations
}