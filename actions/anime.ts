"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, createAdminClient } from "@/utils/auth";
import { createSlug } from "@/lib/utils";
import type { ActionResponse } from "@/lib/types";

export async function handleAddAnime(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const supabaseAdmin = await createAdminClient();

    const name = formData.get('name') as string;
    const studioIdStr = formData.get('studio_id') as string;
    const description = formData.get('description') as string;
    const image = formData.get('image') as string;
    const genreIds = formData.getAll('genre_ids') as string[];

    if (!name?.trim() || !studioIdStr || !description?.trim()) {
        return { status: "error", message: "The name, studio, and description cannot be empty" };
    }

    const studioId = Number(studioIdStr);
    if (Number.isNaN(studioId) || studioId <= 0) {
        return { status: "error", message: "Invalid studio selected" };
    }

    const animeData = {
        name: name.trim(),
        slug: createSlug(name),
        description: description.trim(),
        image: image?.trim() || null,
        studio_id: studioId
    };

    try {
        const { data: newAnime, error: insertAnimeError } = await supabaseAdmin
            .from("anime")
            .insert(animeData)
            .select('id')
            .single();

        if (insertAnimeError || !newAnime) {
            if (insertAnimeError?.code === '23505') {
                return { status: "error", message: "An anime with that name already exists" };
            }
            console.error("Supabase insert anime error:", insertAnimeError?.message);
            return { status: "error", message: "Failed to add anime to database" };
        }

        const newAnimeId = newAnime.id;

        if (genreIds && genreIds.length > 0) {
            const genresToInsert = genreIds
                .map((genreId) => Number(genreId))
                .filter((id) => !Number.isNaN(id) && id > 0)
                .map((genreId) => ({
                    anime_id: newAnimeId,
                    genre_id: genreId
                }));

            if (genresToInsert.length > 0) {
                const { error: insertGenreError } = await supabaseAdmin
                    .from('anime_genres')
                    .insert(genresToInsert);

                if (insertGenreError) {
                    console.error('Supabase insert genre relation error:', insertGenreError);
                    return { status: "warning", message: 'Anime created, but failed to add genres' };
                }
            }
        }

        revalidatePath("/admin/anime");
        return { status: "success", message: "Anime added successfully" };
    } catch (error) {
        console.error("Unexpected error in handleAddAnime:", error);
        return { status: "error", message: "An unexpected error occurred" };
    }
}

export async function handleUpdateAnime(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    const supabaseAdmin = await createAdminClient();

    const id = formData.get('id') as string;
    const name = formData.get('name') as string;
    const studioIdStr = formData.get('studio_id') as string;
    const description = formData.get('description') as string;
    const image = formData.get('image') as string;
    const genreIds = formData.getAll('genre_ids') as string[];

    const animeId = Number(id);
    if (!id || Number.isNaN(animeId) || animeId <= 0) {
        return { status: "error", message: "Invalid anime id" };
    }

    if (!name?.trim() || !studioIdStr || !description?.trim()) {
        return { status: "error", message: "The name, studio, and description cannot be empty" };
    }

    const studioId = Number(studioIdStr);
    if (Number.isNaN(studioId) || studioId <= 0) {
        return { status: "error", message: "Invalid studio selected" };
    }

    const animeData = {
        name: name.trim(),
        slug: createSlug(name),
        description: description.trim(),
        image: image?.trim() || null,
        studio_id: studioId
    };

    try {
        const { error: updateAnimeError } = await supabaseAdmin
            .from('anime')
            .update(animeData)
            .eq('id', animeId);

        if (updateAnimeError) {
            console.error("Supabase update anime error:", updateAnimeError.message);
            return { status: "error", message: "Failed to update anime in database" };
        }

        const { error: deleteGenreError } = await supabaseAdmin
            .from('anime_genres')
            .delete()
            .eq('anime_id', animeId);

        if (deleteGenreError) {
            console.error('Supabase delete genre relation error:', deleteGenreError);
            return { status: "warning", message: 'Anime updated, but failed to update genres (delete step)' };
        }

        if (genreIds && genreIds.length > 0) {
            const genresToInsert = genreIds
                .map((genreId) => Number(genreId))
                .filter((id) => !Number.isNaN(id) && id > 0)
                .map((genreId) => ({
                    anime_id: animeId,
                    genre_id: genreId
                }));

            if (genresToInsert.length > 0) {
                const { error: insertGenreError } = await supabaseAdmin
                    .from('anime_genres')
                    .insert(genresToInsert);

                if (insertGenreError) {
                    console.error('Supabase insert genre relation error:', insertGenreError);
                    return { status: "warning", message: 'Anime updated, but failed to update genres (insert step)' };
                }
            }
        }

        revalidatePath("/admin/anime");
        return { status: "success", message: "Anime updated successfully" };
    } catch (error) {
        console.error("Unexpected error in handleUpdateAnime:", error);
        return { status: "error", message: "An unexpected error occurred" };
    }
}

export async function handleDeleteAnime(animeId: number): Promise<ActionResponse> {
    const authResult = await requireAdmin();
    
    if (!authResult.success) {
        return { status: "error", message: authResult.error };
    }

    if (!animeId || Number.isNaN(animeId) || animeId <= 0) {
        return { status: "error", message: "Invalid anime id" };
    }

    const supabaseAdmin = await createAdminClient();

    try {
        const { error: deleteGenreError } = await supabaseAdmin
            .from('anime_genres')
            .delete()
            .eq('anime_id', animeId);

        if (deleteGenreError) {
            console.error("Supabase delete genre relations error:", deleteGenreError.message);
            return { status: "warning", message: "Failed to delete genre relations" };
        }

        const { error: deleteAnimeError } = await supabaseAdmin
            .from('anime')
            .delete()
            .eq('id', animeId);

        if (deleteAnimeError) {
            console.error("Supabase delete anime error:", deleteAnimeError.message);
            return { status: "error", message: "Failed to delete anime" };
        }

        revalidatePath("/admin/anime");
        return { status: "success", message: "Anime deleted successfully" };
    } catch (error) {
        console.error("Unexpected error in handleDeleteAnime:", error);
        return { status: "error", message: "An unexpected error occurred" };
    }
}
