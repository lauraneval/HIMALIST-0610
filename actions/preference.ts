"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/utils/auth";
import { calculateAndSaveUserProfile } from "./profile";
import type { ActionResponse } from "@/lib/types";
import { validateId, extractErrorMessage } from "../lib/helpers";
import { checkDuplicate, updateProfileAfterChange } from "../lib/actionHelpers";

export async function handleAddPreferences(genreId: number, type: 'like' | 'dislike'): Promise<ActionResponse> {
    const authResult = await requireAuth();

    if (!authResult.success || !authResult.user) {
        return { status: "error", message: authResult.error };
    }

    const idValidation = validateId(genreId, "genre");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    if (type !== 'like' && type !== 'dislike') {
        return { status: "error", message: "Invalid preference type" };
    }

    try {
        const duplicateCheck = await checkDuplicate(
            authResult.supabase,
            'preference',
            authResult.user.id,
            { genre_id: idValidation.id!, type }
        );

        if (duplicateCheck.exists) {
            return { status: "warning", message: `Genre already in ${type} list` };
        }

        const { error: insertError } = await authResult.supabase
            .from('preference')
            .insert({
                user_id: authResult.user.id,
                genre_id: idValidation.id!,
                type: type
            });

        if (insertError) {
            console.error("Supabase insert error:", insertError.message);
            return { status: "error", message: "Failed to add preference to database" };
        }

        await updateProfileAfterChange(authResult.user.id, calculateAndSaveUserProfile);

        revalidatePath("/preferences");
        return { status: "success", message: `Genre added to ${type} list` };
    } catch (error) {
        console.error("Error in handleAddPreferences:", error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}

export async function handleRemovePreferences(preferenceId: number): Promise<ActionResponse> {
    const authResult = await requireAuth();

    if (!authResult.success || !authResult.user) {
        return { status: "error", message: authResult.error };
    }

    const idValidation = validateId(preferenceId, "preference");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    try {
        const { error: deleteError } = await authResult.supabase
            .from('preference')
            .delete()
            .eq('id', idValidation.id!);

        if (deleteError) {
            console.error("Supabase delete error:", deleteError.message);
            return { status: "error", message: "Failed to remove preference from database" };
        }

        await updateProfileAfterChange(authResult.user.id, calculateAndSaveUserProfile);

        revalidatePath("/preferences");
        return { status: "success", message: "Preference removed" };
    } catch (error) {
        console.error("Error in handleRemovePreferences:", error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}
