"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, createAdminClient } from "@/utils/auth";
import type { ActionResponse } from "@/lib/types";
import { validateId, validateName, handleSupabaseError, extractErrorMessage } from "../lib/helpers";

export async function handleAddStudio(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const nameValidation = validateName(formData.get('name') as string, "studio");
    if (!nameValidation.valid) {
        return { status: "error", message: nameValidation.error! };
    }

    const supabaseAdmin = await createAdminClient();

    try {
        const { error: insertError } = await supabaseAdmin
            .from("studio")
            .insert({ name: nameValidation.name! });

        if (insertError) {
            return handleSupabaseError(insertError, "studio", "insert");
        }

        revalidatePath("/admin/studio");
        return { status: "success", message: "Studio added successfully" };
    } catch (error) {
        console.error("Unexpected error in handleAddStudio:", error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}

export async function handleDeleteStudio(studioId: number): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const idValidation = validateId(studioId, "studio");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    const supabaseAdmin = await createAdminClient();

    try {
        const { error: deleteError } = await supabaseAdmin
            .from('studio')
            .delete()
            .eq('id', idValidation.id!);

        if (deleteError) {
            return handleSupabaseError(deleteError, "studio", "delete");
        }

        revalidatePath("/admin/studio");
        return { status: "success", message: "Studio deleted successfully" };
    } catch (error) {
        console.error("Unexpected error in handleDeleteStudio:", error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}

export async function handleUpdateStudio(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const idValidation = validateId(formData.get('id') as string, "studio");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    const nameValidation = validateName(formData.get('name') as string, "studio");
    if (!nameValidation.valid) {
        return { status: "error", message: nameValidation.error! };
    }

    const supabaseAdmin = await createAdminClient();

    try {
        const { error: updateError } = await supabaseAdmin
            .from("studio")
            .update({ name: nameValidation.name! })
            .eq('id', idValidation.id!);

        if (updateError) {
            return handleSupabaseError(updateError, "studio", "update");
        }

        revalidatePath("/admin/studio");
        return { status: "success", message: "Studio updated successfully" };
    } catch (error) {
        console.error("Unexpected error in handleUpdateStudio:", error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}
