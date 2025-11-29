"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, createAdminClient } from "@/utils/auth";
import type { ActionResponse } from "@/lib/types";
import { 
    validateId, 
    validateIdFromString, 
    validateName, 
    getErrorMessage,
    handleDuplicateError,
    handleDuplicateErrorForUpdate,
    checkAuthResult
} from "@/lib/helpers";

export async function handleAddGenre(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    const authCheck = checkAuthResult(authResult);
    if (authCheck) return authCheck;

    const supabaseAdmin = await createAdminClient();
    const name = formData.get('name') as string;

    const nameValidation = validateName(name, "genre");
    if (!nameValidation.valid) {
        return { status: "error", message: nameValidation.error! };
    }

    try {
        const { error: insertError } = await supabaseAdmin
            .from("genre")
            .insert({ name: name.trim() });

        if (insertError) {
            const duplicateError = handleDuplicateError(insertError, "genre");
            if (duplicateError) return duplicateError;
            
            console.error("Supabase insert error:", insertError.message);
            return { status: "error", message: "Failed to add genre to database" };
        }

        revalidatePath("/admin/genre");
        return { status: "success", message: "Genre added successfully" };
    } catch (error) {
        console.error("Unexpected error in handleAddGenre:", error);
        return { status: "error", message: getErrorMessage(error) };
    }
}

export async function handleUpdateGenre(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    const authCheck = checkAuthResult(authResult);
    if (authCheck) return authCheck;

    const supabaseAdmin = await createAdminClient();
    const id = formData.get('id') as string;
    const name = formData.get('name') as string;

    const idValidation = validateIdFromString(id, "genre");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    const nameValidation = validateName(name, "genre");
    if (!nameValidation.valid) {
        return { status: "error", message: nameValidation.error! };
    }

    try {
        const { error: updateError } = await supabaseAdmin
            .from("genre")
            .update({ name: name.trim() })
            .eq('id', idValidation.id!);

        if (updateError) {
            const duplicateError = handleDuplicateErrorForUpdate(updateError, "genre");
            if (duplicateError) return duplicateError;
            
            console.error("Supabase update error:", updateError.message);
            return { status: "error", message: "Failed to update genre in database" };
        }

        revalidatePath("/admin/genre");
        return { status: "success", message: "Genre updated successfully" };
    } catch (error) {
        console.error("Unexpected error in handleUpdateGenre:", error);
        return { status: "error", message: getErrorMessage(error) };
    }
}

export async function handleDeleteGenre(genreId: number): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    const authCheck = checkAuthResult(authResult);
    if (authCheck) return authCheck;

    const idValidation = validateId(genreId, "genre");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    const supabaseAdmin = await createAdminClient();

    try {
        const { error: deleteError } = await supabaseAdmin
            .from('genre')
            .delete()
            .eq('id', genreId);

        if (deleteError) {
            console.error("Supabase delete error:", deleteError.message);
            return { status: "error", message: "Failed to delete genre" };
        }

        revalidatePath("/admin/genre");
        return { status: "success", message: "Genre deleted successfully" };
    } catch (error) {
        console.error("Unexpected error in handleDeleteGenre:", error);
        return { status: "error", message: getErrorMessage(error) };
    }
}