"use client";

import { useEffect, useState } from "react";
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
import { useDebounce } from "@uidotdev/usehooks";

const PaginationControls = ({
    currentPage,
    totalPages,
    onPageChange
}: {
    currentPage: number,
    totalPages: number,
    onPageChange: (page: number) => void
}) => {
    return (
        <div className="flex justify-center items-center gap-4 mt-8 pb-4">
            <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                className="border-neutral-700 hover:bg-neutral-800 text-foreground"
            >
                Previous
            </Button>
            <span className="text-sm text-neutral-400">
                Page <span className="text-foreground font-bold">{currentPage}</span> of {totalPages}
            </span>
            <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="border-neutral-700 hover:bg-neutral-800 text-foreground"
            >
                Next
            </Button>
        </div>
    );
};

export default function GalleryPage() {
    const [animeList, setAnimeList] = useState<AnimeWithDetails[]>([]);
    const [allGenres, setAllGenres] = useState<Genre[]>([]);
    const [allStudios, setAllStudios] = useState<Studio[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearch = useDebounce(searchQuery, 500);

    const [selectedGenreIds, setSelectedGenreIds] = useState<Set<number>>(new Set());
    const [selectedStudioId, setSelectedStudioId] = useState<string>("all");

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(18);
    const [totalCount, setTotalCount] = useState(0);

    useEffect(() => {
        const fetchMetadata = async () => {
            const supabase = createClient();
            const { data: genres } = await supabase.from('genre').select('*').order('name');
            const { data: studios } = await supabase.from('studio').select('*').order('name');

            if (genres) setAllGenres(genres);
            if (studios) setAllStudios(studios);
        };
        fetchMetadata();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [debouncedSearch, selectedGenreIds, selectedStudioId]);

    useEffect(() => {
        const fetchAnime = async () => {
            setIsLoading(true);
            const supabase = createClient();

            const from = (currentPage - 1) * itemsPerPage;
            const to = from + itemsPerPage - 1;

            try {
                let query = supabase
                    .from('anime')
                    .select('*, studio(*), genre!inner(*)', { count: 'exact' });

                if (debouncedSearch) {
                    query = query.ilike('name', `%${debouncedSearch}%`);
                }

                if (selectedStudioId !== "all") {
                    query = query.eq('studio_id', parseInt(selectedStudioId));
                }

                if (selectedGenreIds.size > 0) {
                    const ids = Array.from(selectedGenreIds);
                    query = query.in('genre.id', ids);
                }

                query = query.order('name', { ascending: true }).range(from, to);

                const { data, error, count } = await query;

                if (error) throw error;

                setAnimeList(data as AnimeWithDetails[] || []);
                setTotalCount(count || 0);

            } catch (error: unknown) {
                console.error("Error fetching anime:", error);
                toast.error("Failed to load anime.");
                setAnimeList([]);
                setTotalCount(0);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAnime();
    }, [currentPage, itemsPerPage, debouncedSearch, selectedStudioId, selectedGenreIds]);

    const totalPages = Math.ceil(totalCount / itemsPerPage);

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

    const handlePageChange = (page: number) => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setCurrentPage(page);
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
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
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
                        {allGenres.map((genre) => (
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
                        {allStudios.map((studio) => (
                            <SelectItem key={studio.id} value={studio.id.toString()} className="cursor-pointer focus:bg-muted">
                                {studio.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {isLoading ? (
                <p className="text-muted-foreground text-center py-10">Loading anime...</p>
            ) : animeList.length === 0 ? (
                <p className="text-muted-foreground text-center py-10">
                    No anime found matching your criteria.
                </p>
            ) : (
                <>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                        {animeList.map((anime) => (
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
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={handlePageChange}
                        />
                    )}
                </>
            )}
        </div>
    );
}