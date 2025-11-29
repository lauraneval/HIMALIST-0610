"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/utils/auth";
import { calculateAndSaveUserProfile } from "./profile";
import type { ActionResponse } from "@/lib/types";

export async function handleAddToHistory(animeId: number): Promise<ActionResponse> {
    const authResult = await requireAuth();

    if (!authResult.success || !authResult.user) {
        return { status: "error", message: authResult.error };
    }

    if (!animeId || Number.isNaN(animeId) || animeId <= 0) {
        return { status: "error", message: "Invalid anime id" };
    }

    try {
        const { count, error: checkError } = await authResult.supabase
            .from('history')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', authResult.user.id)
            .eq('anime_id', animeId);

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
                anime_id: animeId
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
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
        console.error("Error in handleAddToHistory:", errorMessage);
        return { status: "error", message: errorMessage };
    }
}

export async function handleRemoveFromHistory(historyId: number): Promise<ActionResponse> {
    const authResult = await requireAuth();

    if (!authResult.success || !authResult.user) {
        return { status: "error", message: authResult.error };
    }

    if (!historyId || Number.isNaN(historyId) || historyId <= 0) {
        return { status: "error", message: "Invalid history id" };
    }

    try {
        const { error: deleteError } = await authResult.supabase
            .from('history')
            .delete()
            .eq('id', historyId);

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
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
        console.error("Error in handleRemoveFromHistory:", errorMessage);
        return { status: "error", message: errorMessage };
    }
}
