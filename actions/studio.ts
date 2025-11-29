"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/utils/auth";
import type { ActionResponse } from "@/lib/types";
import {
    validateId,
    validateIdFromString,
    validateName,
    getErrorMessage,
    handleDuplicateError,
    handleDuplicateErrorForUpdate,
    withAdminAuth,
} from "@/lib/helpers";

// ==========================
// ADD STUDIO
// ==========================
export async function handleAddStudio(formData: FormData): Promise<ActionResponse> {
    return withAdminAuth(async () => {
        const supabase = await createAdminClient();
        const name = formData.get("name") as string;

        const nameValidation = validateName(name, "studio");
        if (!nameValidation.valid) {
            return { status: "error", message: nameValidation.error! };
        }

        try {
            const { error } = await supabase
                .from("studio")
                .insert({ name: name.trim() });

            if (error) {
                const duplicate = handleDuplicateError(error, "studio");
                if (duplicate) return duplicate;

                return {
                    status: "error",
                    message: "Failed to add studio to database",
                };
            }

            revalidatePath("/admin/studio");
            return { status: "success", message: "Studio added successfully" };
        } catch (error) {
            return { status: "error", message: getErrorMessage(error) };
        }
    });
}

// ==========================
// DELETE STUDIO
// ==========================
export async function handleDeleteStudio(studioId: number): Promise<ActionResponse> {
    return withAdminAuth(async () => {
        const idValidation = validateId(studioId, "studio");
        if (!idValidation.valid) {
            return { status: "error", message: idValidation.error! };
        }

        const supabase = await createAdminClient();

        try {
            const { error } = await supabase
                .from("studio")
                .delete()
                .eq("id", studioId);

            if (error) {
                return {
                    status: "error",
                    message: "Failed to delete studio",
                };
            }

            revalidatePath("/admin/studio");
            return { status: "success", message: "Studio deleted successfully" };
        } catch (error) {
            return { status: "error", message: getErrorMessage(error) };
        }
    });
}

// ==========================
// UPDATE STUDIO
// ==========================
export async function handleUpdateStudio(formData: FormData): Promise<ActionResponse> {
    return withAdminAuth(async () => {
        const supabase = await createAdminClient();

        const id = formData.get("id") as string;
        const name = formData.get("name") as string;

        const idValidation = validateIdFromString(id, "studio");
        if (!idValidation.valid) {
            return { status: "error", message: idValidation.error! };
        }

        const nameValidation = validateName(name, "studio");
        if (!nameValidation.valid) {
            return { status: "error", message: nameValidation.error! };
        }

        try {
            const { error } = await supabase
                .from("studio")
                .update({ name: name.trim() })
                .eq("id", idValidation.id!);

            if (error) {
                const duplicate = handleDuplicateErrorForUpdate(error, "studio");
                if (duplicate) return duplicate;

                return {
                    status: "error",
                    message: "Failed to update studio in database",
                };
            }

            revalidatePath("/admin/studio");
            return { status: "success", message: "Studio updated successfully" };
        } catch (error) {
            return { status: "error", message: getErrorMessage(error) };
        }
    });
}
