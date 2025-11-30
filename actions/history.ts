"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/utils/auth";
import { calculateAndSaveUserProfile } from "./profile";
import type { ActionResponse } from "@/lib/types";
import { validateId, extractErrorMessage } from "../lib/helpers";
import { checkDuplicate, updateProfileAfterChange } from "../lib/actionHelpers";

export async function handleAddToHistory(animeId: number): Promise<ActionResponse> {
    const authResult = await requireAuth();

    if (!authResult.success || !authResult.user) {
        return { status: "error", message: authResult.error };
    }

    const idValidation = validateId(animeId, "anime");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    try {
        const duplicateCheck = await checkDuplicate(
            authResult.supabase,
            'history',
            authResult.user.id,
            { anime_id: idValidation.id! }
        );

        if (duplicateCheck.exists) {
            return { status: "warning", message: "Already in your history" };
        }

        const { error: insertError } = await authResult.supabase
            .from('history')
            .insert({
                user_id: authResult.user.id,
                anime_id: idValidation.id!
            });

        if (insertError) {
            console.error("Supabase insert error:", insertError.message);
            return { status: "error", message: "Failed to add history to database" };
        }

        await updateProfileAfterChange(authResult.user.id, calculateAndSaveUserProfile);

        revalidatePath("/anime");
        return { status: "success", message: "Added to watched history" };
    } catch (error) {
        console.error("Error in handleAddToHistory:", error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}

export async function handleRemoveFromHistory(historyId: number): Promise<ActionResponse> {
    const authResult = await requireAuth();

    if (!authResult.success || !authResult.user) {
        return { status: "error", message: authResult.error };
    }

    const idValidation = validateId(historyId, "history");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    try {
        const { error: deleteError } = await authResult.supabase
            .from('history')
            .delete()
            .eq('id', idValidation.id!);

        if (deleteError) {
            console.error("Supabase delete error:", deleteError.message);
            return { status: "error", message: "Failed to remove history from database" };
        }

        await updateProfileAfterChange(authResult.user.id, calculateAndSaveUserProfile);

        revalidatePath("/watchlist");
        return { status: "success", message: "Removed from watchlist" };
    } catch (error) {
        console.error("Error in handleRemoveFromHistory:", error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}
