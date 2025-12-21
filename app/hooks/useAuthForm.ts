// Mengimpor useState dan FormEvent dari React
import { useState, FormEvent } from "react";
// Mengimpor useRouter dari Next.js
import { useRouter } from "next/navigation";
// Mengimpor tipe response
import type { AuthResponse, ActionResponse } from "@/lib/types";

// Tipe opsi untuk useAuthForm
type UseAuthFormOptions = {
    // Callback saat sukses
    onSuccess?: (result: AuthResponse | ActionResponse) => void;
    // Path redirect
    redirectPath?: string;
    // Pesan error default
    errorMessage?: string;
};

/**
 * Custom hook untuk handle auth form submission (Login, SignUp, ForgotPassword, ResetPassword)
 * Menghilangkan duplikasi kode di semua auth form components
 */
// Hook useAuthForm
export function useAuthForm<T extends AuthResponse | ActionResponse>(
    // Fungsi action async
    action: (formData: FormData, ...args: unknown[]) => Promise<T>,
    // Opsi tambahan
    options: UseAuthFormOptions = {}
) {
    // Destructuring opsi dengan default value
    const { onSuccess, redirectPath, errorMessage = "An unexpected error occurred" } = options;
    // State error
    const [error, setError] = useState<string | null>(null);
    // State loading
    const [loading, setLoading] = useState(false);
    // Hook router
    const router = useRouter();

    // Handler submit form
    const handleSubmit = async (e: FormEvent<HTMLFormElement>, ...actionArgs: unknown[]) => {
        // Prevent default submit
        e.preventDefault();
        // Set loading true
        setLoading(true);
        // Reset error
        setError(null);

        try {
            // Ambil form data
            const formData = new FormData(e.currentTarget);
            // Jalankan action
            const result = await action(formData, ...actionArgs);

            // Cek hasil status
            if (result.status === "success") {
                // Redirect jika ada path
                if (redirectPath) {
                    router.push(redirectPath);
                }
                // Panggil callback success
                onSuccess?.(result);
            } else {
                // Set error message
                setError(result.message || "Operation failed");
            }
        } catch (err) {
            // Set error message umum
            setError(errorMessage);
            // Log error
            console.error("Auth form error:", err);
        } finally {
            // Reset loading
            setLoading(false);
        }
    };

    // Kembalikan handler dan state
    return {
        handleSubmit,
        error,
        loading,
    };
}

