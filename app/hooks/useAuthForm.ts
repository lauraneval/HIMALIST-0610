import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { AuthResponse, ActionResponse } from "@/lib/types";

type UseAuthFormOptions = {
    onSuccess?: (result: AuthResponse | ActionResponse) => void;
    redirectPath?: string;
    errorMessage?: string;
};

/**
 * Custom hook untuk handle auth form submission (Login, SignUp, ForgotPassword, ResetPassword)
 * Menghilangkan duplikasi kode di semua auth form components
 */
export function useAuthForm<T extends AuthResponse | ActionResponse>(
    action: (formData: FormData, ...args: unknown[]) => Promise<T>,
    options: UseAuthFormOptions = {}
) {
    const { onSuccess, redirectPath, errorMessage = "An unexpected error occurred" } = options;
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: FormEvent<HTMLFormElement>, ...actionArgs: unknown[]) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const formData = new FormData(e.currentTarget);
            const result = await action(formData, ...actionArgs);

            if (result.status === "success") {
                if (redirectPath) {
                    router.push(redirectPath);
                }
                onSuccess?.(result);
            } else {
                setError(result.message || "Operation failed");
            }
        } catch (err) {
            setError(errorMessage);
            console.error("Auth form error:", err);
        } finally {
            setLoading(false);
        }
    };

    return {
        handleSubmit,
        error,
        loading,
    };
}

