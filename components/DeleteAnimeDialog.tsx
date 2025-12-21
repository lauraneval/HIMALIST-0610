// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor tipe DeleteAnimeProps dari library types
import { DeleteAnimeProps } from "@/lib/types";
// Mengimpor server action handleDeleteAnime
import { handleDeleteAnime } from "@/actions/anime";
// Mengimpor komponen generic DeleteDialog
import DeleteDialog from "./DeleteDialog";

// Komponen DeleteAnimeDialog khusus untuk menghapus anime
export default function DeleteAnimeDialog({ anime, open, onOpenChange, onSuccess }: DeleteAnimeProps) {
    // Mengembalikan komponen DeleteDialog dengan konfigurasi untuk anime
    return (
        <DeleteDialog
            // Item yang akan dihapus
            item={anime}
            // State dialog terbuka
            open={open}
            // Handler perubahan state dialog
            onOpenChange={onOpenChange}
            // Callback sukses
            onSuccess={onSuccess}
            // Fungsi delete spesifik anime
            onDelete={handleDeleteAnime}
            // Nama entitas untuk tampilan teks
            entityName="anime"
        />
    // Menutup return
    );
// Menutup fungsi DeleteAnimeDialog
}