"use client";

import DeleteGenreDialog from "@/components/DeleteGenreDialog";
import InsertGenreForm from "@/components/InsertGenreForm";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuGroup, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
// Gunakan komponen Table dari shadcn atau tag html biasa, di sini saya gunakan tag html
// untuk konsistensi scroll container seperti halaman Anime/Studio
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import UpdateGenreForm from "@/components/UpdateGenreForm";
import { Genre } from "@/lib/types";
import { createClient } from "@/utils/supabase/client";
import { useDebounce } from "@uidotdev/usehooks";
import { Ellipsis, Search, Loader2 } from "lucide-react"; // Tambah Loader2
import { useEffect, useState } from "react";
import { toast, Toaster } from "sonner";

const PaginationControls = ({ currentPage, totalPages, onPageChange }: { currentPage: number, totalPages: number, onPageChange: (page: number) => void }) => {
    return (
        <div className="flex justify-center items-center gap-4 p-4 border-t border-border bg-background"> {/* Tambah styling */}
            <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                className="border-muted hover:bg-muted"
            >
                Prev
            </Button>
            <span className="text-sm text-muted-foreground">
                Page <span className="text-foreground font-bold">{currentPage}</span> of {totalPages}
            </span>
            <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="border-muted hover:bg-muted"
            >
                Next
            </Button>
        </div>
    );
}

export default function GenreList() {
    // ... (State sama)
    const [genres, setGenre] = useState<Genre[]>([]);
    const [createDialog, setCreateDialog] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [selectedGenre, setSelectedGenre] = useState<{
        genre: Genre;
        action: 'edit' | 'delete';
    } | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearchQuery = useDebounce(searchQuery, 300);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(12);
    const [totalCount, setTotalCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    // ... (useEffect fetchGenre sama)
    useEffect(() => {
        const fetchGenre = async () => {
            setIsLoading(true);
            const startIndex = (currentPage - 1) * itemsPerPage;
            const endIndex = startIndex + itemsPerPage - 1;

            const supabase = createClient();
            let query = supabase
                .from('genre')
                .select('*', { count: 'exact' });

            if (debouncedSearchQuery) {
                query = query.ilike('name', `%${debouncedSearchQuery}%`);
            }

            query = query
                .order("created_at", { ascending: false })
                .range(startIndex, endIndex);

            const { data: genreData, error: genreError, count } = await query;

            if (genreError) {
                console.error('Error fetching list genre', genreError);
                toast.error("Failed to retrieve genre data");
                setGenre([]);
                setTotalCount(0);
            } else {
                setGenre(genreData || []);
                setTotalCount(count ?? 0);
            }
            setIsLoading(false);
        };

        fetchGenre();
    }, [refreshKey, debouncedSearchQuery, currentPage, itemsPerPage]);

    const totalPages = Math.ceil(totalCount / itemsPerPage);

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    return (
        <div className="container mx-auto py-8 px-4 md:px-8"> {/* Tambah padding x */}
            <Toaster richColors theme="dark" />
            
            {/* Header */}
            <div className="mb-6 w-full flex flex-col sm:flex-row justify-between items-center sm:items-center gap-4">
                <h1 className="text-3xl font-bold text-foreground text-center md:text-left w-full md:w-auto">Genre</h1>
                <div className="relative w-full sm:w-[400px] lg:w-[500px]"> {/* Lebar search */}
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search genres..."
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full bg-background border border-muted rounded-md h-10 pl-10 pr-4 placeholder-muted focus:ring-1 focus:ring-secondary focus:border-secondary"
                        />
                    </div>
                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                    <Dialog open={createDialog} onOpenChange={setCreateDialog}>
                        <DialogTrigger asChild>
                            <Button className="font-bold bg-secondary hover:bg-secondary-hover text-foreground w-full sm:w-auto">Add Genre</Button>
                        </DialogTrigger>
                        <InsertGenreForm onSuccess={() => {
                            setCreateDialog(false);
                            setRefreshKey(key => key + 1);
                        }} />
                    </Dialog>
                </div>
            </div>

            {/* Tabel dengan Scroll & Sticky Header */}
            <div className="w-full border border-border rounded-lg shadow-lg overflow-hidden bg-background">
                <div className="max-h-[600px] overflow-y-auto scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent relative flex flex-col">
                    {/* Gunakan <table> biasa agar sticky berfungsi baik di dalam container scroll */}
                    <table className="w-full caption-bottom text-sm text-left">
                        <TableHeader className="sticky top-0 z-20 bg-background shadow-sm">
                            <TableRow className="border-b border-border hover:bg-transparent">
                                <TableHead className="w-[100px] text-foreground font-bold">Id</TableHead>
                                <TableHead className="text-foreground font-bold">Name</TableHead>
                                <TableHead className="text-right text-foreground"></TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center text-muted-foreground py-10 h-[50vh]">
                                        <Loader2 className="animate-spin inline-block mr-2" /> Loading genres...
                                    </TableCell>
                                </TableRow>
                            ) : genres.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center text-muted-foreground py-10 h-[50vh]">
                                        No genres found{debouncedSearchQuery ? ` matching "${debouncedSearchQuery}"` : ''}.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                genres.map((genre) => (
                                    <TableRow key={genre.id} className="border-b border-border hover:bg-muted/10 transition-colors">
                                        <TableCell className="font-medium">{genre.id}</TableCell>
                                        <TableCell>{genre.name}</TableCell>
                                        <TableCell className="text-right pr-4">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild className="cursor-pointer text-muted-foreground hover:text-foreground">
                                                    <Button variant="ghost" size="icon">
                                                        <Ellipsis className="h-5 w-5" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent className="w-40 border-border text-foreground" align="end">
                                                    <DropdownMenuLabel className="font-semibold text-muted-foreground">Actions</DropdownMenuLabel>
                                                    <DropdownMenuSeparator className="bg-muted" />
                                                    <DropdownMenuGroup>
                                                        <DropdownMenuItem
                                                            className="cursor-pointer hover:bg-muted focus:bg-muted focus:text-foreground"
                                                            onClick={() => setSelectedGenre({ genre, action: 'edit' })}
                                                            onSelect={(e) => e.preventDefault()}
                                                        >
                                                            Update
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            className="text-destructive cursor-pointer hover:bg-destructive-foreground focus:bg-destructive-foreground focus:text-foreground"
                                                            onClick={() => setSelectedGenre({ genre, action: 'delete' })}
                                                            onSelect={(e) => e.preventDefault()}
                                                        >
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuGroup>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </table>
                </div>

                {/* Pagination di bawah tabel, di dalam border */}
                {!isLoading && totalPages > 1 && (
                    <PaginationControls
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                    />
                )}
            </div>

            {/* Dialogs */}
            {selectedGenre && (
                <>
                    <Dialog
                        open={selectedGenre.action === 'edit'}
                        onOpenChange={(open) => { if (!open) setSelectedGenre(null); }}
                    >
                        <UpdateGenreForm
                            genre={selectedGenre.genre}
                            onSuccess={() => {
                                setSelectedGenre(null);
                                setRefreshKey(key => key + 1);
                            }}
                        />
                    </Dialog>

                    <DeleteGenreDialog
                        open={selectedGenre.action === 'delete'}
                        onOpenChange={(open) => { if (!open) setSelectedGenre(null); }}
                        onSuccess={() => {
                            setRefreshKey(key => key + 1);
                            setSelectedGenre(null);
                        }}
                        genre={selectedGenre.genre}
                    />
                </>
            )}
        </div>
    );
}