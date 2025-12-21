// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor tipe props UpdateStudioFormProps
import { UpdateStudioFormProps } from "@/lib/types";
// Mengimpor server action untuk update studio
import { handleUpdateStudio } from "@/actions/studio";
// Mengimpor komponen generic EntityForm
import EntityForm from "./EntityForm";

// Komponen UpdateStudioForm untuk mengedit studio
export default function UpdateStudioForm({ studio, onSuccess }: UpdateStudioFormProps) {
    // Render EntityForm dengan konfigurasi update studio
    return (
        <EntityForm
            // Mode form: update
            mode="update"
            // Nama entitas untuk label/pesan (lowercase)
            entityName="studio"
            // Nama tampilan entitas (Capitalized)
            entityDisplayName="Studio"
            // Callback setelah sukses update
            onSuccess={onSuccess}
            // Fungsi yang dipanggil saat submit
            onSubmit={handleUpdateStudio}
            // Nilai awal form diambil dari prop studio
            initialValue={studio.name}
            // ID entitas yang diupdate
            entityId={studio.id}
        />
    // Menutup return
    );
// Menutup fungsi UpdateStudioForm
}