import type { ActionResponse } from "@/lib/types";

/**
 * Validasi ID number (untuk genre, studio, anime, dll)
 */
export function validateId(id: number | string | null, entityName: string = "item"): { valid: boolean; id?: number; error?: string } {
    if (id === null || id === undefined) {
        return { valid: false, error: `Invalid ${entityName} id` };
    }

    const numId = typeof id === 'string' ? Number(id) : id;
    
    if (Number.isNaN(numId) || numId <= 0) {
        return { valid: false, error: `Invalid ${entityName} id` };
    }

    return { valid: true, id: numId };
}

/**
 * Validasi name tidak kosong
 */
export function validateName(name: string | null, entityName: string = "item"): { valid: boolean; name?: string; error?: string } {
    if (!name?.trim()) {
        return { valid: false, error: `The ${entityName} name cannot be empty` };
    }

    return { valid: true, name: name.trim() };
}

/**
 * Handle Supabase error dengan pengecekan unique constraint
 */
export function handleSupabaseError(
    error: { code?: string; message?: string } | null,
    entityName: string,
    operation: "insert" | "update" | "delete"
): ActionResponse {
    if (!error) {
        return { status: "error", message: `Failed to ${operation} ${entityName}` };
    }

    if (error.code === '23505') {
        const operationText = operation === "insert" ? "already exists" : "Another one with that name already exists";
        return { status: "error", message: `A ${entityName} with that name ${operationText}` };
    }

    console.error(`Supabase ${operation} ${entityName} error:`, error.message);
    return { status: "error", message: `Failed to ${operation} ${entityName} in database` };
}

/**
 * Extract error message dari error object
 */
export function extractErrorMessage(error: unknown, defaultMessage: string = "An unexpected error occurred"): string {
    if (error instanceof Error) {
        return error.message;
    }
    return defaultMessage;
}

/**
 * Validasi userId string
 */
export function validateUserId(userId: string | null | undefined): { valid: boolean; error?: string } {
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
        return { valid: false, error: "User ID is required" };
    }
    return { valid: true };
}

