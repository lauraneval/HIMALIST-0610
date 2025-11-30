import { useState } from "react";
import { toast } from "sonner";
import type { ActionResponse } from "@/lib/types";

type UseActionOptions = {
    onSuccess?: () => void;
    successMessage?: string;
    errorMessage?: string;
};

/**
 * Generic hook untuk handle action dengan pattern yang konsisten
 * Dapat digunakan untuk berbagai jenis action selain form submission
 */
export function useAction<T extends ActionResponse | { status: string; message: string }>(
    action: (...args: unknown[]) => Promise<T>,
    options: UseActionOptions = {}
) {
    const { onSuccess, successMessage, errorMessage = "An unexpected error occurred" } = options;
    const [isLoading, setIsLoading] = useState(false);

    const execute = async (...args: Parameters<typeof action>) => {
        setIsLoading(true);
        try {
            const result = await action(...args);

            if (result.status === "error" || result.status === "warning") {
                toast.error(result.message);
            } else {
                toast.success(successMessage || result.message);
                onSuccess?.();
            }
            return result;
        } catch (error) {
            toast.error(errorMessage);
            console.error("Action error:", error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return {
        execute,
        isLoading,
    };
}

