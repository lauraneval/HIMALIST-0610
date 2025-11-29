"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/utils/auth";
import { createSlug } from "@/lib/utils";
import type { ActionResponse } from "@/lib/types";
import { catchActionError, handleDuplicateError, withAdminAuth } from "@/lib/helpers";

// Type helper
type SupabaseAdminClient = Awaited<ReturnType<typeof createAdminClient>>;

type AnimeFormData = {
    name: string;
    studioId: number;
    description: string;
    image: string | null;
    genreIds: number[];
};

// ------------------------
// VALIDATION HELPERS
// ------------------------

function validateAnimeId(id: string | null) {
    if (!id) return { valid: false, error: "Invalid anime id" };

    const animeId = Number(id);
    if (Number.isNaN(animeId) || animeId <= 0)
        return { valid: false, error: "Invalid anime id" };

    return { valid: true, id: animeId };
}

function validateAnimeIdNumber(animeId: number) {
    if (!animeId || Number.isNaN(animeId) || animeId <= 0)
        return { valid: false, error: "Invalid anime id" };

    return { valid: true };
}

function validateStudioId(studioIdStr: string | null) {
    if (!studioIdStr) return { valid: false, error: "Invalid studio selected" };

    const studioId = Number(studioIdStr);
    if (Number.isNaN(studioId) || studioId <= 0)
        return { valid: false, error: "Invalid studio selected" };

    return { valid: true, id: studioId };
}

function parseAnimeFormData(formData: FormData) {
    const name = formData.get("name") as string;
    const studioIdStr = formData.get("studio_id") as string;
    const description = formData.get("description") as string;
    const image = formData.get("image") as string;
    const genreIds = formData.getAll("genre_ids") as string[];

    if (!name?.trim() || !studioIdStr || !description?.trim())
        return {
            valid: false,
            error: "The name, studio, and description cannot be empty",
        };

    const studioValidation = validateStudioId(studioIdStr);
    if (!studioValidation.valid)
        return { valid: false, error: studioValidation.error };

    return {
        valid: true,
        data: {
            name: name.trim(),
            studioId: studioValidation.id!,
            description: description.trim(),
            image: image?.trim() || null,
            genreIds: genreIds
                .map(Number)
                .filter((id) => !Number.isNaN(id) && id > 0),
        },
    };
}

function createAnimeData(formData: AnimeFormData) {
    return {
        name: formData.name,
        slug: createSlug(formData.name),
        description: formData.description,
        image: formData.image,
        studio_id: formData.studioId,
    };
}

// ------------------------
// GENRE RELATIONS HELPERS
// ------------------------

async function insertAnimeGenres(
    supabaseAdmin: SupabaseAdminClient,
    animeId: number,
    genreIds: number[]
) {
    if (genreIds.length === 0) return { success: true };

    const genresToInsert = genreIds.map((genreId) => ({
        anime_id: animeId,
        genre_id: genreId,
    }));

    const { error } = await supabaseAdmin
        .from("anime_genres")
        .insert(genresToInsert);

    if (error) {
        console.error("Insert genre relation error:", error);
        return { success: false, error: error.message };
    }

    return { success: true };
}

async function updateAnimeGenres(
    supabaseAdmin: SupabaseAdminClient,
    animeId: number,
    genreIds: number[]
) {
    const { error: deleteError } = await supabaseAdmin
        .from("anime_genres")
        .delete()
        .eq("anime_id", animeId);

    if (deleteError) {
        console.error("Delete genre relations error:", deleteError);
        return { success: false, error: deleteError.message };
    }

    return insertAnimeGenres(supabaseAdmin, animeId, genreIds);
}

// ------------------------
// ACTIONS
// ------------------------

//
// ADD ANIME
//
export async function handleAddAnime(formData: FormData): Promise<ActionResponse> {
    return withAdminAuth(async () => {
        const supabase = await createAdminClient();

        const parsed = parseAnimeFormData(formData);
        if (!parsed.valid || !parsed.data)
            return { status: "error", message: parsed.error! };

        const animeData = createAnimeData(parsed.data);

        try {
            // Insert anime
            const { data, error } = await supabase
                .from("anime")
                .insert(animeData)
                .select("id")
                .single();

            if (error) {
                const duplicate = handleDuplicateError(error, "anime");
                if (duplicate) return duplicate;

                return { status: "error", message: "Failed to add anime" };
            }

            const animeId = data.id;

            // Insert genres
            const genreResult = await insertAnimeGenres(
                supabase,
                animeId,
                parsed.data.genreIds
            );

            if (!genreResult.success) {
                return {
                    status: "warning",
                    message: "Anime added, but failed to insert genres",
                };
            }

            revalidatePath("/admin/anime");
            return { status: "success", message: "Anime added successfully" };
        } catch (error) {
            return catchActionError(error);
        }
    });
}

//
// UPDATE ANIME
//
export async function handleUpdateAnime(
    formData: FormData
): Promise<ActionResponse> {
    return withAdminAuth(async () => {
        const id = formData.get("id") as string;
        const idValidation = validateAnimeId(id);
        if (!idValidation.valid)
            return { status: "error", message: idValidation.error! };

        const parsed = parseAnimeFormData(formData);
        if (!parsed.valid || !parsed.data)
            return { status: "error", message: parsed.error! };

        const supabase = await createAdminClient();
        const animeData = createAnimeData(parsed.data);

        try {
            const { error } = await supabase
                .from("anime")
                .update(animeData)
                .eq("id", idValidation.id);

            if (error) {
                return {
                    status: "error",
                    message: "Failed to update anime",
                };
            }

            const genreResult = await updateAnimeGenres(
                supabase,
                idValidation.id!,
                parsed.data.genreIds
            );

            if (!genreResult.success) {
                return {
                    status: "warning",
                    message: "Anime updated, but failed to update genres",
                };
            }

            revalidatePath("/admin/anime");
            return { status: "success", message: "Anime updated successfully" };
        } catch (error) {
            return catchActionError(error);
        }
    });
}

//
// DELETE ANIME
//
export async function handleDeleteAnime(
    animeId: number
): Promise<ActionResponse> {
    return withAdminAuth(async () => {
        const idValidation = validateAnimeIdNumber(animeId);
        if (!idValidation.valid)
            return { status: "error", message: idValidation.error! };

        const supabase = await createAdminClient();

        try {
            await supabase.from("anime_genres").delete().eq("anime_id", animeId);

            const { error } = await supabase
                .from("anime")
                .delete()
                .eq("id", animeId);

            if (error)
                return {
                    status: "error",
                    message: "Failed to delete anime",
                };

            revalidatePath("/admin/anime");
            return { status: "success", message: "Anime deleted successfully" };
        } catch (error) {
            return catchActionError(error);
        }
    });
}
