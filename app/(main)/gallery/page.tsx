// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor hooks React
import { useCallback, useEffect, useState } from "react";
// Mengimpor client supabase
import { createClient } from "@/utils/supabase/client";
// Mengimpor Link dan Image dari Next.js
import Link from "next/link";
import Image from "next/image";
// Mengimpor komponen UI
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

// Halaman Gallery (Daftar Anime dengan Filter)
export default function GalleryPage() {
    // State untuk menyimpan daftar anime
    const [animes, setAnime] = useState<AnimeWithDetails[]>([]);
    // State untuk daftar studio (opsi filter)
    const [studios, setStudio] = useState<Studio[]>([]);
    // State untuk daftar genre (opsi filter)
    const [genres, setGenre] = useState<Genre[]>([]);
    // State untuk genre yang dipilih (multiple)
    const [selectedGenreIds, setSelectedGenreIds] = useState<Set<number>>(new Set());
    // State untuk studio yang dipilih (single)
    const [selectedStudioId, setSelectedStudioId] = useState<string>("all");
    // State loading
    const [loading, setLoading] = useState(false);
    // State total item (untuk pagination)
    const [total, setTotal] = useState(0);

    // --- CUSTOM HOOKS INTEGRATION ---
    // State untuk search input
    const [search, setSearch] = useState("");
    // Debounce search input agar tidak spam request
    const debouncedSearch = useDebounce(search, 500); // Hook Debounce
    
    // Hook Pagination (default 24 item per halaman agar grid rapi)
    const { page, limit, onPageChange, resetPage, getTotalPages } = usePagination(24);
    
    // Buat client supabase
    const supabase = createClient();
    
    // Reset halaman ke 1 jika pencarian berubah
    useEffect(() => {
        resetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedSearch]);

    // Fungsi utama fetch anime dengan filter
    const fetchAnime = useCallback(async () => {
        // Set loading true
        setLoading(true);
        try {
            // Variable untuk menyimpan ID anime yang valid berdasarkan filter genre
            let validAnimeIds: number[] | null = null;

            // --- LOGIKA FILTER GENRE (AND) ---
            // Jika ada genre yang dipilih
            if (selectedGenreIds.size > 0) {
                const genreIds = Array.from(selectedGenreIds);
                
                // 1. Cari di tabel pivot (anime_genres)
                // Kita cari semua baris di anime_genres yang genre_id-nya termasuk dalam pilihan
                const { data: pivotData, error: pivotError } = await supabase
                    .from('anime_genres')
                    .select('anime_id')
                    .in('genre_id', genreIds);

                if (pivotError) throw pivotError;

                // 2. Hitung kemunculan setiap anime_id
                // Jika kita pilih 2 genre, anime yang valid harus muncul 2 kali di hasil query ini (AND logic)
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
            // Mulai query ke tabel anime
            let query = supabase
                .from('anime')
                // Tidak perlu !inner lagi karena filter genre sudah ditangani di atas via ID
                // Ambil relasi studio dan genre
                .select('*, studio(*), genre(*)', { count: 'exact' });

            // Terapkan filter ID dari logika genre (jika ada filter genre)
            if (validAnimeIds !== null) {
                query = query.in('id', validAnimeIds);
            }

            // Filter Search (Case insensitive like)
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
            
            // Urutkan berdasarkan nama dan limit range
            query = query
                .order('name', { ascending: true })
                .range(from, to);

            // Eksekusi query
            const { data, error, count } = await query;

            // Handle error
            if (error) throw error;

            // Set data anime dan total count
            setAnime(data as unknown as AnimeWithDetails[] || []);
            setTotal(count || 0);

        } catch (error: unknown) {
            console.error("Error fetching anime:", error);
            toast.error("Failed to load anime. Please try again.");
            setAnime([]);
            setTotal(0);
        } finally {
            // Set loading false
            setLoading(false);
        }
    // Dependency array untuk useCallback
    }, [page, limit, debouncedSearch, selectedStudioId, selectedGenreIds, supabase]);

    // Fetch Supporting Data (Studio & Genre) untuk filter options
    const fetchSupportingData = useCallback(async () => {
        try {
            // Fetch studio dan genre secara paralel
            const [{ data: studioData }, { data: genreData }] = await Promise.all([
                supabase.from("studio").select("*").order("name"),
                supabase.from("genre").select("*").order("name"),
            ]);
            // Set state options
            setStudio(studioData || []);
            setGenre(genreData || []);
        } catch (err) {
            console.error("Error fetching studios/genres:", err);
        }
    }, [supabase]);

    // Initial Data Fetch (Supporting Data)
    useEffect(() => {
        fetchSupportingData();
    }, [fetchSupportingData]);

    // Fetch Anime on Change (ketika filter/page berubah)
    useEffect(() => {
        fetchAnime();
    }, [fetchAnime]);

    // Helper pagination
    const totalPages = getTotalPages(total); 

    // Handler perubahan filter genre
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

    // Handler perubahan halaman (dengan scroll ke atas)
    const handlePageChange = (newPage: number) => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        onPageChange(newPage, totalPages);
    };

    // Render Halaman
    return (
        // Container
        <div className="container mx-auto py-8 text-muted-foreground p-4 sm:p-4 md:p-6 lg:p-8 xl:p-0">
            <Toaster richColors theme="dark" />
            <h1 className="text-3xl font-bold mb-6 text-foreground text-center">Anime Gallery</h1>

            {/* Bagian Filter */}
            <div className="mb-8 p-4 bg-[#2a2a2a] border border-muted rounded-lg flex flex-col sm:flex-row gap-4 items-center">
                {/* Search Input */}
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

                {/* Filter Genre Dropdown */}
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

                {/* Filter Studio Select */}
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

            {/* Daftar Anime */}
            {loading ? (
                // State Loading
                <p className="text-muted-foreground text-center py-10">Loading anime...</p>
            ) : animes.length === 0 ? (
                // State Kosong
                <p className="text-muted-foreground text-center py-10">
                    No anime found matching your criteria.
                </p>
            ) : (
                // Grid Anime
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

                    {/* Pagination Controls */}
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