// Import createClient dari supabase-js untuk berinteraksi dengan database Supabase
import { createClient } from "@supabase/supabase-js";
// Import slugify untuk membuat slug URL-friendly dari judul anime
import slugify from "slugify";
// Import dotenv untuk memuat variabel lingkungan dari file .env
import dotenv from "dotenv";
// Import cli-progress untuk menampilkan progress bar di terminal
import cliProgress from "cli-progress";

// Memuat konfigurasi environment variables dari file .env.local
dotenv.config({ path: ".env.local" });

// Definisi tipe data sederhana untuk Genre yang diambil dari API Jikan
type Genre = { name: string };

// Membuat instance client Supabase menggunakan URL dan Service Role Key (untuk akses penuh/admin)
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Fungsi helper untuk menunda eksekusi (sleep) selama sekian milidetik
async function delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

// Fungsi helper untuk melakukan fetch data dengan mekanisme retry otomatis jika gagal
async function safeFetch(url: string, retries = 3) {
    // Melakukan loop sebanyak jumlah retry yang ditentukan
    for (let i = 0; i < retries; i++) {
        try {
            // Melakukan request fetch ke URL
            const res = await fetch(url);
            // Jika respons tidak OK (status code bukan 2xx), lempar error
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            // Mengembalikan hasil parsing JSON dari respons
            return await res.json();
        } catch (err) {
            // Mencetak peringatan jika terjadi error fetch
            console.warn(`⚠️ Fetch error on ${url}, retry ${i + 1}/${retries}:`, err);
            // Menunggu 3 detik sebelum mencoba lagi
            await delay(3000);
        }
    }
    // Jika semua percobaan gagal, lempar error terakhir
    throw new Error(`❌ Failed to fetch ${url} after ${retries} retries`);
}

