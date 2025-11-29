import type { ActionResponse } from "@/lib/types";
import { requireAdmin, requireAuth } from "@/utils/auth";
import { SupabaseClient, User } from "@supabase/supabase-js";

/**
 * Validasi ID number
 */
export function validateId(id: number, entityName: string): { valid: boolean; error?: string } {
    if (!id || Number.isNaN(id) || id <= 0) {
        return { valid: false, error: `Invalid ${entityName} id` };
    }
    return { valid: true };
}

/**
 * Validasi ID dari string (dari FormData)
 */
export function validateIdFromString(id: string | null, entityName: string): { valid: boolean; id?: number; error?: string } {
    if (!id) {
        return { valid: false, error: `Invalid ${entityName} id` };
    }
    const numId = Number(id);
    if (Number.isNaN(numId) || numId <= 0) {
        return { valid: false, error: `Invalid ${entityName} id` };
    }
    return { valid: true, id: numId };
}

/**
 * Validasi name tidak kosong
 */
export function validateName(name: string | null, entityName: string): { valid: boolean; error?: string } {
    if (!name?.trim()) {
        return { valid: false, error: `The ${entityName} name cannot be empty` };
    }
    return { valid: true };
}

/**
 * Extract error message dari unknown error
 */
export function getErrorMessage(error: unknown, defaultMessage: string = "An unexpected error occurred"): string {
    return error instanceof Error ? error.message : defaultMessage;
}

/**
 * Handle Supabase duplicate error (code 23505)
 */
export function handleDuplicateError(error: { code?: string; message?: string }, entityName: string): ActionResponse | null {
    if (error.code === '23505') {
        return { 
            status: "error", 
            message: `A ${entityName} with that name already exists` 
        };
    }
    return null;
}

/**
 * Handle Supabase duplicate error untuk update (dengan "Another")
 */
export function handleDuplicateErrorForUpdate(error: { code?: string; message?: string }, entityName: string): ActionResponse | null {
    if (error.code === '23505') {
        return { 
            status: "error", 
            message: `Another ${entityName} with that name already exists` 
        };
    }
    return null;
}

/**
 * Handle auth result check
 */
export function checkAuthResult(authResult: { success: boolean; error?: string | null }): ActionResponse | null {
    if (!authResult.success) {
        return { status: "error", message: authResult.error || "Authentication failed" };
    }
    return null;
}

/**
 * Handle auth result check dengan user requirement
 */
export function checkAuthResultWithUser(authResult: { success: boolean; error?: string | null; user?: unknown | null }): ActionResponse | null {
    if (!authResult.success || !authResult.user) {
        return { status: "error", message: authResult.error || "Authentication failed" };
    }
    return null;
}

export async function withAdminAuth<T>(
    callback: () => Promise<T>
    ): Promise<T | ActionResponse> {
    const authResult = await requireAdmin();
    const authCheck = checkAuthResult(authResult);
    if (authCheck) return authCheck;
    return callback();
}

export async function withUserAuth<T>(
    fn: (ctx: { user: User; supabase: SupabaseClient }) => Promise<T>
): Promise<T | ActionResponse> {
    const authResult = await requireAuth();
    const authCheck = checkAuthResultWithUser(authResult);
    if (authCheck) return authCheck;

    return fn({
        user: authResult.user!,
        supabase: authResult.supabase!,
    });
}

export function catchActionError(error: unknown): ActionResponse {
    console.error("Action error:", error);
    return { status: "error", message: getErrorMessage(error) };
}