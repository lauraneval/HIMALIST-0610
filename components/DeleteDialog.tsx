// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor komponen Button dari ui library
import { Button } from "./ui/button";
// Mengimpor hook useState dari React
import { useState } from "react";
// Mengimpor toast untuk notifikasi
import { toast } from "sonner";
// Mengimpor komponen-komponen Dialog dari ui library
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
// Mengimpor tipe ActionResponse
import type { ActionResponse } from "@/lib/types";

// Mendefinisikan tipe props generik untuk DeleteDialog
type DeleteDialogProps<T extends { id: number; name: string }> = {
    // Item yang akan dihapus (harus punya id dan name)
    item: T;
    // State dialog terbuka
    open: boolean;
    // Fungsi mengubah state open
    onOpenChange: (open: boolean) => void;
    // Callback sukses
    onSuccess: () => void;
    // Fungsi delete yang mengembalikan Promise ActionResponse
    onDelete: (id: number) => Promise<ActionResponse>;
    // Nama entitas untuk pesan teks
    entityName: string;
// Menutup definisi tipe
};

/**
 * Generic Delete Dialog component
 * Menghilangkan duplikasi di DeleteGenreDialog, DeleteStudioDialog, DeleteAnimeDialog
 */
// Komponen DeleteDialog yang dapat digunakan kembali
export default function DeleteDialog<T extends { id: number; name: string }>({
    item,
    open,
    onOpenChange,
    onSuccess,
    onDelete,
    entityName,
}: DeleteDialogProps<T>) {
    // State untuk status loading saat menghapus
    const [isDeleting, setIsDeleting] = useState(false);

    // Fungsi handler untuk menghapus item
    const handleDelete = async () => {
        // Set status deleting true
        setIsDeleting(true);
        // Memulai blok try
        try {
            // Memanggil fungsi delete yang di-passing lewat props
            const result = await onDelete(item.id);

            // Jika hasil status error atau warning
            if (result.status === "error" || result.status === "warning") {
                // Tampilkan pesan error
                toast.error(result.message);
            // Jika sukses
            } else {
                // Tampilkan pesan sukses
                toast.success(result.message);
                // Panggil callback sukses
                onSuccess();
                // Tutup dialog
                onOpenChange(false);
            // Menutup blok if-else
            }
        // Menangani error eksekusi
        } catch (error) {
            // Tampilkan pesan error umum
            toast.error("An unexpected error occurred");
            // Log error ke konsol
            console.error(`Delete ${entityName} error:`, error);
        // Finally blok
        } finally {
            // Reset status deleting
            setIsDeleting(false);
        // Menutup blok try-catch-finally
        }
    // Menutup fungsi handleDelete
    };

    // Render komponen
    return (
        // Komponen Dialog
        <Dialog open={open} onOpenChange={onOpenChange}>
            {/* Konten Dialog */}
            <DialogContent className="w-full max-w-[calc(100vw-2rem)] sm:max-w-md bg-[#1e1e1e] border border-muted text-foreground p-6 rounded-lg">
                {/* Header Dialog */}
                <DialogHeader className="text-left">
                    {/* Judul Dialog */}
                    <DialogTitle className="text-lg sm:text-xl text-center md:text-left xl:text-left">
                        Are you absolutely sure?
                    </DialogTitle>
                    {/* Deskripsi Dialog */}
                    <DialogDescription className="text-sm text-muted-foreground text-center md:text-left xl:text-left">
                        This action cannot be undone. This will permanently delete the {entityName}: <strong>{item.name}</strong>
                    </DialogDescription>
                </DialogHeader>

                {/* Footer Dialog */}
                <DialogFooter className="gap-2 sm:gap-0 flex-col sm:flex-row mt-4">
                    {/* Tombol Cancel */}
                    <DialogClose asChild>
                        <Button
                            variant="outline"
                            className="w-full sm:w-auto cursor-pointer border border-secondary hover:bg-muted-foreground hover:text-background hover:border-foreground text-foreground"
                            disabled={isDeleting}
                        >
                            Cancel
                        </Button>
                    </DialogClose>
                    {/* Tombol Delete */}
                    <Button
                        variant="destructive"
                        className="w-full sm:w-auto cursor-pointer hover:bg-destructive-foreground text-foreground"
                        onClick={handleDelete}
                        disabled={isDeleting}
                    >
                        {isDeleting ? "Deleting..." : "Delete"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    // Menutup return
    );
// Menutup fungsi DeleteDialog
}




