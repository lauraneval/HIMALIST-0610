"use client";

// Import tipe data untuk properti dialog hapus studio
import { DeleteStudioProps } from "@/lib/types";
// Import server action untuk menghapus studio
import { handleDeleteStudio } from "@/actions/studio";
// Import komponen dialog hapus generik
import DeleteDialog from "./DeleteDialog";

/**
 * Komponen DeleteStudioDialog
 * 
 * Dialog konfirmasi untuk menghapus studio tertentu.
 * Menggunakan komponen DeleteDialog generik untuk merender UI.
 * 
 * @param studio - Objek studio yang akan dihapus
 * @param open - Status keterbukaan dialog (true/false)
 * @param onOpenChange - Fungsi untuk mengubah status keterbukaan dialog
 * @param onSuccess - Callback yang dipanggil setelah penghapusan berhasil
 */
export default function DeleteStudioDialog({ studio, open, onOpenChange, onSuccess }: DeleteStudioProps) {
    // Render komponen DeleteDialog dengan konfigurasi khusus untuk studio
    return (
        <DeleteDialog
            // Data item yang akan dihapus (objek studio)
            item={studio}
            // Status visibilitas dialog
            open={open}
            // Handler untuk perubahan status visibilitas
            onOpenChange={onOpenChange}
            // Callback sukses
            onSuccess={onSuccess}
            // Fungsi server action yang akan dipanggil untuk melakukan penghapusan
            onDelete={handleDeleteStudio}
            // Nama entitas untuk ditampilkan di teks dialog (misal: "Delete studio ...")
            entityName="studio"
        />
    );
}