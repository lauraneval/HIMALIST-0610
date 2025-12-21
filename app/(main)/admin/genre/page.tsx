// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor komponen DeleteGenreDialog
import DeleteGenreDialog from "@/components/DeleteGenreDialog";
// Mengimpor komponen InsertGenreForm
import InsertGenreForm from "@/components/InsertGenreForm";
// Mengimpor komponen PaginationControls
import { PaginationControls } from "@/components/PaginationControls";
// Mengimpor komponen Button
import { Button } from "@/components/ui/button";
// Mengimpor komponen Dialog dan Trigger
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
// Mengimpor komponen Table dan sub-komponennya
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// Mengimpor komponen UpdateGenreForm
import UpdateGenreForm from "@/components/UpdateGenreForm";
// Mengimpor tipe Genre
import { Genre } from "@/lib/types";
// Mengimpor custom hook useAdminList
import { useAdminList } from "@/app/hooks/useAdminList";
// Mengimpor komponen AdminSearchBar
import { AdminSearchBar } from "@/components/AdminSearchBar";
// Mengimpor komponen ActionMenu
import { ActionMenu } from "@/components/ActionMenu";
// Mengimpor ikon Loader2
import { Loader2 } from "lucide-react";
// Mengimpor Toaster
import { Toaster } from "sonner";

// Halaman Manajemen Genre
export default function GenreList() {
    // Menggunakan custom hook useAdminList untuk manajemen state list
    const {
        data: genres, // Data genre
        loading, // Status loading
        totalPages, // Total halaman
        page, // Halaman saat ini
        onPageChange, // Fungsi ganti halaman
        search, // Query pencarian
        setSearch, // Fungsi set query pencarian
        createDialog, // State dialog create
        setCreateDialog, // Fungsi set dialog create
        selectedItem: selectedGenre, // Genre yang dipilih
        setSelectedItem: setSelectedGenre, // Fungsi set genre terpilih
        refetch: fetchGenre, // Fungsi refresh data
    } = useAdminList<Genre>({
        tableName: "genre", // Nama tabel
        searchColumn: "name", // Kolom pencarian
        itemsPerPage: 20, // Item per halaman
    });

    // Render halaman
    return (
        // Container utama
        <div className="container mx-auto py-8 px-4 md:px-8"> {/* Tambah padding x */}
            {/* Toaster notifikasi */}
            <Toaster richColors theme="dark" />
            
            {/* Header & Controls */}
            <div className="mb-6 w-full flex flex-col sm:flex-row justify-between items-center sm:items-center gap-4">
                {/* Judul Halaman */}
                <h1 className="text-3xl font-bold text-foreground text-center md:text-left w-full md:w-auto">Genre</h1>
                {/* Input Pencarian */}
                <AdminSearchBar
                    value={search}
                    onChange={setSearch}
                    placeholder="Search genres..."
                />
                {/* Tombol Add Genre */}
                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                    <Dialog open={createDialog} onOpenChange={setCreateDialog}>
                        <DialogTrigger asChild>
                            <Button className="font-bold bg-secondary hover:bg-secondary-hover text-foreground w-full sm:w-auto">Add Genre</Button>
                        </DialogTrigger>
                        {/* Form Insert */}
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
                                // State Loading
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center text-muted-foreground py-10 h-[50vh]">
                                        <Loader2 className="animate-spin inline-block mr-2" /> Loading genres...
                                    </TableCell>
                                </TableRow>
                            ) : genres.length === 0 ? (
                                // State Kosong
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center text-muted-foreground py-10 h-[50vh]">
                                        No genres found{search ? ` matching "${search}"` : ''}.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                // Mapping Data Genre
                                genres.map((genre) => (
                                    <TableRow key={genre.id} className="border-b border-border hover:bg-muted/10 transition-colors">
                                        <TableCell className="font-medium">{genre.id}</TableCell>
                                        <TableCell>{genre.name}</TableCell>
                                        <TableCell className="text-right pr-4">
                                            {/* Menu Aksi */}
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

            {/* Dialogs Edit & Delete */}
            {selectedGenre && (
                <>
                    {/* Dialog Update */}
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

                    {/* Dialog Delete */}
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