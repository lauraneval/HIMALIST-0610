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

export async function handleAddStudio(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    const authCheck = checkAuthResult(authResult);
    if (authCheck) return authCheck;

    const supabaseAdmin = await createAdminClient();
    const name = formData.get('name') as string;

    const nameValidation = validateName(name, "studio");
    if (!nameValidation.valid) {
        return { status: "error", message: nameValidation.error! };
    }

    try {
        const { error: insertError } = await supabaseAdmin
            .from("studio")
            .insert({ name: name.trim() });

        if (insertError) {
            const duplicateError = handleDuplicateError(insertError, "studio");
            if (duplicateError) return duplicateError;
            
            console.error("Supabase insert error:", insertError.message);
            return { status: "error", message: "Failed to add studio to database" };
        }

        revalidatePath("/admin/studio");
        return { status: "success", message: "Studio added successfully" };
    } catch (error) {
        console.error("Unexpected error in handleAddStudio:", error);
        return { status: "error", message: getErrorMessage(error) };
    }
}

export async function handleDeleteStudio(studioId: number): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    const authCheck = checkAuthResult(authResult);
    if (authCheck) return authCheck;

    const idValidation = validateId(studioId, "studio");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    const supabaseAdmin = await createAdminClient();

    try {
        const { error: deleteError } = await supabaseAdmin
            .from('studio')
            .delete()
            .eq('id', studioId);

        if (deleteError) {
            console.error("Supabase delete error:", deleteError.message);
            return { status: "error", message: "Failed to delete studio" };
        }

        revalidatePath("/admin/studio");
        return { status: "success", message: "Studio deleted successfully" };
    } catch (error) {
        console.error("Unexpected error in handleDeleteStudio:", error);
        return { status: "error", message: getErrorMessage(error) };
    }
}

export async function handleUpdateStudio(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    const authCheck = checkAuthResult(authResult);
    if (authCheck) return authCheck;

    const supabaseAdmin = await createAdminClient();
    const id = formData.get('id') as string;
    const name = formData.get('name') as string;

    const idValidation = validateIdFromString(id, "studio");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    const nameValidation = validateName(name, "studio");
    if (!nameValidation.valid) {
        return { status: "error", message: nameValidation.error! };
    }

    try {
        const { error: updateError } = await supabaseAdmin
            .from("studio")
            .update({ name: name.trim() })
            .eq('id', idValidation.id!);

        if (updateError) {
            const duplicateError = handleDuplicateErrorForUpdate(updateError, "studio");
            if (duplicateError) return duplicateError;
            
            console.error("Supabase update error:", updateError.message);
            return { status: "error", message: "Failed to update studio in database" };
        }

        revalidatePath("/admin/studio");
        return { status: "success", message: "Studio updated successfully" };
    } catch (error) {
        console.error("Unexpected error in handleUpdateStudio:", error);
        return { status: "error", message: getErrorMessage(error) };
    }
}
