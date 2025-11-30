"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, createAdminClient, requireAuth } from "@/utils/auth";
import type { ActionResponse } from "@/lib/types";
import { validateId, validateName, handleSupabaseError, extractErrorMessage } from "./helpers";
import type { SupabaseClient } from "@supabase/supabase-js";

type SupabaseAdminClient = Awaited<ReturnType<typeof createAdminClient>>;

/**
 * Helper untuk CRUD operations dengan admin check
 */
export async function withAdminAuth<T>(
    operation: (supabaseAdmin: SupabaseAdminClient) => Promise<T>
): Promise<{ success: boolean; data?: T; error?: string }> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { success: false, error: authResult.error };
    }

    try {
        const supabaseAdmin = await createAdminClient();
        const data = await operation(supabaseAdmin);
        return { success: true, data };
    } catch (error) {
        console.error("Error in admin operation:", error);
        return { success: false, error: extractErrorMessage(error) };
    }
}

/**
 * Helper untuk operations dengan user auth check
 */
export async function withUserAuth<T>(
    operation: (supabase: SupabaseClient, userId: string) => Promise<T>
): Promise<{ success: boolean; data?: T; error?: string; userId?: string }> {
    const authResult = await requireAuth();

    if (!authResult.success || !authResult.user) {
        return { success: false, error: authResult.error };
    }

    try {
        const data = await operation(authResult.supabase, authResult.user.id);
        return { success: true, data, userId: authResult.user.id };
    } catch (error) {
        console.error("Error in user operation:", error);
        return { success: false, error: extractErrorMessage(error) };
    }
}

/**
 * Generic helper untuk Add operation (Genre, Studio)
 */
export async function handleAddEntity(
    formData: FormData,
    entityName: string,
    revalidatePathName: string
): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const nameValidation = validateName(formData.get('name') as string, entityName);
    if (!nameValidation.valid) {
        return { status: "error", message: nameValidation.error! };
    }

    const supabaseAdmin = await createAdminClient();

    try {
        const { error: insertError } = await supabaseAdmin
            .from(entityName)
            .insert({ name: nameValidation.name! });

        if (insertError) {
            return handleSupabaseError(insertError, entityName, "insert");
        }

        revalidatePath(revalidatePathName);
        return { status: "success", message: `${entityName.charAt(0).toUpperCase() + entityName.slice(1)} added successfully` };
    } catch (error) {
        console.error(`Unexpected error in handleAdd${entityName.charAt(0).toUpperCase() + entityName.slice(1)}:`, error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}

/**
 * Generic helper untuk Update operation (Genre, Studio)
 */
export async function handleUpdateEntity(
    formData: FormData,
    entityName: string,
    revalidatePathName: string
): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const idValidation = validateId(formData.get('id') as string, entityName);
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    const nameValidation = validateName(formData.get('name') as string, entityName);
    if (!nameValidation.valid) {
        return { status: "error", message: nameValidation.error! };
    }

    const supabaseAdmin = await createAdminClient();

    try {
        const { error: updateError } = await supabaseAdmin
            .from(entityName)
            .update({ name: nameValidation.name! })
            .eq('id', idValidation.id!);

        if (updateError) {
            return handleSupabaseError(updateError, entityName, "update");
        }

        revalidatePath(revalidatePathName);
        return { status: "success", message: `${entityName.charAt(0).toUpperCase() + entityName.slice(1)} updated successfully` };
    } catch (error) {
        console.error(`Unexpected error in handleUpdate${entityName.charAt(0).toUpperCase() + entityName.slice(1)}:`, error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}

/**
 * Generic helper untuk Delete operation (Genre, Studio, Anime)
 */
export async function handleDeleteEntity(
    id: number,
    entityName: string,
    revalidatePathName: string,
    additionalCleanup?: (supabaseAdmin: SupabaseAdminClient, id: number) => Promise<{ success: boolean; error?: string }>
): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const idValidation = validateId(id, entityName);
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    const supabaseAdmin = await createAdminClient();

    try {
        // Run additional cleanup if provided (e.g., delete related records)
        if (additionalCleanup) {
            const cleanupResult = await additionalCleanup(supabaseAdmin, idValidation.id!);
            if (!cleanupResult.success) {
                return { status: "warning", message: cleanupResult.error || "Failed to delete related records" };
            }
        }

        const { error: deleteError } = await supabaseAdmin
            .from(entityName)
            .delete()
            .eq('id', idValidation.id!);

        if (deleteError) {
            return handleSupabaseError(deleteError, entityName, "delete");
        }

        revalidatePath(revalidatePathName);
        return { status: "success", message: `${entityName.charAt(0).toUpperCase() + entityName.slice(1)} deleted successfully` };
    } catch (error) {
        console.error(`Unexpected error in handleDelete${entityName.charAt(0).toUpperCase() + entityName.slice(1)}:`, error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}

/**
 * Helper untuk check duplicate sebelum insert (History, Preference)
 */
export async function checkDuplicate(
    supabase: SupabaseClient,
    tableName: string,
    userId: string,
    filters: Record<string, unknown>
): Promise<{ exists: boolean; error?: unknown }> {
    try {
        const { count, error } = await supabase
            .from(tableName)
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .match(filters);

        if (error) {
            console.error(`${tableName} check error:`, error);
            return { exists: false, error };
        }

        return { exists: count !== null && count > 0 };
    } catch (error) {
        return { exists: false, error };
    }
}

/**
 * Helper untuk update profile setelah perubahan history/preference
 */
export async function updateProfileAfterChange(
    userId: string,
    calculateAndSaveUserProfile: (userId: string) => Promise<ActionResponse>
): Promise<void> {
    const profileResult = await calculateAndSaveUserProfile(userId);
    if (profileResult.status === "error") {
        console.error("Failed to update profile:", profileResult.message);
    }
}

