// Menandakan komponen ini dijalankan di sisi klien (browser)
"use client";

// Mengimpor hooks React: useState untuk state lokal, useTransition untuk handling async action, useEffect untuk side effect
import { useState, useTransition, useEffect } from "react";
// Mengimpor komponen UI Button
import { Button } from "@/components/ui/button";
// Mengimpor komponen-komponen Dialog
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
// Mengimpor komponen Checkbox
import { Checkbox } from "@/components/ui/checkbox";
// Mengimpor komponen Label
import { Label } from "@/components/ui/label";
// Mengimpor komponen ScrollArea
import { ScrollArea } from "@/components/ui/scroll-area";
// Mengimpor toast untuk notifikasi
import { toast } from "sonner";
// Mengimpor tipe Genre
import { Genre } from "@/lib/types";
// Mengimpor server action untuk menambah preferensi
import { handleAddPreferences } from "@/actions/preference";

// Mendefinisikan tipe props untuk komponen AddPreferenceDialog
type AddPreferenceDialogProps = {
    // Tipe preferensi: like atau dislike
    type: 'like' | 'dislike';
    // Daftar semua genre yang tersedia
    allGenres: Genre[];
    // Set ID genre yang harus dikecualikan (misal sudah dipilih sebelumnya)
    excludeGenreIds: Set<number>;
    // State apakah dialog terbuka
    open: boolean;
    // Fungsi untuk mengubah state open
    onOpenChange: (open: boolean) => void;
    // Fungsi callback jika sukses menambahkan
    onSuccess: () => void;
// Menutup definisi tipe
};

