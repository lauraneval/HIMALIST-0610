// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor tipe props untuk form insert studio
import { InsertStudioFormProps } from "@/lib/types";
// Mengimpor server action untuk menambah studio
import { handleAddStudio } from "@/actions/studio";
// Mengimpor komponen generic EntityForm
import EntityForm from "./EntityForm";

// Komponen form untuk menambah studio baru
export default function InsertStudioForm({ onSuccess }: InsertStudioFormProps) {
    // Mengembalikan komponen EntityForm dengan konfigurasi add studio
    return (
        <EntityForm
            // Mode operasi 'add'
            mode="add"
            // Nama entitas untuk teks
            entityName="studio"
            // Nama tampilan entitas
            entityDisplayName="Studio"
            // Callback saat sukses
            onSuccess={onSuccess}
            // Fungsi submit handler
            onSubmit={handleAddStudio}
        />
    // Menutup return
    );
// Menutup fungsi InsertStudioForm
}