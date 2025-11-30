"use client";

import DeleteGenreDialog from "@/components/DeleteGenreDialog";
import InsertGenreForm from "@/components/InsertGenreForm";
import { PaginationControls } from "@/components/PaginationControls";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import UpdateGenreForm from "@/components/UpdateGenreForm";
import { Genre } from "@/lib/types";
import { useAdminList } from "@/app/hooks/useAdminList";
import { AdminSearchBar } from "@/components/AdminSearchBar";
import { ActionMenu } from "@/components/ActionMenu";
import { Loader2 } from "lucide-react";
import { Toaster } from "sonner";

export default function GenreList() {
    const {
        data: genres,
        loading,
        totalPages,
        page,
        onPageChange,
        search,
        setSearch,
        createDialog,
        setCreateDialog,
        selectedItem: selectedGenre,
        setSelectedItem: setSelectedGenre,
        refetch: fetchGenre,
    } = useAdminList<Genre>({
        tableName: "genre",
        searchColumn: "name",
        itemsPerPage: 20,
    });

    return (
        <div className="container mx-auto py-8 px-4 md:px-8"> {/* Tambah padding x */}
            <Toaster richColors theme="dark" />
            
            {/* Header */}
            <div className="mb-6 w-full flex flex-col sm:flex-row justify-between items-center sm:items-center gap-4">
                <h1 className="text-3xl font-bold text-foreground text-center md:text-left w-full md:w-auto">Genre</h1>
                <AdminSearchBar
                    value={search}
                    onChange={setSearch}
                    placeholder="Search genres..."
                />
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
                                        No genres found{search ? ` matching "${search}"` : ''}.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                genres.map((genre) => (
                                    <TableRow key={genre.id} className="border-b border-border hover:bg-muted/10 transition-colors">
                                        <TableCell className="font-medium">{genre.id}</TableCell>
                                        <TableCell>{genre.name}</TableCell>
                                        <TableCell className="text-right pr-4">
                                            <ActionMenu
                                                item={genre}
                                                onEdit={(genre) => setSelectedGenre({ item: genre, action: 'edit' })}
                                                onDelete={(genre) => setSelectedGenre({ item: genre, action: 'delete' })}
                                            />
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
                            genre={selectedGenre.item}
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
                        genre={selectedGenre.item}
                    />
                </>
            )}
        </div>
    );
}