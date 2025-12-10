"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { toast, Toaster } from "sonner";
import { AnimeWithDetails, Genre, Studio } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ListFilter } from "lucide-react";
import { PaginationControls } from "@/components/PaginationControls";
import { useDebounce } from "@/app/hooks/useDebounce";
import { usePagination } from "@/app/hooks/usePagination";

export default function GalleryPage() {
    const [animes, setAnime] = useState<AnimeWithDetails[]>([]);
    const [studios, setStudio] = useState<Studio[]>([]);
    const [genres, setGenre] = useState<Genre[]>([]);
    const [selectedGenreIds, setSelectedGenreIds] = useState<Set<number>>(new Set());
    const [selectedStudioId, setSelectedStudioId] = useState<string>("all");
    const [loading, setLoading] = useState(false);
    const [total, setTotal] = useState(0);

    // --- CUSTOM HOOKS INTEGRATION ---
    const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search, 500); // Hook Debounce
    
    // Hook Pagination (default 20 item per halaman)
    const { page, limit, onPageChange, resetPage, getTotalPages } = usePagination(24);
    
    const supabase = createClient();
    
    // Reset halaman ke 1 jika pencarian berubah
    useEffect(() => {
        resetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedSearch]);

    const fetchAnime = useCallback(async () => {
        setLoading(true);
        try {
            let validAnimeIds: number[] | null = null;

            // --- LOGIKA FILTER GENRE (AND) ---
            if (selectedGenreIds.size > 0) {
                const genreIds = Array.from(selectedGenreIds);
                
                // 1. Cari di tabel pivot
                // Kita cari semua baris di anime_genres yang genre_id-nya termasuk dalam pilihan
                const { data: pivotData, error: pivotError } = await supabase
                    .from('anime_genres')
                    .select('anime_id')
                    .in('genre_id', genreIds);

                if (pivotError) throw pivotError;

                // 2. Hitung kemunculan setiap anime_id
                // Jika kita pilih 2 genre, anime yang valid harus muncul 2 kali di hasil query ini
                const animeCountMap = new Map<number, number>();
                pivotData?.forEach(row => {
                    const currentCount = animeCountMap.get(row.anime_id) || 0;
                    animeCountMap.set(row.anime_id, currentCount + 1);
                });

                // 3. Filter anime_id yang jumlahnya sama dengan jumlah genre yang dipilih
                validAnimeIds = [];
                for (const [animeId, count] of animeCountMap.entries()) {
                    if (count === genreIds.length) {
                        validAnimeIds.push(animeId);
                    }
                }

                // Jika tidak ada anime yang cocok dengan semua genre, langsung set kosong & return
                if (validAnimeIds.length === 0) {
                    setAnime([]);
                    setTotal(0);
                    setLoading(false);
                    return;
                }
            }
            // --- AKHIR LOGIKA GENRE ---


            // --- QUERY UTAMA ANIME ---
            let query = supabase
                .from('anime')
                // Tidak perlu !inner lagi karena filter genre sudah ditangani di atas via ID
                .select('*, studio(*), genre(*)', { count: 'exact' });

            // Terapkan filter ID dari logika genre (jika ada)
            if (validAnimeIds !== null) {
                query = query.in('id', validAnimeIds);
            }

            // Filter Search
            if (debouncedSearch) {
                query = query.ilike('name', `%${debouncedSearch}%`);
            }

            // Filter Studio
            if (selectedStudioId !== "all") {
                query = query.eq('studio_id', Number.parseInt(selectedStudioId));
            }

            // Pagination & Sorting
            const from = (page - 1) * limit;
            const to = from + limit - 1;
            
            query = query
                .order('name', { ascending: true })
                .range(from, to);

            const { data, error, count } = await query;

            if (error) throw error;

            setAnime(data as unknown as AnimeWithDetails[] || []);
            setTotal(count || 0);

        } catch (error: unknown) {
            console.error("Error fetching anime:", error);
            toast.error("Failed to load anime. Please try again.");
            setAnime([]);
            setTotal(0);
        } finally {
            setLoading(false);
        }
    }, [page, limit, debouncedSearch, selectedStudioId, selectedGenreIds, supabase]);

    // Fetch Supporting Data (Studio & Genre)
    const fetchSupportingData = useCallback(async () => {
        try {
            const [{ data: studioData }, { data: genreData }] = await Promise.all([
                supabase.from("studio").select("*").order("name"),
                supabase.from("genre").select("*").order("name"),
            ]);
            setStudio(studioData || []);
            setGenre(genreData || []);
        } catch (err) {
            console.error("Error fetching studios/genres:", err);
        }
    }, [supabase]);

    // Initial Data Fetch
    useEffect(() => {
        fetchSupportingData();
    }, [fetchSupportingData]);

    // Fetch Anime on Change
    useEffect(() => {
        fetchAnime();
    }, [fetchAnime]);

    const totalPages = getTotalPages(total); // Helper dari hook

    const handleGenreChange = (genreId: number, checked: boolean) => {
        setSelectedGenreIds(prev => {
            const next = new Set(prev);
            if (checked) {
                next.add(genreId);
            } else {
                next.delete(genreId);
            }
            return next;
        });
    };

    const handlePageChange = (newPage: number) => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        onPageChange(newPage, totalPages);
    };

    return (
        <div className="container mx-auto py-8 text-muted-foreground p-4 sm:p-4 md:p-6 lg:p-8 xl:p-0">
            <Toaster richColors theme="dark" />
            <h1 className="text-3xl font-bold mb-6 text-foreground text-center">Anime Gallery</h1>

            <div className="mb-8 p-4 bg-[#2a2a2a] border border-muted rounded-lg flex flex-col sm:flex-row gap-4 items-center">
                <div className="w-full sm:flex-1">
                    <Label htmlFor="search-anime" className="sr-only">Search Anime</Label>
                    <Input
                        id="search-anime"
                        type="search"
                        placeholder="Search by name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="bg-[#1e1e1e] border border-muted text-foreground placeholder-muted focus:ring-1 focus:ring-secondary focus:border-secondary h-10 px-4"
                    />
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="w-full sm:w-auto border-muted bg-[#1e1e1e] hover:bg-muted text-foreground h-10">
                            <ListFilter className="mr-2 h-4 w-4" />
                            Genre ({selectedGenreIds.size > 0 ? selectedGenreIds.size : 'All'})
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56 bg-[#2a2a2a] border-muted text-foreground max-h-80 overflow-y-auto">
                        <DropdownMenuLabel>Filter by Genre</DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-muted" />
                        {genres.map((genre) => (
                            <DropdownMenuCheckboxItem
                                key={genre.id}
                                checked={selectedGenreIds.has(genre.id)}
                                onCheckedChange={(checked) => handleGenreChange(genre.id, !!checked)}
                                className="cursor-pointer focus:bg-muted"
                            >
                                {genre.name}
                            </DropdownMenuCheckboxItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>

                <Select value={selectedStudioId} onValueChange={setSelectedStudioId}>
                    <SelectTrigger className="w-full sm:w-[180px] border-muted bg-[#1e1e1e] hover:bg-muted text-foreground h-10">
                        <SelectValue placeholder="Studio (All)" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#2a2a2a] border-muted text-foreground max-h-80 overflow-y-auto">
                        <SelectItem value="all" className="cursor-pointer focus:bg-muted">Studio (All)</SelectItem>
                        {studios.map((studio) => (
                            <SelectItem key={studio.id} value={studio.id.toString()} className="cursor-pointer focus:bg-muted">
                                {studio.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {loading ? (
                <p className="text-muted-foreground text-center py-10">Loading anime...</p>
            ) : animes.length === 0 ? (
                <p className="text-muted-foreground text-center py-10">
                    No anime found matching your criteria.
                </p>
            ) : (
                <>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                        {animes.map((anime) => (
                            <Link
                                key={anime.id}
                                href={`/anime/${anime.slug || anime.id}`}
                                className="group rounded-md overflow-hidden relative block aspect-[2/3] border border-transparent hover:border-orange-500 transition-colors duration-200 shadow-md bg-[#2a2a2a]"
                            >
                                <Image
                                    src={anime.image || '/placeholder.png'}
                                    alt={anime.name}
                                    fill
                                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16.6vw"
                                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/60 to-transparent p-2 md:p-3">
                                    <h4 className="text-foreground text-xs sm:text-sm font-medium truncate group-hover:text-orange-400">
                                        {anime.name}
                                    </h4>
                                    <p className="text-xs text-neutral-400 truncate mt-0.5">{anime.studio?.name || 'Unknown'}</p>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <PaginationControls
                            currentPage={page}
                            totalPages={totalPages}
                            onPageChange={handlePageChange}
                        />
                    )}
                </>
            )}
        </div>
    );
}