"use client";

// Import komponen UI untuk dialog
import { DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
// Import komponen label untuk form
import { Label } from "./ui/label";
// Import komponen input untuk form
import { Input } from "./ui/input";
// Import komponen button untuk aksi
import { Button } from "./ui/button";
// Import hooks React
import { FormEvent, useState } from "react";
// Import library toast untuk notifikasi
import { toast } from "sonner";
// Import tipe data untuk response server action
import type { ActionResponse } from "@/lib/types";

// Definisi tipe props untuk komponen EntityForm
type EntityFormProps = {
    // Mode form: menambah data baru atau mengupdate data yang ada
    mode: "add" | "update";
    // Nama teknis entitas (misal: "genre", "studio")
    entityName: string;
    // Nama tampilan entitas (misal: "Genre", "Studio")
    entityDisplayName: string;
    // Callback yang dipanggil saat operasi berhasil
    onSuccess: () => void;
    // Fungsi server action yang menangani submit form
    onSubmit: (formData: FormData) => Promise<ActionResponse>;
    // Nilai awal untuk input (digunakan pada mode update)
    initialValue?: string;
    // ID entitas (digunakan pada mode update)
    entityId?: number;
    // Placeholder kustom untuk input
    placeholder?: {
        add?: string;
        update?: string;
    };
};

/**
 * Komponen EntityForm
 * 
 * Generic Entity Form component untuk Add dan Update.
 * Komponen ini digunakan untuk menghilangkan duplikasi kode pada form Insert/Update untuk Genre dan Studio.
 * Menangani state submission, validasi dasar, dan feedback user melalui toast.
 */
export default function EntityForm({
    mode,
    entityName,
    entityDisplayName,
    onSuccess,
    onSubmit,
    initialValue,
    entityId,
    placeholder,
}: EntityFormProps) {
    // State untuk melacak status pengiriman form (loading state)
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Handler untuk event submit form
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        // Mencegah reload halaman default browser
        e.preventDefault();
        // Set status loading menjadi true
        setIsSubmitting(true);

        try {
            // Mengambil data form dari event
            const formData = new FormData(e.currentTarget);
            // Memanggil fungsi server action yang diteruskan melalui props
            const result = await onSubmit(formData);

            // Cek status hasil operasi
            if (result.status === "error" || result.status === "warning") {
                // Tampilkan pesan error jika gagal
                toast.error(result.message);
            } else {
                // Tampilkan pesan sukses jika berhasil
                toast.success(result.message);
                // Panggil callback onSuccess (biasanya untuk menutup dialog)
                onSuccess();
            }
        } catch (error) {
            // Tangani error yang tidak terduga
            toast.error("An unexpected error occurred");
            // Log error ke console untuk debugging
            console.error(`${mode === "add" ? "Add" : "Update"} ${entityName} error:`, error);
        } finally {
            // Reset status loading setelah proses selesai (baik sukses maupun gagal)
            setIsSubmitting(false);
        }
    };

    // Definisi placeholder default jika tidak disediakan via props
    const defaultPlaceholder = {
        add: `Type ${entityName} name`,
        update: `Insert new ${entityName} name`,
    };

    // Menentukan placeholder yang akan digunakan berdasarkan props atau default
    const placeholders = {
        add: placeholder?.add || defaultPlaceholder.add,
        update: placeholder?.update || defaultPlaceholder.update,
    };

    return (
        // Container konten dialog dengan styling responsif
        <DialogContent className="w-full max-w-[calc(100vw-2rem)] sm:max-w-md bg-[#1e1e1e] border border-muted text-foreground p-6 rounded-lg">
            {/* Form element yang menangani submit */}
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Header dialog berisi judul dan deskripsi */}
                <DialogHeader className="text-left">
                    <DialogTitle className="text-lg sm:text-xl text-center md:text-left xl:text-left">
                        {/* Judul dinamis berdasarkan mode (Add/Update) */}
                        {mode === "add" ? `Add ${entityDisplayName}` : `Update ${entityDisplayName}`}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground text-center md:text-left xl:text-left">
                        {/* Deskripsi dinamis berdasarkan mode */}
                        {mode === "add"
                            ? `Insert new ${entityName} row`
                            : `Edit the name for ${entityName}: ${initialValue || ""}`}
                    </DialogDescription>
                </DialogHeader>

                {/* Area input form */}
                <div className="grid w-full gap-4">
                    <div className="grid w-full gap-1.5">
                        {/* Label untuk input */}
                        <Label htmlFor="name">{mode === "add" ? "Name" : "New name"}</Label>
                        {/* Input field untuk nama entitas */}
                        <Input
                            id="name"
                            name="name"
                            placeholder={mode === "add" ? placeholders.add : placeholders.update}
                            required
                            defaultValue={initialValue}
                            disabled={isSubmitting} // Disable input saat loading
                            className="bg-[#1e1e1e] border-muted text-foreground focus:ring-secondary focus:border-secondary"
                        />
                        {/* Hidden input untuk ID entitas (hanya pada mode update) */}
                        {mode === "update" && entityId && (
                            <input type="hidden" name="id" value={entityId} />
                        )}
                    </div>
                </div>

                {/* Footer dialog berisi tombol aksi */}
                <DialogFooter className="gap-2 sm:gap-0 flex-col sm:flex-row mt-2">
                    {/* Tombol Cancel */}
                    <DialogClose asChild>
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full sm:w-auto cursor-pointer border border-secondary hover:bg-muted-foreground hover:text-background hover:border-foreground text-foreground"
                            disabled={isSubmitting} // Disable tombol saat loading
                        >
                            Cancel
                        </Button>
                    </DialogClose>
                    {/* Tombol Submit */}
                    <Button
                        type="submit"
                        variant="secondary"
                        className="w-full sm:w-auto cursor-pointer hover:bg-secondary-hover text-foreground"
                        disabled={isSubmitting} // Disable tombol saat loading
                    >
                        {/* Teks tombol berubah sesuai status loading dan mode */}
                        {isSubmitting ? (mode === "add" ? "Adding..." : "Updating...") : (mode === "add" ? "Add" : "Update")}
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    );
}




