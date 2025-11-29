
import type { Tables } from '@/types/database4';

export type Anime = Tables<'anime'>;
export type Genre = Tables<'genre'>;
export type Studio = Tables<'studio'>;
export type History = Tables<'history'>;
export type Preference = Tables<'preference'>;

export type AnimeWithDetails = Anime & {
    studio: Studio | null;
    genre: Genre[];
};

export type StudioGenre = {
    studio: Studio[];
    genre: Genre[];
};

export type WatchlistItemWithDetails = History & {
    anime: AnimeWithDetails | null;
};

export type PreferenceWithGenre = Preference & {
    genre: Genre | null;
};

export type RecommendedAnime = Pick<Anime, 'id' | 'name' | 'slug' | 'image'> & {
    studio: Pick<Studio, 'name'> | null;
};

export type FetchedAnimeDetails = Pick<Anime, 'id' | 'name' | 'slug' | 'image'> & {
    studio: Pick<Studio, 'id' | 'name'> | null;
};

export type AnimeScore = {
    anime_id: number;
    score: number;
};

export type UpdateAnimeFormProps = {
    anime: AnimeWithDetails;
    studios: Studio[];
    genres: Genre[];
    onSuccess: () => void;
};

export type DeleteAnimeProps = {
    anime: AnimeWithDetails;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
};

export type InsertAnimeFormProps = {
    studios: Studio[];
    genres: Genre[];
    onSuccess: () => void;
};

export type PaginationControlsProps = {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number, total: number) => void;
}

export type InsertGenreFormProps = {
    onSuccess: () => void;
};

export type UpdateGenreFormProps = {
    genre: Genre;
    onSuccess: () => void;
};

export type DeleteGenreProps = {
    genre: Genre;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
};

export type InsertStudioFormProps = {
    onSuccess: () => void;
};

export type UpdateStudioFormProps = {
    studio: Studio;
    onSuccess: () => void;
};

export type DeleteStudioProps = {
    studio: Studio;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
};

export type SearchPageProps = {
    searchParams: { [key: string]: string | string[] | undefined };
};

// Server Action Response Types
export type ActionResponse<T = null> = 
    | { status: "success"; message: string; data?: T }
    | { status: "error"; message: string }
    | { status: "warning"; message: string };

// Auth Response dengan user property langsung untuk kompatibilitas
export type AuthResponse = 
    | { status: "success"; message?: string; user: { id: string; email?: string } | null }
    | { status: "error"; message: string; user: null };
