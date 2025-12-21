
// Mengimpor tipe Tables dari definisi database yang digenerate oleh Supabase
import type { Tables } from '@/types/database';

// Mendefinisikan tipe 'Anime' alias dari tabel 'anime'
export type Anime = Tables<'anime'>;
// Mendefinisikan tipe 'Genre' alias dari tabel 'genre'
export type Genre = Tables<'genre'>;
// Mendefinisikan tipe 'Studio' alias dari tabel 'studio'
export type Studio = Tables<'studio'>;
// Mendefinisikan tipe 'History' alias dari tabel 'history'
export type History = Tables<'history'>;
// Mendefinisikan tipe 'Preference' alias dari tabel 'preference'
export type Preference = Tables<'preference'>;

// Mendefinisikan tipe AnimeWithDetails yang memperluas tipe Anime
export type AnimeWithDetails = Anime & {
    // Properti studio yang bisa berupa objek Studio atau null
    studio: Studio | null;
    // Properti genre yang berupa array dari objek Genre
    genre: Genre[];
// Menutup definisi tipe AnimeWithDetails
};

// Mendefinisikan tipe StudioGenre untuk data gabungan studio dan genre
export type StudioGenre = {
    // Array dari objek Studio
    studio: Studio[];
    // Array dari objek Genre
    genre: Genre[];
// Menutup definisi tipe StudioGenre
};

// Mendefinisikan tipe WatchlistItemWithDetails yang memperluas tipe History
export type WatchlistItemWithDetails = History & {
    // Properti anime yang berisi detail anime atau null
    anime: AnimeWithDetails | null;
// Menutup definisi tipe WatchlistItemWithDetails
};

// Mendefinisikan tipe PreferenceWithGenre yang memperluas tipe Preference
export type PreferenceWithGenre = Preference & {
    // Properti genre yang berisi detail genre atau null
    genre: Genre | null;
// Menutup definisi tipe PreferenceWithGenre
};

// Mendefinisikan tipe RecommendedAnime dengan memilih sebagian properti dari Anime
export type RecommendedAnime = Pick<Anime, 'id' | 'name' | 'slug' | 'image'> & {
    // Properti studio yang hanya mengambil nama studio atau null
    studio: Pick<Studio, 'name'> | null;
// Menutup definisi tipe RecommendedAnime
};

// Mendefinisikan tipe FetchedAnimeDetails mirip dengan RecommendedAnime tapi dengan ID studio
export type FetchedAnimeDetails = Pick<Anime, 'id' | 'name' | 'slug' | 'image'> & {
    // Properti studio yang mengambil id dan nama atau null
    studio: Pick<Studio, 'id' | 'name'> | null;
// Menutup definisi tipe FetchedAnimeDetails
};

// Mendefinisikan tipe AnimeScore untuk keperluan rekomendasi
export type AnimeScore = {
    // ID anime
    anime_id: number;
    // Nilai skor
    score: number;
// Menutup definisi tipe AnimeScore
};

// Mendefinisikan tipe props untuk form update anime
export type UpdateAnimeFormProps = {
    // Objek anime dengan detail
    anime: AnimeWithDetails;
    // Daftar semua studio
    studios: Studio[];
    // Daftar semua genre
    genres: Genre[];
    // Callback function jika sukses
    onSuccess: () => void;
// Menutup definisi tipe UpdateAnimeFormProps
};

// Mendefinisikan tipe props untuk komponen delete anime
export type DeleteAnimeProps = {
    // Objek anime yang akan dihapus
    anime: AnimeWithDetails;
    // State boolean untuk dialog terbuka
    open: boolean;
    // Fungsi untuk mengubah state open
    onOpenChange: (open: boolean) => void;
    // Callback function jika sukses
    onSuccess: () => void;
// Menutup definisi tipe DeleteAnimeProps
};

// Mendefinisikan tipe props untuk form insert anime
export type InsertAnimeFormProps = {
    // Daftar semua studio
    studios: Studio[];
    // Daftar semua genre
    genres: Genre[];
    // Callback function jika sukses
    onSuccess: () => void;
// Menutup definisi tipe InsertAnimeFormProps
};

// Mendefinisikan tipe props untuk kontrol paginasi
export type PaginationControlsProps = {
    // Halaman saat ini
    currentPage: number;
    // Total halaman
    totalPages: number;
    // Fungsi callback saat halaman berubah
    onPageChange: (page: number, total: number) => void;
// Menutup definisi tipe PaginationControlsProps
}

// Mendefinisikan tipe props untuk form insert genre
export type InsertGenreFormProps = {
    // Callback function jika sukses
    onSuccess: () => void;
// Menutup definisi tipe InsertGenreFormProps
};

// Mendefinisikan tipe props untuk form update genre
export type UpdateGenreFormProps = {
    // Objek genre yang akan diupdate
    genre: Genre;
    // Callback function jika sukses
    onSuccess: () => void;
// Menutup definisi tipe UpdateGenreFormProps
};

// Mendefinisikan tipe props untuk komponen delete genre
export type DeleteGenreProps = {
    // Objek genre yang akan dihapus
    genre: Genre;
    // State boolean dialog
    open: boolean;
    // Fungsi ubah state dialog
    onOpenChange: (open: boolean) => void;
    // Callback function jika sukses
    onSuccess: () => void;
// Menutup definisi tipe DeleteGenreProps
};

// Mendefinisikan tipe props untuk form insert studio
export type InsertStudioFormProps = {
    // Callback function jika sukses
    onSuccess: () => void;
// Menutup definisi tipe InsertStudioFormProps
};

// Mendefinisikan tipe props untuk form update studio
export type UpdateStudioFormProps = {
    // Objek studio yang akan diupdate
    studio: Studio;
    // Callback function jika sukses
    onSuccess: () => void;
// Menutup definisi tipe UpdateStudioFormProps
};

// Mendefinisikan tipe props untuk komponen delete studio
export type DeleteStudioProps = {
    // Objek studio yang akan dihapus
    studio: Studio;
    // State boolean dialog
    open: boolean;
    // Fungsi ubah state dialog
    onOpenChange: (open: boolean) => void;
    // Callback function jika sukses
    onSuccess: () => void;
// Menutup definisi tipe DeleteStudioProps
};

// Mendefinisikan tipe props untuk halaman pencarian
export type SearchPageProps = {
    // Parameter pencarian dari URL
    searchParams: { [key: string]: string | string[] | undefined };
// Menutup definisi tipe SearchPageProps
};

// Server Action Response Types
// Mendefinisikan tipe Union untuk respons Server Action (bisa sukses, error, atau warning)
export type ActionResponse<T = null> = 
    // Tipe jika sukses
    | { status: "success"; message: string; data?: T }
    // Tipe jika error
    | { status: "error"; message: string }
    // Tipe jika warning
    | { status: "warning"; message: string };

// Auth Response dengan user property langsung untuk kompatibilitas
// Mendefinisikan tipe respons khusus untuk otentikasi
export type AuthResponse = 
    // Jika sukses, berisi user object
    | { status: "success"; message?: string; user: { id: string; email?: string } | null }
    // Jika error, user adalah null
    | { status: "error"; message: string; user: null };