// Komponen utama AddPreferenceDialog
export default function AddPreferenceDialog({ type, allGenres, excludeGenreIds, open, onOpenChange, onSuccess }: AddPreferenceDialogProps) {
    // State untuk menyimpan ID genre yang dipilih oleh user
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    // Hook useTransition untuk loading state saat server action berjalan
    const [isPending, startTransition] = useTransition();

    // Memfilter genre yang tersedia (menghapus yang sudah ada di excludeGenreIds)
    const availableGenres = allGenres.filter(
        (genre) => !excludeGenreIds.has(genre.id)
    // Menutup filter
    );

    // Handler saat checkbox genre berubah
    const handleCheckboxChange = (genreId: number, checked: boolean | 'indeterminate') => {
        // Mengupdate state selectedIds
        setSelectedIds((prev) => {
            // Membuat salinan Set sebelumnya
            const next = new Set(prev);
            // Jika dicentang, tambahkan ID ke Set
            if (checked === true) {
                next.add(genreId);
            // Jika tidak dicentang, hapus ID dari Set
            } else {
                next.delete(genreId);
            // Menutup blok if-else
            }
            // Mengembalikan Set baru
            return next;
        // Menutup callback setState
        });
    // Menutup fungsi handleCheckboxChange
    };

    // Handler saat tombol 'Add Selected' diklik
    const handleAddSelected = () => {
        // Validasi minimal satu genre dipilih
        if (selectedIds.size === 0) {
            // Tampilkan pesan info jika kosong
            toast.info("Please select at least one genre");
            // Hentikan eksekusi
            return;
        // Menutup blok if
        }

        // Memulai transisi (loading state)
        startTransition(async () => {
            // Counter untuk status hasil
            let successCount = 0;
            let warningCount = 0;
            // Membuat array promises untuk setiap genre yang dipilih
            const promises = Array.from(selectedIds).map(genreId =>
                handleAddPreferences(genreId, type)
            // Menutup map
            );

            // Menunggu semua server action selesai
            const results = await Promise.all(promises);

            // Memproses hasil setiap action
            results.forEach(result => {
                // Jika sukses
                if (result.status === 'success') {
                    successCount++;
                // Jika warning
                } else if (result.status === 'warning') {
                    warningCount++;
                // Jika error
                } else if (result.status === 'error') {
                    // Tampilkan notifikasi error
                    toast.error(result.message);
                // Menutup blok if-else
                }
            // Menutup forEach
            });

            // Menampilkan feedback ke user berdasarkan agregasi hasil
            if (successCount > 0) {
                // Jika ada yang sukses, tampilkan jumlahnya
                toast.success(`${successCount} genre(s) added successfully`);
                // Reset seleksi
                setSelectedIds(new Set());
                // Panggil callback sukses
                onSuccess();
                // Tutup dialog
                onOpenChange(false);
            // Jika hanya ada warning (semua sudah ada)
            } else if (warningCount > 0 && results.every(r => r.status === 'warning')) {
                toast.info("Selected genres were already in the list");
                setSelectedIds(new Set());
                onOpenChange(false);
            // Jika campuran (sebagian warning, tapi ada error/lainnya)
            } else if (warningCount > 0) {
                toast.warning(`Some genres were already in the list. ${successCount > 0 ? `${successCount} genre(s) added successfully.` : ''}`);
                // Jika ada yang sukses di antara warning
                if (successCount > 0) {
                    setSelectedIds(new Set());
                    onSuccess();
                    onOpenChange(false);
                // Menutup blok if
                }
            // Menutup blok if-else
            }
        // Menutup callback startTransition
        });
    // Menutup fungsi handleAddSelected
    };

    // Effect untuk mereset seleksi saat dialog dibuka/ditutup
    useEffect(() => {
        setSelectedIds(new Set());
    }, [open]);

    // Render komponen
    return (
        // Komponen Dialog root
        <Dialog open={open} onOpenChange={onOpenChange}>
            {/* PERUBAHAN RESPONSIF:
                - w-full: Mengisi lebar di layar kecil
                - max-w-[calc(100vw-2rem)]: Mencegah dialog menempel di tepi layar HP
                - sm:max-w-md: Lebar tetap di layar sm ke atas
            */}
            {/* Konten Dialog dengan styling responsif */}
            <DialogContent className="w-full max-w-[calc(100vw-2rem)] sm:max-w-md bg-[#1e1e1e] border border-muted text-foreground p-4 sm:p-6 rounded-lg">
                {/* Header Dialog */}
                <DialogHeader className="text-left">
                    {/* Judul Dialog */}
                    <DialogTitle className="text-lg sm:text-xl text-center md:text-left xl:text-left">Add {type === 'like' ? 'Liked' : 'Disliked'} Genres</DialogTitle>
                    {/* Deskripsi Dialog */}
                    <DialogDescription className="text-sm text-muted-foreground text-center md:text-left xl:text-left">
                        Select genres to add to your {type} list
                    </DialogDescription>
                </DialogHeader>
                
                {/* Scrollable list of checkboxes */}
                {/* Area scroll untuk daftar genre */}
                <ScrollArea className="max-h-[50vh] pr-2 sm:pr-4 -mr-2 sm:-mr-4">
                    {/* Grid layout: 1 kolom di HP, 2 kolom di layar sm ke atas */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-2 sm:py-4 pr-4">
                        {/* Jika tidak ada genre tersedia */}
                        {availableGenres.length === 0 ? (
                            <p className="col-span-1 sm:col-span-2 text-center text-muted-foreground text-sm py-4">No more genres to add</p>
                        ) : (
                            // Mapping setiap genre menjadi checkbox
                            availableGenres.map((genre) => (
                                <div key={genre.id} className="flex items-center space-x-2 p-1 rounded hover:bg-muted/10">
                                    <Checkbox
                                        id={`add-${type}-${genre.id}`}
                                        checked={selectedIds.has(genre.id)}
                                        onCheckedChange={(checked) => handleCheckboxChange(genre.id, checked)}
                                        disabled={isPending}
                                    />
                                    <Label 
                                        htmlFor={`add-${type}-${genre.id}`} 
                                        className="font-normal text-sm cursor-pointer flex-1"
                                    >
                                        {genre.name}
                                    </Label>
                                </div>
                            ))
                        // Menutup map dan kondisi if-else
                        )}
                    </div>
                </ScrollArea>
                
                {/* Footer Dialog dengan tombol aksi */}
                <DialogFooter className="gap-2 sm:gap-0 flex-col sm:flex-row mt-4">
                    {/* Tombol Cancel */}
                    <DialogClose asChild>
                        <Button
                            type="button"
                            variant="outline"
                            className="cursor-pointer border border-secondary hover:bg-muted-foreground hover:text-background hover:border-foreground w-full sm:w-auto"
                            disabled={isPending}
                            >
                                Cancel
                        </Button>
                    </DialogClose>
                    {/* Tombol Add Selected */}
                    <Button
                        onClick={handleAddSelected}
                        disabled={isPending || selectedIds.size === 0}
                        className="bg-secondary hover:bg-secondary-hover text-foreground w-full sm:w-auto" // Style Add button
                    >
                        {isPending ? "Adding..." : `Add Selected (${selectedIds.size})`}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    // Menutup return
    );
// Menutup fungsi AddPreferenceDialog
}