import { createAdminClient } from "@/utils/auth";
import { revalidatePath } from "next/cache";
import { handleDuplicateError, catchActionError } from "@/lib/helpers";
import { createSlug } from "@/lib/utils";

type SupabaseAdmin = Awaited<ReturnType<typeof createAdminClient>>;

type AnimeFormParsed = {
    name: string;
    studioId: number;
    description: string;
    image: string | null;
    genreIds: number[];
};

type AnimeParseSuccess = {
    valid: true;
    data: AnimeFormParsed;
};

type AnimeParseError = {
    valid: false;
    status: "error";
    message: string;
};

type AnimeParseResult = AnimeParseSuccess | AnimeParseError;

function parseAnime(formData: FormData): AnimeParseResult {
    const name = formData.get("name") as string;
    const studioId = Number(formData.get("studio_id"));
    const description = formData.get("description") as string;
    const image = formData.get("image") as string;
    const genreIds = (formData.getAll("genre_ids") as string[])
        .map(Number)
        .filter((x) => x > 0);

    if (!name || !studioId || !description) {
        return {
            valid: false,
            status: "error",
            message: "Name, studio, and description are required",
        };
    }

    return {
        valid: true,
        data: {
            name,
            studioId,
            description,
            image: image?.trim() || null,
            genreIds,
        },
    };
}

function makeAnimeData(data: AnimeFormParsed) {
    return {
        name: data.name,
        slug: createSlug(data.name),
        description: data.description,
        image: data.image,
        studio_id: data.studioId,
    };
}

async function insertAnimeGenres(supabase: SupabaseAdmin, animeId: number, genreIds: number[]) {
    if (genreIds.length === 0) return { success: true };

    const items = genreIds.map((g) => ({
        anime_id: animeId,
        genre_id: g,
    }));

    const { error } = await supabase.from("anime_genres").insert(items);

    if (error) return { success: false, error: error.message };

    return { success: true };
}

async function updateAnimeGenres(supabase: SupabaseAdmin, animeId: number, genreIds: number[]) {
    await supabase.from("anime_genres").delete().eq("anime_id", animeId);
    return insertAnimeGenres(supabase, animeId, genreIds);
}


export const animeCrud = {
    async create(formData: FormData) {
        const parsed = parseAnime(formData);
        if (!parsed.valid) return parsed;

        try {
            const supabase = await createAdminClient();
            const animeData = makeAnimeData(parsed.data);

            const { data, error } = await supabase
                .from("anime")
                .insert(animeData)
                .select("id")
                .single();

            if (error) {
                const dup = handleDuplicateError(error, "anime");
                if (dup) return dup;
                return { status: "error", message: "Failed to add anime" };
            }

            const animeId = data.id;

            const result = await insertAnimeGenres(
                supabase,
                animeId,
                parsed.data.genreIds
            );

            if (!result.success) {
                return {
                    status: "warning",
                    message: "Anime added, but genre relation failed",
                };
            }

            revalidatePath("/admin/anime");
            return { status: "success", message: "Anime added successfully" };

        } catch (err) {
            return catchActionError(err);
        }
    },

    async update(formData: FormData) {
        const id = Number(formData.get("id"));
        if (!id) return { status: "error", message: "Invalid ID" };

        const parsed = parseAnime(formData);
        if (!parsed.valid) return parsed;

        try {
            const supabase = await createAdminClient();

            const animeData = makeAnimeData(parsed.data);

            const { error } = await supabase
                .from("anime")
                .update(animeData)
                .eq("id", id);

            if (error) {
                return {
                    status: "error",
                    message: "Failed to update anime",
                };
            }

            const result = await updateAnimeGenres(
                supabase,
                id,
                parsed.data.genreIds
            );

            if (!result.success) {
                return {
                    status: "warning",
                    message: "Anime updated, but genre relation failed",
                };
            }

            revalidatePath("/admin/anime");
            return { status: "success", message: "Anime updated successfully" };

        } catch (err) {
            return catchActionError(err);
        }
    },

    async delete(id: number) {
        if (!id || id <= 0) {
            return { status: "error", message: "Invalid ID" };
        }

        try {
            const supabase = await createAdminClient();

            await supabase.from("anime_genres").delete().eq("anime_id", id);

            const { error } = await supabase
                .from("anime")
                .delete()
                .eq("id", id);

            if (error)
                return {
                    status: "error",
                    message: "Failed to delete anime",
                };

            revalidatePath("/admin/anime");
            return { status: "success", message: "Anime deleted successfully" };

        } catch (err) {
            return catchActionError(err);
        }
    },
};

