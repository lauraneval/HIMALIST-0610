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

    if (!authResult.supabase || !authResult.user) {
        return { status: "error", message: "Authentication failed" };
    }

    try {
        // Cek apakah genre tersebut sudah ada (independent dari type)
        const { data: existing, error: findError } = await authResult.supabase
            .from('preference')
            .select('*')
            .eq('user_id', authResult.user.id)
            .eq('genre_id', genreId)
            .maybeSingle();

        if (findError && findError.code !== "PGRST116") {
            console.error("Preference check error:", findError);
        }

        if (existing) {
            if (existing.type === type) {
                return { status: "warning", message: `Genre already in ${type} list` };
            }

            // Jika type berbeda → UPDATE
            const { error: updateError } = await authResult.supabase
                .from('preference')
                .update({ type })
                .eq('id', existing.id);

            if (updateError) {
                console.error("Supabase update error:", updateError.message);
                return { status: "error", message: "Failed to update preference" };
            }
        } else {
            // Tidak ada → INSERT baru
            const { error: insertError } = await authResult.supabase
                .from('preference')
                .insert({
                    user_id: authResult.user.id,
                    genre_id: genreId,
                    type
                });

            if (insertError) {
                console.error("Supabase insert error:", insertError.message);
                return { status: "error", message: "Failed to add preference" };
            }
        }

        // Update profile
        const profileResult = await calculateAndSaveUserProfile(authResult.user.id);
        if (profileResult.status === "error") {
            console.error("Failed to update profile after preference change:", profileResult.message);
        }

        revalidatePath("/preferences");

        return { status: "success", message: `Genre successfully marked as ${type}` };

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
            .eq('id', preferenceId)
            .eq('user_id', authResult.user.id); // keamanan ekstra

        if (deleteError) {
            console.error("Supabase delete error:", deleteError.message);
            return { status: "error", message: "Failed to remove preference" };
        }

        const profileResult = await calculateAndSaveUserProfile(authResult.user.id);
        if (profileResult.status === "error") {
            console.error("Failed to update profile:", profileResult.message);
        }

        revalidatePath("/preferences");

        return { status: "success", message: "Preference removed" };

    } catch (error) {
        console.error("Error in handleRemovePreferences:", error);
        return { status: "error", message: getErrorMessage(error) };
    }
}


