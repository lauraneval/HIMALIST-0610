"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, createAdminClient } from "@/utils/auth";
import type { ActionResponse } from "@/lib/types";

export async function handleAddGenre(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const supabaseAdmin = await createAdminClient();
    const name = formData.get('name') as string;

    if (!name?.trim()) {
        return { status: "error", message: "The genre name cannot be empty" };
    }

    try {
        const { error: insertError } = await supabaseAdmin
            .from("genre")
            .insert({ name: name.trim() });

        if (insertError) {
            if (insertError.code === '23505') {
                return { status: "error", message: "A genre with that name already exists" };
            }
            console.error("Supabase insert error:", insertError.message);
            return { status: "error", message: "Failed to add genre to database" };
        }

        revalidatePath("/admin/genre");
        return { status: "success", message: "Genre added successfully" };
    } catch (error) {
        console.error("Unexpected error in handleAddGenre:", error);
        return { status: "error", message: "An unexpected error occurred" };
    }
}

export async function handleUpdateGenre(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const supabaseAdmin = await createAdminClient();
    const id = formData.get('id') as string;
    const name = formData.get('name') as string;

    const genreId = Number(id);
    if (!id || Number.isNaN(genreId) || genreId <= 0) {
        return { status: "error", message: "Invalid genre id" };
    }

    if (!name?.trim()) {
        return { status: "error", message: "The genre name cannot be empty" };
    }

    try {
        const { error: updateError } = await supabaseAdmin
            .from("genre")
            .update({ name: name.trim() })
            .eq('id', genreId);

        if (updateError) {
            if (updateError.code === '23505') {
                return { status: "error", message: "Another genre with that name already exists" };
            }
            console.error("Supabase update error:", updateError.message);
            return { status: "error", message: "Failed to update genre in database" };
        }

        revalidatePath("/admin/genre");
        return { status: "success", message: "Genre updated successfully" };
    } catch (error) {
        console.error("Unexpected error in handleUpdateGenre:", error);
        return { status: "error", message: "An unexpected error occurred" };
    }
}

export async function handleDeleteGenre(genreId: number): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    if (!genreId || Number.isNaN(genreId) || genreId <= 0) {
        return { status: "error", message: "Invalid genre id" };
    }

    const supabaseAdmin = await createAdminClient();

    try {
        const { error: deleteError } = await supabaseAdmin
            .from('genre')
            .delete()
            .eq('id', genreId);

        if (deleteError) {
            console.error("Supabase delete error:", deleteError.message);
            return { status: "error", message: "Failed to delete genre" };
        }

        revalidatePath("/admin/genre");
        return { status: "success", message: "Genre deleted successfully" };
    } catch (error) {
        console.error("Unexpected error in handleDeleteGenre:", error);
        return { status: "error", message: "An unexpected error occurred" };
    }
}