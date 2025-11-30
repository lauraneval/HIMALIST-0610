"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/utils/auth";
import { calculateAndSaveUserProfile } from "./profile";
import type { ActionResponse } from "@/lib/types";
import { validateId, extractErrorMessage } from "../lib/helpers";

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
        const { count, error: checkError } = await authResult.supabase
            .from('history')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', authResult.user.id)
            .eq('anime_id', idValidation.id!);

        if (checkError) {
            console.error("History check error:", checkError);
        }

        if (count !== null && count > 0) {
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

        const profileResult = await calculateAndSaveUserProfile(authResult.user.id);
        if (profileResult.status === "error") {
            console.error("Failed to update profile after adding history:", profileResult.message);
        }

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

        const profileResult = await calculateAndSaveUserProfile(authResult.user.id);
        if (profileResult.status === "error") {
            console.error("Failed to update profile after removing history:", profileResult.message);
        }

        revalidatePath("/watchlist");
        return { status: "success", message: "Removed from watchlist" };
    } catch (error) {
        console.error("Error in handleRemoveFromHistory:", error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}
