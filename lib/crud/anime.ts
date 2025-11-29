"use server";

import { createAdminClient } from "@/utils/auth";
import { revalidatePath } from "next/cache";
import { catchActionError } from "@/lib/helpers";

interface AnimeForm {
    id?: number;
    title: string;
    synopsis: string;
    release_date: string;
    studio_id: number;
    genre_ids: number[];
}

export const animeCrud = {
    async create(formData: FormData) {
        try {
            const data = parseAnimeForm(formData);
            const supabase = await createAdminClient();

            // Insert anime
            const { data: insertedAnime, error } = await supabase
                .from("anime")
                .insert({
                    title: data.title,
                    synopsis: data.synopsis,
                    release_date: data.release_date,
                    studio_id: data.studio_id,
                })
                .select("id")
                .single();

            if (error || !insertedAnime)
                return { status: "error", message: "Failed to add anime" };

            // Insert many-to-many genre relation
            if (data.genre_ids.length > 0) {
                const relations = data.genre_ids.map((gid) => ({
                    anime_id: insertedAnime.id,
                    genre_id: gid,
                }));

                await supabase.from("anime_genre").insert(relations);
            }

            revalidatePath("/admin/anime");
            return { status: "success", message: "Anime added successfully" };
        } catch (error) {
            return catchActionError(error);
        }
    },

    async update(formData: FormData) {
        try {
            const data = parseAnimeForm(formData);
            if (!data.id) return { status: "error", message: "Invalid anime ID" };

            const supabase = await createAdminClient();

            // Update anime table
            const { error } = await supabase
                .from("anime")
                .update({
                    title: data.title,
                    synopsis: data.synopsis,
                    release_date: data.release_date,
                    studio_id: data.studio_id,
                })
                .eq("id", data.id);

            if (error)
                return { status: "error", message: "Failed to update anime" };

            // Update genre relations
            await supabase.from("anime_genre").delete().eq("anime_id", data.id);

            if (data.genre_ids.length > 0) {
                const relations = data.genre_ids.map((gid) => ({
                    anime_id: data.id!,
                    genre_id: gid,
                }));

                await supabase.from("anime_genre").insert(relations);
            }

            revalidatePath("/admin/anime");
            return { status: "success", message: "Anime updated successfully" };
        } catch (error) {
            return catchActionError(error);
        }
    },

    async delete(id: number) {
        if (!id || id <= 0)
            return { status: "error", message: "Invalid ID" };

        try {
            const supabase = await createAdminClient();

            // Delete relation first
            await supabase.from("anime_genre").delete().eq("anime_id", id);

            // Delete anime
            const { error } = await supabase
                .from("anime")
                .delete()
                .eq("id", id);

            if (error)
                return { status: "error", message: "Failed to delete anime" };

            revalidatePath("/admin/anime");
            return { status: "success", message: "Anime deleted successfully" };
        } catch (error) {
            return catchActionError(error);
        }
    },
};

/* -------------------------------------------------------
   🧩 Helper Parsing — Supaya CRUD jadi super clean
------------------------------------------------------- */

function parseAnimeForm(formData: FormData): AnimeForm {
    return {
        id: Number(formData.get("id")) || undefined,
        title: String(formData.get("title") || "").trim(),
        synopsis: String(formData.get("synopsis") || "").trim(),
        release_date: String(formData.get("release_date") || ""),
        studio_id: Number(formData.get("studio_id")),
        genre_ids: formData.getAll("genre_ids").map((g) => Number(g)),
    };
}
