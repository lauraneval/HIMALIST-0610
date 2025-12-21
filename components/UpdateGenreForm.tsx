// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor tipe props UpdateGenreFormProps
import { UpdateGenreFormProps } from "@/lib/types";
// Mengimpor server action untuk update genre
import { handleUpdateGenre } from "@/actions/genre";
// Mengimpor komponen generic EntityForm
import EntityForm from "./EntityForm";

// Komponen UpdateGenreForm untuk mengedit genre
export default function UpdateGenreForm({ genre, onSuccess }: UpdateGenreFormProps) {
    // Render EntityForm dengan konfigurasi update genre
    return (
        <EntityForm
            // Mode form: update
            mode="update"
            // Nama entitas untuk label/pesan (lowercase)
            entityName="genre"
            // Nama tampilan entitas (Capitalized)
            entityDisplayName="Genre"
            // Callback setelah sukses update
            onSuccess={onSuccess}
            // Fungsi yang dipanggil saat submit
            onSubmit={handleUpdateGenre}
            // Nilai awal form diambil dari prop genre
            initialValue={genre.name}
            // ID entitas yang diupdate
            entityId={genre.id}
        />
    // Menutup return
    );
// Menutup fungsi UpdateGenreForm
}