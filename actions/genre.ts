"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/utils/auth";
import type { ActionResponse } from "@/lib/types";

import {
    validateId,
    validateIdFromString,
    validateName,
    handleDuplicateError,
    handleDuplicateErrorForUpdate,
    catchActionError,
    withAdminAuth
} from "@/lib/helpers";

// -------------------------
// ADD GENRE
// -------------------------
export async function handleAddGenre(formData: FormData): Promise<ActionResponse> {
    return withAdminAuth(async () => {
        const supabase = await createAdminClient();
        const name = formData.get("name") as string;

        const nameValidation = validateName(name, "genre");
        if (!nameValidation.valid) {
            return { status: "error", message: nameValidation.error! };
        }

        try {
            const { error } = await supabase
                .from("genre")
                .insert({ name: name.trim() });

            if (error) {
                const duplicate = handleDuplicateError(error, "genre");
                if (duplicate) return duplicate;

                return { status: "error", message: "Failed to add genre to database" };
            }

            revalidatePath("/admin/genre");
            return { status: "success", message: "Genre added successfully" };
        } catch (error) {
            return catchActionError(error);
        }
    });
}

// -------------------------
// UPDATE GENRE
// -------------------------
export async function handleUpdateGenre(formData: FormData): Promise<ActionResponse> {
    return withAdminAuth(async () => {
        const supabase = await createAdminClient();

        const id = formData.get("id") as string;
        const name = formData.get("name") as string;

        const idValidation = validateIdFromString(id, "genre");
        if (!idValidation.valid) {
            return { status: "error", message: idValidation.error! };
        }

        const nameValidation = validateName(name, "genre");
        if (!nameValidation.valid) {
            return { status: "error", message: nameValidation.error! };
        }

        try {
            const { error } = await supabase
                .from("genre")
                .update({ name: name.trim() })
                .eq("id", idValidation.id!);

            if (error) {
                const duplicate = handleDuplicateErrorForUpdate(error, "genre");
                if (duplicate) return duplicate;

                return { status: "error", message: "Failed to update genre" };
            }

            revalidatePath("/admin/genre");
            return { status: "success", message: "Genre updated successfully" };
        } catch (error) {
            return catchActionError(error);
        }
    });
}

// -------------------------
// DELETE GENRE
// -------------------------
export async function handleDeleteGenre(genreId: number): Promise<ActionResponse> {
    return withAdminAuth(async () => {
        const supabase = await createAdminClient();

        const idValidation = validateId(genreId, "genre");
        if (!idValidation.valid) {
            return { status: "error", message: idValidation.error! };
        }

        try {
            const { error } = await supabase
                .from("genre")
                .delete()
                .eq("id", genreId);

            if (error) {
                return { status: "error", message: "Failed to delete genre" };
            }

            revalidatePath("/admin/genre");
            return { status: "success", message: "Genre deleted successfully" };
        } catch (error) {
            return catchActionError(error);
        }
    });
}