// Fungsi utama untuk menyinkronkan data anime dari Jikan API ke Supabase
async function syncAnimeFromJikan() {
    // Inisialisasi nomor halaman awal
    let page = 1;
    // Flag untuk menandakan apakah masih ada halaman berikutnya
    let hasNextPage = true;
    // Counter untuk jumlah total anime yang berhasil dimasukkan/diupdate
    let totalInserted = 0;
    // Membuat instance progress bar
    const progressBar = new cliProgress.SingleBar(
        {
            // Format tampilan progress bar
            format: "📦 Page {page} | Progress [{bar}] {percentage}% | {value}/{total} anime synced",
            // Menyembunyikan kursor terminal saat progress bar berjalan
            hideCursor: true,
        },
        cliProgress.Presets.shades_classic
    );

    // Loop utama untuk memproses halaman demi halaman
    while (hasNextPage) {
        // Mencetak info halaman yang sedang diproses
        console.log(`\n📥 [PAGE ${page}] Fetching anime list...`);
        // Mengambil data anime dari API Jikan (Top Anime) dengan limit 25 per halaman
        const { data, pagination } = await safeFetch(
            `https://api.jikan.moe/v4/top/anime?page=${page}&limit=25`
        );

        // Jika tidak ada data yang dikembalikan, hentikan proses
        if (!data || data.length === 0) {
            console.log("⚠️ No data found on this page, stopping...");
            break;
        }

        // Memulai progress bar dengan total item di halaman ini
        progressBar.start(data.length, 0, { page });

        // Loop untuk memproses setiap item anime dalam data yang diambil
        for (const [index, anime] of data.entries()) {
            try {
                // --- Filter ---
                // Daftar genre dewasa yang ingin diblokir/dilewati
                const blockedGenres = ["hentai", "erotica", "ecchi"];
                // Memeriksa apakah anime memiliki genre terlarang
                const hasBlockedGenre = (anime.genres as Genre[] | undefined)?.some((g) =>
                    blockedGenres.includes(g.name.toLowerCase())
                );

                // Jika anime termasuk kategori dewasa, lewati
                if (hasBlockedGenre) {
                    console.log(`⛔ Skipping adult genre: ${anime.title}`);
                    progressBar.update(index + 1);
                    continue;
                }

                // Membuat slug dari judul anime
                const slug = slugify(anime.title, { lower: true });
                // Mengambil nama studio pertama, atau default "Unknown Studio" jika tidak ada
                const studioName = anime.studios?.[0]?.name || "Unknown Studio";

                // --- Studio ---
                // Mencari apakah studio sudah ada di database Supabase
                const { data: studioFound, error: studioError } = await supabase
                    .from("studio")
                    .select("id")
                    .eq("name", studioName)
                    .single();

                // Mengabaikan error PGRST116 (Row not found), lanjut jika error lain
                if (studioError && studioError.code !== "PGRST116") continue;

                let studioData = studioFound;

                // Jika studio belum ada, buat baru
                if (!studioData) {
                    const { data: newStudio } = await supabase
                        .from("studio")
                        .insert({ name: studioName })
                        .select()
                        .single();

                    studioData = newStudio;
                }

                // --- Anime ---
                // Melakukan upsert (update or insert) data anime ke database
                const { data: animeData, error: animeError } = await supabase
                    .from("anime")
                    .upsert(
                        {
                            id: anime.mal_id, // Menggunakan ID dari MAL
                            name: anime.title,
                            description: anime.synopsis,
                            image: anime.images?.jpg?.large_image_url,
                            studio_id: studioData?.id || null,
                            slug,
                        },
                        { onConflict: "id" } // Konflik berdasarkan ID
                    )
                    .select()
                    .single();

                // Jika gagal upsert anime, lewati ke item berikutnya
                if (animeError) continue;

                // Increment counter total inserted
                totalInserted++;

                // --- Genre ---
                // Loop untuk memproses setiap genre dari anime tersebut
                for (const genre of anime.genres || []) {
                    // Mencari apakah genre sudah ada di database
                    const { data: genreDataRaw, error: genreError } = await supabase
                        .from("genre")
                        .select("id")
                        .eq("name", genre.name)
                        .single();

                    if (genreError && genreError.code !== "PGRST116") continue;

                    let genreData = genreDataRaw;

                    // Jika genre belum ada, buat baru
                    if (!genreData) {
                        const { data: newGenre } = await supabase
                            .from("genre")
                            .insert({ id: genre.mal_id, name: genre.name }) // Menggunakan ID genre dari MAL jika memungkinkan/diinginkan
                            .select()
                            .single();

                        genreData = newGenre;
                    }

                    // Menghubungkan anime dengan genre di tabel pivot anime_genres
                    if (genreData && genreData.id && animeData && animeData.id) {
                        await supabase
                            .from("anime_genres")
                            .upsert(
                                {
                                    anime_id: animeData.id,
                                    genre_id: genreData.id,
                                },
                                { onConflict: "anime_id,genre_id" } // Mencegah duplikasi relasi
                            );
                    }
                }

                // Update progress bar
                progressBar.update(index + 1);
                // Delay kecil untuk rate limiting (opsional, tapi baik untuk mencegah spamming DB/API)
                await delay(500);
            } catch (err) {
                // Menangkap error tak terduga per item
                console.error("💥 Unexpected error processing anime:", err);
                await delay(2000);
            }
        }

        // Hentikan progress bar untuk halaman ini
        progressBar.stop();
        console.log(`✅ Page ${page} completed. Total so far: ${totalInserted}`);
        // Cek apakah API memberitahu ada halaman berikutnya
        hasNextPage = pagination?.has_next_page ?? false;
        // Pindah ke halaman berikutnya
        page++;
        // Delay antar halaman untuk menghormati rate limit API Jikan
        await delay(2000);
    }

    // Mencetak pesan selesai
    console.log(`\n🎉 Sync finished successfully! Total inserted: ${totalInserted}`);
}

// Menjalankan fungsi syncAnimeFromJikan dan menangkap error fatal
syncAnimeFromJikan().catch((err) => {
    console.error("💀 Fatal error:", err);
});
