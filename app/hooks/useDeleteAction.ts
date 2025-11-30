import { useState } from "react";
import { toast } from "sonner";
import type { ActionResponse } from "@/lib/types";

type UseDeleteActionOptions = {
    onSuccess?: () => void;
    onComplete?: () => void;
    successMessage?: string;
    errorMessage?: string;
};

/**
 * Custom hook untuk handle delete operations dengan pattern yang konsisten
 * Menghilangkan duplikasi kode di semua delete dialog components
 */
export function useDeleteAction<T extends ActionResponse | { status: string; message: string }>(
    action: (id: number) => Promise<T>,
    options: UseDeleteActionOptions = {}
) {
    const { onSuccess, onComplete, successMessage, errorMessage = "An unexpected error occurred" } = options;
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async (id: number) => {
        setIsDeleting(true);
        try {
            const result = await action(id);

            if (result.status === "error" || result.status === "warning") {
                toast.error(result.message);
            } else {
                toast.success(successMessage || result.message);
                onSuccess?.();
                onComplete?.();
            }
        } catch (error) {
            toast.error(errorMessage);
            console.error("Delete action error:", error);
        } finally {
            setIsDeleting(false);
        }
    };

    return {
        handleDelete,
        isDeleting,
    };
}

