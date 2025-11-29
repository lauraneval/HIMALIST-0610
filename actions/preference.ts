"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/utils/auth";
import { calculateAndSaveUserProfile } from "./profile";
import type { ActionResponse } from "@/lib/types";
import { validateId, getErrorMessage, checkAuthResultWithUser } from "@/lib/helpers";

export async function handleAddPreferences(genreId: number, type: 'like' | 'dislike'): Promise<ActionResponse> {
    const authResult = await requireAuth();
    const authCheck = checkAuthResultWithUser(authResult);
    if (authCheck) return authCheck;

    const idValidation = validateId(genreId, "genre");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    if (type !== 'like' && type !== 'dislike') {
        return { status: "error", message: "Invalid preference type" };
    }

    if (!authResult.supabase || !authResult.user) {
        return { status: "error", message: "Authentication failed" };
    }

    try {
        const { count, error: checkError } = await authResult.supabase
            .from('preference')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', authResult.user.id)
            .eq('genre_id', genreId)
            .eq('type', type);

        if (checkError) {
            console.error("Preference check error:", checkError);
        }

        if (count !== null && count > 0) {
            return { status: "warning", message: `Genre already in ${type} list` };
        }

        const { error: insertError } = await authResult.supabase
            .from('preference')
            .insert({
                user_id: authResult.user.id,
                genre_id: genreId,
                type: type
            });

        if (insertError) {
            console.error("Supabase insert error:", insertError.message);
            return { status: "error", message: "Failed to add preference to database" };
        }

        const profileResult = await calculateAndSaveUserProfile(authResult.user!.id);
        if (profileResult.status === "error") {
            console.error("Failed to update profile after adding preference:", profileResult.message);
        }

        revalidatePath("/preferences");
        return { status: "success", message: `Genre added to ${type} list` };
    } catch (error) {
        console.error("Error in handleAddPreferences:", error);
        return { status: "error", message: getErrorMessage(error) };
    }
}

export async function handleRemovePreferences(preferenceId: number): Promise<ActionResponse> {
    const authResult = await requireAuth();
    const authCheck = checkAuthResultWithUser(authResult);
    if (authCheck) return authCheck;

    const idValidation = validateId(preferenceId, "preference");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    if (!authResult.supabase || !authResult.user) {
        return { status: "error", message: "Authentication failed" };
    }

    try {
        const { error: deleteError } = await authResult.supabase
            .from('preference')
            .delete()
            .eq('id', preferenceId);

        if (deleteError) {
            console.error("Supabase delete error:", deleteError.message);
            return { status: "error", message: "Failed to remove preference from database" };
        }

        const profileResult = await calculateAndSaveUserProfile(authResult.user.id);
        if (profileResult.status === "error") {
            console.error("Failed to update profile after removing preference:", profileResult.message);
        }

        revalidatePath("/preferences");
        return { status: "success", message: "Preference removed" };
    } catch (error) {
        console.error("Error in handleRemovePreferences:", error);
        return { status: "error", message: getErrorMessage(error) };
    }
}
