"use client";

import { usePagination } from "@/app/hooks/usePagination";
import DeleteGenreDialog from "@/components/DeleteGenreDialog";
import InsertGenreForm from "@/components/InsertGenreForm";
import { PaginationControls } from "@/components/PaginationControls";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuGroup, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import UpdateGenreForm from "@/components/UpdateGenreForm";
import { Genre } from "@/lib/types";
import { createClient } from "@/utils/supabase/client";
import { useDebounce } from "@uidotdev/usehooks";
import { Ellipsis, Search, Loader2 } from "lucide-react"; // Tambah Loader2
import { useCallback, useEffect, useState } from "react";
import { toast, Toaster } from "sonner";

export default function GenreList() {
    // ... (State sama)
    const [genres, setGenre] = useState<Genre[]>([]);
    const [createDialog, setCreateDialog] = useState(false);
    const [selectedGenre, setSelectedGenre] = useState<{
        genre: Genre;
        action: 'edit' | 'delete';
    } | null>(null);
    const [loading, setLoading] = useState(false);
    const [total, setTotal] = useState(0);

        // --- CUSTOM HOOKS INTEGRATION ---
        const [search, setSearch] = useState("");
        const debouncedSearch = useDebounce(search, 500); // Hook Debounce
    
        // Hook Pagination (default 20 item per halaman)
        const { page, limit, onPageChange, resetPage, getTotalPages } = usePagination(20);
    
        const supabase = createClient();
    
        // Reset halaman ke 1 jika pencarian berubah
        useEffect(() => {
            resetPage();
        // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [debouncedSearch]);

    // ... (useEffect fetchGenre sama)

    const fetchGenre = useCallback(async () => {
            try {
                setLoading(true);
                let query = supabase
                    .from("genre")
                    .select('*', { count: "exact" })
                    .order("created_at", { ascending: false })
                    .range((page - 1) * limit, page * limit - 1); // Gunakan page & limit dari hook
    
                if (debouncedSearch.trim() !== "") {
                    query = query.ilike("name", `%${debouncedSearch}%`); // Gunakan debouncedSearch
                }
    
                const { data, error, count } = await query;
                if (error) throw error;
    
                setGenre(data || []);
                setTotal(count || 0);
            } catch (err: unknown) {
                if (err instanceof Error) console.error("Error fetching genre:", err.message);
                else console.error("Unknown error:", err);
                toast.error("Failed to retrieve genre data");
            } finally {
                setLoading(false);
            }
    }, [page, debouncedSearch, limit, supabase]); // Dependency list bersih

    useEffect(() => {
        fetchGenre();
    }, [fetchGenre]);

    const totalPages = getTotalPages(total); // Helper dari hook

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
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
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
                            fetchGenre();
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
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center text-muted-foreground py-10 h-[50vh]">
                                        <Loader2 className="animate-spin inline-block mr-2" /> Loading genres...
                                    </TableCell>
                                </TableRow>
                            ) : genres.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center text-muted-foreground py-10 h-[50vh]">
                                        No genres found{debouncedSearch ? ` matching "${debouncedSearch}"` : ''}.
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
                {!loading && totalPages > 1 && (
                    <PaginationControls
                        currentPage={page}
                        totalPages={totalPages}
                        onPageChange={onPageChange}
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
                                fetchGenre();
                            }}
                        />
                    </Dialog>

                    <DeleteGenreDialog
                        open={selectedGenre.action === 'delete'}
                        onOpenChange={(open) => { if (!open) setSelectedGenre(null); }}
                        onSuccess={() => {
                            fetchGenre();
                            setSelectedGenre(null);
                        }}
                        genre={selectedGenre.genre}
                    />
                </>
            )}
        </div>
    );
}