export const genreCrud = {
    async create(formData: FormData) {
        const name = formData.get("name") as string;
        if (!name?.trim())
            return { status: "error", message: "Genre name is required" };

        try {
            const supabase = await createAdminClient();
            const { error } = await supabase
                .from("genre")
                .insert({ name: name.trim()});

            if (error)
                return handleDuplicateError(error, "genre") ?? {
                    status: "error",
                    message: "Failed to add genre",
                };

            revalidatePath("/admin/genre");
            return { status: "success", message: "Genre added successfully" };
        } catch (err) {
            return catchActionError(err);
        }
    },

    async update(formData: FormData) {
        const id = Number(formData.get("id"));
        const name = formData.get("name") as string;

        if (!id) return { status: "error", message: "Invalid ID" };
        if (!name?.trim())
            return { status: "error", message: "Genre name is required" };

        try {
            const supabase = await createAdminClient();
            const { error } = await supabase
                .from("genre")
                .update({ name: name.trim() })
                .eq("id", id);

            if (error)
                return {
                    status: "error",
                    message: "Failed to update genre",
                };

            revalidatePath("/admin/genre");
            return { status: "success", message: "Genre updated successfully" };
        } catch (err) {
            return catchActionError(err);
        }
    },

    async delete(id: number) {
        if (!id || id <= 0)
            return { status: "error", message: "Invalid ID" };

        try {
            const supabase = await createAdminClient();

            await supabase.from("anime_genres").delete().eq("genre_id", id);

            const { error } = await supabase.from("genre").delete().eq("id", id);

            if (error)
                return {
                    status: "error",
                    message: "Failed to delete genre",
                };

            revalidatePath("/admin/genre");
            return { status: "success", message: "Genre deleted successfully" };
        } catch (err) {
            return catchActionError(err);
        }
    },
};

export const studioCrud = {
    async create(formData: FormData) {
        const name = formData.get("name") as string;

        if (!name?.trim())
            return { status: "error", message: "Studio name is required" };

        try {
            const supabase = await createAdminClient();

            const { error } = await supabase
                .from("studio")
                .insert({ name: name.trim() });

            if (error)
                return handleDuplicateError(error, "studio") ?? {
                    status: "error",
                    message: "Failed to add studio",
                };

            revalidatePath("/admin/studio");
            return { status: "success", message: "Studio added successfully" };
        } catch (err) {
            return catchActionError(err);
        }
    },

    async update(formData: FormData) {
        const id = Number(formData.get("id"));
        const name = formData.get("name") as string;

        if (!id) return { status: "error", message: "Invalid ID" };
        if (!name?.trim())
            return { status: "error", message: "Studio name is required" };

        try {
            const supabase = await createAdminClient();

            const { error } = await supabase
                .from("studio")
                .update({ name: name.trim() })
                .eq("id", id);

            if (error)
                return {
                    status: "error",
                    message: "Failed to update studio",
                };

            revalidatePath("/admin/studio");
            return { status: "success", message: "Studio updated successfully" };
        } catch (err) {
            return catchActionError(err);
        }
    },

    async delete(id: number) {
        if (!id || id <= 0)
            return { status: "error", message: "Invalid ID" };

        try {
            const supabase = await createAdminClient();

            const { error } = await supabase.from("studio").delete().eq("id", id);

            if (error)
                return {
                    status: "error",
                    message: "Failed to delete studio",
                };

            revalidatePath("/admin/studio");
            return { status: "success", message: "Studio deleted successfully" };
        } catch (err) {
            return catchActionError(err);
        }
    },
};
