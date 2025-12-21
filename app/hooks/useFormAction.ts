// Mengimpor useState dan FormEvent dari React
import { useState, FormEvent } from "react";
// Mengimpor toast dari sonner
import { toast } from "sonner";
// Mengimpor tipe ActionResponse
import type { ActionResponse } from "@/lib/types";

// Tipe opsi untuk useFormAction
type UseFormActionOptions = {
    // Callback saat sukses
    onSuccess?: () => void;
    // Pesan sukses custom
    successMessage?: string;
    // Pesan error custom
    errorMessage?: string;
};

/**
 * Custom hook untuk handle form submission dengan pattern yang konsisten
 * Menghilangkan duplikasi kode di semua form components
 */
// Hook useFormAction
export function useFormAction<T extends ActionResponse | { status: string; message: string }>(
    // Fungsi action async yang menerima FormData
    action: (formData: FormData) => Promise<T>,
    // Opsi tambahan
    options: UseFormActionOptions = {}
) {
    // Destructuring opsi dengan default value
    const { onSuccess, successMessage, errorMessage = "An unexpected error occurred" } = options;
    // State loading submission
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Handler submit form
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        // Prevent default submit
        e.preventDefault();
        // Set loading true
        setIsSubmitting(true);

        try {
            // Ambil form data
            const formData = new FormData(e.currentTarget);
            // Panggil action
            const result = await action(formData);

            // Cek status hasil
            if (result.status === "error" || result.status === "warning") {
                // Tampilkan error
                toast.error(result.message);
            } else {
                // Tampilkan sukses
                toast.success(successMessage || result.message);
                // Panggil callback success
                onSuccess?.();
            }
        } catch (error) {
            // Handle error exception
            toast.error(errorMessage);
            console.error("Form action error:", error);
        } finally {
            // Reset loading state
            setIsSubmitting(false);
        }
    };

    // Return handler dan state
    return {
        handleSubmit,
        isSubmitting,
    };
}

