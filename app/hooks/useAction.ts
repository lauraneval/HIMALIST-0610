// Mengimpor useState dari React
import { useState } from "react";
// Mengimpor toast dari sonner
import { toast } from "sonner";
// Mengimpor tipe ActionResponse
import type { ActionResponse } from "@/lib/types";

// Tipe opsi untuk hook useAction
type UseActionOptions = {
    // Callback opsional saat sukses
    onSuccess?: () => void;
    // Pesan sukses custom
    successMessage?: string;
    // Pesan error custom
    errorMessage?: string;
};

/**
 * Generic hook untuk handle action dengan pattern yang konsisten
 * Dapat digunakan untuk berbagai jenis action selain form submission
 */
// Hook useAction
export function useAction<T extends ActionResponse | { status: string; message: string }>(
    // Fungsi action async
    action: (...args: unknown[]) => Promise<T>,
    // Opsi tambahan
    options: UseActionOptions = {}
) {
    // Destructuring opsi dengan default value
    const { onSuccess, successMessage, errorMessage = "An unexpected error occurred" } = options;
    // State loading
    const [isLoading, setIsLoading] = useState(false);

    // Fungsi wrapper untuk mengeksekusi action
    const execute = async (...args: Parameters<typeof action>) => {
        // Set loading true
        setIsLoading(true);
        try {
            // Panggil action dengan argumen
            const result = await action(...args);

            // Cek status hasil
            if (result.status === "error" || result.status === "warning") {
                // Tampilkan toast error
                toast.error(result.message);
            } else {
                // Tampilkan toast sukses
                toast.success(successMessage || result.message);
                // Panggil callback onSuccess
                onSuccess?.();
            }
            // Kembalikan hasil
            return result;
        } catch (error) {
            // Tampilkan toast error jika terjadi exception
            toast.error(errorMessage);
            // Log error ke console
            console.error("Action error:", error);
            // Lempar error kembali
            throw error;
        } finally {
            // Set loading false
            setIsLoading(false);
        }
    };

    // Kembalikan fungsi execute dan state loading
    return {
        execute,
        isLoading,
    };
}

