"use client";

import InsertStudioForm from "@/components/InsertStudioForm";
import UpdateStudioForm from "@/components/UpdateStudioForm";
import DeleteStudioDialog from "@/components/DeleteStudioDialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuGroup, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Studio } from "@/lib/types";
import { createClient } from "@/utils/supabase/client";
import { Ellipsis, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast, Toaster } from "sonner";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/app/hooks/useDebounce";
import { PaginationControls } from "@/components/PaginationControls";
import { usePagination } from "@/app/hooks/usePagination";

export default function StudioList(){
    const [studios, setStudio] = useState<Studio[]>([]);
    const [createDialog, setCreateDialog] = useState(false);
    const [selectedStudio, setSelectedStudio] = useState<{
        studio: Studio;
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

    const fetchStudio = useCallback(async () => {
        try {
                setLoading(true);
                let query = supabase
                    .from("studio")
                    .select('*', { count: "exact" })
                    .order("created_at", { ascending: false })
                    .range((page - 1) * limit, page * limit - 1); // Gunakan page & limit dari hook
    
                if (debouncedSearch.trim() !== "") {
                    query = query.ilike("name", `%${debouncedSearch}%`); // Gunakan debouncedSearch
                }
    
                const { data, error, count } = await query;
                if (error) throw error;
    
                setStudio(data || []);
                setTotal(count || 0);
        } catch (err: unknown) {
                if (err instanceof Error) console.error("Error fetching studio:", err.message);
                else console.error("Unknown error:", err);
                toast.error("Failed to retrieve studio data");
        } finally {
                setLoading(false);
        }
    }, [page, debouncedSearch, limit, supabase]); // Dependency list bersih

    useEffect(() => {
        fetchStudio();
    }, [fetchStudio]);

    const totalPages = getTotalPages(total); // Helper dari hook

    return (
        <div className="container mx-auto py-8 px-4 md:px-8">
            <Toaster richColors theme="dark" />
            <div className="mb-6 w-full flex flex-col sm:flex-row justify-between items-center sm:items-center gap-4">
                <h1 className="text-3xl font-bold text-foreground text-center md:text-left w-full md:w-auto">Studio</h1>
                <div className="relative w-full sm:w-[400px] lg:w-[500px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search studios..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                        }}
                        className="w-full bg-background border border-muted rounded-md h-10 pl-10 pr-4 placeholder-muted focus:ring-1 focus:ring-secondary focus:border-secondary"
                    />
                </div>
                <Dialog open={createDialog} onOpenChange={setCreateDialog}>
                    <DialogTrigger asChild>
                        <Button className="font-bold bg-secondary hover:bg-secondary-hover text-foreground w-full sm:w-auto">Add Studio</Button>
                    </DialogTrigger>
                    <InsertStudioForm onSuccess={() => {
                        setCreateDialog(false);
                        fetchStudio();
                        // Optional: Reset search & page?
                        // setSearchQuery("");
                        // setCurrentPage(1);
                    }}/>
                </Dialog>
            </div>

            <div className="w-full border border-border rounded-lg shadow-lg overflow-hidden bg-[#1e1e1e]"> {/* Tambahkan background di wrapper */}
                <div className="max-h-[600px] overflow-y-auto scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent relative flex flex-col">
                    
                    {/* Gunakan tag <table> HTML biasa untuk kontrol sticky yang lebih baik */}
                    <table className="w-full caption-bottom text-sm text-left">
                        <TableHeader className="sticky top-0 z-20 bg-[#1e1e1e] shadow-sm">
                            <TableRow className="border-b border-border hover:bg-transparent">
                                <TableHead className="w-[100px] text-foreground font-bold">Id</TableHead>
                                <TableHead className="text-foreground font-bold">Name</TableHead>
                                <TableHead className="text-right text-foreground"></TableHead>
                            </TableRow>
                        </TableHeader>
                        
                        <TableBody>
                             {/* ... Isi TableBody sama seperti sebelumnya ... */}
                             {loading ? (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center text-muted-foreground py-10 h-[50vh]">
                                        Loading studios...
                                    </TableCell>
                                </TableRow>
                            ) : studios.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center text-muted-foreground py-10 h-[50vh]">
                                        No studios found{debouncedSearch ? ` matching "${debouncedSearch}"` : ''}.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                studios.map((studio: Studio) => (
                                    <TableRow key={studio.id} className="border-b border-border hover:bg-muted/10 transition-colors">
                                        <TableCell className="font-medium">{studio.id}</TableCell>
                                        <TableCell>{studio.name}</TableCell>
                                        <TableCell className="text-right pr-4">
                                            {/* Dropdown Menu */}
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild className="cursor-pointer text-muted-foreground hover:text-foreground">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <Ellipsis className="h-5 w-5" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent className="w-40 border-border text-foreground" align="end">
                                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuGroup>
                                                        <DropdownMenuItem 
                                                            className="cursor-pointer hover:bg-muted focus:bg-muted focus:text-foreground"
                                                            onClick={() => setSelectedStudio({ studio, action: 'edit' })} 
                                                            onSelect={(e) => e.preventDefault()}
                                                        >
                                                            Update
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem 
                                                            className="text-destructive cursor-pointer hover:bg-destructive-foreground focus:bg-destructive-foreground focus:text-foreground"
                                                            onClick={() => setSelectedStudio({studio, action: 'delete'})} 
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
                
                {/* Pagination */}
                {!loading && totalPages > 1 && (
                    <div> {/* Tambahkan bg juga di sini */}
                        <PaginationControls
                            currentPage={page}
                            totalPages={totalPages}
                            onPageChange={onPageChange}
                        />
                    </div>
                )}
            </div>

            {selectedStudio && (
                <>
                    <Dialog
                        open={selectedStudio.action === 'edit'}
                        onOpenChange={(open) => { if (!open) setSelectedStudio(null); }}
                    >
                        <UpdateStudioForm
                            studio={selectedStudio.studio}
                            onSuccess={() => {
                                setSelectedStudio(null);
                                fetchStudio();
                            }}
                        />
                    </Dialog>

                    <DeleteStudioDialog
                        open={selectedStudio.action === 'delete'}
                        onOpenChange={(open) => { if (!open) setSelectedStudio(null); }}
                        onSuccess={() => {
                            fetchStudio();
                            setSelectedStudio(null);
                        }}
                        studio={selectedStudio.studio}
                    />
                </>
            )}
        </div>
    );
}
