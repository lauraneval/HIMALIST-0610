"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, createAdminClient } from "@/utils/auth";
import type { ActionResponse } from "@/lib/types";
import { validateId, handleSupabaseError, extractErrorMessage } from "../lib/helpers";
import { createSlug } from "@/lib/utils";

// Type untuk Supabase Admin Client
type SupabaseAdminClient = Awaited<ReturnType<typeof createAdminClient>>;

// Helper Types
type AnimeFormData = {
    name: string;
    studioId: number;
    description: string;
    image: string | null;
    genreIds: number[];
};

// Helper Functions

function validateStudioId(studioIdStr: string | null): { valid: boolean; id?: number; error?: string } {
    const validation = validateId(studioIdStr, "studio");
    if (!validation.valid) {
        return { valid: false, error: "Invalid studio selected" };
    }
    return validation;
}

function parseAnimeFormData(formData: FormData): { valid: boolean; data?: AnimeFormData; error?: string } {
    const name = formData.get('name') as string;
    const studioIdStr = formData.get('studio_id') as string;
    const description = formData.get('description') as string;
    const image = formData.get('image') as string;
    const genreIds = formData.getAll('genre_ids') as string[];

    if (!name?.trim() || !studioIdStr || !description?.trim()) {
        return { valid: false, error: "The name, studio, and description cannot be empty" };
    }

    const studioValidation = validateStudioId(studioIdStr);
    if (!studioValidation.valid) {
        return { valid: false, error: studioValidation.error };
    }

    const validGenreIds = genreIds
        .map((genreId) => Number(genreId))
        .filter((id) => !Number.isNaN(id) && id > 0);

    return {
        valid: true,
        data: {
            name: name.trim(),
            studioId: studioValidation.id!,
            description: description.trim(),
            image: image?.trim() || null,
            genreIds: validGenreIds
        }
    };
}

function createAnimeData(formData: AnimeFormData) {
    return {
        name: formData.name,
        slug: createSlug(formData.name),
        description: formData.description,
        image: formData.image,
        studio_id: formData.studioId
    };
}

async function insertAnimeGenres(
    supabaseAdmin: SupabaseAdminClient,
    animeId: number,
    genreIds: number[]
): Promise<{ success: boolean; error?: string }> {
    if (genreIds.length === 0) {
        return { success: true };
    }

    const genresToInsert = genreIds.map((genreId) => ({
        anime_id: animeId,
        genre_id: genreId
    }));

    const { error: insertGenreError } = await supabaseAdmin
        .from('anime_genres')
        .insert(genresToInsert);

    if (insertGenreError) {
        console.error('Supabase insert genre relation error:', insertGenreError);
        return { success: false, error: insertGenreError.message };
    }

    return { success: true };
}

async function updateAnimeGenres(
    supabaseAdmin: SupabaseAdminClient,
    animeId: number,
    genreIds: number[]
): Promise<{ success: boolean; error?: string }> {
    // Delete existing genres first
    const { error: deleteGenreError } = await supabaseAdmin
        .from('anime_genres')
        .delete()
        .eq('anime_id', animeId);

    if (deleteGenreError) {
        console.error('Supabase delete genre relation error:', deleteGenreError);
        return { success: false, error: deleteGenreError.message };
    }

    // Insert new genres
    return await insertAnimeGenres(supabaseAdmin, animeId, genreIds);
}

export async function handleAddAnime(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const formValidation = parseAnimeFormData(formData);
    if (!formValidation.valid || !formValidation.data) {
        return { status: "error", message: formValidation.error! };
    }

    const supabaseAdmin = await createAdminClient();
    const animeData = createAnimeData(formValidation.data);

    try {
        const { data: newAnime, error: insertAnimeError } = await supabaseAdmin
            .from("anime")
            .insert(animeData)
            .select('id')
            .single();

        if (insertAnimeError || !newAnime) {
            if (insertAnimeError) {
                return handleSupabaseError(insertAnimeError, "anime", "insert");
            }
            return { status: "error", message: "Failed to add anime to database" };
        }

        const genreResult = await insertAnimeGenres(supabaseAdmin, newAnime.id, formValidation.data.genreIds);
        if (!genreResult.success) {
            return { status: "warning", message: 'Anime created, but failed to add genres' };
        }

        revalidatePath("/admin/anime");
        return { status: "success", message: "Anime added successfully" };
    } catch (error) {
        console.error("Unexpected error in handleAddAnime:", error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}

export async function handleUpdateAnime(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const idValidation = validateId(formData.get('id') as string, "anime");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    const formValidation = parseAnimeFormData(formData);
    if (!formValidation.valid || !formValidation.data) {
        return { status: "error", message: formValidation.error! };
    }

    const supabaseAdmin = await createAdminClient();
    const animeData = createAnimeData(formValidation.data);

    try {
        const { error: updateAnimeError } = await supabaseAdmin
            .from('anime')
            .update(animeData)
            .eq('id', idValidation.id!);

        if (updateAnimeError) {
            return handleSupabaseError(updateAnimeError, "anime", "update");
        }

        const genreResult = await updateAnimeGenres(supabaseAdmin, idValidation.id!, formValidation.data.genreIds);
        if (!genreResult.success) {
            return { status: "warning", message: 'Anime updated, but failed to update genres' };
        }

        revalidatePath("/admin/anime");
        return { status: "success", message: "Anime updated successfully" };
    } catch (error) {
        console.error("Unexpected error in handleUpdateAnime:", error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}

export async function handleDeleteAnime(animeId: number): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const idValidation = validateId(animeId, "anime");
    if (!idValidation.valid) {
        return { status: "error", message: idValidation.error! };
    }

    const supabaseAdmin = await createAdminClient();

    try {
        const { error: deleteGenreError } = await supabaseAdmin
            .from('anime_genres')
            .delete()
            .eq('anime_id', idValidation.id!);

        if (deleteGenreError) {
            console.error("Supabase delete genre relations error:", deleteGenreError.message);
            return { status: "warning", message: "Failed to delete genre relations" };
        }

        const { error: deleteAnimeError } = await supabaseAdmin
            .from('anime')
            .delete()
            .eq('id', idValidation.id!);

        if (deleteAnimeError) {
            return handleSupabaseError(deleteAnimeError, "anime", "delete");
        }

        revalidatePath("/admin/anime");
        return { status: "success", message: "Anime deleted successfully" };
    } catch (error) {
        console.error("Unexpected error in handleDeleteAnime:", error);
        return { status: "error", message: extractErrorMessage(error) };
    }
}
