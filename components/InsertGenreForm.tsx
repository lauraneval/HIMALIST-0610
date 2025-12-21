// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor tipe props untuk form insert genre
import { InsertGenreFormProps } from "@/lib/types";
// Mengimpor server action untuk menambah genre
import { handleAddGenre } from "@/actions/genre";
// Mengimpor komponen generic EntityForm
import EntityForm from "./EntityForm";

// Komponen form untuk menambah genre baru
export default function InsertGenreForm({ onSuccess }: InsertGenreFormProps) {
    // Mengembalikan komponen EntityForm dengan konfigurasi add genre
    return (
        <EntityForm
            // Mode operasi 'add'
            mode="add"
            // Nama entitas untuk teks
            entityName="genre"
            // Nama tampilan entitas
            entityDisplayName="Genre"
            // Callback saat sukses
            onSuccess={onSuccess}
            // Fungsi submit handler
            onSubmit={handleAddGenre}
        />
    // Menutup return
    );
// Menutup fungsi InsertGenreForm
}