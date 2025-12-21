// Mengimpor useState dari React
import { useState } from "react";
// Mengimpor toast dari sonner untuk notifikasi
import { toast } from "sonner";
// Mengimpor tipe ActionResponse
import type { ActionResponse } from "@/lib/types";

// Tipe opsi untuk useDeleteAction
type UseDeleteActionOptions = {
    // Callback saat sukses
    onSuccess?: () => void;
    // Callback saat selesai (sukses/gagal)
    onComplete?: () => void;
    // Pesan sukses custom
    successMessage?: string;
    // Pesan error custom
    errorMessage?: string;
};

/**
 * Custom hook untuk handle delete operations dengan pattern yang konsisten
 * Menghilangkan duplikasi kode di semua delete dialog components
 */
// Hook useDeleteAction
export function useDeleteAction<T extends ActionResponse | { status: string; message: string }>(
    // Fungsi delete action async yang menerima id
    action: (id: number) => Promise<T>,
    // Opsi tambahan
    options: UseDeleteActionOptions = {}
) {
    // Destructuring opsi dengan default value
    const { onSuccess, onComplete, successMessage, errorMessage = "An unexpected error occurred" } = options;
    // State loading status delete
    const [isDeleting, setIsDeleting] = useState(false);

    // Fungsi handler delete
    const handleDelete = async (id: number) => {
        // Set loading true
        setIsDeleting(true);
        try {
            // Panggil action delete
            const result = await action(id);

            // Cek status hasil
            if (result.status === "error" || result.status === "warning") {
                // Tampilkan error
                toast.error(result.message);
            } else {
                // Tampilkan sukses
                toast.success(successMessage || result.message);
                // Panggil callbacks
                onSuccess?.();
                onComplete?.();
            }
        } catch (error) {
            // Handle error exception
            toast.error(errorMessage);
            console.error("Delete action error:", error);
        } finally {
            // Reset loading state
            setIsDeleting(false);
        }
    };

    // Return handler dan state
    return {
        handleDelete,
        isDeleting,
    };
}

