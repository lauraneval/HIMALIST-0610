"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, createAdminClient } from "@/utils/auth";
import type { ActionResponse } from "@/lib/types";

export async function handleAddStudio(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const supabaseAdmin = await createAdminClient();
    const name = formData.get('name') as string;

    if (!name?.trim()) {
        return { status: "error", message: "The studio name cannot be empty" };
    }

    try {
        const { error: insertError } = await supabaseAdmin
            .from("studio")
            .insert({ name: name.trim() });

        if (insertError) {
            if (insertError.code === '23505') {
                return { status: "error", message: "A studio with that name already exists" };
            }
            console.error("Supabase insert error:", insertError.message);
            return { status: "error", message: "Failed to add studio to database" };
        }

        revalidatePath("/admin/studio");
        return { status: "success", message: "Studio added successfully" };
    } catch (error) {
        console.error("Unexpected error in handleAddStudio:", error);
        return { status: "error", message: "An unexpected error occurred" };
    }
}

export async function handleDeleteStudio(studioId: number): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    if (!studioId || Number.isNaN(studioId) || studioId <= 0) {
        return { status: "error", message: "Invalid studio id" };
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
        return { status: "error", message: "An unexpected error occurred" };
    }
}

export async function handleUpdateStudio(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const supabaseAdmin = await createAdminClient();
    const id = formData.get('id') as string;
    const name = formData.get('name') as string;

    const studioId = Number(id);
    if (!id || Number.isNaN(studioId) || studioId <= 0) {
        return { status: "error", message: "Invalid studio id" };
    }

    if (!name?.trim()) {
        return { status: "error", message: "The studio name cannot be empty" };
    }

    try {
        const { error: updateError } = await supabaseAdmin
            .from("studio")
            .update({ name: name.trim() })
            .eq('id', studioId);

        if (updateError) {
            if (updateError.code === '23505') {
                return { status: "error", message: "Another studio with that name already exists" };
            }
            console.error("Supabase update error:", updateError.message);
            return { status: "error", message: "Failed to update studio in database" };
        }

        revalidatePath("/admin/studio");
        return { status: "success", message: "Studio updated successfully" };
    } catch (error) {
        console.error("Unexpected error in handleUpdateStudio:", error);
        return { status: "error", message: "An unexpected error occurred" };
    }
}
