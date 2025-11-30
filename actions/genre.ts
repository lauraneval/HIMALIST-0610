"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, createAdminClient } from "@/utils/auth";
import type { ActionResponse } from "@/lib/types";
import { validateId, validateName, handleSupabaseError, extractErrorMessage } from "../lib/helpers";

export async function handleAddGenre(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const nameValidation = validateName(formData.get('name') as string, "genre");
    if (!nameValidation.valid) {
        return { status: "error", message: nameValidation.error! };
    }

    const supabaseAdmin = await createAdminClient();

    try {
        const { error: insertError } = await supabaseAdmin
            .from("genre")
            .insert({ name: nameValidation.name! });

        if (insertError) {
            return handleSupabaseError(insertError, "genre", "insert");
        }

        revalidatePath("/admin/genre");
        return { status: "success", message: "Genre added successfully" };
    } catch (error) {
        console.error("Unexpected error in handleAddGenre:", error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}

export async function handleUpdateGenre(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const idValidation = validateId(formData.get('id') as string, "genre");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    const nameValidation = validateName(formData.get('name') as string, "genre");
    if (!nameValidation.valid) {
        return { status: "error", message: nameValidation.error! };
    }

    const supabaseAdmin = await createAdminClient();

    try {
        const { error: updateError } = await supabaseAdmin
            .from("genre")
            .update({ name: nameValidation.name! })
            .eq('id', idValidation.id!);

        if (updateError) {
            return handleSupabaseError(updateError, "genre", "update");
        }

        revalidatePath("/admin/genre");
        return { status: "success", message: "Genre updated successfully" };
    } catch (error) {
        console.error("Unexpected error in handleUpdateGenre:", error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}

export async function handleDeleteGenre(genreId: number): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const idValidation = validateId(genreId, "genre");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    const supabaseAdmin = await createAdminClient();

    try {
        const { error: deleteError } = await supabaseAdmin
            .from('genre')
            .delete()
            .eq('id', idValidation.id!);

        if (deleteError) {
            return handleSupabaseError(deleteError, "genre", "delete");
        }

        revalidatePath("/admin/genre");
        return { status: "success", message: "Genre deleted successfully" };
    } catch (error) {
        console.error("Unexpected error in handleDeleteGenre:", error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}