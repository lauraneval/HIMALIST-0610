"use server";

import { revalidatePath } from "next/cache";
import type { ActionResponse } from "@/lib/types";
import {
    validateId,
    catchActionError,
    withUserAuth
} from "@/lib/helpers";
import { calculateAndSaveUserProfile } from "./profile";

// ---------------------------------------------
// ADD TO HISTORY
// ---------------------------------------------
export async function handleAddToHistory(animeId: number): Promise<ActionResponse> {
    return withUserAuth(async (auth) => {
        const { user, supabase } = auth;

        const idValidation = validateId(animeId, "anime");
        if (!idValidation.valid) {
            return { status: "error", message: idValidation.error! };
        }

        try {
            // Check if already exists
            const { count, error: checkError } = await supabase
                .from("history")
                .select("id", { count: "exact", head: true })
                .eq("user_id", user.id)
                .eq("anime_id", animeId);

            if (checkError) {
                console.error("History check error:", checkError);
            }

            if (count && count > 0) {
                return { status: "warning", message: "Already in your history" };
            }

            // Insert history
            const { error: insertError } = await supabase.from("history").insert({
                user_id: user.id,
                anime_id: animeId,
            });

            if (insertError) {
                console.error("Supabase insert error:", insertError.message);
                return { status: "error", message: "Failed to add history" };
            }

            // Recalculate user profile
            const profileResult = await calculateAndSaveUserProfile(user.id);
            if (profileResult.status === "error") {
                console.error(
                    "Failed to update profile after adding history:",
                    profileResult.message
                );
            }

            revalidatePath("/anime");
            return { status: "success", message: "Added to watched history" };
        } catch (error) {
            return catchActionError(error);
        }
    });
}

// ---------------------------------------------
// REMOVE FROM HISTORY
// ---------------------------------------------
export async function handleRemoveFromHistory(historyId: number): Promise<ActionResponse> {
    return withUserAuth(async (auth) => {
        const { user, supabase } = auth;

        const idValidation = validateId(historyId, "history");
        if (!idValidation.valid) {
            return { status: "error", message: idValidation.error! };
        }

        try {
            const { error: deleteError } = await supabase
                .from("history")
                .delete()
                .eq("id", historyId);

            if (deleteError) {
                console.error("Supabase delete error:", deleteError.message);
                return { status: "error", message: "Failed to remove history" };
            }

            // Update profile
            const profileResult = await calculateAndSaveUserProfile(user.id);
            if (profileResult.status === "error") {
                console.error(
                    "Failed to update profile after removing history:",
                    profileResult.message
                );
            }

            revalidatePath("/watchlist");
            return { status: "success", message: "Removed from watchlist" };
        } catch (error) {
            return catchActionError(error);
        }
    });
}
