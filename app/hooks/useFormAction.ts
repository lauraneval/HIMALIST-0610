import { useState, FormEvent } from "react";
import { toast } from "sonner";
import type { ActionResponse } from "@/lib/types";

type UseFormActionOptions = {
    onSuccess?: () => void;
    successMessage?: string;
    errorMessage?: string;
};

/**
 * Custom hook untuk handle form submission dengan pattern yang konsisten
 * Menghilangkan duplikasi kode di semua form components
 */
export function useFormAction<T extends ActionResponse | { status: string; message: string }>(
    action: (formData: FormData) => Promise<T>,
    options: UseFormActionOptions = {}
) {
    const { onSuccess, successMessage, errorMessage = "An unexpected error occurred" } = options;
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const formData = new FormData(e.currentTarget);
            const result = await action(formData);

            if (result.status === "error" || result.status === "warning") {
                toast.error(result.message);
            } else {
                toast.success(successMessage || result.message);
                onSuccess?.();
            }
        } catch (error) {
            toast.error(errorMessage);
            console.error("Form action error:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return {
        handleSubmit,
        isSubmitting,
    };
}

