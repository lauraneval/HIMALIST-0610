"use client";

// Import tipe data untuk properti dialog hapus genre
import { DeleteGenreProps } from "@/lib/types";
// Import server action untuk menghapus genre
import { handleDeleteGenre } from "@/actions/genre";
// Import komponen dialog hapus generik
import DeleteDialog from "./DeleteDialog";

/**
 * Komponen DeleteGenreDialog
 * 
 * Dialog konfirmasi untuk menghapus genre tertentu.
 * Menggunakan komponen DeleteDialog generik untuk merender UI.
 * 
 * @param genre - Objek genre yang akan dihapus
 * @param open - Status keterbukaan dialog (true/false)
 * @param onOpenChange - Fungsi untuk mengubah status keterbukaan dialog
 * @param onSuccess - Callback yang dipanggil setelah penghapusan berhasil
 */
export default function DeleteGenreDialog({ genre, open, onOpenChange, onSuccess }: DeleteGenreProps) {
    // Render komponen DeleteDialog dengan konfigurasi khusus untuk genre
    return (
        <DeleteDialog
            // Data item yang akan dihapus (objek genre)
            item={genre}
            // Status visibilitas dialog
            open={open}
            // Handler untuk perubahan status visibilitas
            onOpenChange={onOpenChange}
            // Callback sukses
            onSuccess={onSuccess}
            // Fungsi server action yang akan dipanggil untuk melakukan penghapusan
            onDelete={handleDeleteGenre}
            // Nama entitas untuk ditampilkan di teks dialog (misal: "Delete genre ...")
            entityName="genre"
        />
    );
}